export type GeneratorMode = "classic" | "dense" | "planes" | "boogie" | "layered";
export type Algorithm = "binary" | "gridMerge";
export type SplitBias = "uniform" | "golden" | "random";
export type PaletteKey =
  | "deStijl"
  | "muted"
  | "monochrome"
  | "pastel"
  | "neonBoogie"
  | "custom"
  | "tinted";

export type CornerShape = "square" | "rounded" | "mixed";
export type MixStrategy = "random" | "size" | "depth" | "region";
export type RegionPattern = "checker" | "radial" | "halves";

/** Base form: a rounded rectangle, a perfect circle, or a stadium/capsule. */
export type ShapeKind = "rect" | "circle" | "capsule";

/** Spatial arrangement for layered-mode shapes. */
export type LayoutKind =
  | "freeform"
  | "grid"
  | "ring"
  | "sphere"
  | "helix"
  | "flow"
  | "tree"
  | "spiral"
  | "scatter"
  | "wave";

export interface Params {
  mode: GeneratorMode;
  algorithm: Algorithm;
  width: number;
  height: number;
  seed: number;
  palette: PaletteKey;
  customPalette: string[];
  /** Primary color for the `tinted` palette — a tint ramp is generated from it. */
  tintBase: string;
  colorWeights: number[] | null;
  fillRatio: number;
  minCellSize: number;
  maxDepth: number;
  splitBias: SplitBias;
  padding: number;
  bgColor: string;
  planeCount: number;
  planeSizeMin: number;
  planeSizeMax: number;
  planeRotation: number;
  boogieDensity: number;
  cornerRadius: number;
  cellInset: number;
  fillOpacity: number;
  // Layered (overlapping translucent shapes) mode
  layerCount: number;
  layerClusters: number;
  layerOpacity: number;
  layerSizeMin: number;
  layerSizeMax: number;
  // Spatial layout (layered mode only)
  layout: LayoutKind;
  layoutSpeed: number;
  layoutTurns: number;
  // Corner shape system
  cornerShape: CornerShape;
  mixStrategy: MixStrategy;
  roundRatio: number;
  cornerInvert: boolean;
  regionPattern: RegionPattern;
  cornerMorph: boolean;
  morphPeriod: number;
  // 3D
  render3d: boolean;
  extrudeDepth: number;
  cameraAzimuth: number;
  cameraElevation: number;
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Cell extends Rect {
  id: string;
  fill: string | null;
  rotation?: number;
  depth?: number;
  cornerRadius01?: number;
  shapeKind?: ShapeKind;
  /** Depth offset for 3D layouts (composition px; 0 = composition plane). */
  z?: number;
  /** Stable sequence index, used to map a cell into a spatial layout slot. */
  seq?: number;
}

export interface SplitNode {
  id: string;
  rect: Rect;
  orientation: "h" | "v" | "leaf";
  ratio?: number;
  depth: number;
  children?: [SplitNode, SplitNode];
  cell?: Cell;
}

export interface Composition {
  seed: number;
  width: number;
  height: number;
  background: string;
  cells: Cell[];
  tree?: SplitNode;
  meta: { mode: GeneratorMode };
}
