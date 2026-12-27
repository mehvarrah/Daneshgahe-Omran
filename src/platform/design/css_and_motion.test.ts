import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  auditCssPerformance,
  createRafPointerSpotlightTracker,
  prefersReducedMotion,
  type SpotlightElementLike,
} from '../webgl/motion_preferences';

function walkTsxFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTsxFiles(full, out);
    else if (/\.(ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) out.push(full);
  }
  return out;
}

test('prefersReducedMotion handles custom matchers and non-DOM environments safely', () => {
  assert.equal(prefersReducedMotion(() => ({ matches: true })), true);
  assert.equal(prefersReducedMotion(() => ({ matches: false })), false);
  assert.equal(
    prefersReducedMotion(() => {
      throw new Error('unsupported');
    }),
    false
  );
  assert.equal(prefersReducedMotion(), false);
});

test('createRafPointerSpotlightTracker coalesces rapid mousemove events into 1 RAF per frame', () => {
  const scheduled: Array<() => void> = [];
  let rectReads = 0;
  const props: Record<string, string> = {};

  const el: SpotlightElementLike = {
    getBoundingClientRect() {
      rectReads += 1;
      return { left: 100, top: 200 };
    },
    style: {
      setProperty(name: string, value: string) {
        props[name] = value;
      },
    },
  };

  const handler = createRafPointerSpotlightTracker({
    isReducedMotion: () => false,
    scheduler: {
      requestAnimationFrame(cb) {
        scheduled.push(cb);
        return scheduled.length;
      },
    },
  });

  // 4 rapid mouse moves in the same frame should coalesce into 1 RAF and 1 rect read
  handler({ pointerType: 'mouse', clientX: 110, clientY: 210, currentTarget: el });
  handler({ pointerType: 'mouse', clientX: 125, clientY: 230, currentTarget: el });
  handler({ pointerType: 'mouse', clientX: 142.5, clientY: 264.25, currentTarget: el });
  assert.equal(scheduled.length, 1);
  assert.equal(rectReads, 0);

  scheduled[0]();
  assert.equal(rectReads, 1);
  assert.equal(props['--ios-mx'], '42.5px');
  assert.equal(props['--ios-my'], '64.3px');
});

test('createRafPointerSpotlightTracker skips touch/pen pointers and prefers-reduced-motion', () => {
  let rafCalls = 0;
  let rectReads = 0;

  const el: SpotlightElementLike = {
    getBoundingClientRect() {
      rectReads += 1;
      return { left: 0, top: 0 };
    },
    style: {
      setProperty() {
        throw new Error('should not mutate style');
      },
    },
  };

  const touchHandler = createRafPointerSpotlightTracker({
    isReducedMotion: () => false,
    scheduler: {
      requestAnimationFrame() {
        rafCalls += 1;
        return 1;
      },
    },
  });
  touchHandler({ pointerType: 'touch', clientX: 50, clientY: 50, currentTarget: el });
  touchHandler({ pointerType: 'pen', clientX: 50, clientY: 50, currentTarget: el });
  assert.equal(rafCalls, 0);
  assert.equal(rectReads, 0);

  const reducedHandler = createRafPointerSpotlightTracker({
    isReducedMotion: () => true,
    scheduler: {
      requestAnimationFrame() {
        rafCalls += 1;
        return 1;
      },
    },
  });
  reducedHandler({ pointerType: 'mouse', clientX: 50, clientY: 50, currentTarget: el });
  assert.equal(rafCalls, 0);
  assert.equal(rectReads, 0);
});

test('src/index.css has consolidated reduced-motion, zero idle card will-change, compositor-only keyframes, and intact Light/Dark + RTL/LTR rules', () => {
  const css = fs.readFileSync(path.resolve('src/index.css'), 'utf8');
  const report = auditCssPerformance(css);

  assert.equal(report.reducedMotionBlockCount, 1, 'Expected exactly 1 consolidated prefers-reduced-motion block');
  assert.deepEqual(report.idleCardWillChangeSelectors, [], 'Expected 0 idle card will-change declarations');
  assert.deepEqual(report.nonCompositorKeyframeProps, [], 'Expected all @keyframes to animate compositor-safe properties only');
  assert.equal(report.hasLightThemeTokens, true);
  assert.equal(report.hasDarkThemeTokens, true);
  assert.equal(report.hasRtlFontRule, true);
  assert.equal(report.hasLtrFontRule, true);
  assert.equal(report.hasFlippedHeroReducedMotionRule, true, 'LTR flipped hero must preserve scaleX(-1) under reduced motion');
  assert.ok(css.includes('scrollbar-gutter: stable'), 'Desktop scrollbar-gutter stability rule should be present');
  assert.ok(
    css.includes('svg:not(.lucide)'),
    'SVG LTR coordinate override must exclude .lucide icons so logical start-*/end-* positioning works in RTL'
  );
});

test('src/ contains zero wildcard transition utility usages (all transitions target explicit properties)', () => {
  const disallowedClass = ['transition', 'all'].join('-');
  const disallowedRe = new RegExp(`\\b${disallowedClass}\\b`);
  const files = walkTsxFiles(path.resolve('src'));
  const offenders: string[] = [];
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    if (disallowedRe.test(content)) {
      offenders.push(path.relative(process.cwd(), file));
    }
  }
  assert.deepEqual(offenders, [], `Found unexpected ${disallowedClass} in: ${offenders.join(', ')}`);
});
