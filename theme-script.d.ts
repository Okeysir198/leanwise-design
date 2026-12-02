/** The localStorage key and the cookie name. */
export declare const THEME_KEY: "lw-theme";
/** Writes the choice to localStorage and the `lw-theme` cookie. Browser only. */
export function persistTheme(mode: StoredTheme): void;
export type StoredTheme = "light" | "dark" | "system";
/** localStorage, then the `lw-theme` cookie, then "system". Browser only. */
export function storedTheme(): StoredTheme;
/** Sets `.dark` and `data-theme` on <html>; returns what is painted. Browser only. */
export function paintTheme(mode: StoredTheme): "light" | "dark";
/** An inline script for the top of <head>: paints the stored theme before first paint. */
export declare const THEME_BOOTSTRAP: string;
