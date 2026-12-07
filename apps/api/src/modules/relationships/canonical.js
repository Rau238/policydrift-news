export function canonical(a, b) {
  if (!a || !b) throw new Error('Both country codes required');
  const A = String(a).trim().toUpperCase();
  const B = String(b).trim().toUpperCase();
  if (A === B) throw new Error('Country codes must be distinct');
  return A < B ? [A, B] : [B, A];
}
