import type { Params, Composition, Cell } from "../types";
import { Random } from "../random";
import { pickFill } from "../palettes";

export function buildPlanes(p: Params, rng: Random): Composition {
  const cells: Cell[] = [];
  const minS = Math.min(p.planeSizeMin, p.planeSizeMax);
  const maxS = Math.max(p.planeSizeMin, p.planeSizeMax);
  for (let i = 0; i < p.planeCount; i++) {
    const w = rng.range(minS, maxS);
    const h = rng.range(minS, maxS);
    const x = rng.range(p.padding, Math.max(p.padding, p.width - p.padding - w));
    const y = rng.range(p.padding, Math.max(p.padding, p.height - p.padding - h));
    const fill = pickFill(rng, p, { force: true });
    const rotation = p.planeRotation > 0 ? rng.range(-p.planeRotation, p.planeRotation) : 0;
    cells.push({ id: `p-${i}`, x, y, w, h, fill, rotation });
  }
  return { seed: p.seed, width: p.width, height: p.height, background: p.bgColor, cells, meta: { mode: "planes" } };
}
