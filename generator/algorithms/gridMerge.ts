import type { Params, Rect } from "../types";
import type { Random } from "../random";

interface GridMergeOptions {
  cellTarget?: number;
  mergeIters?: number;
}

export interface GridCell extends Rect {
  id: string;
}

export function gridMerge(
  rect: Rect,
  params: Params,
  rng: Random,
  options: GridMergeOptions = {}
): GridCell[] {
  const cellTarget = options.cellTarget || params.minCellSize;
  const mergeIters = options.mergeIters != null ? options.mergeIters : 8;
  const cols = Math.max(2, Math.round(rect.w / cellTarget));
  const rows = Math.max(2, Math.round(rect.h / cellTarget));
  const cw = rect.w / cols;
  const ch = rect.h / rows;
  const map: number[][] = [];
  let nextId = 1;
  for (let r = 0; r < rows; r++) {
    const row: number[] = [];
    for (let c = 0; c < cols; c++) row.push(nextId++);
    map.push(row);
  }

  function bbox(id: number) {
    let minR = rows, maxR = -1, minC = cols, maxC = -1;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (map[r][c] === id) {
          if (r < minR) minR = r;
          if (r > maxR) maxR = r;
          if (c < minC) minC = c;
          if (c > maxC) maxC = c;
        }
      }
    }
    return { minR, maxR, minC, maxC };
  }
  function isRectangular(id: number, b: { minR: number; maxR: number; minC: number; maxC: number }) {
    for (let r = b.minR; r <= b.maxR; r++) {
      for (let c = b.minC; c <= b.maxC; c++) {
        if (map[r][c] !== id) return false;
      }
    }
    return true;
  }
  function relabel(fromId: number, toId: number, b: { minR: number; maxR: number; minC: number; maxC: number }) {
    for (let r = b.minR; r <= b.maxR; r++) {
      for (let c = b.minC; c <= b.maxC; c++) {
        if (map[r][c] === fromId) map[r][c] = toId;
      }
    }
  }

  for (let i = 0; i < mergeIters; i++) {
    const r = rng.int(0, rows - 1);
    const c = rng.int(0, cols - 1);
    const id = map[r][c];
    const b = bbox(id);
    if (!isRectangular(id, b)) continue;
    const dir = rng.choice(["right", "bottom"]);
    if (dir === "right" && b.maxC + 1 < cols) {
      const nid = map[b.minR][b.maxC + 1];
      if (nid === id) continue;
      const nb = bbox(nid);
      if (nb.minR === b.minR && nb.maxR === b.maxR && isRectangular(nid, nb)) {
        relabel(nid, id, nb);
      }
    } else if (dir === "bottom" && b.maxR + 1 < rows) {
      const nid = map[b.maxR + 1][b.minC];
      if (nid === id) continue;
      const nb = bbox(nid);
      if (nb.minC === b.minC && nb.maxC === b.maxC && isRectangular(nid, nb)) {
        relabel(nid, id, nb);
      }
    }
  }

  const seen: Record<number, true> = {};
  const cells: GridCell[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const id = map[r][c];
      if (seen[id]) continue;
      seen[id] = true;
      const b = bbox(id);
      cells.push({
        id: `g-${id}`,
        x: rect.x + b.minC * cw,
        y: rect.y + b.minR * ch,
        w: (b.maxC - b.minC + 1) * cw,
        h: (b.maxR - b.minR + 1) * ch,
      });
    }
  }
  return cells;
}
