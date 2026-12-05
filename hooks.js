"use client";
/**
 * Runtime hooks — @leanwise/design/hooks. SSR-safe: nothing reads window at
 * module scope or during render.
 */
import { useState, useEffect, useLayoutEffect, useCallback, useRef } from "react";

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

/**
 * Moves the `.lw-card-lit` spotlight: one delegated, passive listener sets `--mx`/`--my` on
 * the lit card under a mouse, at most once a frame. Mount it once on a page with lit cards.
 * Without JavaScript, or on touch, the cards keep their static edge and glow.
 */
export function useSpotlight() {
  useEffect(() => {
    if (!canDOM()) return;
    let frame = 0;
    let card = null;
    let x = 0;
    let y = 0;
    const paint = () => {
      frame = 0;
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${x - r.left}px`);
      card.style.setProperty("--my", `${y - r.top}px`);
    };
    // The card is found once per entry (pointerover), so a move outside any card costs one check.
    const onOver = (e) => {
      card = e.pointerType === "mouse" ? e.target?.closest?.(".lw-card-lit:not(.is-static)") ?? null : null;
    };
    const onMove = (e) => {
      if (!card) return;
      x = e.clientX;
      y = e.clientY;
      if (!frame) frame = requestAnimationFrame(paint);
    };
    document.addEventListener("pointerover", onOver, { passive: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(frame);
    };
  }, []);
}

const COUNT_FORMAT = new Intl.NumberFormat("en-US");

/**
 * Counts a figure like "14,000+" up from zero once, when its element is 60% in view, by
 * writing `data-n` on the element the returned ref is on (no React render per frame). Render
 * that element with `data-n={value}` and draw it as generated content (`content: attr(data-n)`)
 * beside a visually hidden final value, so the server, a screen reader and any page-text read
 * get the real figure only. Reduced motion never counts.
 */
export function useCountUp(value, { duration = 2400 } = {}) {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    const match = /^([\d,]+)(.*)$/.exec(value);
    if (!el) return;
    el.dataset.n = value;
    if (!match || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const target = Number(match[1].replaceAll(",", ""));
    let frame = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now) => {
          const t = Math.min(1, (now - start) / duration);
          el.dataset.n = `${COUNT_FORMAT.format(Math.round(target * (1 - (1 - t) ** 3)))}${match[2]}`;
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value, duration]);
  return ref;
}

/**
 * The clock behind a player (`story-player`, `film-player`): `count` scenes of `sceneMs` each,
 * looping. It runs only after hydration, while `stage` is at least half in view and the tab is
 * visible, and never under reduced motion until the reader chooses to play (`setChoice(true)`).
 * Each frame it paints the progress (`--lw-player-p`, how far into the scene, on `steps`;
 * `--lw-player-t`, how far into the whole film, on `track`) and calls `onTick(t, active, within)`;
 * React state changes only when the scene does. `seek(t)` moves the clock and puts the active
 * scene's CSS animations at the same place; `trackProps` makes `track` a scrubber (pointer drag,
 * arrow keys, Home/End by scene).
 */
const STEP_KEYS = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 };

export function usePlayerClock({ count, sceneMs, onTick }) {
  const total = count * sceneMs;
  const reduced = useReducedMotion();
  const [live, setLive] = useState(false);
  /* The reader's choice; until they make one, the player plays unless motion is reduced. */
  const [choice, setChoice] = useState(null);
  const playing = live && (choice ?? !reduced);
  const [inView, setInView] = useState(false);
  const [visible, setVisible] = useState(true);
  const running = playing && inView && visible;
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const clock = useRef(0);
  const seeked = useRef(false);
  const stage = useRef(null);
  const steps = useRef(null);
  const track = useRef(null);
  const trackBox = useRef(null);
  const tick = useRef(onTick);
  useLayoutEffect(() => {
    tick.current = onTick;
  });

  const go = useCallback(
    (t) => {
      clock.current = t;
      const next = Math.floor(t / sceneMs);
      if (next !== activeRef.current) {
        activeRef.current = next;
        setActive(next);
      }
      const within = (t - next * sceneMs) / sceneMs;
      tick.current?.(t, next, within);
      steps.current?.style.setProperty("--lw-player-p", String(within));
      track.current?.style.setProperty("--lw-player-t", String(t / total));
    },
    [sceneMs, total],
  );

  /** Puts the active scene's animations at the clock's place in that scene. */
  const sync = useCallback(() => {
    const within = clock.current - activeRef.current * sceneMs;
    for (const a of stage.current?.children[activeRef.current]?.getAnimations({ subtree: true }) ?? []) a.currentTime = within;
  }, [sceneMs]);

  const seek = useCallback(
    (t) => {
      const scene = activeRef.current;
      go(Math.min(Math.max(t, 0), total - 1));
      if (activeRef.current === scene) sync();
      else seeked.current = true;
    },
    [go, sync, total],
  );

  /* A seek into another scene syncs once that scene is active and its animations exist. */
  useLayoutEffect(() => {
    if (seeked.current) sync();
    seeked.current = false;
  }, [active, sync]);

  useEffect(() => {
    setLive(true);
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.5), { threshold: [0, 0.5] });
    io.observe(stage.current);
    const onVisibility = () => setVisible(document.visibilityState === "visible");
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let raf = requestAnimationFrame(function frame(now) {
      go((clock.current + now - last) % total);
      last = now;
      raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, [running, go, total]);

  const seekToPointer = (e) => {
    const box = trackBox.current;
    seek(((e.clientX - box.left) / box.width) * total);
  };
  const trackProps = {
    onKeyDown: (e) => {
      const to = e.key === "Home" ? 0 : e.key === "End" ? count - 1 : activeRef.current + (STEP_KEYS[e.key] ?? NaN);
      if (Number.isNaN(to)) return;
      e.preventDefault();
      seek(Math.min(Math.max(to, 0), count - 1) * sceneMs);
    },
    onPointerDown: (e) => {
      e.currentTarget.setPointerCapture(e.pointerId);
      trackBox.current = e.currentTarget.getBoundingClientRect();
      seekToPointer(e);
    },
    onPointerMove: (e) => e.currentTarget.hasPointerCapture(e.pointerId) && seekToPointer(e),
  };

  return { stage, steps, track, trackProps, live, playing, running, active, reduced, total, seek, setChoice };
}
