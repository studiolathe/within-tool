import { clamp } from "@/lib/clamp";
import type {
  Params,
  GeneratorMode,
  Algorithm,
  SplitBias,
  PaletteKey,
  CornerShape,
  MixStrategy,
  RegionPattern,
  LayoutKind,
} from "./types";

const MODES: GeneratorMode[] = ["classic", "dense", "planes", "boogie", "layered"];
const LAYOUTS: LayoutKind[] = [
  "freeform",
  "grid",
  "ring",
  "sphere",
  "helix",
  "flow",
  "tree",
  "spiral",
  "scatter",
  "wave",
];
const BIASES: SplitBias[] = ["uniform", "golden", "random"];
const PALETTE_KEYS: PaletteKey[] = [
  "deStijl",
  "muted",
  "monochrome",
  "pastel",
  "neonBoogie",
  "custom",
  "tinted",
];
const CORNER_SHAPES: CornerShape[] = ["square", "rounded", "mixed"];
const MIX_STRATEGIES: MixStrategy[] = ["random", "size", "depth", "region"];
const REGION_PATTERNS: RegionPattern[] = ["checker", "radial", "halves"];

export function normalizeParams(p: Partial<Params> = {}): Params {
  const mode = (MODES as string[]).includes(p.mode as string) ? (p.mode as GeneratorMode) : "classic";
  const algorithm: Algorithm = p.algorithm === "gridMerge" ? "gridMerge" : "binary";
  const splitBias = (BIASES as string[]).includes(p.splitBias as string) ? (p.splitBias as SplitBias) : "golden";
  const palette = (PALETTE_KEYS as string[]).includes(p.palette as string) ? (p.palette as PaletteKey) : "deStijl";
  const cornerShape = (CORNER_SHAPES as string[]).includes(p.cornerShape as string)
    ? (p.cornerShape as CornerShape)
    : "rounded";
  const mixStrategy = (MIX_STRATEGIES as string[]).includes(p.mixStrategy as string)
    ? (p.mixStrategy as MixStrategy)
    : "random";
  const regionPattern = (REGION_PATTERNS as string[]).includes(p.regionPattern as string)
    ? (p.regionPattern as RegionPattern)
    : "checker";
  return {
    mode,
    algorithm,
    width: clamp(Number(p.width) || 1200, 100, 4000),
    height: clamp(Number(p.height) || 1200, 100, 4000),
    seed: typeof p.seed === "number" ? p.seed : Math.random(),
    palette,
    customPalette: Array.isArray(p.customPalette) ? p.customPalette.filter(Boolean) : [],
    tintBase: p.tintBase || "#34D399",
    colorWeights: Array.isArray(p.colorWeights) && p.colorWeights.length ? p.colorWeights : null,
    fillRatio: clamp(typeof p.fillRatio === "number" ? p.fillRatio : 0.45, 0, 1),
    minCellSize: clamp(Number(p.minCellSize) || 80, 4, 1000),
    maxDepth: clamp(Number(p.maxDepth) || 5, 1, 12),
    splitBias,
    padding: clamp(Number(p.padding) || 0, 0, 400),
    bgColor: p.bgColor || "#FFFFFF",
    planeCount: clamp(Number(p.planeCount) || 12, 1, 200),
    planeSizeMin: clamp(Number(p.planeSizeMin) || 80, 5, 2000),
    planeSizeMax: clamp(Number(p.planeSizeMax) || 320, 5, 2000),
    planeRotation: clamp(Number(p.planeRotation) || 0, 0, 45),
    boogieDensity: clamp(Number(p.boogieDensity) || 24, 4, 80),
    cornerRadius: clamp(typeof p.cornerRadius === "number" ? p.cornerRadius : 0, 0, 1),
    cellInset: clamp(typeof p.cellInset === "number" ? p.cellInset : 0, -400, 400),
    fillOpacity: clamp(typeof p.fillOpacity === "number" ? p.fillOpacity : 1, 0, 1),
    layerCount: clamp(Number(p.layerCount) || 60, 4, 200),
    layerClusters: clamp(Number(p.layerClusters) || 6, 1, 24),
    layerOpacity: clamp(typeof p.layerOpacity === "number" ? p.layerOpacity : 0.6, 0.1, 1),
    layerSizeMin: clamp(Number(p.layerSizeMin) || 90, 10, 2000),
    layerSizeMax: clamp(Number(p.layerSizeMax) || 340, 10, 2000),
    layout: (LAYOUTS as string[]).includes(p.layout as string)
      ? (p.layout as LayoutKind)
      : "freeform",
    layoutSpeed: clamp(typeof p.layoutSpeed === "number" ? p.layoutSpeed : 1, 0, 4),
    layoutTurns: clamp(Number(p.layoutTurns) || 3, 1, 12),
    cornerShape,
    mixStrategy,
    roundRatio: clamp(typeof p.roundRatio === "number" ? p.roundRatio : 0.5, 0, 1),
    cornerInvert: Boolean(p.cornerInvert),
    regionPattern,
    cornerMorph: Boolean(p.cornerMorph),
    morphPeriod: clamp(typeof p.morphPeriod === "number" ? p.morphPeriod : 4, 0.5, 20),
    render3d: Boolean(p.render3d),
    extrudeDepth: clamp(typeof p.extrudeDepth === "number" ? p.extrudeDepth : 120, 0, 600),
    cameraAzimuth: clamp(typeof p.cameraAzimuth === "number" ? p.cameraAzimuth : 25, -180, 180),
    cameraElevation: clamp(typeof p.cameraElevation === "number" ? p.cameraElevation : 28, -85, 85),
  };
}

export const DEFAULT_PARAMS: Params = normalizeParams({ seed: 0.5 });
