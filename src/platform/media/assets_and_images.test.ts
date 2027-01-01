import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getImageDeliveryAttrs,
  IMAGE_INTRINSIC_DIMS,
  isOptimizedImageFormat,
} from './image_asset_policy';

test('getImageDeliveryAttrs returns high-priority eager hero and lazy below-fold policies with intrinsic dimensions', () => {
  const hero = getImageDeliveryAttrs('hero', 'panorama_16_9');
  assert.equal(hero.loading, 'eager');
  assert.equal(hero.decoding, 'async');
  assert.equal(hero.fetchPriority, 'high');
  assert.equal(hero.width, IMAGE_INTRINSIC_DIMS.panorama_16_9.width);
  assert.equal(hero.height, IMAGE_INTRINSIC_DIMS.panorama_16_9.height);

  const card = getImageDeliveryAttrs('card', 'panorama_16_9');
  assert.equal(card.loading, 'lazy');
  assert.equal(card.fetchPriority, 'low');
  assert.equal(card.decoding, 'async');

  const belowFig = getImageDeliveryAttrs('below_fold_figure', 'engineering_4_3');
  assert.equal(belowFig.loading, 'lazy');
  assert.equal(belowFig.width, 1200);
  assert.equal(belowFig.height, 896);
});

test('isOptimizedImageFormat identifies modern WebP/AVIF/SVG assets cleanly', () => {
  assert.equal(isOptimizedImageFormat('/images/lessons/steel_frame_erection.webp'), true);
  assert.equal(isOptimizedImageFormat('/assets/hero.avif?v=1'), true);
  assert.equal(isOptimizedImageFormat('/images/legacy.jpg'), false);
});

test('all active public/images and src/assets/images raster files are valid WebP and public/fonts only ships WOFF2', () => {
  const checkWebpTree = (dir: string) => {
    let webpCount = 0;
    const walk = (d: string) => {
      for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
        const full = path.join(d, entry.name);
        if (entry.isDirectory()) {
          walk(full);
          continue;
        }
        const lower = entry.name.toLowerCase();
        assert.ok(
          !lower.endsWith('.jpg') && !lower.endsWith('.jpeg'),
          `Unexpected legacy JPEG left in ${full}`
        );
        if (lower.endsWith('.webp')) {
          const header = fs.readFileSync(full).subarray(0, 12);
          assert.equal(header.subarray(0, 4).toString('ascii'), 'RIFF', `Invalid RIFF header in ${full}`);
          assert.equal(header.subarray(8, 12).toString('ascii'), 'WEBP', `Invalid WEBP signature in ${full}`);
          webpCount++;
        }
      }
    };
    walk(dir);
    return webpCount;
  };

  const publicImages = path.resolve(process.cwd(), 'public/images');
  const pubWebpCount = checkWebpTree(publicImages);
  const srcWebpCount = checkWebpTree(path.resolve(process.cwd(), 'src/assets/images'));
  const omranC = ['avatar.webp', 'hero.webp', 'review.webp', 'tutor.webp'];
  const avatars = [
    'bridge_architect.webp',
    'geotech_researcher.webp',
    'hydraulics_designer.webp',
    'seismic_scholar.webp',
    'site_surveyor.webp',
    'structural_engineer.webp',
  ];
  assert.deepEqual(fs.readdirSync(path.join(publicImages, 'omran-c')).sort(), omranC);
  assert.deepEqual(fs.readdirSync(path.join(publicImages, 'avatars')).sort(), avatars);
  assert.ok(fs.statSync(path.join(publicImages, 'faculties', 'campus.webp')).size < 48 * 1024);
  for (let i = 1; i <= 14; i++) {
    const file = path.join(publicImages, 'faculties', `fac${String(i).padStart(2, '0')}.webp`);
    assert.ok(fs.statSync(file).size < 96 * 1024, `Oversized faculty miniature: ${file}`);
  }
  const workshops = ['asphalt', 'dynamics', 'mechanics', 'plant', 'road', 'soil', 'stability', 'strength'];
  const covers = path.join(publicImages, 'workshops');
  assert.deepEqual(fs.readdirSync(covers).sort(), workshops.map(id => id + '.webp'));
  for (const id of workshops) {
    assert.ok(fs.statSync(path.join(covers, id + '.webp')).size < 40 * 1024, `Oversized workshop: ${id}`);
  }
  const startHere = ['frame_truss', 'soil_lab', 'steel_connections'];
  const startHereDir = path.join(publicImages, 'start-here');
  assert.deepEqual(fs.readdirSync(startHereDir).sort(), startHere.map(id => id + '.webp'));
  for (const id of startHere) {
    assert.ok(fs.statSync(path.join(startHereDir, id + '.webp')).size < 64 * 1024, `Oversized start-here graphic: ${id}`);
  }
  assert.equal(
    pubWebpCount,
    41 + omranC.length + avatars.length + 15 + workshops.length + startHere.length,
    'Expected journey bridge, first-day bridge, start-here graphics, workshop, studio previews, campus, faculty, lesson, Omran-C, and profile avatar WebP images'
  );
  assert.equal(srcWebpCount, 14, 'Expected 14 active optimized WebP files in src/assets/images (including ch02_building_sdof_concept.webp)');

  const fontsDir = path.resolve(process.cwd(), 'public/fonts');
  const fontFiles = fs.readdirSync(fontsDir).sort();
  assert.deepEqual(fontFiles, [
    'IRANSansX-Bold.woff2',
    'IRANSansX-Regular.woff2',
    'Mahin-Variable.woff2',
    'Vazirmatn-Variable.woff2',
  ]);
  for (const fontFile of fontFiles) {
    const magic = fs.readFileSync(path.join(fontsDir, fontFile)).subarray(0, 4).toString('ascii');
    assert.equal(magic, 'wOF2', `Invalid WOFF2 signature in public/fonts/${fontFile}`);
  }
});
