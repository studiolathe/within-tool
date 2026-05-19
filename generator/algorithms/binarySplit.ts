import type { Params, Rect, SplitNode } from "../types";
import type { Random } from "../random";

export function recursiveBinarySplit(rect: Rect, params: Params, rng: Random): SplitNode {
  let nextId = 0;
  function split(r: Rect, depth: number, path: string): SplitNode {
    const id = `${depth}-${path}-${nextId++}`;
    const tooSmall = Math.min(r.w, r.h) < params.minCellSize * 1.6;
    if (depth >= params.maxDepth || tooSmall) {
      return { id, rect: r, orientation: "leaf", depth };
    }
    const horizontal = r.w >= r.h ? rng.bool(0.7) : rng.bool(0.3);
    let ratio: number;
    if (params.splitBias === "uniform") ratio = rng.range(0.3, 0.7);
    else if (params.splitBias === "random") ratio = rng.range(0.2, 0.8);
    else ratio = rng.choice([0.382, 0.5, 0.618]);

    if (horizontal) {
      const sw = r.w * ratio;
      if (sw < params.minCellSize || r.w - sw < params.minCellSize) {
        return { id, rect: r, orientation: "leaf", depth };
      }
      const a = split({ x: r.x, y: r.y, w: sw, h: r.h }, depth + 1, path + "L");
      const b = split({ x: r.x + sw, y: r.y, w: r.w - sw, h: r.h }, depth + 1, path + "R");
      return { id, rect: r, orientation: "h", ratio, depth, children: [a, b] };
    } else {
      const sh = r.h * ratio;
      if (sh < params.minCellSize || r.h - sh < params.minCellSize) {
        return { id, rect: r, orientation: "leaf", depth };
      }
      const a = split({ x: r.x, y: r.y, w: r.w, h: sh }, depth + 1, path + "T");
      const b = split({ x: r.x, y: r.y + sh, w: r.w, h: r.h - sh }, depth + 1, path + "B");
      return { id, rect: r, orientation: "v", ratio, depth, children: [a, b] };
    }
  }
  return split(rect, 0, "");
}

export function flattenLeaves(node: SplitNode): SplitNode[] {
  const out: SplitNode[] = [];
  function walk(n: SplitNode) {
    if (n.orientation === "leaf" || !n.children) {
      out.push(n);
      return;
    }
    walk(n.children[0]);
    walk(n.children[1]);
  }
  walk(node);
  return out;
}

export function walkTree(node: SplitNode, fn: (n: SplitNode) => void): void {
  fn(node);
  if (node.children) {
    walkTree(node.children[0], fn);
    walkTree(node.children[1], fn);
  }
}
