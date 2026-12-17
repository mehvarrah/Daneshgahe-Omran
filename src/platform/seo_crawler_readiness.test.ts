import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

test('SEO & AI Crawler Guard: index.html ships rich semantic content with zero loading-blocker text', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  assert.equal(
    html.includes('در حال بارگذاری'),
    false,
    'index.html must not contain a "در حال بارگذاری" loading screen that hides content from search engines and AI crawlers'
  );
  assert.equal(html.includes('id="boot-fallback"'), false, 'Legacy empty boot-fallback must be removed');

  assert.match(html, /<main\b/);
  assert.match(html, /<h1\b[^>]*>[\s\S]*دانشگاه عمران[\s\S]*<\/h1>/);
  assert.match(html, /<meta\s+name="robots"\s+content="[^"]*index,\s*follow/i);
  assert.match(html, /property="og:title"/);
  assert.match(html, /property="og:description"/);
  assert.match(html, /property="og:image"/);
  assert.match(html, /name="twitter:card"/);

  for (const code of [
    'CE-000',
    'CE-100',
    'CE-200',
    'CE-300',
    'CE-400',
    'CE-500',
    'CE-600',
    'CE-700',
    'CE-800',
    'CE-900',
    'CE-950',
    'CE-990',
    'ENG-000',
  ]) {
    assert.ok(html.includes(code), `Expected static crawlable index.html to include faculty code ${code}`);
  }
});

test('SEO & AI Crawler Guard: index.html embeds valid Schema.org JSON-LD structured data', () => {
  const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const match = html.match(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/);
  assert.ok(match, 'index.html must contain a Schema.org JSON-LD block');

  const parsed = JSON.parse(match[1]) as {
    '@context': string;
    '@graph': Array<{ '@type': string; numberOfItems?: number; itemListElement?: unknown[] }>;
  };
  assert.equal(parsed['@context'], 'https://schema.org');
  assert.ok(Array.isArray(parsed['@graph']) && parsed['@graph'].length >= 2);
  const webApp = parsed['@graph'].find((item) => item['@type'] === 'WebApplication');
  const itemList = parsed['@graph'].find((item) => item['@type'] === 'ItemList');
  assert.ok(webApp, 'JSON-LD graph must include a WebApplication node');
  assert.ok(itemList && itemList.numberOfItems === 13, 'JSON-LD ItemList must enumerate all 13 faculties');
});

test('SEO & AI Crawler Guard: public/robots.txt and public/llms.txt exist and allow indexing', () => {
  const robotsPath = path.join(ROOT, 'public/robots.txt');
  const llmsPath = path.join(ROOT, 'public/llms.txt');
  assert.equal(fs.existsSync(robotsPath), true, 'public/robots.txt must exist');
  assert.equal(fs.existsSync(llmsPath), true, 'public/llms.txt must exist');

  const robots = fs.readFileSync(robotsPath, 'utf8');
  const llms = fs.readFileSync(llmsPath, 'utf8');
  assert.match(robots, /User-agent:\s*\*/);
  assert.match(robots, /Allow:\s*\//);
  assert.match(llms, /Daneshkade Omran/);
  assert.match(llms, /CE-801/);
});
