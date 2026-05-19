import type { Cell, LayoutKind, Params } from "./types";

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface LayoutConfig {
  layout: LayoutKind;
  speed: number;
  turns: number;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

function hash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function rotateY(p: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x * c + p.z * s, y: p.y, z: -p.x * s + p.z * c };
}

function rotateZ(p: Vec3, a: number): Vec3 {
  const c = Math.cos(a);
  const s = Math.sin(a);
  return { x: p.x * c - p.y * s, y: p.x * s + p.y * c, z: p.z };
}

function gridCols(n: number): number {
  return Math.max(1, Math.ceil(Math.sqrt(n)));
}

function gridBase(i: number, n: number, R: number): Vec3 {
  const cols = gridCols(n);
  const rows = Math.max(1, Math.ceil(n / cols));
  const gx = i % cols;
  const gy = Math.floor(i / cols);
  const fx = cols <= 1 ? 0 : gx / (cols - 1) - 0.5;
  const fy = rows <= 1 ? 0 : 0.5 - gy / (rows - 1);
  return { x: fx * 2 * R * 1.5, y: fy * 2 * R * 1.5, z: 0 };
}

function sphereBase(i: number, n: number, R: number): Vec3 {
  if (n <= 1) return { x: 0, y: 0, z: 0 };
  const yy = 1 - (i / (n - 1)) * 2;
  const r = Math.sqrt(Math.max(0, 1 - yy * yy));
  const a = i * GOLDEN_ANGLE;
  return { x: Math.cos(a) * r * R, y: yy * R, z: Math.sin(a) * r * R };
}

function spiralBase(i: number, n: number, turns: number, R: number): Vec3 {
  const t = n > 1 ? i / (n - 1) : 0;
  const a = t * turns * Math.PI * 2;
  const rad = t * R * 1.3;
  return { x: Math.cos(a) * rad, y: Math.sin(a) * rad, z: 0 };
}

function treeBase(i: number, n: number, R: number): Vec3 {
  if (i === 0 || n <= 1) return { x: 0, y: R * 1.15, z: 0 };
  const d = Math.floor(Math.log2(i + 1));
  const maxD = Math.max(1, Math.floor(Math.log2(n)));
  const levelStart = Math.pow(2, d) - 1;
  const levelCount = Math.pow(2, d);
  const inLevel = i - levelStart;
  const fx = levelCount <= 1 ? 0 : inLevel / (levelCount - 1) - 0.5;
  const fy = 0.5 - d / maxD;
  return { x: fx * 2 * R * 1.5, y: fy * 2 * R * 1.25, z: 0 };
}

export function treeParent(i: number): number {
  return Math.floor((i - 1) / 2);
}

function scatterBase(i: number, R: number): Vec3 {
  return {
    x: (hash(i * 3 + 1) * 2 - 1) * R,
    y: (hash(i * 3 + 2) * 2 - 1) * R,
    z: (hash(i * 3 + 3) * 2 - 1) * R * 0.8,
  };
}

function helixAt(t: number, turns: number, R: number): Vec3 {
  const a = t * turns * Math.PI * 2;
  return {
    x: Math.cos(a) * R * 0.75,
    y: (t - 0.5) * 2 * R * 1.25,
    z: Math.sin(a) * R * 0.75,
  };
}

function flowAt(t: number, R: number): Vec3 {
  return {
    x: (t - 0.5) * 2 * R * 1.7,
    y: Math.sin(t * Math.PI * 2.5) * R * 0.45,
    z: Math.cos(t * Math.PI * 1.7) * R * 0.5,
  };
}

/** Position of layout slot `i` (of `n`) at animation `phase` (0..1). */
export function layoutFramePos(
  i: number,
  n: number,
  phase: number,
  cfg: LayoutConfig,
  width: number,
  height: number
): Vec3 {
  const R = 0.34 * Math.min(width, height);
  const speed = cfg.speed;
  const t = n > 0 ? i / n : 0;

  switch (cfg.layout) {
    case "grid":
      return rotateY(gridBase(i, n, R), phase * Math.PI * 2 * speed * 0.5);
    case "sphere":
      return rotateY(sphereBase(i, n, R), phase * Math.PI * 2 * speed * 0.5);
    case "spiral":
      return rotateZ(spiralBase(i, n, cfg.turns, R), phase * Math.PI * 2 * speed * 0.3);
    case "tree":
      return rotateY(treeBase(i, n, R), Math.sin(phase * Math.PI * 2) * 0.3 * speed);
    case "scatter":
      return rotateY(scatterBase(i, R), phase * Math.PI * 2 * speed * 0.4);
    case "ring": {
      const a = (t + phase * speed) * Math.PI * 2;
      return { x: Math.cos(a) * R, y: Math.sin(a) * R, z: 0 };
    }
    case "helix": {
      const tt = (((t + phase * speed) % 1) + 1) % 1;
      return helixAt(tt, cfg.turns, R);
    }
    case "flow": {
      const tt = (((t + phase * speed) % 1) + 1) % 1;
      return flowAt(tt, R);
    }
    case "wave": {
      const base = gridBase(i, n, R);
      const z = Math.sin((base.x / R) * 2.5 + phase * Math.PI * 2 * speed) * R * 0.5;
      return { x: base.x, y: base.y, z };
    }
    case "freeform":
    default:
      return { x: 0, y: 0, z: 0 };
  }
}

export function layoutBasePos(
  i: number,
  n: number,
  cfg: LayoutConfig,
  width: number,
  height: number
): Vec3 {
  return layoutFramePos(i, n, 0, cfg, width, height);
}

export function layoutConfigFromParams(p: Params): LayoutConfig {
  return { layout: p.layout, speed: p.layoutSpeed, turns: p.layoutTurns };
}

/**
 * Writes each cell's base layout position into x/y/z (composition px,
 * top-left convention for x/y). Used so animation modes order and reveal
 * along the layout. Per-frame motion is applied later by the driver.
 */
export function applyLayoutBase(cells: Cell[], params: Params): void {
  if (params.layout === "freeform") return;
  const cfg = layoutConfigFromParams(params);
  const n = cells.length;
  const { width: W, height: H } = params;
  for (let idx = 0; idx < n; idx++) {
    const c = cells[idx];
    const seq = c.seq ?? idx;
    const pos = layoutBasePos(seq, n, cfg, W, H);
    c.x = pos.x + W / 2 - c.w / 2;
    c.y = -pos.y + H / 2 - c.h / 2;
    c.z = pos.z;
  }
}
