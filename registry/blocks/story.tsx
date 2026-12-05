import * as React from "react"

import { cn } from "@/lib/utils"

/* A product told as a few app frames, each beside the sentence it illustrates. Styled by
   `@leanwise/design/marketing.css` (the `.lw-story*` classes); import it.

   The component has no state and no effects, so it renders on the server, and the static
   state (no JavaScript, reduced motion, print, narrow screens) is the complete story: every
   step is its caption and its frame, in order. On a wide screen the frames share one sticky
   cell and change as the reader scrolls past each caption; that motion is CSS alone.

   A frame is a drawing of an app, never a screenshot: its words stay in the DOM, where a
   reader, a crawler and a content check can all read them. Mark the pieces of a frame that
   should step in with `lw-story-part` (and `--lw-part-i` to stagger them), and draw with the frame primitives
   `lw-story-row`, `lw-story-bubble`, `lw-story-pill` and `lw-story-drop` (marketing.css). */

type StoryStep = {
  /** Where the step sits in the flow, e.g. "You give". Shown above the caption. */
  stage?: React.ReactNode
  /** The sentence the frame illustrates. */
  caption: React.ReactNode
  /** The frame's title in its window bar, e.g. the module name. */
  title?: React.ReactNode
  /** The drawing. */
  frame: React.ReactNode
}

const MAX_STEPS = 6

function Story({
  steps,
  label,
  tag,
  className,
  ...props
}: Omit<React.ComponentProps<"ol">, "children"> & {
  steps: StoryStep[]
  /** Names the list for assistive tech, e.g. "How AI Test Plan works". */
  label: string
  /** A note in every frame's bar, e.g. "Illustrative data". */
  tag?: React.ReactNode
}) {
  if (steps.length > MAX_STEPS) throw new Error(`Story: at most ${MAX_STEPS} steps (got ${steps.length})`)
  return (
    <ol data-slot="story" role="list" aria-label={label} className={cn("lw-story", className)} {...props}>
      {steps.map((step, i) => (
        <li key={i} role="listitem" className="lw-story-step">
          <div className="lw-story-caption">
            <p className="lw-story-stage">
              <span aria-hidden="true" className="lw-story-num">
                {String(i + 1).padStart(2, "0")}
              </span>
              {step.stage}
            </p>
            <p className="lw-story-text">{step.caption}</p>
          </div>
          <figure className="lw-story-frame">
            <div className="lw-story-bar">
              <i aria-hidden="true" />
              <i aria-hidden="true" />
              <i aria-hidden="true" />
              {step.title && <strong className="ms-1 font-medium text-foreground">{step.title}</strong>}
              {tag && <span>{tag}</span>}
            </div>
            <div className="lw-story-body">{step.frame}</div>
          </figure>
        </li>
      ))}
    </ol>
  )
}

export { Story, type StoryStep }
