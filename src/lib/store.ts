import { create } from "zustand";
import type { Pillar } from "./profile";
import { PROFILE } from "./profile";
import type { Lang } from "./i18n";
import { UI } from "./i18n";

export type Filter = "all" | Pillar;

type Stats = {
  publicRepos: number;
  followers: number;
};

type LabState = {
  selectedId: string | null;
  hoveredId: string | null;
  filter: Filter;
  muted: boolean;
  reducedMotion: boolean;
  lang: Lang;
  hintSeen: boolean;
  hydrated: boolean;
  stats: Stats;
  select: (id: string | null) => void;
  hover: (id: string | null) => void;
  releaseHover: (id: string) => void;
  setFilter: (filter: Filter) => void;
  toggleMute: () => void;
  setReducedMotion: (value: boolean) => void;
  setLang: (lang: Lang) => void;
  dismissHint: () => void;
  setStats: (stats: Stats) => void;
  hydrate: () => void;
  resetView: () => void;
};

function loadLang(): Lang {
  if (typeof window === "undefined") return "en";
  try {
    const saved = localStorage.getItem("alevoldon-lang");
    if (saved === "ru" || saved === "en") return saved;
  } catch {
    /* ignore */
  }
  return navigator.language.toLowerCase().startsWith("ru") ? "ru" : "en";
}

let hoverTimer = 0;

export const useLab = create<LabState>((set, get) => ({
  selectedId: null,
  hoveredId: null,
  filter: "all",
  muted: true,
  reducedMotion: false,
  lang: "en",
  hintSeen: true,
  hydrated: false,
  stats: { publicRepos: PROFILE.publicRepos, followers: PROFILE.followers },
  select: (id) => set({ selectedId: id }),
  hover: (id) => {
    if (typeof window !== "undefined") window.clearTimeout(hoverTimer);
    set({ hoveredId: id });
  },
  releaseHover: (id) => {
    if (typeof window === "undefined") return;
    window.clearTimeout(hoverTimer);
    hoverTimer = window.setTimeout(() => {
      const s = get();
      if (s.hoveredId === id && s.selectedId !== id) set({ hoveredId: null });
    }, 200);
  },
  setFilter: (filter) => set({ filter, selectedId: null }),
  toggleMute: () => set((s) => ({ muted: !s.muted })),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setLang: (lang) => {
    try {
      localStorage.setItem("alevoldon-lang", lang);
    } catch {
      /* ignore */
    }
    set({ lang });
  },
  dismissHint: () => {
    try {
      localStorage.setItem("alevoldon-hint-v1", "1");
    } catch {
      /* ignore */
    }
    set({ hintSeen: true });
  },
  setStats: (stats) => set({ stats }),
  hydrate: () => {
    let hintSeen = true;
    try {
      hintSeen = localStorage.getItem("alevoldon-hint-v1") === "1";
    } catch {
      hintSeen = true;
    }
    set({ lang: loadLang(), hintSeen, hydrated: true });
  },
  resetView: () => set({ selectedId: null, hoveredId: null, filter: "all" }),
}));

export function useUi() {
  return UI[useLab((s) => s.lang)];
}
