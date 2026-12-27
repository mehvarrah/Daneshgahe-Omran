import { detectSoftwareWebGL } from '../webgl/webgl_detect';
import { prefersReducedMotion } from '../webgl/motion_preferences';

export interface LiquidGlassRuntimeSignals {
  hasDom: boolean;
  isReducedMotion: boolean;
  isSoftwareWebGL: boolean;
  viewportWidth: number;
  deviceMemoryGb?: number | null;
  saveData?: boolean;
}

/**
 * Pure capability gate deciding whether real WebGL2 Liquid Glass refraction
 * (from bilalgursen/liquid-glass) should activate on a focal surface, or whether
 * to stay on the lightweight high-contrast CSS Frosted Liquid Glass surface.
 *
 * Keeps mobile devices, low-memory hardware, Save-Data connections, software WebGL
 * (SwiftShader/llvmpipe), SSR, and prefers-reduced-motion users fast and jank-free.
 */
export function shouldEnableWebGLGlass(signals: LiquidGlassRuntimeSignals): boolean {
  if (!signals.hasDom) return false;
  if (signals.isReducedMotion) return false;
  if (signals.isSoftwareWebGL) return false;
  if (signals.saveData) return false;
  if (signals.viewportWidth < 768) return false;
  if (typeof signals.deviceMemoryGb === 'number' && signals.deviceMemoryGb > 0 && signals.deviceMemoryGb < 4) {
    return false;
  }
  return true;
}

export function detectLiquidGlassWebGLEligibility(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { saveData?: boolean };
  };
  return shouldEnableWebGLGlass({
    hasDom: true,
    isReducedMotion: prefersReducedMotion(),
    isSoftwareWebGL: detectSoftwareWebGL(),
    viewportWidth: window.innerWidth,
    deviceMemoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
    saveData: Boolean(nav.connection?.saveData),
  });
}

/**
 * Hard cap on simultaneous WebGL2/DOM-snapshot Liquid Glass surfaces on any single
 * page. Each WebGL2 GlassView allocates multiple Canvas2D/GPU textures and runs
 * dom-snapshot redraws on theme switches, so bounding active instances keeps
 * desktop GPU VRAM and theme-toggle latency strictly predictable.
 */
export const MAX_CONCURRENT_WEBGL_GLASS_SURFACES = 6;

export interface WebGLGlassBudget {
  acquire: () => boolean;
  release: () => void;
  activeCount: () => number;
  reset: () => void;
}

export function createWebGLGlassBudget(
  maxSurfaces: number = MAX_CONCURRENT_WEBGL_GLASS_SURFACES
): WebGLGlassBudget {
  const limit = Math.max(0, Math.floor(maxSurfaces));
  let active = 0;
  return {
    acquire() {
      if (active >= limit) return false;
      active += 1;
      return true;
    },
    release() {
      if (active > 0) active -= 1;
    },
    activeCount() {
      return active;
    },
    reset() {
      active = 0;
    },
  };
}

const globalWebGLGlassBudget = createWebGLGlassBudget(MAX_CONCURRENT_WEBGL_GLASS_SURFACES);

export function acquireWebGLGlassSlot(): boolean {
  return globalWebGLGlassBudget.acquire();
}

export function releaseWebGLGlassSlot(): void {
  globalWebGLGlassBudget.release();
}

export function getActiveWebGLGlassCount(): number {
  return globalWebGLGlassBudget.activeCount();
}

/**
 * Shared singleton MutationObserver for `<html class="dark">` changes.
 * Avoids attaching separate MutationObservers across every canvas/audio widget.
 */
type DarkModeListener = (isDark: boolean) => void;
const darkModeListeners = new Set<DarkModeListener>();
let darkModeObserver: MutationObserver | null = null;
let cachedDarkState = false;

export function readDocumentDarkMode(): boolean {
  if (typeof document === 'undefined') return false;
  return document.documentElement.classList.contains('dark');
}

export function subscribeDocumentDarkMode(listener: DarkModeListener): () => void {
  if (typeof document === 'undefined') return () => {};
  darkModeListeners.add(listener);
  if (!darkModeObserver && typeof MutationObserver !== 'undefined') {
    cachedDarkState = readDocumentDarkMode();
    darkModeObserver = new MutationObserver(() => {
      const next = readDocumentDarkMode();
      if (next === cachedDarkState) return;
      cachedDarkState = next;
      darkModeListeners.forEach((cb) => cb(next));
    });
    darkModeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
  }
  return () => {
    darkModeListeners.delete(listener);
    if (darkModeListeners.size === 0 && darkModeObserver) {
      darkModeObserver.disconnect();
      darkModeObserver = null;
    }
  };
}

/**
 * Tracks whether the user has interacted with the page so WebGL2 Liquid Glass
 * refraction never activates passively during initial page load / LCP / TBT
 * measurement windows (eliminating passive forced reflows and eager WebGL chunk
 * downloads on first paint).
 */
let hasUserInteractedForGlass = false;
const interactionGlassListeners = new Set<() => void>();
let interactionListenersAttached = false;

function handleFirstGlassInteraction(): void {
  if (hasUserInteractedForGlass) return;
  hasUserInteractedForGlass = true;
  if (typeof window !== 'undefined') {
    for (const evt of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'] as const) {
      window.removeEventListener(evt, handleFirstGlassInteraction, true);
    }
  }
  const pending = Array.from(interactionGlassListeners);
  interactionGlassListeners.clear();
  for (const cb of pending) cb();
}

function subscribeFirstGlassInteraction(cb: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  if (hasUserInteractedForGlass) {
    cb();
    return () => {};
  }
  interactionGlassListeners.add(cb);
  if (!interactionListenersAttached) {
    interactionListenersAttached = true;
    for (const evt of ['pointerdown', 'pointermove', 'wheel', 'keydown', 'touchstart'] as const) {
      window.addEventListener(evt, handleFirstGlassInteraction, {
        capture: true,
        passive: true,
      });
    }
  }
  return () => {
    interactionGlassListeners.delete(cb);
  };
}

/**
 * Defers WebGL2 Liquid Glass chunk loading and DOM-snapshot refraction until
 * after the first real user interaction and an idle frame so first load incurs
 * zero forced reflows and zero eager WebGL chunk downloads on the critical path.
 */
export function scheduleIdleWebGLGlassActivation(
  onActivate: () => void,
  delayMs = 150
): () => void {
  if (typeof window === 'undefined') return () => {};
  let cancelled = false;
  let idleId: number | null = null;
  let timerId: number | null = null;

  const scheduleIdle = () => {
    if (cancelled) return;
    const run = () => {
      if (cancelled) return;
      if ('requestIdleCallback' in window) {
        idleId = (
          window as unknown as {
            requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number;
          }
        ).requestIdleCallback(
          () => {
            if (!cancelled) onActivate();
          },
          { timeout: 1500 }
        );
      } else {
        onActivate();
      }
    };
    timerId = window.setTimeout(run, delayMs);
  };

  const unsubscribeInteraction = subscribeFirstGlassInteraction(scheduleIdle);

  return () => {
    cancelled = true;
    unsubscribeInteraction();
    if (timerId !== null) window.clearTimeout(timerId);
    if (idleId !== null && 'cancelIdleCallback' in window) {
      (window as unknown as { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(idleId);
    }
  };
}
