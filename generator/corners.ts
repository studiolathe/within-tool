import type { Cell, Params } from "./types";
import type { Random } from "./random";

/**
 * Decide, per cell, whether it should be rounded (true) or sharp (false),
 * for the `mixed` corner shape. Returns a boolean array aligned to `cells`.
 */
function decideRounded(cells: Cell[], params: Params, rng: Random): boolean[] {
  const n = cells.length;
  const out = new Array<boolean>(n).fill(false);
  if (n === 0) return out;

  switch (params.mixStrategy) {
    case "random": {
      for (let i = 0; i < n; i++) out[i] = rng.bool(params.roundRatio);
      return out;
    }
    case "size": {
      // Largest `roundRatio` fraction of cells (by area) are rounded.
      const order = cells
        .map((c, i) => ({ i, area: c.w * c.h }))
        .sort((a, b) => b.area - a.area);
      const cut = Math.round(n * params.roundRatio);
      for (let k = 0; k < cut; k++) out[order[k].i] = true;
      return out;
    }
    case "depth": {
      const hasDepth = cells.some((c) => c.depth != null);
      if (hasDepth) {
        // Binary-split compositions: even subdivision depth rounds, odd stays sharp.
        for (let i = 0; i < n; i++) out[i] = ((cells[i].depth ?? 0) % 2) === 0;
      } else {
        // Grid / boogie / planes have no subdivision tree — alternate by
        // area rank so the strategy still produces a visible split.
        const order = cells
          .map((c, i) => ({ i, area: c.w * c.h }))
          .sort((a, b) => b.area - a.area);
        for (let rank = 0; rank < order.length; rank++) {
          out[order[rank].i] = rank % 2 === 0;
        }
      }
      return out;
    }
    case "region": {
      for (let i = 0; i < n; i++) {
        const c = cells[i];
        const cx = c.x + c.w / 2;
        const cy = c.y + c.h / 2;
        if (params.regionPattern === "halves") {
          out[i] = cx < params.width / 2;
        } else if (params.regionPattern === "radial") {
          const dx = (cx - params.width / 2) / (params.width / 2);
          const dy = (cy - params.height / 2) / (params.height / 2);
          const dist = Math.min(1, Math.hypot(dx, dy));
          out[i] = dist < params.roundRatio;
        } else {
          // checker — quantise the canvas into a 6x6 grid and alternate.
          const gx = Math.floor((cx / params.width) * 6);
          const gy = Math.floor((cy / params.height) * 6);
          out[i] = (gx + gy) % 2 === 0;
        }
      }
      return out;
    }
  }
}

/**
 * Assigns each cell a per-cell `cornerRadius01` (0..1) based on the corner shape
 * settings. `square` = all 0, `rounded` = all `cornerRadius`, `mixed` = a
 * strategy-driven split between sharp (0) and rounded (`cornerRadius`).
 */
export function assignCorners(cells: Cell[], params: Params, rng: Random): void {
  if (params.cornerShape === "square") {
    for (const c of cells) c.cornerRadius01 = 0;
    return;
  }
  if (params.cornerShape === "rounded") {
    for (const c of cells) c.cornerRadius01 = params.cornerRadius;
    return;
  }
  // mixed
  const rounded = decideRounded(cells, params, rng);
  for (let i = 0; i < cells.length; i++) {
    const isRound = rounded[i] !== params.cornerInvert;
    cells[i].cornerRadius01 = isRound ? params.cornerRadius : 0;
  }
}
