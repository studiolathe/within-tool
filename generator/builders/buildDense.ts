import type { Params, Composition, Cell } from "../types";
import { Random } from "../random";
import { recursiveBinarySplit, flattenLeaves } from "../algorithms/binarySplit";
import { gridMerge } from "../algorithms/gridMerge";
import { pickFill } from "../palettes";
import { innerRect } from "./buildClassic";

export function buildDense(p: Params, rng: Random): Composition {
  const inner = innerRect(p);
  const denseP: Params = {
    ...p,
    minCellSize: Math.max(8, Math.floor(p.minCellSize / 3)),
    maxDepth: Math.min(12, p.maxDepth + 3),
  };
  if (denseP.algorithm === "gridMerge") {
    const raw = gridMerge(inner, denseP, rng, {
      cellTarget: Math.max(denseP.minCellSize, Math.min(inner.w, inner.h) / 12),
      mergeIters: 18,
    });
    const cells: Cell[] = raw.map((c) => ({ ...c, fill: pickFill(rng, denseP) }));
    return { seed: p.seed, width: p.width, height: p.height, background: p.bgColor, cells, meta: { mode: "dense" } };
  }
  const tree = recursiveBinarySplit(inner, denseP, rng);
  const leaves = flattenLeaves(tree);
  const cells: Cell[] = leaves.map((leaf) => ({
    id: leaf.id,
    x: leaf.rect.x,
    y: leaf.rect.y,
    w: leaf.rect.w,
    h: leaf.rect.h,
    depth: leaf.depth,
    fill: pickFill(rng, denseP),
  }));
  return { seed: p.seed, width: p.width, height: p.height, background: p.bgColor, cells, tree, meta: { mode: "dense" } };
}
