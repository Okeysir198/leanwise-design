"use client"

import * as React from "react"
import { PauseIcon, PlayIcon } from "lucide-react"
import { useReducedMotion } from "@leanwise/design/hooks"

import { cn } from "@/lib/utils"

/* A product told as one app window that plays its scenes like a short film, beside the list of
   steps it plays through. Styled by `@leanwise/design/marketing.css` (`.lw-player*` and the
   `.lw-story-*` frame primitives); import it.

   One clock drives everything: while it runs, the scene advances, the progress fills and the
   scene's `lw-story-part` pieces step in (staggered by `--lw-part-i`). It runs only while the
   window is at least half in view and the tab is visible, never under reduced motion until the
   reader presses play, and it stops when the reader presses pause or presses a button inside a
   scene. A step plays from its start; the scrubber seeks.

   The server renders scene 1 and every scene's words; with scripting off (and in print) the
   stylesheet shows every scene in order. Inactive scenes stay in the DOM, hidden by opacity, so
   their words stay readable to a content check. */

type StoryPlayerStep = {
  /** Where the step sits in the flow, e.g. "You give". */
  stage?: React.ReactNode
  /** The sentence the scene illustrates. */
  caption: React.ReactNode
  /** The drawing. */
  frame: React.ReactNode
}

type StoryPlayerLabels = { play: string; pause: string; seek: string }

const pad = (i: number) => String(i + 1).padStart(2, "0")
const STEP_KEYS: Record<string, number> = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }

function StoryPlayer({
  steps,
  label,
  title,
  tag,
  labels,
  sceneMs = 5000,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "title"> & {
  steps: StoryPlayerStep[]
  /** Names the step list for assistive tech, e.g. "How AI Test Plan works". */
  label: string
  /** The window's title, e.g. the module name. */
  title?: React.ReactNode
  /** A note in the window bar, e.g. "Illustrative data". */
  tag?: React.ReactNode
  labels: StoryPlayerLabels
  /** How long each scene plays, in milliseconds. */
  sceneMs?: number
}) {
  const n = steps.length
  const total = n * sceneMs
  const reduced = useReducedMotion()
  const [live, setLive] = React.useState(false)
  /* The reader's choice; until they make one, the player plays unless motion is reduced. */
  const [choice, setChoice] = React.useState<boolean | null>(null)
  const playing = live && (choice ?? !reduced)
  const [inView, setInView] = React.useState(false)
  const [visible, setVisible] = React.useState(true)
  const running = playing && inView && visible
  const [active, setActive] = React.useState(0)
  const activeRef = React.useRef(0)
  const clock = React.useRef(0)
  const seeked = React.useRef(false)
  const stepsEl = React.useRef<HTMLOListElement>(null)
  const stage = React.useRef<HTMLDivElement>(null)
  const track = React.useRef<HTMLDivElement>(null)

  /** Moves the clock to `t`: switches scene when it crosses one, and paints the progress. */
  const go = React.useCallback(
    (t: number) => {
      clock.current = t
      const next = Math.floor(t / sceneMs)
      if (next !== activeRef.current) {
        activeRef.current = next
        setActive(next)
      }
      stepsEl.current?.style.setProperty("--lw-player-p", String((t - next * sceneMs) / sceneMs))
      track.current?.style.setProperty("--lw-player-t", String(t / total))
    },
    [sceneMs, total],
  )

  /** Puts the active scene's step-in animations at the clock's place in that scene. */
  const sync = React.useCallback(() => {
    const within = clock.current - activeRef.current * sceneMs
    for (const a of stage.current?.children[activeRef.current]?.getAnimations({ subtree: true }) ?? []) a.currentTime = within
  }, [sceneMs])

  const seek = (t: number) => {
    const scene = activeRef.current
    go(Math.min(Math.max(t, 0), total - 1))
    if (activeRef.current === scene) sync()
    else seeked.current = true
  }

  /* A seek into another scene syncs once that scene is active and its animations exist. */
  React.useLayoutEffect(() => {
    if (seeked.current) sync()
    seeked.current = false
  }, [active, sync])

  React.useEffect(() => {
    setLive(true)
    const io = new IntersectionObserver(([e]) => setInView(e.intersectionRatio >= 0.5), { threshold: [0, 0.5] })
    io.observe(stage.current!)
    const onVisibility = () => setVisible(document.visibilityState === "visible")
    onVisibility()
    document.addEventListener("visibilitychange", onVisibility)
    return () => {
      io.disconnect()
      document.removeEventListener("visibilitychange", onVisibility)
    }
  }, [])

  React.useEffect(() => {
    if (!running) return
    let last = performance.now()
    let raf = requestAnimationFrame(function tick(now) {
      go((clock.current + now - last) % total)
      last = now
      raf = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(raf)
  }, [running, go, total])

  const seekToPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect()
    seek(((e.clientX - box.left) / box.width) * total)
  }

  const onSlider = (e: React.KeyboardEvent) => {
    const to = e.key === "Home" ? 0 : e.key === "End" ? n - 1 : active + (STEP_KEYS[e.key] ?? NaN)
    if (Number.isNaN(to)) return
    e.preventDefault()
    seek(Math.min(Math.max(to, 0), n - 1) * sceneMs)
  }

  return (
    <div data-slot="story-player" data-live={live || undefined} data-running={running} className={cn("lw-player", className)} {...props}>
      <ol ref={stepsEl} role="list" aria-label={label} className="lw-player-steps">
        {steps.map((step, i) => (
          <li key={i}>
            <button
              type="button"
              className="lw-player-step"
              aria-current={i === active ? "step" : undefined}
              disabled={!live}
              onClick={() => {
                seek(i * sceneMs)
                if (!reduced) setChoice(true)
              }}
            >
              <span className="lw-story-stage">
                <span aria-hidden="true" className="lw-story-num">
                  {pad(i)}
                </span>
                {step.stage}
              </span>
              <span className="lw-story-text">{step.caption}</span>
              <span aria-hidden="true" className="lw-player-progress" />
            </button>
          </li>
        ))}
      </ol>
      <figure className="lw-story-frame">
        <div className="lw-story-bar">
          <i aria-hidden="true" />
          <i aria-hidden="true" />
          <i aria-hidden="true" />
          {title && <strong className="ms-1 font-medium text-foreground">{title}</strong>}
          {tag && <span>{tag}</span>}
        </div>
        <div
          ref={stage}
          className="lw-player-stage"
          onClickCapture={(e) => (e.target as Element).closest("button") && setChoice(false)}
        >
          {steps.map((step, i) => (
            <div
              key={i}
              className="lw-player-scene"
              data-active={i === active || undefined}
              aria-hidden={(live && i !== active) || undefined}
              inert={live && i !== active}
              data-contrast-expect={live && i !== active ? "inactive scene: opacity 0, inert, hidden from assistive tech" : undefined}
            >
              <span aria-hidden="true" className="lw-player-num">
                {pad(i)}
              </span>
              <div className="lw-story-body">{step.frame}</div>
            </div>
          ))}
        </div>
        <div className="lw-player-controls">
          <button
            type="button"
            className="lw-player-play"
            disabled={!live}
            aria-label={playing ? labels.pause : labels.play}
            onClick={() => setChoice(!playing)}
          >
            {playing ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
          </button>
          <div
            ref={track}
            role="slider"
            tabIndex={live ? 0 : -1}
            aria-label={labels.seek}
            aria-valuemin={1}
            aria-valuemax={n}
            aria-valuenow={active + 1}
            aria-valuetext={`${active + 1} / ${n}`}
            aria-disabled={!live || undefined}
            className="lw-player-track"
            onKeyDown={onSlider}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              seekToPointer(e)
            }}
            onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && seekToPointer(e)}
          >
            {steps.slice(1).map((_, i) => (
              <i key={i} aria-hidden="true" style={{ "--lw-mark": (i + 1) / n } as React.CSSProperties} />
            ))}
          </div>
        </div>
      </figure>
    </div>
  )
}

export { StoryPlayer, type StoryPlayerStep }
