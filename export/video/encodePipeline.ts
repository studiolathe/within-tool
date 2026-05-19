import { CanvasRecorder } from "./recorder";
import { webmToMp4, downloadBlob } from "./ffmpegClient";
import type { AnimationTimeline, AnimationFrame } from "@/animation/types";

export interface EncodeOptions {
  canvas: HTMLCanvasElement;
  timeline: AnimationTimeline;
  fps: number;
  frameRef: { current: AnimationFrame | null };
  onProgress?: (label: string, ratio: number) => void;
  filename?: string;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function nextRaf(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()));
}

export async function encodeVideo(opts: EncodeOptions): Promise<void> {
  const { canvas, timeline, fps, frameRef, onProgress, filename = "within.mp4" } = opts;
  const recorder = new CanvasRecorder();

  onProgress?.("Recording…", 0);
  await recorder.start(canvas, { fps });

  const frameInterval = 1000 / fps;
  const total = timeline.durationFrames;
  const startedAt = performance.now();

  for (let i = 0; i < total; i++) {
    frameRef.current = timeline.sample(i);
    // Wait for two animation frames so R3F renders the updated buffers and the
    // captureStream picks up the committed frame.
    await nextRaf();
    await nextRaf();
    // Pace against wall-clock so MediaRecorder timestamps stay sane.
    const targetElapsed = (i + 1) * frameInterval;
    const actualElapsed = performance.now() - startedAt;
    const lag = targetElapsed - actualElapsed;
    if (lag > 0) await wait(lag);
    onProgress?.("Recording…", (i + 1) / total);
  }

  await wait(frameInterval * 3);

  const webm = await recorder.stop();

  onProgress?.("Encoding MP4…", 0);
  const mp4 = await webmToMp4(webm, (r) => onProgress?.("Encoding MP4…", r));

  onProgress?.("Done", 1);
  downloadBlob(mp4, filename);
}
