"use client";
/**
 * Runtime hooks — @leanwise/design/hooks. SSR-safe: nothing reads window at
 * module scope or during render.
 */
import { useState, useEffect, useCallback } from "react";

import { storedTheme, paintTheme, persistTheme, THEME_KEY } from "./theme-script.js";

export { THEME_KEY } from "./theme-script.js";

const canDOM = () => typeof window !== "undefined";

/* Fired on window when any useTheme sets the mode; every instance follows it. */
const THEME_CHANGE = "lw-theme-change";

/**
 * light / dark / system. `mode` is the choice, `resolved` what is painted.
 * `initial` is the first render's mode, on the server and before mount: pass the page's
 * data-theme-default so that render matches what the server painted.
 *
 *   const { mode, resolved, setMode } = useTheme();
 */
export function useTheme(initial = "system") {
  const [mode, setModeState] = useState(initial);
  const [resolved, setResolved] = useState(initial === "dark" ? "dark" : "light");

  useEffect(() => {
    const m = storedTheme();
    setModeState(m);
    setResolved(paintTheme(m));
    /* Another instance on the page (a second toggle) set the mode: show it here too. */
    const follow = (e) => {
      setModeState(e.detail.mode);
      setResolved(e.detail.resolved);
    };
    /* Another tab stored a choice (or cleared storage): each instance re-reads and paints. */
    const fromTab = (e) => {
      if (e.key !== THEME_KEY && e.key !== null) return;
      const mode = storedTheme();
      follow({ detail: { mode, resolved: paintTheme(mode) } });
    };
    window.addEventListener(THEME_CHANGE, follow);
    window.addEventListener("storage", fromTab);
    return () => {
      window.removeEventListener(THEME_CHANGE, follow);
      window.removeEventListener("storage", fromTab);
    };
  }, []);

  useEffect(() => {
    if (mode !== "system" || !canDOM()) return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const on = () => setResolved(paintTheme("system"));
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, [mode]);

  const setMode = useCallback((m) => {
    persistTheme(m);
    const r = paintTheme(m);
    setModeState(m);
    setResolved(r);
    window.dispatchEvent(new CustomEvent(THEME_CHANGE, { detail: { mode: m, resolved: r } }));
  }, []);

  return { mode, resolved, setMode };
}

/** Live prefers-reduced-motion. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (!canDOM()) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const on = () => setReduced(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);
  return reduced;
}
