import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { detectSoftwareWebGL } from './webgl_detect';

export { detectSoftwareWebGL };

/**
 * Compute a device-adaptive pixel ratio to avoid unnecessary fragment fill-rate
 * on high-DPR mobile screens and software WebGL rasterizers.
 */
export function getAdaptivePixelRatio(
  isSoftwareGl: boolean,
  devicePixelRatio?: number,
  viewportWidth?: number
): number {
  if (isSoftwareGl) return 1;
  const dpr = Math.max(
    1,
    devicePixelRatio ?? (typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1)
  );
  const width =
    viewportWidth ?? (typeof window !== 'undefined' ? window.innerWidth || 1280 : 1280);
  const cap = width < 768 ? 1.5 : 2;
  return Math.min(dpr, cap);
}

/**
 * Pure helper combining viewport intersection and document visibility state.
 */
export function computeVisibilityState(inViewport: boolean, documentHidden: boolean): boolean {
  return inViewport && !documentHidden;
}

export interface StudioEnvironmentHandle {
  texture: THREE.Texture;
  dispose: () => void;
}

/**
 * Generate a PMREM studio environment texture from RoomEnvironment and
 * immediately dispose the temporary RoomEnvironment meshes/materials and
 * PMREMGenerator so zero transient GPU resources are leaked.
 */
export function createStudioEnvironment(
  renderer: THREE.WebGLRenderer,
  sigma = 0.04
): StudioEnvironmentHandle {
  const pmrem = new THREE.PMREMGenerator(renderer);
  const roomEnv = new RoomEnvironment();
  const renderTarget = pmrem.fromScene(roomEnv, sigma);
  roomEnv.dispose();
  pmrem.dispose();
  return {
    texture: renderTarget.texture,
    dispose: () => {
      renderTarget.dispose();
    },
  };
}

/**
 * Tag shared materials so intermediate stage rebuilds preserve them while
 * final unmount cleanup (`includeShared: true`) disposes them cleanly.
 */
export function markSharedMaterials(
  ...materials: Array<{ userData?: Record<string, unknown> } | null | undefined>
): void {
  for (const mat of materials) {
    if (!mat) continue;
    mat.userData = { ...(mat.userData || {}), shared: true };
  }
}

const MATERIAL_TEXTURE_SLOTS = [
  'map',
  'alphaMap',
  'aoMap',
  'bumpMap',
  'displacementMap',
  'emissiveMap',
  'envMap',
  'lightMap',
  'metalnessMap',
  'normalMap',
  'roughnessMap',
  'specularMap',
] as const;

interface DisposableResource {
  dispose: () => void;
  userData?: Record<string, unknown>;
}

interface TraversableNode {
  traverse: (callback: (obj: unknown) => void) => void;
}

export interface DisposeThreeTreeOptions {
  includeShared?: boolean;
  excludeTextures?: Set<unknown>;
}

/**
 * Safely dispose all unique geometries, materials, and material texture maps
 * under a Three.js Object3D subtree without double-disposal.
 */
export function disposeThreeTree(
  root: TraversableNode,
  options: DisposeThreeTreeOptions = {}
): void {
  const { includeShared = false, excludeTextures } = options;
  const geos = new Set<DisposableResource>();
  const mats = new Set<DisposableResource>();
  const textures = new Set<DisposableResource>();

  root.traverse((obj) => {
    const meshLike = obj as {
      geometry?: DisposableResource;
      material?: DisposableResource | DisposableResource[];
    };

    if (
      meshLike.geometry &&
      typeof meshLike.geometry.dispose === 'function' &&
      (includeShared || !meshLike.geometry.userData?.shared)
    ) {
      geos.add(meshLike.geometry);
    }

    if (meshLike.material) {
      const list = Array.isArray(meshLike.material) ? meshLike.material : [meshLike.material];
      for (const mat of list) {
        if (!mat || typeof mat.dispose !== 'function') continue;
        if (!includeShared && mat.userData?.shared) continue;
        mats.add(mat);

        const matRecord = mat as unknown as Record<string, unknown>;
        for (const slot of MATERIAL_TEXTURE_SLOTS) {
          const tex = matRecord[slot] as DisposableResource | undefined;
          if (!tex || typeof tex.dispose !== 'function') continue;
          if (excludeTextures?.has(tex)) continue;
          if (!includeShared && tex.userData?.shared) continue;
          textures.add(tex);
        }
      }
    }
  });

  geos.forEach((g) => g.dispose());
  textures.forEach((t) => t.dispose());
  mats.forEach((m) => m.dispose());
}

export interface ViewportVisibilityController {
  isVisible: () => boolean;
  dispose: () => void;
}

/**
 * Observe both viewport intersection (IntersectionObserver) and browser tab
 * visibility (`visibilitychange`) so WebGL render loops automatically pause
 * when scrolled off-screen or backgrounded, and resume cleanly when visible.
 */
export function createViewportVisibilityController(
  element: Element,
  onChange: (visible: boolean) => void,
  rootMargin = '120px'
): ViewportVisibilityController {
  let inViewport = true;
  if (typeof window !== 'undefined' && typeof element.getBoundingClientRect === 'function') {
    const rect = element.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      const margin = 120;
      const vh = window.innerHeight || 900;
      const vw = window.innerWidth || 1440;
      inViewport =
        rect.bottom >= -margin &&
        rect.top <= vh + margin &&
        rect.right >= -margin &&
        rect.left <= vw + margin;
    }
  }

  let docHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
  let lastEffective = computeVisibilityState(inViewport, docHidden);

  const notifyIfChanged = () => {
    const next = computeVisibilityState(inViewport, docHidden);
    if (next !== lastEffective) {
      lastEffective = next;
      onChange(next);
    }
  };

  let observer: IntersectionObserver | null = null;
  if (typeof IntersectionObserver !== 'undefined') {
    observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        inViewport = entry.isIntersecting;
        notifyIfChanged();
      },
      { threshold: 0.01, rootMargin }
    );
    observer.observe(element);
  }

  const onVisibilityChange = () => {
    docHidden = typeof document !== 'undefined' ? Boolean(document.hidden) : false;
    notifyIfChanged();
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', onVisibilityChange);
  }

  return {
    isVisible: () => lastEffective,
    dispose: () => {
      observer?.disconnect();
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', onVisibilityChange);
      }
    },
  };
}

export interface WebGLFrameScheduler {
  schedule: (cb: () => void) => void;
  cancel: () => void;
  isPending: () => boolean;
}

/**
 * Unified frame scheduler for hardware GPU (requestAnimationFrame) and
 * software WebGL (fenceSync + 80ms pacing), with deterministic cancellation
 * and WebGLSync cleanup on pause or unmount.
 */
export function createWebGLFrameScheduler(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
  softwareDelayMs = 80
): WebGLFrameScheduler {
  let rafId = 0;
  let timerId = 0;
  let pending = false;
  let activeSync: WebGLSync | null = null;
  let activeGl: WebGL2RenderingContext | null = null;

  const clearPendingSync = () => {
    if (activeSync && activeGl) {
      try {
        activeGl.deleteSync(activeSync);
      } catch {
        // Ignore if context was already lost
      }
    }
    activeSync = null;
    activeGl = null;
  };

  const cancel = () => {
    pending = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (timerId) {
      window.clearTimeout(timerId);
      timerId = 0;
    }
    clearPendingSync();
  };

  const schedule = (cb: () => void) => {
    if (pending) return;
    pending = true;

    if (!isSoftwareGl) {
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        pending = false;
        cb();
      });
      return;
    }

    const gl = renderer.getContext() as WebGL2RenderingContext | null;
    if (!gl || typeof gl.fenceSync !== 'function') {
      timerId = window.setTimeout(() => {
        timerId = 0;
        pending = false;
        cb();
      }, softwareDelayMs);
      return;
    }

    let sync: WebGLSync | null = null;
    try {
      sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    } catch {
      sync = null;
    }

    if (!sync) {
      timerId = window.setTimeout(() => {
        timerId = 0;
        pending = false;
        cb();
      }, softwareDelayMs);
      return;
    }

    activeSync = sync;
    activeGl = gl;
    gl.flush();

    const poll = () => {
      timerId = 0;
      if (!pending || activeSync !== sync) {
        return;
      }
      let status: number;
      try {
        status = gl.getSyncParameter(sync, gl.SYNC_STATUS);
      } catch {
        status = gl.SIGNALED;
      }
      if (status === gl.UNSIGNALED) {
        timerId = window.setTimeout(poll, 5);
      } else {
        clearPendingSync();
        timerId = window.setTimeout(() => {
          timerId = 0;
          if (!pending) return;
          pending = false;
          cb();
        }, softwareDelayMs);
      }
    };

    timerId = window.setTimeout(poll, 5);
  };

  return {
    schedule,
    cancel,
    isPending: () => pending,
  };
}

export interface UiProgressThrottler {
  shouldEmit: (nextValue: number, nowMs: number, force?: boolean) => boolean;
  reset: (value?: number) => void;
}

/**
 * Pure throttler for syncing continuous 60fps WebGL animation progress to React
 * UI state (~15Hz by default) without sacrificing visual smoothness or
 * responsiveness on loop wrap-around / slider scrubs.
 */
export function createUiProgressThrottler(
  minIntervalMs = 66,
  jumpDeltaThreshold = 0.04
): UiProgressThrottler {
  let lastEmitTime = -Infinity;
  let lastEmitValue = Number.NaN;

  return {
    shouldEmit(nextValue: number, nowMs: number, force = false): boolean {
      if (force || Number.isNaN(lastEmitValue)) {
        lastEmitTime = nowMs;
        lastEmitValue = nextValue;
        return true;
      }
      const delta = Math.abs(nextValue - lastEmitValue);
      if (delta >= jumpDeltaThreshold) {
        lastEmitTime = nowMs;
        lastEmitValue = nextValue;
        return true;
      }
      if (nowMs - lastEmitTime >= minIntervalMs && delta >= 0.0005) {
        lastEmitTime = nowMs;
        lastEmitValue = nextValue;
        return true;
      }
      return false;
    },
    reset(value?: number): void {
      lastEmitTime = -Infinity;
      lastEmitValue = typeof value === 'number' ? value : Number.NaN;
    },
  };
}

export interface CanvasStyleLike {
  style: {
    cursor: string;
    touchAction: string;
  };
}

/**
 * Configure an interactive Three.js canvas so touch orbit/pan gestures never
 * hijack page scrolling and desktop users get a clear grab cursor.
 */
export function configureInteractiveWebGLCanvas(
  canvas: CanvasStyleLike,
  cursor = 'grab'
): void {
  canvas.style.cursor = cursor;
  canvas.style.touchAction = 'none';
}

export interface ResizeObserverViewportOptions {
  minWidth?: number;
  minHeight?: number;
  fallbackWidth?: number;
  fallbackHeight?: number;
}

/**
 * Observe container resizes via ResizeObserver + window resize fallback so
 * WebGL viewports stay crisp inside collapsible sidebars, split panes, and
 * tabs without layout thrashing.
 */
export function attachViewportResizeObserver(
  element: Element,
  onResize: (width: number, height: number) => void,
  options: ResizeObserverViewportOptions = {}
): () => void {
  const minWidth = options.minWidth ?? 260;
  const minHeight = options.minHeight ?? 200;
  const fallbackWidth = options.fallbackWidth ?? minWidth;
  const fallbackHeight = options.fallbackHeight ?? minHeight;

  let lastW = -1;
  let lastH = -1;

  const handleResize = () => {
    const rawW = (element as HTMLElement).clientWidth || 0;
    const rawH = (element as HTMLElement).clientHeight || 0;
    const w = Math.max(minWidth, rawW || fallbackWidth);
    const h = Math.max(minHeight, rawH || fallbackHeight);
    if (w === lastW && h === lastH) return;
    lastW = w;
    lastH = h;
    onResize(w, h);
  };

  let observer: ResizeObserver | null = null;
  if (typeof ResizeObserver !== 'undefined') {
    observer = new ResizeObserver(handleResize);
    observer.observe(element);
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('resize', handleResize);
  }

  return () => {
    observer?.disconnect();
    if (typeof window !== 'undefined') {
      window.removeEventListener('resize', handleResize);
    }
  };
}

export interface DisposableRendererLike {
  renderLists?: { dispose: () => void };
  dispose: () => void;
  forceContextLoss?: () => void;
  domElement?: { remove?: () => void; width?: number; height?: number };
}

/**
 * Fully tear down a Three.js WebGLRenderer: release cached renderLists,
 * dispose GPU state, explicitly release the WebGL context, zero the canvas
 * backing store, and detach the canvas element from the DOM.
 */
export function disposeWebGLRenderer(
  renderer: DisposableRendererLike | null | undefined,
  removeElement = true
): void {
  if (!renderer) return;
  renderer.renderLists?.dispose();
  renderer.dispose();
  try {
    renderer.forceContextLoss?.();
  } catch {
    // Ignore if context was already lost or unavailable in headless tests
  }
  if (removeElement) {
    const canvas = renderer.domElement;
    if (canvas) {
      if (typeof canvas.width === 'number') canvas.width = 0;
      if (typeof canvas.height === 'number') canvas.height = 0;
      canvas.remove?.();
    }
  }
}

