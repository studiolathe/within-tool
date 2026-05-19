import type { ShapeKind } from "@/generator/types";

export type AnimationMode = "accretion" | "cascade" | "network" | "breathing";
export type PanMode = "none" | "orbit" | "sweep";

export interface RenderCell {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fill: string;
  rotation: number;
  opacity: number;
  scale: number;
  cornerRadius01: number;
  shapeKind?: ShapeKind;
  z?: number;
  seq?: number;
}

export interface RenderEdge {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  opacity: number;
  pulse: number;
}

export interface CameraState {
  azimuth: number;
  elevation: number;
}

export interface AnimationFrame {
  cells: RenderCell[];
  edges?: RenderEdge[];
  background: string;
  camera?: CameraState;
  frameIndex?: number;
}

export interface AnimationTimeline {
  durationFrames: number;
  sample(frame: number): AnimationFrame;
}

export interface TimingParams {
  fps: number;
  durationSeconds: number;
  stagger: number;
  breathPeriod: number;
  splitInterval: number;
  panMode: PanMode;
  panAmount: number;
}

export const DEFAULT_TIMING: TimingParams = {
  fps: 30,
  durationSeconds: 6,
  stagger: 0.05,
  breathPeriod: 4,
  splitInterval: 0.18,
  panMode: "none",
  panAmount: 30,
};
