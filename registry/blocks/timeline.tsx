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

const TONE = { done: "done", now: "brand", next: "empty", late: "alert" } as const

/* What has happened and what comes next, in order. Vertical: a history or a plan, one row per
   event. `milestones`: four to six steps side by side from md up, the same column below it.
   The line is solid between events that have happened and dashed towards one to come. The current one is
   aria-current="step"; `stateLabels` words the states for a screen reader. */
function Timeline({ items, milestones = false, stateLabels, className, ...props }: Omit<React.ComponentProps<"ol">, "children"> & {
  items: TimelineItem[]
  milestones?: boolean
  stateLabels?: Partial<Record<TimelineState, string>>
}) {
  return (
    <ol data-slot="timeline" data-milestones={milestones || undefined} className={cn("flex flex-col", milestones && "md:grid md:auto-cols-fr md:grid-flow-col", className)} {...props}>
      {items.map(({ title, time, detail, state = "done", icon }, i) => {
        const last = i === items.length - 1
        const passed = !last && state !== "next" && items[i + 1].state !== "next"
        return (
          <li
            key={i}
            data-state={state}
            aria-current={state === "now" ? "step" : undefined}
            className={cn("relative flex gap-3 pb-6 last:pb-0", milestones && "md:flex-col md:items-start md:pr-4 md:pb-0")}
          >
            {last ? null : (
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-9 bottom-0 left-[1.29rem] border-l-2",
                  milestones && "md:top-[1.06rem] md:right-0 md:bottom-auto md:left-[2.58rem] md:border-t-2 md:border-l-0",
                  passed ? "border-primary" : "border-border border-dashed"
                )}
              />
            )}
            <HexMark tone={TONE[state]} className={cn(state === "now" && "[&>[data-hex]_path]:stroke-primary [&>[data-hex]_path]:stroke-[5]")}>
              {icon ?? (state === "done" ? <CheckIcon /> : state === "late" ? <TriangleAlertIcon /> : i + 1)}
            </HexMark>
            <div className="min-w-0 flex-1">
              <div className={cn("flex min-h-9 flex-col justify-center gap-0.5", milestones && "md:min-h-0")}>
              <span className={cn("leading-snug", state === "next" ? "text-muted-foreground" : "font-semibold")}>
                {title}
                {stateLabels?.[state] ? <span className="sr-only">, {stateLabels[state]}</span> : null}
              </span>
              {time != null ? <span className="text-muted-foreground text-xs tabular-nums">{time}</span> : null}
              </div>
              {detail != null ? <div className="text-muted-foreground pt-1 text-sm">{detail}</div> : null}
            </div>
          </li>
        )
      })}
    </ol>
  )
}

export { Timeline, type TimelineItem, type TimelineState }
