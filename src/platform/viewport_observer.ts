/**
 * Shared singleton IntersectionObserver registry (keyed by rootMargin) so
 * hundreds of deferred math formulas and educational sections share a single
 * browser observer instance with minimal memory and scheduling overhead.
 * Automatically flushes all waiting callbacks on `beforeprint`.
 */

type RevealCallback = () => void;

interface ObserverBucket {
  observer: IntersectionObserver;
  callbacks: WeakMap<Element, RevealCallback>;
  pendingElements: Set<Element>;
}

const buckets = new Map<string, ObserverBucket>();
let printListenerAttached = false;

function flushAllPendingForPrint(): void {
  for (const bucket of buckets.values()) {
    for (const el of Array.from(bucket.pendingElements)) {
      const cb = bucket.callbacks.get(el);
      bucket.callbacks.delete(el);
      bucket.pendingElements.delete(el);
      bucket.observer.unobserve(el);
      cb?.();
    }
  }
}

function ensurePrintListener(): void {
  if (printListenerAttached || typeof window === 'undefined') return;
  printListenerAttached = true;
  window.addEventListener('beforeprint', flushAllPendingForPrint);
}

function getBucket(rootMargin: string): ObserverBucket | null {
  if (typeof IntersectionObserver === 'undefined') return null;
  let bucket = buckets.get(rootMargin);
  if (bucket) return bucket;

  const callbacks = new WeakMap<Element, RevealCallback>();
  const pendingElements = new Set<Element>();

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const target = entry.target;
        const cb = callbacks.get(target);
        callbacks.delete(target);
        pendingElements.delete(target);
        observer.unobserve(target);
        cb?.();
      }
    },
    { rootMargin, threshold: 0.01 }
  );

  bucket = { observer, callbacks, pendingElements };
  buckets.set(rootMargin, bucket);
  ensurePrintListener();
  return bucket;
}

/**
 * Synchronously checks whether an element is already inside or within
 * `marginPx` of the current viewport so above-the-fold items never wait for an
 * asynchronous observer tick.
 */
export function isElementNearViewport(el: Element, marginPx = 350): boolean {
  if (typeof window === 'undefined' || typeof el.getBoundingClientRect !== 'function') {
    return true;
  }
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return false;
  const vh = window.innerHeight || 900;
  return rect.bottom >= -marginPx && rect.top <= vh + marginPx;
}

/**
 * Observes `el` until it comes within `rootMargin` of the viewport (or print
 * starts), then invokes `onReveal` once and unobserves automatically.
 * Returns a cleanup function for React `useEffect`.
 */
export function observeOnceNearViewport(
  el: Element,
  onReveal: RevealCallback,
  rootMargin = '400px 0px'
): () => void {
  const marginPx = Number.parseInt(rootMargin, 10) || 400;
  if (isElementNearViewport(el, marginPx)) {
    onReveal();
    return () => {};
  }

  const bucket = getBucket(rootMargin);
  if (!bucket) {
    onReveal();
    return () => {};
  }

  bucket.callbacks.set(el, onReveal);
  bucket.pendingElements.add(el);
  bucket.observer.observe(el);

  return () => {
    bucket.callbacks.delete(el);
    bucket.pendingElements.delete(el);
    bucket.observer.unobserve(el);
  };
}
