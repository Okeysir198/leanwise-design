"use client"

import * as React from "react"
import { PauseIcon, PlayIcon, Volume2Icon, VolumeXIcon } from "lucide-react"
import { usePlayerClock } from "@leanwise/design/hooks"

import { cn } from "@/lib/utils"

/* A product told as a short film of its app: a chapter pill, then a stage where each chapter is
   the whole app window (icon rail, breadcrumb bar, panes) with its caption under it, then the
   controls and the chapter list. Styled by `@leanwise/design/marketing.css` (`.lw-film*`,
   `.lw-app-*`, and the `.lw-story-*` pieces that play inside a chapter); import it.

   The clock is the story player's: it runs only while the stage is at least half in view and the
   tab is visible, never under reduced motion until the reader presses play, and it stops when the
   reader presses a button inside a chapter. A chapter with `focus` has the camera move in on its
   `[data-focus]` piece for that part of the chapter, dimming the rest; on a portrait stage it
   only dims.

   A chapter marked `plain` draws its frame on the bare stage instead of in the app window (a
   title card, a problem, an ending). `groups` names runs of chapters: the list under the bar then
   shows the groups, not every chapter. `voice` adds a sound button; no sound is fetched or made
   until the reader presses it, and from then the clock follows the voice.

   The server renders chapter 1 and every chapter's words; with scripting off (and in print) the
   stylesheet shows every chapter in order. Inactive chapters stay in the DOM at opacity 0. */

type FilmChapter = {
  /** Where the chapter sits in the flow, e.g. "You give". */
  stage?: React.ReactNode
  /** The chapter's short name in the chapter list. */
  name: React.ReactNode
  /** The subtitle under the window. */
  caption: React.ReactNode
  /** The app body: `.lw-app-pane`s side by side; mark the one a phone shows `data-narrow`. */
  frame: React.ReactNode
  /** The panes' column widths on a landscape stage, e.g. "minmax(0,1fr) minmax(0,2fr)". */
  panes?: string
  /** When the camera holds on the `[data-focus]` piece: start and end, as fractions of the chapter. */
  focus?: [number, number]
  /** How long this chapter plays, in milliseconds. Defaults to `chapterMs`. */
  ms?: number
  /** Draw the frame on the bare stage, without the app window; "center" centres it. Set a
   *  headline in `.lw-film-title`. */
  plain?: boolean | "center"
  /** This chapter's pill and window, where they differ from the film's. */
  number?: React.ReactNode
  title?: React.ReactNode
  slogan?: React.ReactNode
  crumb?: React.ReactNode
  railActive?: number
  actions?: React.ReactNode
}

/** A named run of chapters, starting at chapter `from` (0-based) and ending where the next begins.
 *  The first group starts at 0. `listed: false` keeps a group off the list (it still has its
 *  mark on the track); when any group is unlisted, the listed ones sit in the bar beside the track
 *  as "1 · name" jump buttons. */
type FilmGroup = { from: number; name: React.ReactNode; stage?: React.ReactNode; listed?: boolean }

type FilmPlayerLabels = { play: string; pause: string; seek: string; sound?: string; mute?: string }

type FilmWindow = {
  /** The rail's icons (decorative). */
  rail?: React.ReactNode[]
  railActive?: number
  /** The breadcrumb; wrap the leading part in `.lw-app-crumb-root` to drop it in portrait. */
  crumb?: React.ReactNode
  /** Drawn buttons at the end of the bar. */
  actions?: React.ReactNode
}

/* What a chapter draws: its frame in the app window, or on the bare stage when `plain`. */
function FilmFrame({ chapter: c, rail = [], railActive = 0, crumb, actions }: FilmWindow & { chapter: Omit<FilmChapter, "name" | "caption"> }) {
  if (c.plain) return <div className="lw-film-plain" data-align={c.plain === "center" ? "center" : undefined}>{c.frame}</div>
  const on = c.railActive ?? railActive
  const buttons = c.actions ?? actions
  return (
    <div className="lw-app">
      <div aria-hidden="true" className="lw-app-rail">
        {rail.map((icon, k) => (
          <i key={k} data-active={k === on || undefined}>
            {icon}
          </i>
        ))}
      </div>
      <div className="lw-app-head">
        <span>{c.crumb ?? crumb}</span>
        {buttons && <span className="lw-app-actions">{buttons}</span>}
      </div>
      <div className="lw-app-body" style={c.panes ? ({ "--lw-app-cols": c.panes } as React.CSSProperties) : undefined}>
        {c.frame}
      </div>
    </div>
  )
}

/* One chapter's picture as a still, with no clock or controls: a poster for the film. Its words
   are in the DOM; hide it from assistive tech where the film itself is a click away. */
function FilmStill({
  chapter,
  rail,
  railActive,
  crumb,
  actions,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & FilmWindow & { chapter: Omit<FilmChapter, "name" | "caption"> }) {
  return (
    <div data-slot="film-still" className={cn("lw-film", className)} {...props}>
      <div className="lw-film-world lw-film-still">
        <div className="lw-film-view">
          <div className="lw-film-cam">
            <FilmFrame chapter={chapter} rail={rail} railActive={railActive} crumb={crumb} actions={actions} />
          </div>
        </div>
      </div>
    </div>
  )
}

const pad = (i: number) => String(i + 1).padStart(2, "0")

function FilmPlayer({
  chapters,
  number,
  title,
  slogan,
  tag,
  rail,
  railActive,
  crumb,
  actions,
  label,
  labels,
  chapterMs = 7000,
  groups,
  voice,
  loop = true,
  playFrom,
  transcript,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children" | "title"> & FilmWindow & {
  chapters: FilmChapter[]
  /** The pill's number, e.g. 2 for the second solution. */
  number?: React.ReactNode
  /** The pill's name, e.g. the module. */
  title: React.ReactNode
  /** After the name on a landscape stage. */
  slogan?: React.ReactNode
  /** A note opposite the pill, e.g. "Illustrative data". */
  tag?: React.ReactNode
  /** Names the chapter list for assistive tech, e.g. "AI Cross-check, chapter by chapter". */
  label: string
  labels: FilmPlayerLabels
  /** How long each chapter plays, in milliseconds. */
  chapterMs?: number
  /** Show these in the list under the bar instead of every chapter. */
  groups?: FilmGroup[]
  /** URL of a voice-over as long as the film; needs `labels.sound` and `labels.mute`. */
  voice?: string
  /** `false` stops on the last chapter instead of starting again. */
  loop?: boolean
  /** Play from this chapter (0-based). Change `key` to ask again, e.g. from a button elsewhere on the page. */
  playFrom?: { chapter: number; key: number }
  /** Names a closed "read as text" list of every caption under the controls, e.g. "Read as text".
   *  As an object it can carry its own `lines` (one per chapter, e.g. a translation of a film
   *  that plays in another language) and their `lang`. */
  transcript?: string | { label: string; lines?: React.ReactNode[]; lang?: string }
}) {
  const n = chapters.length
  const script: { label: string; lines?: React.ReactNode[]; lang?: string } | undefined =
    typeof transcript === "string" ? { label: transcript } : transcript
  /* What the list under the bar shows: the groups, or every chapter. */
  const entries: FilmGroup[] = groups ?? chapters.map((c, i) => ({ from: i, name: c.name, stage: c.stage }))
  /* Jumps: only some groups listed, drawn as buttons in the bar. */
  const jumps = entries.some((g) => g.listed === false)
  /* Each listed group's number among the listed ones, from 1. */
  const numbers = entries.reduce<number[]>((acc, g) => [...acc, (acc.at(-1) ?? 0) + (g.listed === false ? 0 : 1)], [])
  /* The camera's chapter (or -1) and its window, so a frame does no DOM work until it changes. */
  const zoomedAt = React.useRef(-1)
  const zoomed = React.useRef<HTMLElement | null>(null)

  /* The camera: zoom the active chapter's window on its focus piece while the clock is inside
     the chapter's focus window. Positions are fractions of the box, so a scaled box measures
     the same as an unscaled one. */
  const camera = (_t: number, scene: number, within: number) => {
    const range = chapters[scene]?.focus
    const at = range && within >= range[0] && within < range[1] ? scene : -1
    if (at === zoomedAt.current) return
    zoomedAt.current = at
    zoomed.current?.removeAttribute("data-zoom")
    const cam = at < 0 ? null : stage.current?.children[at]?.querySelector<HTMLElement>(".lw-film-cam")
    zoomed.current = cam ?? null
    const target = cam?.querySelector("[data-focus]")
    if (!cam || !target) return
    const box = cam.getBoundingClientRect()
    const piece = target.getBoundingClientRect()
    cam.style.setProperty("--lw-cam-x", `${((piece.left + piece.width / 2 - box.left) / box.width) * 100}%`)
    cam.style.setProperty("--lw-cam-y", `${((piece.top + piece.height / 2 - box.top) / box.height) * 100}%`)
    cam.setAttribute("data-zoom", "")
  }

  const { stage, steps, track, trackProps, live, playing, running, active, group: current, reduced, starts, total, seek, setChoice, sound, setSound } = usePlayerClock({
    count: n,
    sceneMs: chapterMs,
    durations: chapters.map((c) => c.ms),
    groups: groups?.map((g) => g.from),
    loop,
    voice,
    onTick: camera,
  })
  /* What a chapter button and `playFrom` both do; a reader who prefers less motion presses play. */
  const playAt = (at: number) => {
    seek(at)
    if (!reduced) setChoice(true)
  }
  const asked = playFrom?.key
  React.useEffect(() => {
    if (playFrom) playAt(starts[Math.min(Math.max(playFrom.chapter, 0), n - 1)])
    // Only a new `key` asks again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [asked])
  const now = chapters[active]
  const pill = { number: now?.number ?? number, title: now?.title ?? title, slogan: now?.slogan ?? slogan }

  return (
    <div data-slot="film-player" data-live={live || undefined} data-running={running} className={cn("lw-film", className)} {...props}>
      <div className="lw-film-world">
        <div className="lw-film-top">
          <span className="lw-film-pill">
            {pill.number != null && <b aria-hidden="true">{pill.number}</b>}
            {pill.title}
            {pill.slogan && <span>· {pill.slogan}</span>}
          </span>
          {tag && <span className="lw-film-tag">{tag}</span>}
        </div>
        <div
          ref={stage}
          className="lw-film-scenes"
          onClickCapture={(e) => (e.target as Element).closest("button") && setChoice(false)}
        >
          {chapters.map((c, i) => (
            <div
              key={i}
              className="lw-player-scene lw-film-scene"
              data-active={i === active || undefined}
              aria-hidden={(live && i !== active) || undefined}
              inert={live && i !== active}
              data-contrast-expect={live && i !== active ? "inactive chapter: opacity 0, inert, hidden from assistive tech" : undefined}
            >
              <div className="lw-film-view">
                <div className="lw-film-cam">
                  <span aria-hidden="true" className="lw-film-dim" />
                  <FilmFrame chapter={c} rail={rail} railActive={railActive} crumb={crumb} actions={actions} />
                </div>
              </div>
              <p className="lw-film-cap">{c.caption}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="lw-film-controls" data-jumps={jumps || undefined}>
        <div className="lw-film-bar">
          <button
            type="button"
            className="lw-player-play"
            disabled={!live}
            aria-label={playing ? labels.pause : labels.play}
            onClick={() => setChoice(!playing)}
          >
            {playing ? <PauseIcon aria-hidden="true" /> : <PlayIcon aria-hidden="true" />}
          </button>
          {voice && (
            <button
              type="button"
              className="lw-player-play"
              disabled={!live}
              aria-pressed={sound}
              aria-label={sound ? labels.mute : labels.sound}
              onClick={() => setSound(!sound)}
            >
              {sound ? <Volume2Icon aria-hidden="true" /> : <VolumeXIcon aria-hidden="true" />}
            </button>
          )}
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
            {entries.slice(1).map((g, i) => (
              <i key={i} aria-hidden="true" style={{ "--lw-mark": starts[g.from] / total } as React.CSSProperties} />
            ))}
          </div>
        </div>
        <ol ref={steps} role="list" aria-label={label} className="lw-film-chapters">
          {entries.map((g, i) =>
            g.listed === false ? null : (
              <li key={i}>
                <button
                  type="button"
                  className="lw-player-step lw-film-chapter"
                  aria-current={i === current ? "step" : undefined}
                  disabled={!live}
                  onClick={() => playAt(starts[g.from])}
                >
                  {jumps ? (
                    <span className="lw-story-text">
                      <span aria-hidden="true">{numbers[i]} · </span>
                      {g.name}
                    </span>
                  ) : (
                    <>
                      <span className="lw-story-stage">
                        <span aria-hidden="true" className="lw-story-num">
                          {pad(i)}
                        </span>
                        {g.stage}
                      </span>
                      <span className="lw-story-text">{g.name}</span>
                    </>
                  )}
                  <span aria-hidden="true" className="lw-player-progress" />
                </button>
              </li>
            ),
          )}
        </ol>
        {script?.label && (
          <details className="lw-film-transcript" lang={script.lang}>
            <summary>{script.label}</summary>
            <ol>
              {(script.lines ?? chapters.map((c) => c.caption)).map((line, i) => (
                <li key={i}>{line}</li>
              ))}
            </ol>
          </details>
        )}
      </div>
    </div>
  )
}

export { FilmPlayer, FilmStill, type FilmChapter, type FilmGroup }
