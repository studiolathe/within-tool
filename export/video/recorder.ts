export interface RecorderOptions {
  fps: number;
  mimeType?: string;
  bitsPerSecond?: number;
}

export function pickMimeType(): string {
  const candidates = [
    "video/webm;codecs=vp9",
    "video/webm;codecs=vp8",
    "video/webm",
    "video/mp4",
  ];
  for (const t of candidates) {
    if (typeof MediaRecorder !== "undefined" && MediaRecorder.isTypeSupported(t)) return t;
  }
  return "video/webm";
}

export function createSilentAudioTrack(): MediaStreamTrack {
  const ctx = new AudioContext();
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  gain.gain.value = 0;
  const dest = ctx.createMediaStreamDestination();
  osc.connect(gain).connect(dest);
  osc.start();
  return dest.stream.getAudioTracks()[0];
}

export class CanvasRecorder {
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private stream: MediaStream | null = null;

  start(canvas: HTMLCanvasElement, opts: RecorderOptions): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const videoStream = canvas.captureStream(opts.fps);
        const audioTrack = createSilentAudioTrack();
        videoStream.addTrack(audioTrack);
        this.stream = videoStream;
        const mimeType = opts.mimeType ?? pickMimeType();
        this.recorder = new MediaRecorder(videoStream, {
          mimeType,
          videoBitsPerSecond: opts.bitsPerSecond ?? 16_000_000,
        });
        this.chunks = [];
        this.recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) this.chunks.push(e.data);
        };
        this.recorder.onstart = () => resolve();
        this.recorder.onerror = (e) => reject(e);
        this.recorder.start();
      } catch (e) {
        reject(e);
      }
    });
  }

  stop(): Promise<Blob> {
    return new Promise((resolve) => {
      if (!this.recorder) {
        resolve(new Blob());
        return;
      }
      this.recorder.onstop = () => {
        const blob = new Blob(this.chunks, { type: this.recorder!.mimeType });
        this.stream?.getTracks().forEach((t) => t.stop());
        resolve(blob);
      };
      this.recorder.stop();
    });
  }
}
