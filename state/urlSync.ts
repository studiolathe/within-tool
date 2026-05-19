"use client";

import { useEffect, useRef } from "react";
import { useStore } from "./store";
import type { State } from "./store";

interface Serialized {
  p: Partial<State["params"]>;
  m: State["animationMode"];
  t: State["timing"];
  f: State["format"];
  pr?: string | null;
}

function serialize(s: State): Serialized {
  return { p: s.params, m: s.animationMode, t: s.timing, f: s.format, pr: s.presetId };
}

function toBase64(obj: unknown): string {
  const json = JSON.stringify(obj);
  if (typeof window === "undefined") return "";
  return window.btoa(unescape(encodeURIComponent(json)));
}

function fromBase64(s: string): unknown {
  if (typeof window === "undefined") return null;
  try {
    return JSON.parse(decodeURIComponent(escape(window.atob(s))));
  } catch {
    return null;
  }
}

export function useUrlSync() {
  const hydrated = useRef(false);

  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const s = params.get("s");
    if (!s) return;
    const parsed = fromBase64(s) as Partial<Serialized> | null;
    if (!parsed) return;
    const store = useStore.getState();
    if (parsed.p) store.setParams(parsed.p);
    if (parsed.m) store.setAnimationMode(parsed.m);
    if (parsed.t) {
      for (const [k, v] of Object.entries(parsed.t)) {
        store.setTiming(k as keyof State["timing"], v as number);
      }
    }
    if (parsed.f) store.setFormat(parsed.f);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    let t: ReturnType<typeof setTimeout> | null = null;
    const unsub = useStore.subscribe((state) => {
      if (t) clearTimeout(t);
      t = setTimeout(() => {
        const encoded = toBase64(serialize(state));
        const url = new URL(window.location.href);
        url.searchParams.set("s", encoded);
        window.history.replaceState(null, "", url.toString());
      }, 300);
    });
    return () => {
      if (t) clearTimeout(t);
      unsub();
    };
  }, []);
}
