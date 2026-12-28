export interface TotpFactor { id: string; status: string }

/** A verified factor always takes precedence over an incomplete setup. */
export function selectTotpFactor<T extends TotpFactor>(factors: T[]): T | null {
  return factors.find((factor) => factor.status === "verified") ??
    factors.find((factor) => factor.status === "unverified") ?? null;
}
