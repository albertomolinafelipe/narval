// Keep unstructured asks (ranges, currencies, etc.) as written rather than
// guessing at the amount. Only normalize whole euro amounts.
export function formatEuros(value?: number | string | null): string | null {
  if (typeof value === "string" && !/^\d+$/.test(value.trim()))
    return value.trim() || null;
  const amount = Number(value);
  if (!Number.isSafeInteger(amount)) return null;
  if (!amount || amount <= 0) return null;
  if (amount < 1_000) return `€${amount}`;

  const thousands = round(amount / 1_000);
  if (thousands < 1_000) return `€${thousands}K`;
  return `€${round(amount / 1_000_000)}M`;
}

/** One decimal at most: €1.5M reads, €1.4732M doesn't. */
function round(value: number): number {
  return Math.round(value * 10) / 10;
}
