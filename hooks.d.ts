export type ThemeMode = "light" | "dark" | "system";
export interface ThemeState {
  mode: ThemeMode;
  resolved: "light" | "dark";
  /** Sets `.dark` and `data-theme` on <html> and persists to localStorage and the `lw-theme` cookie. */
  setMode(m: ThemeMode): void;
}
/** The localStorage key and the cookie name. */
export declare const THEME_KEY: "lw-theme";
export function useTheme(initial?: ThemeMode): ThemeState;
export function useReducedMotion(): boolean;
/** Sets `--mx`/`--my` on the `.lw-card-lit` under a mouse; mount once per page with lit cards. */
export function useSpotlight(): void;
/** Counts "14,000+" up once in view by writing `data-n` on the ref's element (render it with `data-n={value}`). */
export function useCountUp<T extends HTMLElement = HTMLElement>(
  value: string,
  options?: { duration?: number },
): import("react").RefObject<T | null>;
/** The clock behind a player: one rAF loop over `count` scenes, gated by hydration, view, tab visibility and reduced motion. */
export function usePlayerClock(options: {
  count: number;
  sceneMs: number;
  /** Called every frame with the clock (ms), the active scene and how far into it (0–1). */
  onTick?: (t: number, active: number, within: number) => void;
}): {
  /** Attach to the element whose children are the scenes; it is also what must be in view. */
  stage: import("react").RefObject<HTMLDivElement | null>;
  /** Gets `--lw-player-p` (how far into the scene). */
  steps: import("react").RefObject<HTMLOListElement | null>;
  /** Gets `--lw-player-t` (how far into the film); spread `trackProps` on it for a scrubber. */
  track: import("react").RefObject<HTMLDivElement | null>;
  trackProps: {
    onKeyDown(e: import("react").KeyboardEvent): void;
    onPointerDown(e: import("react").PointerEvent<HTMLElement>): void;
    onPointerMove(e: import("react").PointerEvent<HTMLElement>): void;
  };
  live: boolean;
  playing: boolean;
  running: boolean;
  active: number;
  reduced: boolean;
  total: number;
  seek(t: number): void;
  setChoice(play: boolean | null): void;
};
