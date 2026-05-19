"use client";

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (n: number) => string;
  onChange: (n: number) => void;
}

export function RangeSlider({ label, value, min, max, step = 1, format, onChange }: Props) {
  const display = format ? format(value) : String(value);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
      <div className="row-label">
        <span>{label}</span>
        <span>{display}</span>
      </div>
      <input
        className="range"
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </div>
  );
}
