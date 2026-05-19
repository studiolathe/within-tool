import type { AnimationMode, AnimationTimeline, TimingParams, RenderEdge } from "./types";
import type { Composition } from "@/generator/types";
import { buildAccretionTimeline } from "./modes/accretion";
import { buildCascadeTimeline } from "./modes/subdivisionCascade";
import { buildNetworkTimeline } from "./modes/networkReveal";
import { buildBreathingTimeline } from "./modes/breathing";
import { sampleCamera, type CameraConfig } from "./camera";
import { layoutFramePos, treeParent, type LayoutConfig } from "@/generator/layout";

function baseTimeline(
  comp: Composition,
  mode: AnimationMode,
  timing: TimingParams
): AnimationTimeline {
  switch (mode) {
    case "accretion":
      return buildAccretionTimeline(comp, timing);
    case "cascade":
      return buildCascadeTimeline(comp, timing);
    case "network":
      return buildNetworkTimeline(comp, timing);
    case "breathing":
      return buildBreathingTimeline(comp, timing);
  }
}

export function buildTimeline(
  comp: Composition,
  mode: AnimationMode,
  timing: TimingParams,
  camera: CameraConfig,
  layout: LayoutConfig
): AnimationTimeline {
  const inner = baseTimeline(comp, mode, timing);
  const W = comp.width;
  const H = comp.height;
  const n = comp.cells.length;
  const layoutActive = layout.layout !== "freeform";

  return {
    durationFrames: inner.durationFrames,
    sample(frame: number) {
      const f = inner.sample(frame);
      f.camera = sampleCamera(frame, inner.durationFrames, camera);
      f.frameIndex = frame;

      if (layoutActive) {
        const phase = inner.durationFrames > 0 ? frame / inner.durationFrames : 0;
        for (const rc of f.cells) {
          if (rc.seq == null) continue;
          const pos = layoutFramePos(rc.seq, n, phase, layout, W, H);
          rc.x = pos.x + W / 2 - rc.w / 2;
          rc.y = -pos.y + H / 2 - rc.h / 2;
          rc.z = pos.z;
        }

        if (layout.layout === "tree") {
          const byId = new Map<string, (typeof f.cells)[number]>();
          for (const rc of f.cells) byId.set(rc.id, rc);
          const edges: RenderEdge[] = [];
          for (let i = 1; i < n; i++) {
            const a = byId.get(`l-${i}`);
            const b = byId.get(`l-${treeParent(i)}`);
            if (!a || !b) continue;
            edges.push({
              id: `t-${i}`,
              x1: a.x + a.w / 2,
              y1: a.y + a.h / 2,
              x2: b.x + b.w / 2,
              y2: b.y + b.h / 2,
              opacity: Math.min(a.opacity, b.opacity) * 0.6,
              pulse: 0.55,
            });
          }
          f.edges = edges;
        }
      }

      return f;
    },
  };
}
