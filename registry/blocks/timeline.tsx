import * as React from "react"
import { CheckIcon, TriangleAlertIcon } from "lucide-react"

import { HexMark } from "./hex-board"
import { cn } from "@/lib/utils"

type TimelineState = "done" | "now" | "next" | "late"
type TimelineItem = {
  title: React.ReactNode
  /** When, in the reader's own format. */
  time?: React.ReactNode
  detail?: React.ReactNode
  state?: TimelineState
  /** Replaces the node's check, warning or number; a history gives its current event one. */
  icon?: React.ReactNode
}

/* The current step is the one solid mark; what is done rests in the light tint behind it. */
const TONE = { done: "brand", now: "done", next: "empty", late: "alert" } as const

/* Side by side every step is centred in an equal column, and the line runs from mark to mark. */
const COLUMN = { list: "", item: "", line: "", mark: "", text: "" }
const ROW = {
  list: "grid auto-cols-fr grid-flow-col",
  item: "flex-col items-center gap-2 px-0.5 pb-0 text-center",
  line: "top-[1.06rem] right-[calc(-50%+1.6rem)] bottom-auto left-[calc(50%+1.6rem)] border-t-2 border-l-0",
  mark: "h-9",
  text: "w-full flex-none pt-0",
}
const ROW_FROM_MD = {
  list: "md:grid md:auto-cols-fr md:grid-flow-col",
  item: "md:flex-col md:items-center md:gap-2 md:px-0.5 md:pb-0 md:text-center",
  line: "md:top-[1.06rem] md:right-[calc(-50%+1.6rem)] md:bottom-auto md:left-[calc(50%+1.6rem)] md:border-t-2 md:border-l-0",
  mark: "md:h-9",
  text: "md:w-full md:flex-none md:pt-0",
}

/* What has happened and what comes next, in order. A history or a plan is a column, one row per event.
   `milestones`: the steps of one piece of work side by side; up to four on every screen, five or six from
   md up and a column below it. The line is solid between events that have happened and dashed towards one
   to come. The current one is aria-current="step"; `stateLabels` words the states for a screen reader. */
function Timeline({ items, milestones = false, stateLabels, className, ...props }: Omit<React.ComponentProps<"ol">, "children"> & {
  items: TimelineItem[]
  milestones?: boolean
  stateLabels?: Partial<Record<TimelineState, string>>
}) {
  const shape = !milestones ? COLUMN : items.length <= 4 ? ROW : ROW_FROM_MD
  return (
    <ol data-slot="timeline" className={cn("flex flex-col", shape.list, className)} {...props}>
      {items.map(({ title, time, detail, state = "done", icon }, i) => {
        const last = i === items.length - 1
        const passed = !last && state !== "next" && items[i + 1].state !== "next"
        return (
          <li
            key={i}
            data-state={state}
            aria-current={state === "now" ? "step" : undefined}
            className={cn("relative flex min-w-0 gap-3 pb-5 last:pb-0", shape.item)}
          >
            {last ? null : (
              <span
                aria-hidden="true"
                className={cn("absolute top-8 bottom-1 left-[0.94rem] border-l-2", shape.line, passed ? "border-primary" : "border-border border-dashed")}
              />
            )}
            <HexMark tone={TONE[state]} className={cn("h-7", shape.mark)}>
              {icon ?? (state === "done" ? <CheckIcon /> : state === "late" ? <TriangleAlertIcon /> : i + 1)}
            </HexMark>
            <div className={cn("flex min-w-0 flex-1 flex-col gap-0.5 pt-1 wrap-anywhere", shape.text)}>
              <span className={cn("text-sm leading-snug", state === "now" || state === "late" ? "font-semibold" : state === "next" ? "text-muted-foreground" : "font-medium")}>
                {title}
                {stateLabels?.[state] ? <span className="sr-only">, {stateLabels[state]}</span> : null}
              </span>
              {time != null ? <span className="text-muted-foreground text-xs tabular-nums">{time}</span> : null}
              {detail != null ? <div className="text-muted-foreground pt-0.5 text-sm">{detail}</div> : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export { Timeline, type TimelineItem, type TimelineState }
