import * as THREE from "three";

/**
 * Arc subdivision per corner, scaled to the corner radius. Small rounded-rect
 * corners need few segments; a full circle/capsule needs many to read as a
 * true smooth curve rather than a faceted polygon.
 */
function curveSegmentsFor(radiusPx: number): number {
  return Math.max(6, Math.min(48, Math.ceil(radiusPx / 5)));
}

/**
 * A rounded-rectangle Shape centered on the origin, built in pixel units.
 * Each corner is a true circular quarter-arc of radius `r` — no UV space, no
 * non-uniform scaling, so the arc is identical on the long and short edges.
 */
export function buildRoundedRectShape(w: number, h: number, r: number): THREE.Shape {
  const hw = Math.max(0.01, w / 2);
  const hh = Math.max(0.01, h / 2);
  const rad = Math.max(0, Math.min(r, hw, hh));
  const shape = new THREE.Shape();
  const HALF_PI = Math.PI / 2;

  if (rad < 0.01) {
    shape.moveTo(-hw, -hh);
    shape.lineTo(hw, -hh);
    shape.lineTo(hw, hh);
    shape.lineTo(-hw, hh);
    shape.closePath();
    return shape;
  }

  shape.moveTo(-hw + rad, -hh);
  shape.lineTo(hw - rad, -hh);
  shape.absarc(hw - rad, -hh + rad, rad, -HALF_PI, 0, false);
  shape.lineTo(hw, hh - rad);
  shape.absarc(hw - rad, hh - rad, rad, 0, HALF_PI, false);
  shape.lineTo(-hw + rad, hh);
  shape.absarc(-hw + rad, hh - rad, rad, HALF_PI, Math.PI, false);
  shape.lineTo(-hw, -hh + rad);
  shape.absarc(-hw + rad, -hh + rad, rad, Math.PI, Math.PI * 1.5, false);
  shape.closePath();
  return shape;
}

/**
 * Geometry for a single cell. `depth <= 0` → a flat rounded rect (ShapeGeometry);
 * `depth > 0` → an extruded rounded box. Always indexed so a BatchedMesh can
 * batch a consistent set.
 */
export function buildCellGeometry(
  w: number,
  h: number,
  radiusPx: number,
  depth: number
): THREE.BufferGeometry {
  const shape = buildRoundedRectShape(w, h, radiusPx);
  const segments = curveSegmentsFor(radiusPx);
  let geom: THREE.BufferGeometry;
  if (depth > 0) {
    geom = new THREE.ExtrudeGeometry(shape, {
      depth,
      bevelEnabled: false,
      curveSegments: segments,
      steps: 1,
    });
  } else {
    geom = new THREE.ShapeGeometry(shape, segments);
  }
  if (!geom.index) {
    const count = geom.attributes.position.count;
    const idx = new Uint32Array(count);
    for (let i = 0; i < count; i++) idx[i] = i;
    geom.setIndex(new THREE.BufferAttribute(idx, 1));
  }
  geom.computeVertexNormals();
  return geom;
}
