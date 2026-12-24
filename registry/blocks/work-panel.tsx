import * as React from "react"

import { HexBoard, HexLegend, type HexCell, type HexTone } from "./hex-board"
import { cn } from "@/lib/utils"

/* The top of an app's start page: what needs the person, one button to it, and all the work it is
   part of as a HexBoard. It stands on the solid brand surface. The counts come from `cells`; `states` words them, in
   legend order. Centred on a phone, where it is one column and low enough
   for a short list below it on the same screen. `title` is a sentence in the page's own heading element. */
function WorkPanel({ title, action, cells, states, label, rows = 4, className, ...props }: Omit<React.ComponentProps<"section">, "title" | "children"> & {
  title: React.ReactNode
  action?: React.ReactNode
  cells: HexCell[]
  states: Partial<Record<HexTone, string>>
  /** What the board shows: "Lots this week". Its caption, and with the counts its name. */
  label: string
  rows?: number
}) {
  const legend = (Object.entries(states) as [HexTone, string][]).map(([tone, name]) => ({ tone, label: name, value: cells.filter((c) => c.tone === tone).length }))
  return (
    <section
      data-slot="work-panel"
      className={cn("bg-panel text-panel-foreground grid gap-3 rounded-xl px-4 py-4 md:gap-6 md:px-5 md:py-7 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-10", className)}
      {...props}
    >
      <div className="flex flex-col items-start gap-3 md:gap-5 max-md:items-center max-md:text-center">
        <div className="text-2xl leading-[1.12] font-semibold tracking-tight text-balance md:text-3xl lg:text-4xl">{title}</div>
        {action}
        <HexLegend items={legend} className="max-lg:hidden" />
      </div>
      <HexBoard cells={cells} rows={rows} label={`${label}: ${legend.map((l) => `${l.label} ${l.value}`).join(", ")}`} caption={label} className="max-md:items-center max-md:gap-1 max-md:text-center max-md:[&>svg]:max-h-[17svh]" />
      <HexLegend items={legend} className="max-md:justify-center max-md:gap-x-5 lg:hidden" />
    </section>
  )
}

export { WorkPanel }
