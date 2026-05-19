"use client";

import { useStore } from "@/state/store";
import { PRESETS } from "@/state/presets";
import { ColorWell } from "../controls/ColorWell";
import { generateTints } from "@/lib/color";
import { TINT_COUNT } from "@/generator/palettes";
import type { GeneratorMode, PaletteKey } from "@/generator/types";
import type { AnimationMode } from "@/animation/types";

const GEN_MODES: { value: GeneratorMode; label: string }[] = [
  { value: "classic", label: "Classic" },
  { value: "dense", label: "Dense" },
  { value: "planes", label: "Planes" },
  { value: "boogie", label: "Boogie" },
  { value: "layered", label: "Layered" },
];

const ANIM_MODES: { value: AnimationMode; label: string }[] = [
  { value: "accretion", label: "Accretion" },
  { value: "cascade", label: "Cascade" },
  { value: "network", label: "Network" },
  { value: "breathing", label: "Breathing" },
];

const PALETTES: { value: PaletteKey; label: string }[] = [
  { value: "deStijl", label: "De Stijl" },
  { value: "muted", label: "Muted" },
  { value: "monochrome", label: "Mono" },
  { value: "pastel", label: "Pastel" },
  { value: "neonBoogie", label: "Neon" },
  { value: "custom", label: "Custom" },
  { value: "tinted", label: "Tinted" },
];

export function PresetPanel() {
  const presetId = useStore((s) => s.presetId);
  const animationMode = useStore((s) => s.animationMode);
  const params = useStore((s) => s.params);
  const applyPreset = useStore((s) => s.applyPreset);
  const setAnimationMode = useStore((s) => s.setAnimationMode);
  const setParam = useStore((s) => s.setParam);

  const tints = generateTints(params.tintBase, TINT_COUNT);

  return (
    <div className="panel">
      <div className="panel-header">Preset</div>
      <div className="panel-row">
        <label>Preset</label>
        <select
          className="select"
          style={{ width: 150 }}
          value={presetId ?? ""}
          onChange={(e) => applyPreset(e.target.value)}
        >
          <option value="" disabled>Custom</option>
          {PRESETS.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </select>
      </div>
      <div className="panel-row">
        <label>Background</label>
        <ColorWell value={params.bgColor} onChange={(v) => setParam("bgColor", v)} />
      </div>

      <div className="divider" />

      <div className="panel-row">
        <label>Generator</label>
        <select
          className="select"
          style={{ width: 150 }}
          value={params.mode}
          onChange={(e) => setParam("mode", e.target.value as GeneratorMode)}
        >
          {GEN_MODES.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>

      <div className="panel-row">
        <label>Animation</label>
        <select
          className="select"
          style={{ width: 150 }}
          value={animationMode}
          onChange={(e) => setAnimationMode(e.target.value as AnimationMode)}
        >
          {ANIM_MODES.map((m) => (
            <option key={m.value} value={m.value}>{m.label}</option>
          ))}
        </select>
      </div>

      <div className="row-label" style={{ marginTop: 6 }}><span>Palette</span></div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
        {PALETTES.map((p) => (
          <button
            key={p.value}
            className={`pill ${params.palette === p.value ? "active" : ""}`}
            style={{ height: 28, fontSize: 12, padding: "0 8px" }}
            onClick={() => setParam("palette", p.value)}
          >
            {p.label}
          </button>
        ))}
      </div>
      {params.palette === "custom" && (
        <input
          className="input-text"
          type="text"
          placeholder="#E63946, #F2D43D, …"
          value={params.customPalette.join(", ")}
          onChange={(e) =>
            setParam(
              "customPalette",
              e.target.value
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
            )
          }
        />
      )}
      {params.palette === "tinted" && (
        <>
          <div className="panel-row">
            <label>Primary color</label>
            <ColorWell value={params.tintBase} onChange={(v) => setParam("tintBase", v)} />
          </div>
          <div style={{ display: "flex", borderRadius: 6, overflow: "hidden" }}>
            {tints.map((c, i) => (
              <div key={i} style={{ flex: 1, height: 18, background: c }} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
