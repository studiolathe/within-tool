import type { AnimationTimeline, AnimationFrame, RenderCell, RenderEdge, TimingParams } from "../types";
import type { Composition, Cell } from "@/generator/types";
import { easeOutCubic, clamp01, lerp } from "../easing";
import { orderByDistanceFromCenter } from "../ordering";

interface Edge {
  id: string;
  a: number;
  b: number;
  revealFrame: number;
}

export function buildNetworkTimeline(comp: Composition, timing: TimingParams): AnimationTimeline {
  const totalFrames = Math.max(1, Math.round(timing.durationSeconds * timing.fps));
  const filled = comp.cells.filter((c) => c.fill);
  const ordered = orderByDistanceFromCenter(filled, comp.width, comp.height);
  const staggerFrames = Math.max(1, Math.round(timing.stagger * timing.fps));
  const revealDuration = Math.max(6, Math.round(0.4 * timing.fps));

  const cellRevealMap = new Map<string, number>();
  for (let i = 0; i < ordered.length; i++) {
    cellRevealMap.set(ordered[i].id, i * staggerFrames);
  }

  // Build k=3 nearest neighbour edges by cell centroid.
  const centroid = (c: Cell) => ({ x: c.x + c.w / 2, y: c.y + c.h / 2 });
  const edges: Edge[] = [];
  const seenEdges = new Set<string>();
  const K = 3;
  for (let i = 0; i < filled.length; i++) {
    const a = filled[i];
    const ac = centroid(a);
    const dists: { idx: number; d: number }[] = [];
    for (let j = 0; j < filled.length; j++) {
      if (i === j) continue;
      const bc = centroid(filled[j]);
      dists.push({ idx: j, d: Math.hypot(ac.x - bc.x, ac.y - bc.y) });
    }
    dists.sort((x, y) => x.d - y.d);
    for (let k = 0; k < Math.min(K, dists.length); k++) {
      const j = dists[k].idx;
      const lo = Math.min(i, j);
      const hi = Math.max(i, j);
      const key = `${lo}-${hi}`;
      if (seenEdges.has(key)) continue;
      seenEdges.add(key);
      const aReveal = cellRevealMap.get(filled[lo].id) ?? 0;
      const bReveal = cellRevealMap.get(filled[hi].id) ?? 0;
      edges.push({
        id: `e-${key}`,
        a: lo,
        b: hi,
        revealFrame: Math.max(aReveal, bReveal) + Math.round(0.1 * timing.fps),
      });
    }
  }

  return {
    durationFrames: totalFrames,
    sample(frame: number): AnimationFrame {
      const cells: RenderCell[] = [];
      for (const c of filled) {
        const revealFrame = cellRevealMap.get(c.id) ?? 0;
        const t = clamp01((frame - revealFrame) / revealDuration);
        if (t <= 0) continue;
        const e = easeOutCubic(t);
        cells.push({
          id: c.id,
          x: c.x,
          y: c.y,
          w: c.w,
          h: c.h,
          fill: c.fill!,
          rotation: c.rotation ?? 0,
          opacity: e * 0.85,
          scale: lerp(0.85, 1, e),
          cornerRadius01: c.cornerRadius01 ?? 0,
          shapeKind: c.shapeKind,
          z: c.z,
          seq: c.seq,
        });
      }
      const renderEdges: RenderEdge[] = [];
      const edgeReveal = Math.max(6, Math.round(0.3 * timing.fps));
      const pulsePeriod = Math.max(10, Math.round(1.6 * timing.fps));
      for (const ed of edges) {
        const t = clamp01((frame - ed.revealFrame) / edgeReveal);
        if (t <= 0) continue;
        const a = centroid(filled[ed.a]);
        const b = centroid(filled[ed.b]);
        const phase = ((frame - ed.revealFrame) % pulsePeriod) / pulsePeriod;
        const pulse = 0.4 + 0.6 * Math.pow(Math.sin(phase * Math.PI * 2), 2);
        renderEdges.push({
          id: ed.id,
          x1: a.x,
          y1: a.y,
          x2: b.x,
          y2: b.y,
          opacity: t * 0.55,
          pulse,
        });
      }
      return { cells, edges: renderEdges, background: comp.background };
    },
  };
}
