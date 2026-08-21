import type { Pillar } from "@/lib/profile";

/**
 * Sampled from public/avatar.jpg.
 * Keep hex values in sync with `src/styles.css` `@theme`.
 */
export const VOID = "#05060e";
export const CYAN = "#22e1fd";
export const CYAN_SOFT = "#82c7ff";
export const BLUE = "#4b77dc";
export const VIOLET = "#be3aee";
export const MAGENTA = "#e45cff";
export const CORAL = "#ff6f88";
export const ICE = "#dff4ff";
export const STEEL = "#5c7d98";
export const METAL = "#0a1220";
export const DIM = "#16182a";

export const PILLAR_COLOR: Record<Pillar, string> = {
  ai: MAGENTA,
  three: CYAN,
  audio: CORAL,
};
