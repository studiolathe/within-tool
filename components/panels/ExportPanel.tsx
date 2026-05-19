"use client";

import { useStore } from "@/state/store";
import { Pill } from "../controls/Pill";

interface Props {
  onExportPNG: () => void;
  onExportSVG: () => void;
  onExportMP4: () => void;
}

export function ExportPanel({ onExportPNG, onExportSVG, onExportMP4 }: Props) {
  const ui = useStore((s) => s.ui);
  const recording = ui.recording;
  return (
    <div className="panel">
      <div className="panel-header">Export</div>
      <div style={{ display: "flex", gap: 6 }}>
        <Pill onClick={onExportPNG} disabled={recording} style={{ flex: 1 }}>PNG</Pill>
        <Pill onClick={onExportSVG} disabled={recording} style={{ flex: 1 }}>SVG</Pill>
      </div>
      <Pill primary onClick={onExportMP4} disabled={recording}>
        {recording ? ui.exportLabel || "Working…" : "Export MP4"}
      </Pill>
      {recording && (
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${Math.round(ui.exportProgress * 100)}%` }} />
        </div>
      )}
    </div>
  );
}
