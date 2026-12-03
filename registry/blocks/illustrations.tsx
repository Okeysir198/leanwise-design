// Flat 16:9 spot illustrations for empty states, onboarding and hero panels.
// Every colour is a theme role (or currentColor), so the same markup works in light and `.dark`.
// They scale to their container; pass `className` to size or constrain them (e.g. `max-w-sm`).
import * as React from "react"

import { cn } from "@/lib/utils"

type IllustrationProps = React.ComponentProps<"svg">

function Frame({ className, children, ...props }: IllustrationProps) {
  return (
    <svg
      viewBox="0 0 320 180"
      aria-hidden="true"
      focusable="false"
      data-slot="illustration"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn("block h-auto w-full", className)}
      {...props}
    >
      {children}
    </svg>
  )
}

function Check({ x, y }: { x: number; y: number }) {
  return (
    <>
      <circle cx={x} cy={y} r="7" className="fill-success" />
      <path d={`M${x - 3} ${y} l2 2.2 l4 -4.4`} strokeWidth="1.75" className="stroke-success-foreground" />
    </>
  )
}

/** A requirement list becoming a ticked test plan. */
function TestPlanIllustration(props: IllustrationProps) {
  const rows = [58, 80, 102, 124]
  return (
    <Frame {...props}>
      <circle cx="160" cy="90" r="78" className="fill-brand-500/10" />
      <rect x="24" y="30" width="104" height="120" rx="10" strokeWidth="1.5" className="fill-card stroke-border" />
      <rect x="38" y="42" width="44" height="6" rx="3" className="fill-muted-foreground/40" />
      {rows.map((y, i) => (
        <rect key={y} x="38" y={y} width={i % 2 ? 60 : 76} height="6" rx="3" className="fill-muted" />
      ))}
      <path d="M140 90 h36" strokeWidth="2" className="stroke-primary" />
      <path d="M170 83 l7 7 l-7 7" strokeWidth="2" className="stroke-primary" />
      <rect x="188" y="30" width="108" height="120" rx="10" strokeWidth="1.5" className="fill-card stroke-border" />
      <rect x="188" y="30" width="6" height="120" rx="3" className="fill-primary" />
      <rect x="204" y="42" width="48" height="6" rx="3" className="fill-primary/60" />
      {rows.map((y, i) => (
        <React.Fragment key={y}>
          <Check x={211} y={y + 3} />
          <rect x="224" y={y} width={i % 2 ? 50 : 60} height="6" rx="3" className="fill-brand-200" />
        </React.Fragment>
      ))}
    </Frame>
  )
}

/** Two documents compared row by row: matches in success, mismatches flagged. */
function CrossCheckIllustration(props: IllustrationProps) {
  const rows = [
    { y: 60, state: "match" },
    { y: 84, state: "warn" },
    { y: 108, state: "match" },
    { y: 132, state: "error" },
  ] as const
  const tone = {
    match: { line: "stroke-success", dot: "fill-success", band: "" },
    warn: { line: "stroke-warning", dot: "fill-warning", band: "fill-warning/15" },
    error: { line: "stroke-destructive", dot: "fill-destructive", band: "fill-destructive/15" },
  }
  return (
    <Frame {...props}>
      <ellipse cx="160" cy="96" rx="140" ry="70" className="fill-brand-500/10" />
      {[28, 180].map((x) => (
        <React.Fragment key={x}>
          <rect x={x} y="28" width="112" height="128" rx="10" strokeWidth="1.5" className="fill-card stroke-border" />
          <rect x={x + 14} y="40" width="40" height="6" rx="3" className="fill-primary/60" />
        </React.Fragment>
      ))}
      {rows.map(({ y, state }) => {
        const t = tone[state]
        return (
          <React.Fragment key={y}>
            {t.band && (
              <>
                <rect x="34" y={y - 8} width="100" height="16" rx="5" className={t.band} />
                <rect x="186" y={y - 8} width="100" height="16" rx="5" className={t.band} />
              </>
            )}
            <rect x="42" y={y - 3} width="72" height="6" rx="3" className="fill-muted" />
            <rect x="206" y={y - 3} width="72" height="6" rx="3" className="fill-muted" />
            <path
              d={`M126 ${y} C160 ${y}, 160 ${y}, 194 ${y}`}
              strokeWidth="1.75"
              strokeDasharray={state === "match" ? undefined : "4 4"}
              className={t.line}
            />
            <circle cx="126" cy={y} r="3.5" className={t.dot} />
            <circle cx="194" cy={y} r="3.5" className={t.dot} />
          </React.Fragment>
        )
      })}
    </Frame>
  )
}

export { TestPlanIllustration, CrossCheckIllustration }
