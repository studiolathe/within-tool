"use client";

import { PresetPanel } from "./panels/PresetPanel";
import { CompositionPanel } from "./panels/CompositionPanel";
import { DimensionPanel } from "./panels/DimensionPanel";
import { TimelinePanel } from "./panels/TimelinePanel";
import { ExportPanel } from "./panels/ExportPanel";

interface Props {
  onExportPNG: () => void;
  onExportSVG: () => void;
  onExportMP4: () => void;
}

export function Sidebar(props: Props) {
  return (
    <aside className="sidebar">
      <PresetPanel />
      <CompositionPanel />
      <DimensionPanel />
      <TimelinePanel />
      <ExportPanel {...props} />
    </aside>
  );
}
