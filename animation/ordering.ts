import type { Cell } from "@/generator/types";

export function orderByDistanceFromCenter(cells: Cell[], width: number, height: number): Cell[] {
  const cx = width / 2;
  const cy = height / 2;
  return cells.slice().sort((a, b) => {
    const da = Math.hypot(a.x + a.w / 2 - cx, a.y + a.h / 2 - cy);
    const db = Math.hypot(b.x + b.w / 2 - cx, b.y + b.h / 2 - cy);
    return da - db;
  });
}

export function orderByReadingOrder(cells: Cell[]): Cell[] {
  return cells.slice().sort((a, b) => (a.y - b.y) || (a.x - b.x));
}

export function orderByArea(cells: Cell[], descending = true): Cell[] {
  return cells.slice().sort((a, b) => (descending ? b.w * b.h - a.w * a.h : a.w * a.h - b.w * b.h));
}
