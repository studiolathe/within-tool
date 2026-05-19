"use client";

import { useCallback, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import type * as THREE from "three";
import { Sidebar } from "@/components/Sidebar";
import { HintBar } from "@/components/HintBar";
import { useStore } from "@/state/store";
import { useUrlSync } from "@/state/urlSync";
import { exportPNG } from "@/export/png";
import { compositionToSVG, exportSVG } from "@/export/svg";
import { encodeVideo } from "@/export/video/encodePipeline";
import type { AnimationFrame, AnimationTimeline } from "@/animation/types";

const Stage = dynamic(() => import("@/components/Stage").then((m) => m.Stage), { ssr: false });

export default function Home() {
  const glRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameRef = useRef<AnimationFrame | null>(null);
  const timelineRef = useRef<AnimationTimeline | null>(null);

  useUrlSync();

  const params = useStore((s) => s.params);
  const timing = useStore((s) => s.timing);
  const setUI = useStore((s) => s.setUI);
  const shuffleSeed = useStore((s) => s.shuffleSeed);

  const handleExportPNG = useCallback(async () => {
    const gl = glRef.current;
    if (!gl) return;
    await exportPNG(gl, `within-${Math.round(params.seed * 1e6)}.png`);
  }, [params.seed]);

  const handleExportSVG = useCallback(() => {
    const f = frameRef.current;
    if (!f) return;
    const svg = compositionToSVG(
      f,
      params.width,
      params.height,
      params.mode === "layered" ? params.layerOpacity : 1
    );
    exportSVG(svg, `within-${Math.round(params.seed * 1e6)}.svg`);
  }, [params]);

  const handleExportMP4 = useCallback(async () => {
    const gl = glRef.current;
    const timeline = timelineRef.current;
    if (!gl || !timeline) return;
    const canvas = gl.domElement;
    setUI({ recording: true, exportProgress: 0, exportLabel: "Starting…" });
    try {
      await encodeVideo({
        canvas,
        timeline,
        fps: timing.fps,
        frameRef,
        onProgress: (label, ratio) => setUI({ exportLabel: label, exportProgress: ratio }),
        filename: `within-${Math.round(params.seed * 1e6)}.mp4`,
      });
    } catch (e) {
      console.error("MP4 export failed", e);
    } finally {
      setUI({ recording: false, exportProgress: 0, exportLabel: "" });
    }
  }, [timing.fps, params.seed, setUI]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "SELECT" || target.tagName === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        shuffleSeed();
      } else if (e.key === "p" || e.key === "P") {
        handleExportPNG();
      } else if (e.key === "r" || e.key === "R") {
        handleExportMP4();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [shuffleSeed, handleExportPNG, handleExportMP4]);

  return (
    <div className="app-shell">
      <Sidebar
        onExportPNG={handleExportPNG}
        onExportSVG={handleExportSVG}
        onExportMP4={handleExportMP4}
      />
      <main className="main">
        <HintBar />
        <Stage glRef={glRef} frameRef={frameRef} timelineRef={timelineRef} />
      </main>
    </div>
  );
}
