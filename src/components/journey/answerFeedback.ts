// Some browsers expose vibration but deny access inside embedded pages.
export function answerFeedback(correct: boolean) {
  if (!navigator.vibrate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (navigator.userActivation?.hasBeenActive === false) return;
  try { navigator.vibrate(correct ? 24 : [25, 55, 25]); } catch { /* Visual feedback remains available. */ }
}
