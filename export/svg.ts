import type { AnimationFrame } from "@/animation/types";
import { cornerPixelRadius } from "@/lib/corner";

export function compositionToSVG(
  frame: AnimationFrame,
  width: number,
  height: number,
  opacityScale: number = 1
): string {
  const parts: string[] = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">`);
  parts.push(`<rect width="${width}" height="${height}" fill="${frame.background}"/>`);
  for (const c of frame.cells) {
    if (c.opacity <= 0.001) continue;
    const cx = c.x + c.w / 2;
    const cy = c.y + c.h / 2;
    const sw = c.w * c.scale;
    const sh = c.h * c.scale;
    const x = cx - sw / 2;
    const y = cy - sh / 2;
    const kind = c.shapeKind ?? "rect";
    const r =
      c.cornerRadius01 <= 0
        ? 0
        : kind === "rect"
          ? cornerPixelRadius(c.cornerRadius01, sw, sh)
          : Math.min(sw, sh) / 2;
    const rot = c.rotation;
    const transform = rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : "";
    const fo = Math.max(0, Math.min(1, c.opacity * opacityScale));
    parts.push(
      `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${sw.toFixed(2)}" height="${sh.toFixed(2)}" rx="${r.toFixed(2)}" fill="${c.fill}" fill-opacity="${fo.toFixed(3)}"${transform}/>`
    );
  }
  parts.push(`</svg>`);
  return parts.join("");
}

export function exportSVG(svg: string, filename: string = "within.svg"): void {
  const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
