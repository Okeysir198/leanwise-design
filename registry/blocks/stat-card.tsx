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
const ARROW = { up: ArrowUpIcon, down: ArrowDownIcon, same: MinusIcon }

/* A difference: an arrow for the way it went, a colour for whether that is good. */
function StatChange({ children, direction = "same", tone = "even", className }: StatChangeProps & { className?: string }) {
  const Arrow = ARROW[direction]
  return <span data-slot="stat-change" className={cn("inline-flex items-center gap-1 text-sm font-medium", INK[tone], className)}><Arrow aria-hidden="true" className="size-4 shrink-0" />{children}</span>
}

/* The last values as a line over a soft fill, the newest marked. Decoration for the eye: the number
   and the change say it in words. */
function Trend({ values, className }: { values: number[]; className?: string }) {
  const id = React.useId()
  const low = Math.min(...values), span = Math.max(...values) - low || 1
  const y = (v: number) => 36 - ((v - low) / span) * 30
  const line = values.map((v, i) => `${i ? "L" : "M"}${(i / (values.length - 1)) * 100} ${y(v).toFixed(2)}`).join("")
  return (
    <div data-slot="stat-trend" aria-hidden="true" className={cn("text-primary relative h-14", className)}>
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="absolute inset-0 size-full">
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="currentColor" stopOpacity=".28" /><stop offset="1" stopColor="currentColor" stopOpacity="0" /></linearGradient>
        <path d={`${line}L100 40H0Z`} fill={`url(#${id})`} />
        <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <span className="ring-card absolute right-0 size-2.5 -translate-y-1/2 rounded-full bg-current ring-2" style={{ top: `${(y(values[values.length - 1]) / 40) * 100}%` }} />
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
    <Card data-stat="" className={cn("@container/stat justify-between gap-3", className)} {...props}>
      <div className="flex flex-col gap-2 px-(--card-spacing)">
        <div className="flex items-start justify-between gap-2">
          <span className="text-muted-foreground text-sm leading-snug font-medium">{label}</span>
          {icon != null ? <HexMark aria-hidden="true" className="-mt-1 h-8 @max-[11rem]/stat:hidden">{icon}</HexMark> : null}
        </div>
        <span className="text-4xl leading-none font-semibold tracking-tight tabular-nums @min-[16rem]/stat:text-5xl">
          {value}{unit != null ? <span className="text-muted-foreground ml-1 text-lg font-medium tracking-normal">{unit}</span> : null}
        </span>
        {change ? <StatChange {...change} /> : null}
      </div>
      {drawn ? <Trend values={trend} className="mx-(--card-spacing)" /> : null}
    </Card>
  )
}

/* The logo's hexagon, drawn clockwise from its top left corner. */
const RING = "M35 5H75L95 40L75 75H35L15 40Z"

/* A share as the logo's hexagon: the outline closes at 100. `label` names it for a screen reader,
   `children` stand in the middle. It takes the ink of its ground, so it also works on a filled one. */
function HexGauge({ value, label, children, className, ...props }: Omit<React.ComponentProps<"div">, "aria-label"> & { /** 0 to 100. */ value: number; label: string }) {
  const part = Math.min(100, Math.max(0, value)) / 100
  return (
    <div data-slot="hex-gauge" role="img" aria-label={label} className={cn("relative inline-grid aspect-[87/77] w-56 place-items-center", className)} {...props}>
      <svg viewBox="11.5 1.5 87 77" aria-hidden="true" className="absolute inset-0 size-full" fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
        <path d={RING} opacity=".2" />
        {part > 0 ? (
          <path d={RING} pathLength="1" strokeDasharray="1 1.1" strokeDashoffset={1 - part} className="transition-[stroke-dashoffset] duration-1000 ease-out motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
        ) : null}
      </svg>
      <span className="relative flex flex-col items-center text-center">{children}</span>
    </div>
  )
}

/* The one card of a page that is filled: brand cyan in light, the navy panel in dark, with the
   honeycomb drawn faintly behind. */
function FeatureCard({ className, children, ...props }: React.ComponentProps<"div">) {
  const id = React.useId()
  return (
    <Card data-feature="" className={cn("bg-primary text-primary-foreground dark:bg-brand-900 dark:text-foreground relative isolate items-center justify-center px-(--card-spacing) text-center ring-0", className)} {...props}>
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
        <span className={cn("block h-full", point, tone === "bad" ? "bg-chart-4" : "bg-primary")} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
      </span>
      <span className="w-10 text-right font-medium tabular-nums">{value}%</span>
    </span>
  )
}

export { FeatureCard, HexGauge, Meter, StatCard, StatChange }
