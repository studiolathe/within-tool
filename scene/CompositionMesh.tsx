"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { createCellMaterial, createEdgeMaterial } from "./cellMaterial";
import { buildCellGeometry } from "./cellGeometry";
import { cornerPixelRadius } from "@/lib/corner";
import { walkTree } from "@/generator/algorithms/binarySplit";
import type { Composition, ShapeKind } from "@/generator/types";
import type { AnimationFrame } from "@/animation/types";

const MAX_EDGES = 4096;
const MORPH_LEVELS = 9;
const Z_EPS = 0.002;
const DEG2RAD = Math.PI / 180;

interface Props {
  composition: Composition;
  frameRef: React.RefObject<AnimationFrame | null>;
  render3d: boolean;
  extrudeDepth: number;
  cellInset: number;
  fillOpacity: number;
  cornerMorph: boolean;
  morphPeriod: number;
  fps: number;
  layered: boolean;
  layerOpacity: number;
}

interface Unit {
  id: string;
  w: number;
  h: number;
  cr: number;
  shapeKind: ShapeKind;
}

interface UnitRecord {
  instanceId: number;
  geometryIds: number[];
  morphOffset: number;
}

interface BatchedBundle {
  mesh: THREE.BatchedMesh;
  byId: Map<string, UnitRecord>;
  records: UnitRecord[];
}

const tmpMatrix = new THREE.Matrix4();
const tmpPos = new THREE.Vector3();
const tmpQuat = new THREE.Quaternion();
const tmpScale = new THREE.Vector3();
const tmpEuler = new THREE.Euler();
const tmpColor = new THREE.Color();
const tmpBg = new THREE.Color();

function clamp01(n: number): number {
  return Math.max(0, Math.min(1, n));
}

function collectUnits(composition: Composition): Unit[] {
  const units: Unit[] = [];
  for (const c of composition.cells) {
    units.push({
      id: c.id,
      w: c.w,
      h: c.h,
      cr: c.cornerRadius01 ?? 0,
      shapeKind: c.shapeKind ?? "rect",
    });
  }
  // Cascade mode also renders intermediate subdivision-tree nodes (background
  // covers), so those rects need a pre-built geometry too.
  if (composition.tree) {
    walkTree(composition.tree, (node) => {
      if (node.children) {
        units.push({ id: node.id, w: node.rect.w, h: node.rect.h, cr: 0, shapeKind: "rect" });
      }
    });
  }
  return units;
}

function buildBundle(
  composition: Composition,
  render3d: boolean,
  extrudeDepth: number,
  cellInset: number,
  cornerMorph: boolean,
  material: THREE.Material
): BatchedBundle {
  const units = collectUnits(composition);
  const depth = render3d ? extrudeDepth : 0;
  const levels = cornerMorph ? MORPH_LEVELS : 1;

  // Build every cell's geometry (at every morph level when morphing).
  const geomsPerUnit: THREE.BufferGeometry[][] = units.map((u) => {
    const insetW = Math.max(0.01, u.w + cellInset * 2);
    const insetH = Math.max(0.01, u.h + cellInset * 2);
    // A zero corner radius forces hard square corners on every shape — a
    // "circle" becomes a square, a "capsule" a rectangle. Otherwise circles
    // and capsules use the full radius (half the shorter side) and rectangles
    // stay capped so they never read as a pill.
    const maxR =
      u.cr <= 0
        ? 0
        : u.shapeKind === "rect"
          ? cornerPixelRadius(u.cr, insetW, insetH)
          : Math.min(insetW, insetH) / 2;
    const out: THREE.BufferGeometry[] = [];
    for (let l = 0; l < levels; l++) {
      const r = levels === 1 ? maxR : (l / (levels - 1)) * maxR;
      out.push(buildCellGeometry(insetW, insetH, r, depth));
    }
    return out;
  });

  let totalVerts = 0;
  let totalIndices = 0;
  for (const arr of geomsPerUnit) {
    for (const g of arr) {
      totalVerts += g.attributes.position.count;
      totalIndices += g.index ? g.index.count : 0;
    }
  }

  const mesh = new THREE.BatchedMesh(
    Math.max(1, units.length),
    totalVerts + 64,
    totalIndices + 64,
    material
  );
  mesh.frustumCulled = false;

  const byId = new Map<string, UnitRecord>();
  const records: UnitRecord[] = [];
  for (let i = 0; i < units.length; i++) {
    const geomIds = geomsPerUnit[i].map((g) => mesh.addGeometry(g));
    const instanceId = mesh.addInstance(geomIds[0]);
    const rec: UnitRecord = { instanceId, geometryIds: geomIds, morphOffset: (i * 0.137) % 1 };
    byId.set(units[i].id, rec);
    records.push(rec);
    mesh.setVisibleAt(instanceId, false);
    geomsPerUnit[i].forEach((g) => g.dispose());
  }

  return { mesh, byId, records };
}

export function CompositionMesh({
  composition,
  frameRef,
  render3d,
  extrudeDepth,
  cellInset,
  fillOpacity,
  cornerMorph,
  morphPeriod,
  fps,
  layered,
  layerOpacity,
}: Props) {
  const cellMat = useMemo(
    () => createCellMaterial({ render3d, layered }),
    [render3d, layered]
  );
  const edgeMat = useMemo(() => createEdgeMaterial(), []);

  // Layered mode draws translucent overlapping shapes — opacity is a live knob,
  // updated in place so the slider doesn't trigger a full geometry rebuild.
  useEffect(() => {
    (cellMat as THREE.Material & { opacity: number }).opacity = layered ? layerOpacity : 1;
  }, [cellMat, layered, layerOpacity]);
  const [bundle, setBundle] = useState<BatchedBundle | null>(null);
  const bundleRef = useRef<BatchedBundle | null>(null);
  const prevBundleRef = useRef<BatchedBundle | null>(null);

  useEffect(() => {
    const built = buildBundle(composition, render3d, extrudeDepth, cellInset, cornerMorph, cellMat);
    bundleRef.current = built;
    setBundle(built);
    // Disposal is deferred to the effect below: the previous BatchedMesh is
    // still mounted in the <primitive> until React commits this new bundle.
    // Disposing it here would free a mesh the renderer is still drawing,
    // which crashes the render loop (null internal texture).
  }, [composition, render3d, extrudeDepth, cellInset, cornerMorph, cellMat]);

  // Once a new bundle is committed, the <primitive> swap has detached the old
  // mesh from the scene — only now is it safe to dispose it. The material is
  // only disposed when it is genuinely no longer in use (it is shared across
  // rebuilds that don't change render3d/layered).
  useEffect(() => {
    const prev = prevBundleRef.current;
    prevBundleRef.current = bundle;
    if (prev && prev !== bundle) {
      prev.mesh.dispose();
      const prevMat = prev.mesh.material as THREE.Material;
      const curMat = bundle?.mesh.material as THREE.Material | undefined;
      if (prevMat !== curMat) prevMat.dispose();
    }
  }, [bundle]);

  useEffect(() => {
    return () => {
      const current = bundleRef.current;
      if (current) {
        current.mesh.dispose();
        (current.mesh.material as THREE.Material).dispose();
      }
      edgeMat.dispose();
    };
  }, [edgeMat]);

  // --- Edge instanced mesh (network mode) -----------------------------------
  const edgeRef = useRef<THREE.InstancedMesh>(null);
  const edgeOpacityAttr = useMemo(
    () => new THREE.InstancedBufferAttribute(new Float32Array(MAX_EDGES), 1),
    []
  );
  const edgePulseAttr = useMemo(
    () => new THREE.InstancedBufferAttribute(new Float32Array(MAX_EDGES), 1),
    []
  );

  useEffect(() => {
    const mesh = edgeRef.current;
    if (!mesh) return;
    mesh.geometry.setAttribute("aOpacity", edgeOpacityAttr);
    mesh.geometry.setAttribute("aPulse", edgePulseAttr);
    mesh.frustumCulled = false;
    mesh.count = 0;
  }, [edgeOpacityAttr, edgePulseAttr]);

  useFrame(() => {
    const f = frameRef.current;
    const b = bundleRef.current;
    const W = composition.width;
    const H = composition.height;

    if (f && b) {
      const { mesh, records, byId } = b;
      for (const rec of records) mesh.setVisibleAt(rec.instanceId, false);
      tmpBg.set(f.background);

      const periodFrames = Math.max(8, morphPeriod * fps);
      const frameIndex = f.frameIndex ?? 0;
      let zi = 0;

      for (let i = 0; i < f.cells.length; i++) {
        const rc = f.cells[i];
        const rec = byId.get(rc.id);
        if (!rec) continue;
        if (render3d && rc.opacity < 0.02) continue;

        const cx = rc.x + rc.w / 2 - W / 2;
        const cy = -(rc.y + rc.h / 2 - H / 2);
        // 3D layouts position cells in real depth; 2D ignores z (flat projection).
        const cz = (render3d ? rc.z ?? 0 : 0) + zi++ * Z_EPS;

        tmpPos.set(cx, cy, cz);
        tmpEuler.set(0, 0, (rc.rotation ?? 0) * DEG2RAD);
        tmpQuat.setFromEuler(tmpEuler);
        const sxy = rc.scale;
        const sz = render3d ? Math.max(0.001, clamp01(rc.opacity)) : 1;
        tmpScale.set(sxy, sxy, sz);
        tmpMatrix.compose(tmpPos, tmpQuat, tmpScale);
        mesh.setMatrixAt(rec.instanceId, tmpMatrix);

        tmpColor.set(rc.fill);
        if (render3d) {
          if (fillOpacity < 1) tmpColor.lerp(tmpBg, 1 - fillOpacity);
        } else if (layered) {
          // Translucency comes from the material's global opacity; keep the
          // instance color at full strength so overlaps blend cleanly.
        } else {
          tmpColor.lerp(tmpBg, 1 - clamp01(rc.opacity * fillOpacity));
        }
        mesh.setColorAt(rec.instanceId, tmpColor);

        if (cornerMorph && rec.geometryIds.length > 1) {
          const phase = frameIndex / periodFrames + rec.morphOffset;
          const m = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2);
          const lvl = Math.round(m * (rec.geometryIds.length - 1));
          mesh.setGeometryIdAt(rec.instanceId, rec.geometryIds[lvl]);
        }

        mesh.setVisibleAt(rec.instanceId, true);
      }
    }

    // Edges
    const edgeMesh = edgeRef.current;
    if (edgeMesh && f) {
      const edges = f.edges ?? [];
      const ec = Math.min(edges.length, MAX_EDGES);
      const opArr = edgeOpacityAttr.array as Float32Array;
      const puArr = edgePulseAttr.array as Float32Array;
      for (let i = 0; i < ec; i++) {
        const e = edges[i];
        const ax = e.x1 - W / 2;
        const ay = -(e.y1 - H / 2);
        const bx = e.x2 - W / 2;
        const by = -(e.y2 - H / 2);
        const mx = (ax + bx) / 2;
        const my = (ay + by) / 2;
        const dx = bx - ax;
        const dy = by - ay;
        const len = Math.hypot(dx, dy);
        const angle = Math.atan2(dy, dx);
        tmpPos.set(mx, my, 0.5);
        tmpEuler.set(0, 0, angle);
        tmpQuat.setFromEuler(tmpEuler);
        tmpScale.set(len, Math.max(1.5, Math.min(W, H) * 0.0015), 1);
        tmpMatrix.compose(tmpPos, tmpQuat, tmpScale);
        edgeMesh.setMatrixAt(i, tmpMatrix);
        opArr[i] = e.opacity;
        puArr[i] = e.pulse;
      }
      edgeMesh.count = ec;
      edgeMesh.instanceMatrix.needsUpdate = true;
      edgeOpacityAttr.needsUpdate = true;
      edgePulseAttr.needsUpdate = true;
    }
  });

  return (
    <group>
      {bundle && <primitive object={bundle.mesh} />}
      <instancedMesh ref={edgeRef} args={[undefined, undefined, MAX_EDGES]} material={edgeMat}>
        <planeGeometry args={[1, 1]} />
      </instancedMesh>
    </group>
  );
}
