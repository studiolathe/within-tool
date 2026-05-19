import type { Params, PaletteKey } from "./types";
import type { Random } from "./random";
import { generateTints } from "@/lib/color";

/** Number of swatches in a generated tint ramp. */
export const TINT_COUNT = 6;

export const PALETTES: Record<Exclude<PaletteKey, "custom" | "tinted">, string[]> = {
  deStijl: ["#E63946", "#F2D43D", "#1D4ED8", "#111111", "#FFFFFF"],
  muted: ["#A33C3C", "#C9B458", "#3C5A8A", "#222222", "#EFE8DC"],
  monochrome: ["#111111", "#444444", "#888888", "#CCCCCC", "#FFFFFF"],
  pastel: ["#F4A6A6", "#F7E4A1", "#A6C8F4", "#222222", "#FFFFFF"],
  neonBoogie: ["#FF1F4F", "#FFE600", "#00B8FF", "#111111", "#FFFFFF"],
};

export function paletteColors(p: Params): string[] {
  if (p.palette === "custom") {
    return p.customPalette.length > 0 ? p.customPalette.slice() : PALETTES.deStijl.slice();
  }
  if (p.palette === "tinted") {
    return generateTints(p.tintBase, TINT_COUNT);
  }
  return (PALETTES[p.palette] || PALETTES.deStijl).slice();
}

export function fillablePool(p: Params): string[] {
  const all = paletteColors(p);
  const bg = (p.bgColor || "").toLowerCase();
  const filtered = all.filter((c) => c.toLowerCase() !== bg);
  return filtered.length ? filtered : all;
}

export function pickFill(rng: Random, p: Params, opts: { force?: boolean } = {}): string | null {
  if (!opts.force && !rng.bool(p.fillRatio)) return null;
  const pool = fillablePool(p);
  if (pool.length === 0) return null;
  const weights = p.colorWeights && p.colorWeights.length === pool.length ? p.colorWeights : null;
  if (!weights) return rng.choice(pool);
  let total = 0;
  for (const w of weights) total += Math.max(0, w);
  if (total <= 0) return rng.choice(pool);
  let r = rng.next() * total;
  for (let i = 0; i < pool.length; i++) {
    r -= Math.max(0, weights[i]);
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}
