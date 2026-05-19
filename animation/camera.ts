import type { CameraState, PanMode } from "./types";

export interface CameraConfig {
  azimuth: number;
  elevation: number;
  panMode: PanMode;
  panAmount: number;
}

/**
 * Deterministic camera state for a given frame index. Because this is sampled
 * by frame (never wall clock), the animated pan bakes identically into MP4 export.
 */
export function sampleCamera(
  frame: number,
  durationFrames: number,
  cfg: CameraConfig
): CameraState {
  const progress = durationFrames > 0 ? (frame % durationFrames) / durationFrames : 0;
  let azimuth = cfg.azimuth;
  if (cfg.panMode === "orbit") {
    azimuth += progress * 360;
  } else if (cfg.panMode === "sweep") {
    azimuth += Math.sin(progress * Math.PI * 2) * cfg.panAmount;
  }
  return { azimuth, elevation: cfg.elevation };
}
