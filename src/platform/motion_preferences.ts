/**
 * Pure motion preference & RAF-coalesced pointer spotlight utilities (Phase 7).
 *
 * - Honors `prefers-reduced-motion: reduce` safely in browser and non-DOM runtimes.
 * - Coalesces high-frequency pointermove events (120-240Hz) into at most one
 *   `requestAnimationFrame` DOM read/write per element, preventing forced
 *   synchronous layout thrashing on card hover.
 * - Provides a deterministic static CSS performance auditor for unit tests.
 */

export interface MotionMediaMatcher {
  (query: string): { matches: boolean };
}

export function prefersReducedMotion(matchMediaFn?: MotionMediaMatcher): boolean {
  const matcher =
    matchMediaFn ??
    (typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? (q: string) => window.matchMedia(q)
      : undefined);
  if (!matcher) return false;
  try {
    return Boolean(matcher('(prefers-reduced-motion: reduce)').matches);
  } catch {
    return false;
  }
}

export interface SpotlightElementLike {
  getBoundingClientRect(): { left: number; top: number };
  style: {
    setProperty(name: string, value: string): void;
  };
}

export interface PointerMoveLike {
  pointerType: string;
  clientX: number;
  clientY: number;
  currentTarget: SpotlightElementLike;
}

export interface RafScheduler {
  requestAnimationFrame(cb: () => void): number;
  cancelAnimationFrame?(id: number): void;
}

interface PendingPoint {
  clientX: number;
  clientY: number;
  rafId: number;
}

/**
 * Creates a WeakMap-backed RAF-coalesced spotlight tracker so hovering cards
 * computes `getBoundingClientRect()` and updates `--ios-mx` / `--ios-my`
 * at most once per animation frame, and does zero work for touch/pen pointers
 * or when `prefers-reduced-motion: reduce` is enabled.
 */
export function createRafPointerSpotlightTracker(opts?: {
  scheduler?: RafScheduler;
  isReducedMotion?: () => boolean;
}): (e: PointerMoveLike) => void {
  const pending = new WeakMap<SpotlightElementLike, PendingPoint>();
  const isReducedMotion = opts?.isReducedMotion ?? (() => prefersReducedMotion());

  const getScheduler = (): RafScheduler | null => {
    if (opts?.scheduler) return opts.scheduler;
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      return {
        requestAnimationFrame: (cb) => window.requestAnimationFrame(cb),
        cancelAnimationFrame: (id) => window.cancelAnimationFrame(id),
      };
    }
    return null;
  };

  return (e: PointerMoveLike): void => {
    if (e.pointerType !== 'mouse') return;
    if (isReducedMotion()) return;

    const el = e.currentTarget;
    const existing = pending.get(el);
    if (existing) {
      existing.clientX = e.clientX;
      existing.clientY = e.clientY;
      return;
    }

    const scheduler = getScheduler();
    if (!scheduler) {
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--ios-mx', `${(e.clientX - rect.left).toFixed(1)}px`);
      el.style.setProperty('--ios-my', `${(e.clientY - rect.top).toFixed(1)}px`);
      return;
    }

    const entry: PendingPoint = {
      clientX: e.clientX,
      clientY: e.clientY,
      rafId: 0,
    };
    pending.set(el, entry);

    entry.rafId = scheduler.requestAnimationFrame(() => {
      pending.delete(el);
      const rect = el.getBoundingClientRect();
      el.style.setProperty('--ios-mx', `${(entry.clientX - rect.left).toFixed(1)}px`);
      el.style.setProperty('--ios-my', `${(entry.clientY - rect.top).toFixed(1)}px`);
    });
  };
}

export const scheduleIosCardSpotlight = createRafPointerSpotlightTracker();

export interface CssPerformanceAuditReport {
  reducedMotionBlockCount: number;
  willChangeCount: number;
  idleCardWillChangeSelectors: string[];
  nonCompositorKeyframeProps: string[];
  hasLightThemeTokens: boolean;
  hasDarkThemeTokens: boolean;
  hasRtlFontRule: boolean;
  hasLtrFontRule: boolean;
  hasFlippedHeroReducedMotionRule: boolean;
}

const COMPOSITOR_SAFE_KEYFRAME_PROPS = new Set([
  'transform',
  'opacity',
  'filter',
  'clip-path',
]);

const IDLE_CARD_SELECTORS = [
  '.ios-entry-card',
  '.ios-entry-card::after',
  '.ios-card-spotlight',
  '.ios-card-emblem-aura',
  '.faculty-card-sheen',
  '.ios-emblem-spring',
  '.studio-card-photo',
];

/**
 * Deterministic static auditor for `src/index.css` used in Phase 7 regression tests.
 */
export function auditCssPerformance(cssText: string): CssPerformanceAuditReport {
  const stripped = cssText.replace(/\/\*[\s\S]*?\*\//g, '');

  const reducedMotionMatches = stripped.match(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/g) || [];
  const willChangeMatches = stripped.match(/will-change\s*:/g) || [];

  const idleCardWillChangeSelectors: string[] = [];
  for (const sel of IDLE_CARD_SELECTORS) {
    const escaped = sel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const ruleRe = new RegExp(`(?:^|[}\\s])${escaped}\\s*\\{([^}]*)\\}`, 'g');
    let m: RegExpExecArray | null;
    while ((m = ruleRe.exec(stripped)) !== null) {
      if (/will-change\s*:\s*(?!auto\b)/.test(m[1])) {
        idleCardWillChangeSelectors.push(sel);
      }
    }
  }

  const nonCompositorKeyframeProps: string[] = [];
  const keyframeRe = /@keyframes\s+([a-zA-Z0-9_-]+)\s*\{((?:[^{}]|\{[^{}]*\})*)\}/g;
  let kf: RegExpExecArray | null;
  while ((kf = keyframeRe.exec(stripped)) !== null) {
    const kfName = kf[1];
    const body = kf[2];
    const stepRe = /\{([^}]*)\}/g;
    let step: RegExpExecArray | null;
    while ((step = stepRe.exec(body)) !== null) {
      const decls = step[1].split(';');
      for (const rawDecl of decls) {
        const colon = rawDecl.indexOf(':');
        if (colon === -1) continue;
        const prop = rawDecl.slice(0, colon).trim().toLowerCase();
        if (prop && !COMPOSITOR_SAFE_KEYFRAME_PROPS.has(prop)) {
          nonCompositorKeyframeProps.push(`${kfName}:${prop}`);
        }
      }
    }
  }

  const reducedBlockIdx = stripped.lastIndexOf('@media (prefers-reduced-motion: reduce)');
  const reducedTail = reducedBlockIdx >= 0 ? stripped.slice(reducedBlockIdx) : '';

  return {
    reducedMotionBlockCount: reducedMotionMatches.length,
    willChangeCount: willChangeMatches.length,
    idleCardWillChangeSelectors,
    nonCompositorKeyframeProps,
    hasLightThemeTokens: /:root\s*\{[\s\S]*--surface-canvas\s*:/.test(stripped),
    hasDarkThemeTokens: /\.dark\s*\{[\s\S]*--surface-canvas\s*:/.test(stripped),
    hasRtlFontRule: /\[dir="rtl"\]\s*\{[\s\S]*font-family\s*:/.test(stripped),
    hasLtrFontRule: /\[dir="ltr"\]\s*\{[\s\S]*font-family\s*:/.test(stripped),
    hasFlippedHeroReducedMotionRule: /\.hero-cinematic-drift-flip[\s\S]*scaleX\(-1\)/.test(reducedTail),
  };
}
