import * as THREE from "three";

interface CellMaterialOptions {
  render3d: boolean;
  layered: boolean;
}

/**
 * Material for cells. Per-instance color is supplied by BatchedMesh.
 * - 3D: PBR material so the directional light shades extruded boxes.
 * - layered: unlit + translucent so overlapping shapes blend (opacity set
 *   separately via the material's `opacity`).
 * - tiled 2D: unlit, opaque — exact flat albedo.
 * Geometry is real (rounded-rect / circle / capsule / extruded box) — no
 * shader-side corner logic, no ellipse distortion.
 */
export function createCellMaterial(opts: CellMaterialOptions): THREE.Material {
  if (opts.render3d) {
    return new THREE.MeshStandardMaterial({
      roughness: 0.62,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
  }
  if (opts.layered) {
    return new THREE.MeshBasicMaterial({
      side: THREE.DoubleSide,
      transparent: true,
      depthTest: false,
      depthWrite: false,
    });
  }
  return new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
}

const edgeVertex = /* glsl */ `
  attribute float aOpacity;
  attribute float aPulse;
  varying float vOpacity;
  varying float vPulse;
  void main() {
    vOpacity = aOpacity;
    vPulse = aPulse;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;

const edgeFragment = /* glsl */ `
  precision highp float;
  varying float vOpacity;
  varying float vPulse;
  uniform vec3 uColor;
  void main() {
    float a = vOpacity * (0.25 + 0.75 * vPulse);
    if (a <= 0.001) discard;
    gl_FragColor = vec4(uColor, a);
  }
`;

export function createEdgeMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    vertexShader: edgeVertex,
    fragmentShader: edgeFragment,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uColor: { value: new THREE.Color("#ffffff") },
    },
  });
}
