import type { AnimationTimeline, AnimationFrame, RenderCell, TimingParams } from "../types";
import type { Composition, SplitNode, Cell } from "@/generator/types";
import { Random } from "@/generator/random";
import { easeOutCubic, clamp01 } from "../easing";

interface NodeTiming {
  splitFrame: number;
}

export function buildCascadeTimeline(comp: Composition, timing: TimingParams): AnimationTimeline {
  const totalFrames = Math.max(1, Math.round(timing.durationSeconds * timing.fps));
  const intervalFrames = Math.max(1, Math.round(timing.splitInterval * timing.fps));

  const timings = new Map<string, NodeTiming>();
  const rng = new Random(Math.floor(comp.seed * 1e6) + 1);
  const cellById = new Map<string, Cell>();
  for (const c of comp.cells) cellById.set(c.id, c);

  function assign(node: SplitNode) {
    const jitter = Math.floor(rng.range(-0.3, 0.3) * intervalFrames);
    const splitFrame = node.depth * intervalFrames + jitter;
    timings.set(node.id, { splitFrame: Math.max(0, splitFrame) });
    if (node.children) {
      assign(node.children[0]);
      assign(node.children[1]);
    }
  }
  if (comp.tree) assign(comp.tree);

  function collectVisible(node: SplitNode, frame: number, out: { node: SplitNode; t: number }[]) {
    if (node.orientation === "leaf" || !node.children) {
      out.push({ node, t: 1 });
      return;
    }
    const ts = timings.get(node.id)?.splitFrame ?? 0;
    if (frame < ts) {
      out.push({ node, t: 0 });
      return;
    }
    const fadeFrames = Math.max(3, Math.round(0.2 * timing.fps));
    const t = clamp01((frame - ts) / fadeFrames);
    if (t < 1) {
      out.push({ node, t });
    }
    collectVisible(node.children[0], frame, out);
    collectVisible(node.children[1], frame, out);
  }

  return {
    durationFrames: totalFrames,
    sample(frame: number): AnimationFrame {
      if (!comp.tree) {
        // No tree (gridMerge/planes/boogie) — fall back to a simple fade-in.
        const cells: RenderCell[] = [];
        const fadeFrames = Math.max(1, Math.round(0.6 * timing.fps));
        for (const c of comp.cells) {
          if (!c.fill) continue;
          const t = easeOutCubic(clamp01(frame / fadeFrames));
          cells.push({
            id: c.id,
            x: c.x,
            y: c.y,
            w: c.w,
            h: c.h,
            fill: c.fill,
            rotation: c.rotation ?? 0,
            opacity: t,
            scale: 1,
            cornerRadius01: c.cornerRadius01 ?? 0,
            shapeKind: c.shapeKind,
            z: c.z,
            seq: c.seq,
          });
        }
        return { cells, background: comp.background };
      }
      const visible: { node: SplitNode; t: number }[] = [];
      collectVisible(comp.tree, frame, visible);

      const cells: RenderCell[] = [];
      for (const v of visible) {
        const isLeaf = v.node.orientation === "leaf" || !v.node.children;
        if (isLeaf) {
          const cell = cellById.get(v.node.id);
          if (!cell || !cell.fill) continue;
          cells.push({
            id: cell.id,
            x: cell.x,
            y: cell.y,
            w: cell.w,
            h: cell.h,
            fill: cell.fill,
            rotation: cell.rotation ?? 0,
            opacity: 1,
            scale: 1,
            cornerRadius01: cell.cornerRadius01 ?? 0,
            shapeKind: cell.shapeKind,
          });
        } else {
          // The parent rect is briefly visible, fading out as it splits.
          const fadeOut = 1 - easeOutCubic(v.t);
          if (fadeOut <= 0.01) continue;
          cells.push({
            id: v.node.id,
            x: v.node.rect.x,
            y: v.node.rect.y,
            w: v.node.rect.w,
            h: v.node.rect.h,
            fill: comp.background,
            rotation: 0,
            opacity: fadeOut,
            scale: 1,
            cornerRadius01: 0,
          });
        }
      }
      return { cells, background: comp.background };
    },
  };
}
