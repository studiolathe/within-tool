"use client";

import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import type { AnimationFrame } from "@/animation/types";

const DEG2RAD = Math.PI / 180;

interface Props {
  frameRef: React.RefObject<AnimationFrame | null>;
  width: number;
  height: number;
  extrudeDepth: number;
  azimuth: number;
  elevation: number;
  layoutActive: boolean;
}

/**
 * Positions the perspective camera each frame. Framing distance is derived from
 * the composition's bounding sphere — rotation-invariant, so no tilt or pan
 * angle can crop the composition.
 */
export function CameraRig({
  frameRef,
  width,
  height,
  extrudeDepth,
  azimuth,
  elevation,
  layoutActive,
}: Props) {
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (!(cam as { isPerspectiveCamera?: boolean }).isPerspectiveCamera) return;

    const f = frameRef.current;
    const az = (f?.camera?.azimuth ?? azimuth) * DEG2RAD;
    const el = (f?.camera?.elevation ?? elevation) * DEG2RAD;

    // Spatial layouts extend cells through real depth (~the layout radius),
    // so frame against that rather than the flat extrude depth.
    const depth = layoutActive ? Math.min(width, height) : extrudeDepth;
    const radius = 0.5 * Math.hypot(width, height, depth);
    const aspect = size.height > 0 ? size.width / size.height : 1;
    const vFov = cam.fov * DEG2RAD;
    const hFov = 2 * Math.atan(Math.tan(vFov / 2) * aspect);
    const minFov = Math.min(vFov, hFov);
    const distance = (radius / Math.sin(minFov / 2)) * 1.1;

    // Layout shapes straddle z=0; extruded boxes rise from z=0 to extrudeDepth.
    const cz = layoutActive ? 0 : extrudeDepth / 2;
    const dirX = Math.cos(el) * Math.sin(az);
    const dirY = Math.sin(el);
    const dirZ = Math.cos(el) * Math.cos(az);

    cam.position.set(dirX * distance, dirY * distance, cz + dirZ * distance);
    cam.up.set(0, 1, 0);
    cam.lookAt(0, 0, cz);
    cam.near = Math.max(1, distance - radius * 2);
    cam.far = distance + radius * 2;
    cam.updateProjectionMatrix();
  });

  return null;
}
