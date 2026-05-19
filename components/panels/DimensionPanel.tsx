"use client";

import { useStore } from "@/state/store";
import { RangeSlider } from "../controls/RangeSlider";
import { SegmentedToggle } from "../controls/SegmentedToggle";
import type { PanMode } from "@/animation/types";

const PAN_MODES: { value: PanMode; label: string }[] = [
  { value: "none", label: "None" },
  { value: "sweep", label: "Sweep" },
  { value: "orbit", label: "Orbit" },
];

export function DimensionPanel() {
  const params = useStore((s) => s.params);
  const setParam = useStore((s) => s.setParam);
  const timing = useStore((s) => s.timing);
  const setTiming = useStore((s) => s.setTiming);

  return (
    <div className="panel">
      <div className="panel-header">Dimension</div>

      <label className="checkbox">
        <input
          type="checkbox"
          checked={params.render3d}
          onChange={(e) => setParam("render3d", e.target.checked)}
        />
        3D extrude
      </label>

      {params.render3d && (
        <>
          <RangeSlider
            label="Extrude depth"
            value={params.extrudeDepth}
            min={0}
            max={600}
            step={10}
            onChange={(n) => setParam("extrudeDepth", n)}
          />
          <RangeSlider
            label="Azimuth"
            value={params.cameraAzimuth}
            min={-180}
            max={180}
            step={1}
            format={(n) => `${n}°`}
            onChange={(n) => setParam("cameraAzimuth", n)}
          />
          <RangeSlider
            label="Elevation"
            value={params.cameraElevation}
            min={-85}
            max={85}
            step={1}
            format={(n) => `${n}°`}
            onChange={(n) => setParam("cameraElevation", n)}
          />
          <div className="row-label"><span>Camera pan</span></div>
          <SegmentedToggle
            value={timing.panMode}
            options={PAN_MODES}
            onChange={(v) => setTiming("panMode", v)}
          />
          {timing.panMode === "sweep" && (
            <RangeSlider
              label="Pan amount"
              value={timing.panAmount}
              min={5}
              max={90}
              step={1}
              format={(n) => `${n}°`}
              onChange={(n) => setTiming("panAmount", n)}
            />
          )}
        </>
      )}

      <div className="divider" />

      <label className="checkbox">
        <input
          type="checkbox"
          checked={params.cornerMorph}
          onChange={(e) => setParam("cornerMorph", e.target.checked)}
        />
        Corner morph
      </label>

      {params.cornerMorph && (
        <RangeSlider
          label="Morph period"
          value={params.morphPeriod}
          min={0.5}
          max={20}
          step={0.5}
          format={(n) => `${n.toFixed(1)}s`}
          onChange={(n) => setParam("morphPeriod", n)}
        />
      )}
    </div>
  );
}
