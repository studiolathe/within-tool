"use client";

import { Canvas, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import { OrthographicCamera, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { CompositionMesh } from "./CompositionMesh";
import { CameraRig } from "./CameraRig";
import type { Composition } from "@/generator/types";
import type { AnimationFrame } from "@/animation/types";

interface Props {
  composition: Composition;
  background: string;
  frameRef: React.RefObject<AnimationFrame | null>;
  cellInset: number;
  fillOpacity: number;
  render3d: boolean;
  extrudeDepth: number;
  cameraAzimuth: number;
  cameraElevation: number;
  cornerMorph: boolean;
  morphPeriod: number;
  fps: number;
  layered: boolean;
  layerOpacity: number;
  layoutActive: boolean;
  glRef?: React.RefObject<THREE.WebGLRenderer | null>;
}

export function Scene(props: Props) {
  const { composition, background, frameRef, render3d, glRef } = props;
  const halfW = composition.width / 2;
  const halfH = composition.height / 2;

  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ preserveDrawingBuffer: true, alpha: false, antialias: true }}
      style={{ width: "100%", height: "100%", display: "block" }}
      onCreated={({ gl, scene }) => {
        scene.background = new THREE.Color(background);
        if (glRef) glRef.current = gl;
      }}
    >
      <BackgroundUpdater color={background} />

      {render3d ? (
        <>
          <PerspectiveCamera makeDefault fov={35} near={1} far={100000} position={[0, 0, 2000]} />
          <CameraRig
            frameRef={frameRef}
            width={composition.width}
            height={composition.height}
            extrudeDepth={props.extrudeDepth}
            azimuth={props.cameraAzimuth}
            elevation={props.cameraElevation}
            layoutActive={props.layoutActive}
          />
          <ambientLight intensity={0.55} />
          <directionalLight position={[0.4, 0.9, 0.7]} intensity={1.15} />
        </>
      ) : (
        <>
          <OrthographicCamera
            makeDefault
            left={-halfW}
            right={halfW}
            top={halfH}
            bottom={-halfH}
            near={0.1}
            far={1000}
            position={[0, 0, 100]}
          />
          <ambientLight intensity={1.0} />
        </>
      )}

      <CompositionMesh
        composition={composition}
        frameRef={frameRef}
        render3d={render3d}
        extrudeDepth={props.extrudeDepth}
        cellInset={props.cellInset}
        fillOpacity={props.fillOpacity}
        cornerMorph={props.cornerMorph}
        morphPeriod={props.morphPeriod}
        fps={props.fps}
        layered={props.layered}
        layerOpacity={props.layerOpacity}
      />
    </Canvas>
  );
}

function BackgroundUpdater({ color }: { color: string }) {
  const scene = useThree((s) => s.scene);
  const ref = useRef<string>("");
  useEffect(() => {
    if (ref.current === color) return;
    ref.current = color;
    scene.background = new THREE.Color(color);
  }, [color, scene]);
  return null;
}
