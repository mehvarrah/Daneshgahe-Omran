// Binder content Pb is percent by total mixture mass, not by aggregate mass.
export function mixtureVoids(Gmb: number, Gmm: number, Gsb: number, Pb: number) {
  const Va = 100 * (1 - Gmb / Gmm);
  const VMA = 100 - (Gmb * (100 - Pb)) / Gsb;
  const VFA = VMA > 0 ? 100 * ((VMA - Va) / VMA) : 0;
  return { Va, VMA, VFA };
}
