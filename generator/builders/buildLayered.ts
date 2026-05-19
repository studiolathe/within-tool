import type { Params, Composition, Cell, ShapeKind } from "../types";
import { Random } from "../random";
import { paletteColors } from "../palettes";

/**
 * Layered mode — clusters of overlapping translucent shapes (rounded rects,
 * circles, capsules). Shapes are NOT tiled; they overlap freely and the
 * renderer blends them with transparency.
 */
export function buildLayered(p: Params, rng: Random): Composition {
  const pad = p.padding;
  const innerW = Math.max(1, p.width - pad * 2);
  const innerH = Math.max(1, p.height - pad * 2);
  const colors = paletteColors(p);
  const cells: Cell[] = [];

  const clusters = Math.max(1, p.layerClusters);
  const total = p.layerCount;
  const perCluster = Math.max(1, Math.ceil(total / clusters));
  const minS = Math.min(p.layerSizeMin, p.layerSizeMax);
  const maxS = Math.max(p.layerSizeMin, p.layerSizeMax);

  let idx = 0;
  for (let c = 0; c < clusters && idx < total; c++) {
    const ccx = pad + rng.range(0.12, 0.88) * innerW;
    const ccy = pad + rng.range(0.16, 0.84) * innerH;
    const clusterColor = rng.choice(colors);
    const spread = rng.range(0.55, 1.25) * ((minS + maxS) / 2);

    for (let s = 0; s < perCluster && idx < total; s++) {
      const size = rng.range(minS, maxS);
      const roll = rng.next();
      let kind: ShapeKind;
      if (roll < 0.46) kind = "circle";
      else if (roll < 0.76) kind = "capsule";
      else kind = "rect";

      let w: number;
      let h: number;
      let cr01 = 0;
      if (kind === "circle") {
        w = size;
        h = size;
      } else if (kind === "capsule") {
        const elong = rng.range(1.7, 3.3);
        if (rng.bool()) {
          w = size;
          h = size / elong;
        } else {
          w = size / elong;
          h = size;
        }
      } else {
        w = size;
        h = size * rng.range(0.55, 1.4);
        cr01 = rng.range(0.25, 1);
      }

      const cx = ccx + rng.range(-spread, spread);
      const cy = ccy + rng.range(-spread, spread);
      const fill = rng.bool(0.7) ? clusterColor : rng.choice(colors);

      cells.push({
        id: `l-${idx}`,
        x: cx - w / 2,
        y: cy - h / 2,
        w,
        h,
        fill,
        shapeKind: kind,
        cornerRadius01: cr01,
        seq: idx,
      });
      idx++;
    }
  }

  return {
    seed: p.seed,
    width: p.width,
    height: p.height,
    background: p.bgColor,
    cells,
    meta: { mode: "layered" },
  };
}
