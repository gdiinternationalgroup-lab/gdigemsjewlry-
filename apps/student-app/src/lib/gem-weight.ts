/** Exact decimal conversion for user-entered weights; never infer weight from a photo. */
export function convertGemWeight(input: string, unit: "g" | "ct"): string | null {
  const value = input.trim();
  if (!/^\d{1,6}(?:\.\d{1,6})?$/.test(value)) return null;
  const [whole, fractional = ""] = value.split(".");
  const micros = BigInt(whole) * 1_000_000n + BigInt(fractional.padEnd(6, "0"));
  if (micros === 0n) return null;
  // Tenths of a micro-unit allow ct → g division by five without rounding.
  const outputUnits = unit === "g" ? micros * 50n : micros * 2n;
  const integer = outputUnits / 10_000_000n;
  const decimal = (outputUnits % 10_000_000n).toString().padStart(7, "0").replace(/0+$/, "");
  return decimal ? `${integer}.${decimal}` : `${integer}`;
}
