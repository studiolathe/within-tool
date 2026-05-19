"use client";

import { create } from "zustand";
import type { Params } from "@/generator/types";
import type { AnimationMode, TimingParams } from "@/animation/types";
import { DEFAULT_TIMING } from "@/animation/types";
import type { FormatKey } from "@/lib/formats";
import { FORMATS } from "@/lib/formats";
import { normalizeParams } from "@/generator/params";
import { PRESETS, getPreset } from "./presets";

export interface UIState {
  recording: boolean;
  exportProgress: number;
  exportLabel: string;
}

export interface State {
  params: Params;
  animationMode: AnimationMode;
  timing: TimingParams;
  format: FormatKey;
  presetId: string | null;
  ui: UIState;
  setParam: <K extends keyof Params>(key: K, value: Params[K]) => void;
  setParams: (patch: Partial<Params>) => void;
  setAnimationMode: (m: AnimationMode) => void;
  setTiming: <K extends keyof TimingParams>(key: K, value: TimingParams[K]) => void;
  setFormat: (f: FormatKey) => void;
  shuffleSeed: () => void;
  applyPreset: (id: string) => void;
  setUI: (patch: Partial<UIState>) => void;
}

const initialFormat: FormatKey = "square";
const initialParams = normalizeParams({
  seed: 0.314159,
  width: FORMATS[initialFormat].w,
  height: FORMATS[initialFormat].h,
  ...PRESETS[0].params,
});

export const useStore = create<State>((set, get) => ({
  params: initialParams,
  animationMode: PRESETS[0].animationMode,
  timing: { ...DEFAULT_TIMING, ...(PRESETS[0].timing ?? {}) },
  format: initialFormat,
  presetId: PRESETS[0].id,
  ui: { recording: false, exportProgress: 0, exportLabel: "" },

  setParam: (key, value) =>
    set((s) => ({
      params: normalizeParams({ ...s.params, [key]: value }),
      presetId: null,
    })),

  setParams: (patch) =>
    set((s) => ({
      params: normalizeParams({ ...s.params, ...patch }),
      presetId: null,
    })),

  setAnimationMode: (m) => set({ animationMode: m, presetId: null }),

  setTiming: (key, value) =>
    set((s) => ({
      timing: { ...s.timing, [key]: value },
    })),

  setFormat: (f) =>
    set((s) => ({
      format: f,
      params: normalizeParams({ ...s.params, width: FORMATS[f].w, height: FORMATS[f].h }),
    })),

  shuffleSeed: () =>
    set((s) => ({
      params: { ...s.params, seed: Math.random() },
    })),

  applyPreset: (id) => {
    const preset = getPreset(id);
    if (!preset) return;
    const { params, format } = get();
    const fmt = preset.format ?? format;
    set({
      presetId: id,
      animationMode: preset.animationMode,
      format: fmt,
      params: normalizeParams({
        ...params,
        ...preset.params,
        width: FORMATS[fmt].w,
        height: FORMATS[fmt].h,
        seed: params.seed,
      }),
      timing: { ...DEFAULT_TIMING, ...(preset.timing ?? {}) },
    });
  },

  setUI: (patch) => set((s) => ({ ui: { ...s.ui, ...patch } })),
}));
