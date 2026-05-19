import type { Params, Composition, Cell, Rect } from "../types";
import { Random } from "../random";
import { recursiveBinarySplit, flattenLeaves } from "../algorithms/binarySplit";
import { gridMerge } from "../algorithms/gridMerge";
import { pickFill } from "../palettes";

export function innerRect(p: Params): Rect {
  return { x: p.padding, y: p.padding, w: p.width - p.padding * 2, h: p.height - p.padding * 2 };
}

export function buildClassic(p: Params, rng: Random): Composition {
  const inner = innerRect(p);
  if (p.algorithm === "gridMerge") {
    const raw = gridMerge(inner, p, rng, {
      cellTarget: Math.max(p.minCellSize, Math.min(inner.w, inner.h) / 5),
      mergeIters: 8,
    });
    const cells: Cell[] = raw.map((c) => ({ ...c, fill: pickFill(rng, p) }));
    return { seed: p.seed, width: p.width, height: p.height, background: p.bgColor, cells, meta: { mode: "classic" } };
  }
  const tree = recursiveBinarySplit(inner, p, rng);
  const leaves = flattenLeaves(tree);
  const cells: Cell[] = leaves.map((leaf) => ({
    id: leaf.id,
    x: leaf.rect.x,
    y: leaf.rect.y,
    w: leaf.rect.w,
    h: leaf.rect.h,
    depth: leaf.depth,
    fill: pickFill(rng, p),
  }));
  for (const leaf of leaves) {
    leaf.cell = cells.find((c) => c.id === leaf.id);
  }
  return { seed: p.seed, width: p.width, height: p.height, background: p.bgColor, cells, tree, meta: { mode: "classic" } };
}
