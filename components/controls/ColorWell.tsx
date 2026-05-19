"use client";

interface Props {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
}

export function ColorWell({ value, onChange, label }: Props) {
  return (
    <label className="color-well" style={{ background: value }} aria-label={label ?? "Color"}>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
