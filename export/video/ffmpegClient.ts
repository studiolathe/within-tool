import { FFmpeg } from "@ffmpeg/ffmpeg";
import { fetchFile, toBlobURL } from "@ffmpeg/util";

let instance: FFmpeg | null = null;
let loaded = false;

export async function getFFmpeg(onLog?: (msg: string) => void): Promise<FFmpeg> {
  if (instance && loaded) return instance;
  if (!instance) instance = new FFmpeg();
  if (onLog) instance.on("log", ({ message }) => onLog(message));
  const baseURL = "https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd";
  await instance.load({
    coreURL: await toBlobURL(`${baseURL}/ffmpeg-core.js`, "text/javascript"),
    wasmURL: await toBlobURL(`${baseURL}/ffmpeg-core.wasm`, "application/wasm"),
  });
  loaded = true;
  return instance;
}

export async function webmToMp4(
  webm: Blob,
  onProgress?: (ratio: number) => void
): Promise<Blob> {
  const ff = await getFFmpeg();
  if (onProgress) ff.on("progress", ({ progress }) => onProgress(progress));
  await ff.writeFile("in.webm", await fetchFile(webm));
  await ff.exec([
    "-i",
    "in.webm",
    "-c:v",
    "libx264",
    "-pix_fmt",
    "yuv420p",
    "-preset",
    "fast",
    "-movflags",
    "+faststart",
    "-an",
    "out.mp4",
  ]);
  const data = await ff.readFile("out.mp4");
  const arr = data as Uint8Array;
  const blob = new Blob([arr.buffer as ArrayBuffer], { type: "video/mp4" });
  return blob;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
