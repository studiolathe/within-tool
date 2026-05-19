import type { Params, Composition } from "./types";
import { Random } from "./random";
import { buildClassic } from "./builders/buildClassic";
import { buildDense } from "./builders/buildDense";
import { buildPlanes } from "./builders/buildPlanes";
import { buildBoogie } from "./builders/buildBoogie";
import { buildLayered } from "./builders/buildLayered";
import { assignCorners } from "./corners";
import { applyLayoutBase } from "./layout";

export function buildComposition(p: Params): Composition {
  const rng = new Random(p.seed);
  let comp: Composition;
  if (p.mode === "dense") comp = buildDense(p, rng);
  else if (p.mode === "planes") comp = buildPlanes(p, rng);
  else if (p.mode === "boogie") comp = buildBoogie(p, rng);
  else if (p.mode === "layered") comp = buildLayered(p, rng);
  else comp = buildClassic(p, rng);
  // Spatial layouts re-position layered shapes into a formation.
  if (p.mode === "layered") applyLayoutBase(comp.cells, p);
  // Per-cell corner radii (square / rounded / mixed). Runs after layout so the
  // `region` strategy reads final positions. In layered mode this only changes
  // rect-kind shapes — circles and capsules keep their form, since the renderer
  // derives their radius from shapeKind.
  assignCorners(comp.cells, p, rng);
  return comp;
}
