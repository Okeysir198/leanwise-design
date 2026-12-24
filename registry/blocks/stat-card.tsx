import * as React from "react"
import { ArrowDownIcon, ArrowUpIcon, MinusIcon } from "lucide-react"

import { HexMark } from "./hex-board"
import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type StatTone = "good" | "bad" | "even"
type StatChangeProps = {
  /** The difference and what it is compared with, in words: "6 more than last week". */
  children: React.ReactNode
  /** Which way the number went. */
  direction?: "up" | "down" | "same"
  /** Whether that is good: more failed lots go up and are bad. */
  tone?: StatTone
}

const INK: Record<StatTone, string> = { good: "text-success-soft-foreground", bad: "text-destructive-soft-foreground", even: "text-muted-foreground" }
const LINE: Record<StatTone, string> = { good: "text-success", bad: "text-destructive-bright", even: "text-primary-bright" }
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
  const id = React.useId()
  const low = Math.min(...values), span = Math.max(...values) - low || 1
  const y = (v: number) => 36 - ((v - low) / span) * 30
  const line = values.map((v, i) => `${i ? "L" : "M"}${(i / (values.length - 1)) * 100} ${y(v).toFixed(2)}`).join("")
  return (
    <div data-slot="stat-trend" aria-hidden="true" className={cn("relative h-14", LINE[tone], className)}>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".4" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient>
        <linearGradient id={`${id}-line`} gradientUnits="userSpaceOnUse" x1="0" x2="100" y1="0" y2="0"><stop offset="0" stopColor="currentColor" stopOpacity=".5" /><stop offset=".6" stopColor="currentColor" /></linearGradient>
        <path d={`${line}L100 40H0Z`} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke={`url(#${id}-line)`} strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="ring-card absolute right-0 size-3 -translate-y-1/2 rounded-full bg-current ring-2" style={{ top: `${(y(values[values.length - 1]) / 40) * 100}%` }} />
    </div>
  )
}

/* One number someone acts on: what it is, the number, how it changed, and its last values. Four on
   a page at most, two side by side on a phone. */
function StatCard({ label, value, unit, icon, change, trend, className, ...props }: Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  value: React.ReactNode
  unit?: React.ReactNode
  icon?: React.ReactNode
  change?: StatChangeProps
  /** Two values or more, the newest last. */
  trend?: number[]
}) {
  const drawn = trend != null && trend.length > 1
  return (
    <Card className={cn("@container/stat justify-between gap-3", className)} {...props}>
      <div className="flex flex-col gap-2 px-(--card-spacing)">
        <div className="flex items-start justify-between gap-2">
          <span className="text-muted-foreground text-sm leading-snug font-medium">{label}</span>
          {icon != null ? <HexMark aria-hidden="true" tone="done" className="-mt-1 h-9 @max-[11rem]/stat:hidden">{icon}</HexMark> : null}
        </div>
        <span className="text-4xl leading-none font-semibold tracking-tight tabular-nums @min-[16rem]/stat:text-5xl">
          {value}{unit != null ? <span className="text-muted-foreground ml-1 text-lg font-medium tracking-normal">{unit}</span> : null}
        </span>
        {change ? <StatChange {...change} /> : null}
      </div>
      {drawn ? <Trend values={trend} tone={change?.tone} className="mx-(--card-spacing)" /> : null}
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
   `children` stand in the middle. It runs from --gauge-from to --gauge-to, the logo's light unless
   its ground sets them, and a point marks how far it got. */
function HexGauge({ value, label, children, className, ...props }: Omit<React.ComponentProps<"div">, "aria-label"> & { /** 0 to 100. */ value: number; label: string }) {
  const id = React.useId()
  const part = Math.min(100, Math.max(0, value)) / 100
  return (
    <div data-slot="hex-gauge" role="img" aria-label={label} className={cn("relative inline-grid aspect-[87/77] w-56 place-items-center", className)} {...props}>
      <svg viewBox="11.5 1.5 87 77" aria-hidden="true" className="absolute inset-0 size-full" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <linearGradient id={id} x1="0" x2="1" y1="1" y2="0"><stop offset="0" stopColor="var(--gauge-from, var(--primary-deep))" /><stop offset="1" stopColor="var(--gauge-to, var(--primary-bright))" /></linearGradient>
        <path d={RING} opacity=".18" />
        {part > 0 ? (
          <path d={RING} stroke={`url(#${id})`} pathLength="1" strokeDasharray="1 1.1" strokeDashoffset={1 - part} className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
        ) : null}
        {part > 0 && part < 1 ? <circle {...tipOf(part)} r="5.5" stroke="none" fill="var(--gauge-to, var(--primary-bright))" className="animate-in fade-in zoom-in-0 fill-mode-backwards origin-center delay-900 duration-300 [transform-box:fill-box] motion-reduce:animate-none" /> : null}
      </svg>
      <span className="relative flex flex-col items-center text-center">{children}</span>
    </div>
  )
}

/* The one card of a page that is filled: the logo's light in cyan, the navy panel in dark,
   with the honeycomb drawn faintly behind. In light its top right end is bright: a number or a
   heading reads there, small text belongs in the middle or at the foot. */
function FeatureCard({ className, style, children, ...props }: React.ComponentProps<"div">) {
  const id = React.useId()
  return (
    <Card className={cn("bg-primary text-primary-foreground from-primary-deep via-primary to-primary-bright dark:bg-brand-900 dark:text-foreground dark:from-background dark:via-brand-900 dark:to-brand-600 bg-linear-30 relative isolate items-center justify-center px-(--card-spacing) text-center ring-0", className)} style={{ "--gauge-from": "var(--brand-300)", "--gauge-to": "var(--navy-foreground)", ...style } as React.CSSProperties} {...props}>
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
  const point = "[clip-path:polygon(0_0,calc(100%-4px)_0,100%_50%,calc(100%-4px)_100%,0_100%)]"
  return (
    <span data-slot="meter" className={cn("flex items-center gap-3", className)}>
      <span aria-hidden="true" className={cn("bg-muted h-2 min-w-12 flex-1", point)}>
        <span className={cn("block h-full", point, tone === "bad" ? "from-chart-4 to-destructive-bright" : "from-primary-deep to-primary-bright", "bg-linear-to-r")} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </span>
      <span className="w-10 text-right font-medium tabular-nums">{value}%</span>
    </span>
  )
}

export { FeatureCard, HexGauge, Meter, StatCard, StatChange }
