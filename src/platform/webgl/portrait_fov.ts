/** Keep the horizontal field of view of the reference viewport on narrower screens. */
export function portraitFov(degrees: number, aspect: number, referenceAspect: number) {
  if (aspect >= referenceAspect || !(aspect > 0)) return degrees;
  return (Math.atan((Math.tan((degrees * Math.PI) / 360) * referenceAspect) / aspect) * 360) / Math.PI;
}
