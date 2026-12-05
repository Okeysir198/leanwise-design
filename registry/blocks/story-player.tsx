"use client"

import * as React from "react"
import { PauseIcon, PlayIcon } from "lucide-react"
import { usePlayerClock } from "@leanwise/design/hooks"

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
  const { stage, steps: stepsEl, track, trackProps, live, playing, running, active, reduced, seek, setChoice } = usePlayerClock({
    count: n,
    sceneMs,
  })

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
            {...trackProps}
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
