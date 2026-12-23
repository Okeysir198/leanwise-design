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
/** Counts "14,000+" or "14.000+" up once in view by writing `data-n` on the ref's element (render it with `data-n={value}`). Three digits after a full stop read as thousands. */
export function useCountUp<T extends HTMLElement = HTMLElement>(
  value: string,
  options?: { duration?: number },
): import("react").RefObject<T | null>;
/** The clock behind a player: one rAF loop over `count` scenes, gated by hydration, view, tab visibility and reduced motion. */
export function usePlayerClock(options: {
  count: number;
  sceneMs: number;
  /** Per-scene lengths in ms; a missing entry falls back to `sceneMs`. */
  durations?: readonly (number | undefined)[];
  /** The scenes that each start a group, ascending, the first being 0; `--lw-player-p` then runs over the group, and `group` names it. */
  groups?: readonly number[];
  /** `false` stops on the last scene instead of starting again. Default `true`. */
  loop?: boolean;
  /** URL of a voice-over as long as the film. Fetched and played only after `setSound(true)`. */
  voice?: string;
  /** Called every frame with the clock (ms), the active scene and how far into it (0–1). */
  onTick?: (t: number, active: number, within: number) => void;
}): {
  /** Attach to the element whose children are the scenes; it is also what must be in view. */
  stage: import("react").RefObject<HTMLDivElement | null>;
  /** Gets `--lw-player-p` (how far into the scene, or its group). */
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
  /** The active scene's group, or the scene itself without `groups`. */
  group: number;
  reduced: boolean;
  total: number;
  /** Where each scene starts (ms), then the film's length: `count + 1` entries. */
  starts: number[];
  seek(t: number): void;
  setChoice(play: boolean | null): void;
  /** Whether the voice is on. */
  sound: boolean;
  /** Call from a press: turning sound on also plays, and the clock then follows the voice. */
  setSound(on: boolean): void;
};
