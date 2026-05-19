"use client";

import { useStore } from "@/state/store";
import { RangeSlider } from "../controls/RangeSlider";
import { SegmentedToggle } from "../controls/SegmentedToggle";

export function TimelinePanel() {
  const timing = useStore((s) => s.timing);
  const setTiming = useStore((s) => s.setTiming);
  const format = useStore((s) => s.format);
  const setFormat = useStore((s) => s.setFormat);
  const animationMode = useStore((s) => s.animationMode);

  return (
    <div className="panel">
      <div className="panel-header">Timeline</div>

      <RangeSlider
        label="Duration"
        value={timing.durationSeconds}
        min={1}
        max={30}
        step={1}
        format={(n) => `${n}s`}
        onChange={(n) => setTiming("durationSeconds", n)}
      />

      {animationMode === "accretion" || animationMode === "network" ? (
        <RangeSlider
          label="Stagger"
          value={timing.stagger}
          min={0.01}
          max={0.5}
          step={0.01}
          format={(n) => `${n.toFixed(2)}s`}
          onChange={(n) => setTiming("stagger", n)}
        />
      ) : null}

      {animationMode === "cascade" && (
        <RangeSlider
          label="Split interval"
          value={timing.splitInterval}
          min={0.05}
          max={1}
          step={0.05}
          format={(n) => `${n.toFixed(2)}s`}
          onChange={(n) => setTiming("splitInterval", n)}
        />
      )}

      {animationMode === "breathing" && (
        <RangeSlider
          label="Breath period"
          value={timing.breathPeriod}
          min={1}
          max={12}
          step={0.5}
          format={(n) => `${n.toFixed(1)}s`}
          onChange={(n) => setTiming("breathPeriod", n)}
        />
      )}

      <div className="row-label" style={{ marginTop: 4 }}><span>Format</span></div>
      <SegmentedToggle
        value={format}
        options={[
          { value: "wide", label: "Wide" },
          { value: "vertical", label: "Vertical" },
          { value: "square", label: "Square" },
        ]}
        onChange={setFormat}
      />

      <div className="row-label"><span>FPS</span></div>
      <SegmentedToggle
        value={timing.fps === 60 ? "60" : "30"}
        options={[
          { value: "30", label: "30" },
          { value: "60", label: "60" },
        ]}
        onChange={(v) => setTiming("fps", v === "60" ? 60 : 30)}
      />
    </div>
  );
}
