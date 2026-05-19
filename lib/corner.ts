/**
 * Maximum corner radius as a fraction of the cell's shorter side.
 * "Balanced" — corners read as clearly rounded, but the shape always stays
 * unmistakably a rectangle. A pill/oval is mathematically unreachable.
 */
export const CORNER_RADIUS_CAP = 0.3;

/**
 * Converts a 0..1 corner value into an absolute pixel radius — a true circular
 * arc. `min(w, h)` keeps the arc identical on the long and short edges.
 */
export function cornerPixelRadius(cornerRadius01: number, w: number, h: number): number {
  const f = Math.max(0, Math.min(1, cornerRadius01));
  return f * CORNER_RADIUS_CAP * Math.min(Math.abs(w), Math.abs(h));
}
