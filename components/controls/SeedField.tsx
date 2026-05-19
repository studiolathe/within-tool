"use client";

import { useStore } from "@/state/store";
import { Pill } from "./Pill";

export function SeedField() {
  const seed = useStore((s) => s.params.seed);
  const setParam = useStore((s) => s.setParam);
  const shuffleSeed = useStore((s) => s.shuffleSeed);
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <input
        className="input-text"
        type="text"
        value={seed.toFixed(6)}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (!Number.isNaN(n)) setParam("seed", n);
        }}
        style={{ flex: 1, fontFamily: "ui-monospace, Menlo, monospace" }}
      />
      <Pill onClick={shuffleSeed} title="Shuffle seed">Shuffle</Pill>
    </div>
  );
}
