"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Scene } from "@/scene/Scene";
import { useStore } from "@/state/store";
import { buildComposition } from "@/generator/buildComposition";
import { buildTimeline } from "@/animation/driver";
import type { AnimationFrame, AnimationTimeline } from "@/animation/types";
import * as THREE from "three";
import { FORMATS } from "@/lib/formats";

interface Props {
  glRef: React.RefObject<THREE.WebGLRenderer | null>;
  frameRef: React.RefObject<AnimationFrame | null>;
  timelineRef: React.RefObject<AnimationTimeline | null>;
}

export function Stage({ glRef, frameRef, timelineRef }: Props) {
  const params = useStore((s) => s.params);
  const animationMode = useStore((s) => s.animationMode);
  const timing = useStore((s) => s.timing);
  const format = useStore((s) => s.format);
  const recording = useStore((s) => s.ui.recording);
  const containerRef = useRef<HTMLDivElement>(null);
  const [stageSize, setStageSize] = useState({ w: 800, h: 800 });

  const composition = useMemo(() => buildComposition(params), [params]);

  const timeline = useMemo(
    () =>
      buildTimeline(
        composition,
        animationMode,
        timing,
        {
          azimuth: params.cameraAzimuth,
          elevation: params.cameraElevation,
          panMode: timing.panMode,
          panAmount: timing.panAmount,
        },
        { layout: params.layout, speed: params.layoutSpeed, turns: params.layoutTurns }
      ),
    [
      composition,
      animationMode,
      timing,
      params.cameraAzimuth,
      params.cameraElevation,
      params.layout,
      params.layoutSpeed,
      params.layoutTurns,
    ]
  );

  useEffect(() => {
    timelineRef.current = timeline;
    frameRef.current = timeline.sample(0);
  }, [timeline, timelineRef, frameRef]);

  // rAF playback (not used during recording — the export pipeline drives frames directly).
  useEffect(() => {
    if (recording) return;
    let raf = 0;
    const startTime = performance.now();
    const tick = () => {
      const elapsed = (performance.now() - startTime) / 1000;
      const frame = Math.floor(elapsed * timing.fps) % timeline.durationFrames;
      frameRef.current = timeline.sample(frame);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [timeline, timing.fps, recording, frameRef]);

  // Fit the stage canvas to the composition aspect ratio within the available area.
  useEffect(() => {
    function update() {
      const el = containerRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const padding = 32;
      const availW = r.width - padding * 2;
      const availH = r.height - padding * 2;
      const aspect = FORMATS[format].w / FORMATS[format].h;
      let w = availW;
      let h = w / aspect;
      if (h > availH) {
        h = availH;
        w = h * aspect;
      }
      setStageSize({ w: Math.max(100, w), h: Math.max(100, h) });
    }
    update();
    window.addEventListener("resize", update);
    const obs = new ResizeObserver(update);
    if (containerRef.current) obs.observe(containerRef.current);
    return () => {
      window.removeEventListener("resize", update);
      obs.disconnect();
    };
  }, [format]);

  return (
    <div className="stage" ref={containerRef}>
      <div
        className="stage-canvas"
        style={{ width: stageSize.w, height: stageSize.h, background: params.bgColor }}
      >
        <Scene
          composition={composition}
          background={params.bgColor}
          frameRef={frameRef}
          cellInset={params.cellInset}
          fillOpacity={params.fillOpacity}
          render3d={params.render3d}
          extrudeDepth={params.extrudeDepth}
          cameraAzimuth={params.cameraAzimuth}
          cameraElevation={params.cameraElevation}
          cornerMorph={params.cornerMorph}
          morphPeriod={params.morphPeriod}
          fps={timing.fps}
          layered={params.mode === "layered"}
          layerOpacity={params.layerOpacity}
          layoutActive={params.mode === "layered" && params.layout !== "freeform"}
          glRef={glRef}
        />
      </div>
    </div>
  );
}
