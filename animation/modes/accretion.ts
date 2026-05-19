import type { AnimationTimeline, AnimationFrame, RenderCell, TimingParams } from "../types";
import type { Composition } from "@/generator/types";
import { easeOutCubic, clamp01, lerp } from "../easing";
import { orderByDistanceFromCenter } from "../ordering";

export function buildAccretionTimeline(comp: Composition, timing: TimingParams): AnimationTimeline {
  const totalFrames = Math.max(1, Math.round(timing.durationSeconds * timing.fps));
  const ordered = orderByDistanceFromCenter(comp.cells, comp.width, comp.height);
  const staggerFrames = Math.max(1, Math.round(timing.stagger * timing.fps));
  const revealDuration = Math.max(6, Math.round(0.5 * timing.fps));

  const revealMap = new Map<string, number>();
  for (let i = 0; i < ordered.length; i++) {
    revealMap.set(ordered[i].id, i * staggerFrames);
  }

  return {
    durationFrames: totalFrames,
    sample(frame: number): AnimationFrame {
      const cells: RenderCell[] = [];
      for (const c of comp.cells) {
        if (!c.fill) continue;
        const revealFrame = revealMap.get(c.id) ?? 0;
        const t = clamp01((frame - revealFrame) / revealDuration);
        if (t <= 0) continue;
        const e = easeOutCubic(t);
        cells.push({
          id: c.id,
          x: c.x,
          y: c.y,
          w: c.w,
          h: c.h,
          fill: c.fill,
          rotation: c.rotation ?? 0,
          opacity: e,
          scale: lerp(0.85, 1, e),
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
