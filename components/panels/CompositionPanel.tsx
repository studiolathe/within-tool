"use client";

import { useStore } from "@/state/store";
import { RangeSlider } from "../controls/RangeSlider";
import { SeedField } from "../controls/SeedField";
import { SegmentedToggle } from "../controls/SegmentedToggle";
import type {
  Algorithm,
  SplitBias,
  CornerShape,
  MixStrategy,
  RegionPattern,
  LayoutKind,
} from "@/generator/types";

const LAYOUTS: { value: LayoutKind; label: string }[] = [
  { value: "freeform", label: "Freeform" },
  { value: "grid", label: "Grid" },
  { value: "ring", label: "Ring" },
  { value: "sphere", label: "Sphere" },
  { value: "helix", label: "Helix" },
  { value: "flow", label: "Flow" },
  { value: "tree", label: "Tree / Graph" },
  { value: "spiral", label: "Spiral" },
  { value: "scatter", label: "Scatter" },
  { value: "wave", label: "Wave" },
];

const ALGORITHMS: { value: Algorithm; label: string }[] = [
  { value: "binary", label: "Binary" },
  { value: "gridMerge", label: "Grid" },
];

const BIASES: { value: SplitBias; label: string }[] = [
  { value: "golden", label: "Golden" },
  { value: "uniform", label: "Uniform" },
  { value: "random", label: "Random" },
];

const CORNER_SHAPES: { value: CornerShape; label: string }[] = [
  { value: "square", label: "Square" },
  { value: "rounded", label: "Rounded" },
  { value: "mixed", label: "Mixed" },
];

const MIX_STRATEGIES: { value: MixStrategy; label: string }[] = [
  { value: "random", label: "Random" },
  { value: "size", label: "Size" },
  { value: "depth", label: "Depth" },
  { value: "region", label: "Region" },
];

const REGION_PATTERNS: { value: RegionPattern; label: string }[] = [
  { value: "checker", label: "Checker" },
  { value: "radial", label: "Radial" },
  { value: "halves", label: "Halves" },
];

export function CompositionPanel() {
  const params = useStore((s) => s.params);
  const setParam = useStore((s) => s.setParam);
  const mode = params.mode;

  return (
    <div className="panel">
      <div className="panel-header">Composition</div>

      <SeedField />

      {(mode === "classic" || mode === "dense") && (
        <>
          <div className="row-label" style={{ marginTop: 4 }}><span>Algorithm</span></div>
          <SegmentedToggle
            value={params.algorithm}
            options={ALGORITHMS}
            onChange={(v) => setParam("algorithm", v)}
          />
        </>
      )}

      <RangeSlider
        label="Padding"
        value={params.padding}
        min={0}
        max={300}
        step={5}
        onChange={(n) => setParam("padding", n)}
      />

      {mode === "layered" && (
        <>
          <div className="panel-row">
            <label>Layout</label>
            <select
              className="select"
              style={{ width: 150 }}
              value={params.layout}
              onChange={(e) => setParam("layout", e.target.value as LayoutKind)}
            >
              {LAYOUTS.map((l) => (
                <option key={l.value} value={l.value}>{l.label}</option>
              ))}
            </select>
          </div>
          {params.layout !== "freeform" && (
            <RangeSlider
              label="Layout motion"
              value={params.layoutSpeed}
              min={0}
              max={4}
              step={0.1}
              format={(n) => n.toFixed(1)}
              onChange={(n) => setParam("layoutSpeed", n)}
            />
          )}
          {(params.layout === "helix" || params.layout === "spiral") && (
            <RangeSlider
              label="Turns"
              value={params.layoutTurns}
              min={1}
              max={12}
              step={1}
              onChange={(n) => setParam("layoutTurns", n)}
            />
          )}
          <RangeSlider
            label="Shape count"
            value={params.layerCount}
            min={4}
            max={200}
            step={2}
            onChange={(n) => setParam("layerCount", n)}
          />
          <RangeSlider
            label="Clusters"
            value={params.layerClusters}
            min={1}
            max={24}
            step={1}
            onChange={(n) => setParam("layerClusters", n)}
          />
          <RangeSlider
            label="Layer opacity"
            value={params.layerOpacity}
            min={0.1}
            max={1}
            step={0.05}
            format={(n) => n.toFixed(2)}
            onChange={(n) => setParam("layerOpacity", n)}
          />
          <RangeSlider
            label="Min size"
            value={params.layerSizeMin}
            min={10}
            max={1200}
            step={10}
            onChange={(n) => setParam("layerSizeMin", n)}
          />
          <RangeSlider
            label="Max size"
            value={params.layerSizeMax}
            min={10}
            max={1600}
            step={10}
            onChange={(n) => setParam("layerSizeMax", n)}
          />
        </>
      )}

      {mode !== "layered" && (
        <RangeSlider
          label="Fill ratio"
          value={params.fillRatio}
          min={0}
          max={1}
          step={0.05}
          format={(n) => n.toFixed(2)}
          onChange={(n) => setParam("fillRatio", n)}
        />
      )}

      <div className="row-label" style={{ marginTop: 4 }}><span>Corner shape</span></div>
      <SegmentedToggle
        value={params.cornerShape}
        options={CORNER_SHAPES}
        onChange={(v) => setParam("cornerShape", v)}
      />
      {mode === "layered" && (
        <div className="row-label" style={{ opacity: 0.5, marginTop: -2 }}>
          <span>Applies to rectangles — circles &amp; capsules keep their form</span>
        </div>
      )}

      {params.cornerShape !== "square" && (
        <RangeSlider
          label="Corner radius"
          value={params.cornerRadius}
          min={0}
          max={1}
          step={0.05}
          format={(n) => n.toFixed(2)}
          onChange={(n) => setParam("cornerRadius", n)}
        />
      )}

      {params.cornerShape === "mixed" && (
        <>
          <div className="row-label"><span>Mix strategy</span></div>
          <SegmentedToggle
            value={params.mixStrategy}
            options={MIX_STRATEGIES}
            onChange={(v) => setParam("mixStrategy", v)}
          />
          {params.mixStrategy === "region" && (
            <SegmentedToggle
              value={params.regionPattern}
              options={REGION_PATTERNS}
              onChange={(v) => setParam("regionPattern", v)}
            />
          )}
          {params.mixStrategy !== "depth" && (
            <RangeSlider
              label="Round ratio"
              value={params.roundRatio}
              min={0}
              max={1}
              step={0.05}
              format={(n) => n.toFixed(2)}
              onChange={(n) => setParam("roundRatio", n)}
            />
          )}
          <label className="checkbox">
            <input
              type="checkbox"
              checked={params.cornerInvert}
              onChange={(e) => setParam("cornerInvert", e.target.checked)}
            />
            Invert sharp / rounded
          </label>
        </>
      )}

      {mode !== "layered" && (
        <RangeSlider
          label="Fill opacity"
          value={params.fillOpacity}
          min={0}
          max={1}
          step={0.05}
          format={(n) => n.toFixed(2)}
          onChange={(n) => setParam("fillOpacity", n)}
        />
      )}

      <RangeSlider
        label="Cell inset"
        value={params.cellInset}
        min={-40}
        max={40}
        step={1}
        onChange={(n) => setParam("cellInset", n)}
      />

      {(mode === "classic" || mode === "dense") && params.algorithm === "binary" && (
        <>
          <RangeSlider
            label="Min cell"
            value={params.minCellSize}
            min={20}
            max={400}
            step={5}
            onChange={(n) => setParam("minCellSize", n)}
          />
          <RangeSlider
            label="Max depth"
            value={params.maxDepth}
            min={1}
            max={10}
            step={1}
            onChange={(n) => setParam("maxDepth", n)}
          />
          <div className="row-label"><span>Split bias</span></div>
          <SegmentedToggle
            value={params.splitBias}
            options={BIASES}
            onChange={(v) => setParam("splitBias", v)}
          />
        </>
      )}

      {mode === "planes" && (
        <>
          <RangeSlider
            label="Plane count"
            value={params.planeCount}
            min={1}
            max={120}
            step={1}
            onChange={(n) => setParam("planeCount", n)}
          />
          <RangeSlider
            label="Min size"
            value={params.planeSizeMin}
            min={20}
            max={800}
            step={10}
            onChange={(n) => setParam("planeSizeMin", n)}
          />
          <RangeSlider
            label="Max size"
            value={params.planeSizeMax}
            min={20}
            max={1200}
            step={10}
            onChange={(n) => setParam("planeSizeMax", n)}
          />
          <RangeSlider
            label="Rotation"
            value={params.planeRotation}
            min={0}
            max={45}
            step={1}
            format={(n) => `${n}°`}
            onChange={(n) => setParam("planeRotation", n)}
          />
        </>
      )}

      {mode === "boogie" && (
        <RangeSlider
          label="Density"
          value={params.boogieDensity}
          min={4}
          max={60}
          step={1}
          onChange={(n) => setParam("boogieDensity", n)}
        />
      )}
    </div>
  );
}
