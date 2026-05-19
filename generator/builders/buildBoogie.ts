import type { Params, Composition, Cell } from "../types";
import { Random } from "../random";
import { gridMerge } from "../algorithms/gridMerge";
import { pickFill } from "../palettes";
import { innerRect } from "./buildClassic";

export function buildBoogie(p: Params, rng: Random): Composition {
  const inner = innerRect(p);
  const cellTarget = Math.max(20, Math.min(inner.w, inner.h) / p.boogieDensity);
  const raw = gridMerge(inner, p, rng, {
    cellTarget,
    mergeIters: Math.floor(p.boogieDensity * 0.5),
  });
  const denseP: Params = { ...p, fillRatio: Math.max(0.6, p.fillRatio) };
  const cells: Cell[] = raw.map((c) => ({ ...c, fill: pickFill(rng, denseP) }));
  return { seed: p.seed, width: p.width, height: p.height, background: p.bgColor, cells, meta: { mode: "boogie" } };
}
