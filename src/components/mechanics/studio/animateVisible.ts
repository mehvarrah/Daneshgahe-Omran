// One clock for the study plates, parameter sweeps and the module player.
// A hidden tab, a collapsed lesson or a scrolled-away stage consumes no frames.
export function animateVisible(element: Element | null, tick: (seconds: number) => boolean | void, fps = 30) {
  let raf = 0,
    previous = 0,
    visible = typeof IntersectionObserver === 'undefined' || !element,
    done = false;
  const step = (now: number) => {
    if (!previous) previous = now;
    const dt = now - previous;
    if (dt >= 1000 / fps - 1) {
      previous = now;
      if (tick(Math.min(0.1, dt / 1000)) === false) {
        done = true;
        return;
      }
    }
    raf = requestAnimationFrame(step);
  };
  const schedule = () => {
    cancelAnimationFrame(raf);
    previous = 0;
    if (!done && visible && !document.hidden) raf = requestAnimationFrame(step);
  };
  const observer = visible
    ? null
    : new IntersectionObserver((entries) => {
        visible = entries[entries.length - 1].isIntersecting;
        schedule();
      });
  if (element) observer?.observe(element);
  document.addEventListener('visibilitychange', schedule);
  schedule();
  return () => {
    done = true;
    cancelAnimationFrame(raf);
    observer?.disconnect();
    document.removeEventListener('visibilitychange', schedule);
  };
}
