import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react"

import { HexMark } from "./hex-board"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type StatTone = "good" | "warn" | "bad" | "even"
type StatChangeProps = {
  /** The difference and what it is compared with, in words: "6 more than last week". */
  children: React.ReactNode
  /** Which way the number went. */
  direction?: "up" | "down" | "same"
  /** Whether that is good: more failed lots go up and are bad. */
  tone?: StatTone
}

const INK: Record<StatTone, string> = { good: "text-success-soft-foreground", warn: "text-warning-soft-foreground", bad: "text-destructive-soft-foreground", even: "text-muted-foreground" }
const SOFT: Record<StatTone, string> = { good: "bg-success-soft", warn: "bg-warning-soft", bad: "bg-destructive-soft", even: "bg-muted" }
/* The trend's soft area, its line and its newest point: fills and strokes, so no status fill becomes a colour of text. */
const LINE: Record<StatTone, [area: string, line: string, point: string]> = {
  good: ["fill-success", "stroke-success", "bg-success"],
  warn: ["fill-warning-soft-foreground", "stroke-warning-soft-foreground", "bg-warning-soft-foreground"],
  bad: ["fill-destructive-bright", "stroke-destructive-bright", "bg-destructive-bright"],
  even: ["fill-primary", "stroke-primary", "bg-primary"],
}
const FILL: Record<StatTone, string> = { good: "bg-primary", warn: "bg-warning", bad: "bg-destructive-bright", even: "bg-primary" }
const POINT = "[clip-path:polygon(0_0,calc(100%-4px)_0,100%_50%,calc(100%-4px)_100%,0_100%)]"
/* A Badge too long for a narrow card takes a second line. */
const WRAP = "*:data-[slot=badge]:h-auto *:data-[slot=badge]:max-w-full *:data-[slot=badge]:whitespace-normal *:data-[slot=badge]:wrap-anywhere"

/* A share as a bar that ends in the hexagon's point. For the eye: a number beside it says the share. */
function Bar({ value, tone = "good", className, ...props }: React.ComponentProps<"span"> & { value: number; tone?: StatTone }) {
  return (
    <span {...props} aria-hidden="true" className={cn("bg-muted block h-2", POINT, className)}>
      <span className={cn("block h-full", POINT, FILL[tone])} style={{ width: `${Math.min(100, Math.max(0, value || 0))}%` }} />
    </span>
  )
}
const ARROW = { up: ArrowUpIcon, down: ArrowDownIcon, same: MinusIcon }

/* A difference: an arrow for the way it went, a colour for whether that is good. */
function StatChange({ children, direction = "same", tone = "even", className }: StatChangeProps & { className?: string }) {
  const Arrow = ARROW[direction]
  return <span data-slot="stat-change" className={cn("inline-flex items-center gap-1 text-sm font-medium", INK[tone], className)}><Arrow aria-hidden="true" className="size-4 shrink-0" />{children}</span>
}

/* The last values as a line over a soft fill, the newest marked, in the colour of the change: better,
   worse, or the primary when it is neither. Decoration for the eye: the number
   and the change say it in words. */
function Trend({ values, tone = "even", className }: { values: number[]; tone?: StatTone; className?: string }) {
  const low = Math.min(...values), span = Math.max(...values) - low || 1
  const y = (v: number) => 36 - ((v - low) / span) * 30
  const line = values.map((v, i) => `${i ? "L" : "M"}${(i / (values.length - 1)) * 100} ${y(v).toFixed(2)}`).join("")
  const [area, stroke, point] = LINE[tone]
  return (
    <div data-slot="stat-trend" aria-hidden="true" className={cn("relative h-10 md:h-14", className)}>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <path d={`${line}L100 40H0Z`} className={area} opacity=".1" />
        <path d={line} fill="none" className={stroke} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className={cn("ring-card absolute right-0 size-3 -translate-y-1/2 rounded-full ring-2", point)} style={{ top: `${(y(values[values.length - 1]) / 40) * 100}%` }} />
    </div>
  )
}

/* One number someone acts on: its icon and name, how it changed or its state at the top right, the number, and its
   last values or its share of a limit. Four on a page at most, two side by side on a phone, where the change stands under the number;
   one too long for its corner takes the line below the name. */
function StatCard({ label, value, unit, note, icon, change, status, tone, meter, trend, className, ...props }: Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  value: React.ReactNode
  unit?: React.ReactNode
  /** Quiet under the number: what it is counted from, "3 of 12 lots". An array gives one line each, three at most. */
  note?: React.ReactNode
  icon?: React.ReactNode
  change?: StatChangeProps
  /** A state in words at the top right, a Badge "Exceeded"; `change` then stays away. */
  status?: React.ReactNode
  /** `warn` and `bad` colour the number and the bar; say the state in words too. */
  tone?: StatTone
  /** 0 to 100, a bar for the eye: name the limit in `unit` or `note`. */
  meter?: number
  /** Two values or more, the newest last. */
  trend?: number[]
}) {
  const drawn = trend != null && trend.length > 1
  const shown = (node: React.ReactNode) => node != null && node !== false && node !== ""
  /* A long number ("98.765.432.100") gets smaller until it fits its card; a digit is 0.6em wide. */
  const fit = typeof value === "string" || typeof value === "number"
    ? ({ "--fit": `calc((100cqi - 2 * var(--card-spacing)) / ${(String(value).length * 0.6).toFixed(1)})` } as React.CSSProperties) : undefined
  return (
    <Card className={cn("@container/stat justify-between gap-3", className)} {...props}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-2 px-(--card-spacing) @min-[16rem]/stat:gap-y-3">
        <div className="flex min-w-0 grow items-center gap-2.5">
          {icon != null ? <HexMark aria-hidden="true" className="h-9 @max-[11rem]/stat:hidden">{icon}</HexMark> : null}
          <span className="text-muted-foreground min-w-0 text-sm leading-snug font-medium">{label}</span>
        </div>
        <span style={fit} className={cn("order-1 basis-full text-[length:clamp(1rem,var(--fit,2.25rem),2.25rem)] leading-none font-semibold tracking-tight wrap-anywhere tabular-nums @min-[16rem]/stat:text-[length:clamp(1rem,var(--fit,3rem),3rem)]", (tone === "warn" || tone === "bad") && INK[tone])}>
          {value}{unit != null ? <span className="text-muted-foreground ml-1 inline-block text-lg font-medium tracking-normal">{unit}</span> : null}
        </span>
        {shown(note) ? <span data-slot="stat-note" className="text-muted-foreground order-1 basis-full text-sm wrap-anywhere">{Array.isArray(note) ? note.map((line, i) => <span key={i} className="block">{line}</span>) : note}</span> : null}
        {shown(status) ? <span data-slot="stat-status" className={cn("order-2 max-w-full @min-[16rem]/stat:order-none", WRAP)}>{status}</span> : null}
        {change && !shown(status) ? <StatChange {...change} className={cn("order-2 max-w-full rounded-md px-2 py-0.5 @min-[16rem]/stat:order-none", SOFT[change.tone ?? "even"])} /> : null}
      </div>
      {meter != null ? <Bar data-slot="stat-meter" value={meter} tone={tone} className="mx-(--card-spacing)" /> : null}
      {drawn ? <Trend values={trend} tone={shown(status) ? tone : change?.tone ?? tone} className="mx-(--card-spacing)" /> : null}
    </Card>
  )
}

/* The logo's hexagon, drawn clockwise from its top left corner. */
const CORNERS = [[35, 5], [75, 5], [95, 40], [75, 75], [35, 75], [15, 40], [35, 5]]
const RING = `M${CORNERS.slice(0, -1).map((c) => c.join(" ")).join("L")}Z`
/* Where the outline stands at a share of its length. */
function tipOf(part: number) {
  const sides = CORNERS.slice(1).map(([x, y], i) => Math.hypot(x - CORNERS[i][0], y - CORNERS[i][1]))
  let left = part * sides.reduce((a, b) => a + b, 0)
  let i = 0
  while (i < sides.length - 1 && left > sides[i]) left -= sides[i++]
  const [a, b] = [CORNERS[i], CORNERS[i + 1]]
  return { cx: a[0] + ((b[0] - a[0]) * left) / sides[i], cy: a[1] + ((b[1] - a[1]) * left) / sides[i] }
}

/* A share as the logo's hexagon: the outline closes at 100. `label` names it for a screen reader,
   `children` stand in the middle, and a point marks how far it got. */
function HexGauge({ value, label, children, className, ...props }: Omit<React.ComponentProps<"div">, "aria-label"> & { /** 0 to 100. */ value: number; label: string }) {
  const part = Math.min(100, Math.max(0, value)) / 100
  return (
    <div data-slot="hex-gauge" role="img" aria-label={label} className={cn("relative inline-grid aspect-[87/77] w-56 place-items-center", className)} {...props}>
      <svg viewBox="11.5 1.5 87 77" aria-hidden="true" className="absolute inset-0 size-full" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d={RING} opacity=".18" />
        {part > 0 ? (
          <path d={RING} stroke="var(--primary)" pathLength="1" strokeDasharray="1 1.1" strokeDashoffset={1 - part} className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
        ) : null}
        {part > 0 && part < 1 ? <circle {...tipOf(part)} r="5.5" stroke="none" fill="var(--primary)" className="animate-in fade-in zoom-in-0 fill-mode-backwards origin-center delay-900 duration-300 [transform-box:fill-box] motion-reduce:animate-none" /> : null}
      </svg>
      <span className="relative flex flex-col items-center text-center">{children}</span>
    </div>
  )
}

/* The one card of a page that is filled: the solid brand surface, with the honeycomb drawn faintly behind. */
function FeatureCard({ className, children, ...props }: React.ComponentProps<"div">) {
  const id = React.useId()
  return (
    <Card className={cn("bg-panel text-panel-foreground relative isolate items-center justify-center px-(--card-spacing) text-center ring-0", className)} {...props}>
      <svg aria-hidden="true" data-contrast-expect="decoration" className="absolute inset-0 -z-10 size-full opacity-10">
        <pattern id={id} width="90" height="51.96" patternUnits="userSpaceOnUse"><path d="M0 25.98H15L30 0H60L75 25.98H90M15 25.98L30 51.96H60L75 25.98" fill="none" stroke="currentColor" strokeWidth="1.5" /></pattern>
        <rect width="100%" height="100%" fill={`url(#${id})`} />
      </svg>
      {children}
    </Card>
  )
}

/* A share in a table cell: the number, and a bar that ends in the hexagon's point. */
function Meter({ value, tone = "good", className }: { /** 0 to 100. */ value: number; tone?: StatTone; className?: string }) {
  return (
    <span data-slot="meter" className={cn("flex items-center gap-3", className)}>
      <Bar value={value} tone={tone} className="min-w-12 flex-1" />
      <span className="w-10 text-right font-medium tabular-nums">{value}%</span>
    </span>
  )
}

export { FeatureCard, HexGauge, Meter, StatCard, StatChange }
