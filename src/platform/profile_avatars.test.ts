import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_PROFILE_AVATARS,
  MAX_CUSTOM_AVATAR_DATA_URL_CHARS,
  findProfileAvatarPreset,
  getProfileInitials,
  isValidProfileAvatarUrl,
} from './profile_avatars.ts';

test('DEFAULT_PROFILE_AVATARS defines 6 unique civil-engineering presets backed by WebP assets', () => {
  assert.equal(DEFAULT_PROFILE_AVATARS.length, 6);
  const ids = new Set<string>();
  const urls = new Set<string>();

  for (const preset of DEFAULT_PROFILE_AVATARS) {
    assert.ok(!ids.has(preset.id), `duplicate preset id: ${preset.id}`);
    assert.ok(!urls.has(preset.url), `duplicate preset url: ${preset.url}`);
    ids.add(preset.id);
    urls.add(preset.url);

    assert.match(preset.url, /^\/images\/avatars\/[a-z0-9_]+\.webp$/);
    assert.ok(preset.labelFa.trim().length > 0);
    assert.ok(preset.labelEn.trim().length > 0);
    assert.ok(preset.roleFa.trim().length > 0);
    assert.ok(preset.roleEn.trim().length > 0);
    assert.equal(isValidProfileAvatarUrl(preset.url), true);
    assert.equal(findProfileAvatarPreset(preset.url)?.id, preset.id);

    const diskPath = path.join(process.cwd(), 'public', preset.url.slice(1));
    assert.ok(fs.existsSync(diskPath), `missing avatar file on disk: ${diskPath}`);
    const head = fs.readFileSync(diskPath).subarray(0, 12);
    assert.equal(head.subarray(0, 4).toString('ascii'), 'RIFF');
    assert.equal(head.subarray(8, 12).toString('ascii'), 'WEBP');
  }
});

test('isValidProfileAvatarUrl strictly enforces built-in preset or safe raster data URL allowlist', () => {
  assert.equal(isValidProfileAvatarUrl(null), true);
  assert.equal(isValidProfileAvatarUrl(undefined), true);
  assert.equal(isValidProfileAvatarUrl(''), true);
  assert.equal(isValidProfileAvatarUrl('data:image/webp;base64,UklGRh4AAABXRUJQVlA4'), true);
  assert.equal(isValidProfileAvatarUrl('data:image/jpeg;base64,/9j/4AAQSkZJRg=='), true);
  assert.equal(isValidProfileAvatarUrl('data:image/png;base64,iVBORw0KGgo='), true);

  // Security rejections: SVG XSS, external tracking URLs, traversal, unknown presets, oversized data URLs
  assert.equal(isValidProfileAvatarUrl('data:image/svg+xml;base64,PHN2Zy8+'), false);
  assert.equal(isValidProfileAvatarUrl('https://evil.example/avatar.webp'), false);
  assert.equal(isValidProfileAvatarUrl('http://localhost/avatar.png'), false);
  assert.equal(isValidProfileAvatarUrl('javascript:alert(1)'), false);
  assert.equal(isValidProfileAvatarUrl('/images/avatars/../university_crest.webp'), false);
  assert.equal(isValidProfileAvatarUrl('/images/avatars/unknown_slug.webp'), false);

  const oversized = `data:image/webp;base64,${'A'.repeat(MAX_CUSTOM_AVATAR_DATA_URL_CHARS)}`;
  assert.equal(isValidProfileAvatarUrl(oversized), false);
  assert.equal(findProfileAvatarPreset('data:image/webp;base64,UklGRh4='), null);
});

test('getProfileInitials handles Persian names, English names, emails, and empty fallback', () => {
  assert.equal(getProfileInitials('سارا محمدی', 'sara@example.ir'), 'سم');
  assert.equal(getProfileInitials('رضا', 'reza@example.ir'), 'رض');
  assert.equal(getProfileInitials('Sara Mohammadi', 'sara@example.com'), 'SM');
  assert.equal(getProfileInitials('', 'ali.omran@example.ir'), 'AL');
  assert.equal(getProfileInitials(null, null), 'ع');
});
