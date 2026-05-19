import * as THREE from "three";

export async function exportPNG(
  gl: THREE.WebGLRenderer,
  filename: string = "within.png"
): Promise<void> {
  const canvas = gl.domElement;
  await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
  const blob: Blob | null = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
