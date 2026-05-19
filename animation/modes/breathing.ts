import type { AnimationTimeline, AnimationFrame, RenderCell, TimingParams } from "../types";
import type { Composition, Cell } from "@/generator/types";
import { hexToRgb } from "@/lib/hexToRgb";

interface NeighbourMap {
  [id: string]: string[];
}

function buildNeighbourMap(cells: Cell[]): NeighbourMap {
  const m: NeighbourMap = {};
  const EPS = 0.5;
  for (let i = 0; i < cells.length; i++) {
    const a = cells[i];
    m[a.id] = [];
    for (let j = 0; j < cells.length; j++) {
      if (i === j) continue;
      const b = cells[j];
      const horizontalTouch =
        (Math.abs(a.x + a.w - b.x) < EPS || Math.abs(b.x + b.w - a.x) < EPS) &&
        a.y < b.y + b.h - EPS &&
        b.y < a.y + a.h - EPS;
      const verticalTouch =
        (Math.abs(a.y + a.h - b.y) < EPS || Math.abs(b.y + b.h - a.y) < EPS) &&
        a.x < b.x + b.w - EPS &&
        b.x < a.x + a.w - EPS;
      if (horizontalTouch || verticalTouch) m[a.id].push(b.id);
    }
  }
  return m;
}

function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n * 255)));
  const toHex = (n: number) => clamp(n).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function buildBreathingTimeline(comp: Composition, timing: TimingParams): AnimationTimeline {
  const totalFrames = Math.max(1, Math.round(timing.durationSeconds * timing.fps));
  const periodFrames = Math.max(8, Math.round(timing.breathPeriod * timing.fps));
  const neighbours = buildNeighbourMap(comp.cells.filter((c) => c.fill));
  const cellById = new Map<string, Cell>();
  for (const c of comp.cells) cellById.set(c.id, c);

  return {
    durationFrames: totalFrames,
    sample(frame: number): AnimationFrame {
      const phase = (frame % periodFrames) / periodFrames;
      const breath = Math.sin(phase * Math.PI * 2);
      const globalScale = 1 + 0.015 * breath;
      const globalOpacity = 0.92 + 0.08 * breath;
      const diffuseAmt = 0.18 + 0.12 * breath;

      const cells: RenderCell[] = [];
      for (const c of comp.cells) {
        if (!c.fill) continue;
        const base = hexToRgb(c.fill);
        let mr = base.r, mg = base.g, mb = base.b;
        const nbrs = neighbours[c.id];
        if (nbrs && nbrs.length > 0) {
          let ar = 0, ag = 0, ab = 0, cnt = 0;
          for (const nid of nbrs) {
            const n = cellById.get(nid);
            if (!n || !n.fill) continue;
            const nrgb = hexToRgb(n.fill);
            ar += nrgb.r; ag += nrgb.g; ab += nrgb.b;
            cnt++;
          }
          if (cnt > 0) {
            ar /= cnt; ag /= cnt; ab /= cnt;
            mr = base.r * (1 - diffuseAmt) + ar * diffuseAmt;
            mg = base.g * (1 - diffuseAmt) + ag * diffuseAmt;
            mb = base.b * (1 - diffuseAmt) + ab * diffuseAmt;
          }
        }
        cells.push({
          id: c.id,
          x: c.x,
          y: c.y,
          w: c.w,
          h: c.h,
          fill: rgbToHex(mr, mg, mb),
          rotation: c.rotation ?? 0,
          opacity: globalOpacity,
          scale: globalScale,
          cornerRadius01: c.cornerRadius01 ?? 0,
          shapeKind: c.shapeKind,
          z: c.z,
          seq: c.seq,
        });
      }
      return { cells, background: comp.background };
    },
  };
}
