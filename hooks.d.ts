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
/** Counts "14,000+" up once in view; the first render is the final value. */
export function useCountUp<T extends Element = HTMLElement>(
  value: string,
  options?: { duration?: number },
): { ref: import("react").RefObject<T | null>; shown: string };
