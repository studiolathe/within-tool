export type FormatKey = "wide" | "vertical" | "square";

export const FORMATS: Record<FormatKey, { w: number; h: number; label: string }> = {
  square: { w: 1080, h: 1080, label: "Square" },
  wide: { w: 1920, h: 1080, label: "Wide" },
  vertical: { w: 1080, h: 1920, label: "Vertical" },
};
