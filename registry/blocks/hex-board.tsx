"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type HexTone = "done" | "wait" | "alert" | "empty"
type HexCell = { tone: HexTone; /** What the cell is, in words: "Lot 2417: failed". */ label?: string }

/* The logo's hexagon, flat side up, 60 x 52; cells interlock at 45 x 51.96. */
const HEX = "M-11.5-25.98H11.5Q15-25.98 16.75-22.949L28.25-3.031Q30 0 28.25 3.031L16.75 22.949Q15 25.98 11.5 25.98H-11.5Q-15 25.98-16.75 22.949L-28.25 3.031Q-30 0-28.25-3.031L-16.75-22.949Q-15-25.98-11.5-25.98Z"
const STEP_X = 45
const STEP_Y = 51.96
const FILL: Record<HexTone, string> = {
  done: "fill-[color-mix(in_oklch,var(--primary-deep),var(--primary-bright)_var(--hex-light,55%))]",
  wait: "fill-warning",
  alert: "fill-destructive-bright",
  empty: "fill-foreground/5 stroke-border",
}
/* The light over a cell: a soft shine from its top edge, so the shape reads as cut, not printed. */
const Shine = ({ id }: { id: string }) => <linearGradient id={id} x1="0" x2=".35" y1="0" y2="1"><stop offset="0" stopColor="var(--navy-foreground)" stopOpacity=".3" /><stop offset=".6" stopColor="var(--navy-foreground)" stopOpacity="0" /></linearGradient>
/* A state is never colour alone: waiting has a dot, an alert a cross. */
const Mark = ({ tone }: { tone: HexTone }) =>
  tone === "wait" ? <circle r="6" className="fill-warning-foreground" />
  : tone === "alert" ? <path d="M-7-7 7 7M7-7-7 7" className="stroke-background" strokeWidth="4" strokeLinecap="round" />
  : null

/* Work as a honeycomb: one cell per lot, person, conversation or station, filled column by
   column, so the newest are at the end. The cells arrive once, in that order, and brighten along it like the
   logo. `caption` stands under the board and gives way to the label of the cell under the pointer. The board is one
   image to a screen reader: put the counts in `label`, and beside it as a HexLegend. */
function HexBoard({ cells, rows = 4, scale = 1, label, caption, className, ...props }: Omit<React.ComponentProps<"figure">, "children"> & {
  cells: HexCell[]
  rows?: number
  /** Cell size: 1 draws a cell about 55px wide at most; the board shrinks to its container. */
  scale?: number
  label: string
  caption?: React.ReactNode
}) {
  const [over, setOver] = React.useState<number | null>(null)
  const shine = React.useId()
  const cols = Math.ceil(cells.length / rows)
  const w = cols * STEP_X + 15
  const h = rows * STEP_Y + (cols > 1 ? STEP_Y / 2 : 0)
  /* The columns follow each other, on a big board faster: the newest never keep the reader waiting. */
  const wait = Math.min(45, 600 / cols)
  return (
    <figure data-slot="hex-board" className={cn("flex flex-col gap-2", className)} {...props}>
      {cells.length ? <svg
        viewBox={`1 1 ${w - 2} ${h - 2}`}
        role="img"
        aria-label={label}
        className="block w-full"
        style={{ maxWidth: w * scale }}
        onPointerOver={(e) => {
          const i = (e.target as Element).closest("[data-cell]")?.getAttribute("data-cell")
          setOver(i == null ? null : Number(i))
        }}
        onPointerLeave={() => setOver(null)}
      >
        <defs><Shine id={shine} /></defs>
        {cells.map((c, i) => {
          const col = Math.floor(i / rows)
          return (
            <g key={i} data-cell={i} transform={`translate(${30 + col * STEP_X} ${STEP_Y / 2 + (i % rows) * STEP_Y + (col % 2 ? STEP_Y / 2 : 0)}) scale(.92)`}>
              <g
                className="animate-in fade-in zoom-in-50 fill-mode-backwards origin-center duration-300 [transform-box:fill-box] motion-reduce:animate-none"
                style={{ animationDelay: `${Math.round(col * wait) + (i % rows) * 20}ms`, "--hex-light": `${Math.round((100 * (col + (rows - 1 - (i % rows)) / 2)) / (cols - 1 + (rows - 1) / 2 || 1))}%` } as React.CSSProperties}
              >
                <path d={HEX} className={cn(FILL[c.tone], over === i && "stroke-foreground")} strokeWidth={over === i ? 3 : 1.5} />
                {c.tone === "empty" ? null : <path d={HEX} fill={`url(#${shine})`} />}
                <Mark tone={c.tone} />
              </g>
            </g>
          )
        })}
      </svg> : null}
      {caption != null ? <figcaption className="text-muted-foreground min-h-5 text-sm">{(over != null && cells[over]?.label) || caption}</figcaption> : null}
    </figure>
  )
}

/* The counts of a board, each with the cell it stands for. */
function HexLegend({ items, className, ...props }: Omit<React.ComponentProps<"ul">, "children"> & {
  items: { tone: HexTone; label: React.ReactNode; value: React.ReactNode }[]
}) {
  return (
    <ul data-slot="hex-legend" className={cn("flex flex-wrap gap-x-6 gap-y-3", className)} {...props}>
      {items.map((it, i) => (
        <li key={i} className="flex items-center gap-2.5">
          <svg viewBox="-31 -27 62 54" aria-hidden="true" className="h-6 w-7 shrink-0"><path d={HEX} strokeWidth="2" className={FILL[it.tone]} /><Mark tone={it.tone} /></svg>
          <span className="flex flex-col">
            <span className="text-xl leading-6 font-semibold tabular-nums">{it.value}</span>
            <span className="text-muted-foreground text-xs">{it.label}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/* A company, app or row in the logo's shape: two or three letters on `brand`, `wait` or `empty`, or an
   icon on any tone (`done` and `alert` are too bright under small letters). People stay round
   (stock Avatar), so the two never look alike. Size it by height. `size-full!` holds the drawing's
   size inside a stock menu button or item, which sets every svg in it to 16px. */
function HexMark({ tone = "brand", className, children, ...props }: React.ComponentProps<"span"> & { tone?: HexTone | "brand" }) {
  const ink = {
    brand: "bg-secondary text-secondary-foreground", done: "bg-primary text-primary-foreground from-primary-deep to-primary-bright bg-linear-45", wait: "bg-warning text-warning-foreground",
    alert: "bg-destructive-bright text-background", empty: "text-foreground",
  }[tone]
  return (
    <span data-slot="hex-mark" className={cn("relative isolate inline-flex h-9 aspect-[62/54] shrink-0 items-center justify-center text-xs font-semibold", className)} {...props}>
      <svg data-hex="" viewBox="-31 -27 62 54" aria-hidden="true" className="absolute inset-0 -z-10 size-full!"><path d={HEX} strokeWidth="1.5" className={tone === "brand" ? "fill-secondary" : FILL[tone]} /></svg>
      {/* The ink sits on a real background, not only on the drawing, so its contrast is measurable. */}
      <span className={cn("flex size-[88%] items-center justify-center [clip-path:polygon(25%_0,75%_0,100%_50%,75%_100%,25%_100%,0_50%)] [&>svg]:size-[51%]", ink)}>{children}</span>
    </span>
  )
}

export { HexBoard, HexLegend, HexMark, type HexCell, type HexTone }
