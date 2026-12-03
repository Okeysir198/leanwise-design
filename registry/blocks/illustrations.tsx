// Two matched pairs, each a line icon and a flat 16:9 spot illustration on one motif: a spec
// branching into a plan of ticked tests, and two documents cross-checked point by point.
// Every colour is a theme role (or currentColor), so the same markup works in light and `.dark`.
// The icons are lucide-compatible (24 grid, currentColor stroke, width/height 24) and sit in buttons
// and icon tiles like any lucide icon. The illustrations scale to their container; pass `className`
// to size or constrain them (e.g. `max-w-sm`).
import * as React from "react"

import { cn } from "@/lib/utils"

type IllustrationProps = React.ComponentProps<"svg">

function Icon({ className, children, ...props }: IllustrationProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {children}
    </svg>
  )
}

/** A spec sheet branching into ticked tests. */
function TestPlanIcon(props: IllustrationProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="2" width="8" height="8" rx="1.5" />
      <path d="M7 10v7a2 2 0 0 0 2 2h2M7 13h4" />
      <path d="m13 13 2 2 4-4" />
      <path d="m13 19 2 2 4-4" />
    </Icon>
  )
}

/** Two sheets linked, with a check beneath. */
function CrossCheckIcon(props: IllustrationProps) {
  return (
    <Icon {...props}>
      <rect x="2" y="3" width="8" height="12" rx="1.5" />
      <rect x="14" y="3" width="8" height="12" rx="1.5" />
      <path d="M10 9h4" />
      <path d="m8 18.5 3 3 5-5" />
    </Icon>
  )
}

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

// Spec lines; the ones naming a material carry that material's swatch.
const SPEC_LINES = [
  { y: 70, w: 60, swatch: "fill-brand-300" },
  { y: 84, w: 48 },
  { y: 98, w: 60, swatch: "fill-brand-500" },
  { y: 112, w: 40 },
  { y: 126, w: 60, swatch: "fill-brand-700" },
]

// One group of tests per material: its swatch and the widths of its test rows.
const TEST_GROUPS = [
  { y: 50, swatch: "fill-brand-300", rows: [64, 44] },
  { y: 90, swatch: "fill-brand-500", rows: [52, 60] },
  { y: 130, swatch: "fill-brand-700", rows: [60, 40] },
]

/** A buyer's spec sheet branching into a ticked list of tests per material. */
function TestPlanIllustration(props: IllustrationProps) {
  return (
    <Frame {...props}>
      <circle cx="160" cy="90" r="78" className="fill-brand-500/10" />
      <rect x="24" y="36" width="92" height="108" rx="10" strokeWidth="1.5" className="fill-card stroke-border" />
      <rect x="36" y="50" width="40" height="6" rx="3" className="fill-primary/60" />
      {SPEC_LINES.map(({ y, w, swatch }) => (
        <React.Fragment key={y}>
          {swatch && <circle cx="40" cy={y + 3} r="3" className={swatch} />}
          <rect x="48" y={y} width={w} height="6" rx="3" className="fill-muted" />
        </React.Fragment>
      ))}
      <path
        d="M118 90h22M140 58v64M140 58a8 8 0 0 1 8-8h12M140 122a8 8 0 0 0 8 8h12M140 90h20"
        strokeWidth="2"
        className="stroke-primary"
      />
      <circle cx="118" cy="90" r="3.5" className="fill-primary" />
      {TEST_GROUPS.map(({ y, swatch, rows }) => (
        <React.Fragment key={y}>
          <rect x="160" y={y - 17} width="136" height="34" rx="8" strokeWidth="1.5" className="fill-card stroke-border" />
          <rect x="172" y={y - 9} width="18" height="18" rx="5" className={swatch} />
          {rows.map((w, i) => {
            const ry = y + (i ? 7 : -7)
            return (
              <React.Fragment key={i}>
                <rect x="200" y={ry - 4.5} width="9" height="9" rx="2.5" strokeWidth="1.5" className="fill-primary/15 stroke-primary" />
                <path d={`M202.2 ${ry} l1.8 1.8 l3.2 -3.4`} strokeWidth="1.5" className="stroke-primary" />
                <rect x="216" y={ry - 3} width={w} height="6" rx="3" className="fill-muted" />
              </React.Fragment>
            )
          })}
        </React.Fragment>
      ))}
    </Frame>
  )
}

// Key points of the document, each checked against the matching spec line.
const KEY_POINTS = [
  { y: 66, state: "pass" },
  { y: 94, state: "warn" },
  { y: 122, state: "fail" },
] as const

const STATUS = {
  pass: { line: "stroke-success", badge: "fill-success/15 stroke-success", band: "", mark: "M155 94 l3.5 3.5 l6.5 -7" },
  warn: { line: "stroke-warning", badge: "fill-warning/15 stroke-warning", band: "fill-warning/15", mark: "M160 88.5 v5" },
  fail: { line: "stroke-destructive", badge: "fill-destructive/15 stroke-destructive", band: "fill-destructive/15", mark: "M155.5 89.5 l9 9 M164.5 89.5 l-9 9" },
}

/** A document's key points (left) checked against the spec (right): passed, warning and failed marks. */
function CrossCheckIllustration(props: IllustrationProps) {
  return (
    <Frame {...props}>
      <ellipse cx="160" cy="90" rx="140" ry="70" className="fill-brand-500/10" />
      {[24, 196].map((x) => (
        <React.Fragment key={x}>
          <rect x={x} y="28" width="100" height="124" rx="10" strokeWidth="1.5" className="fill-card stroke-border" />
          <rect x={x + 12} y="40" width="40" height="6" rx="3" className="fill-primary/60" />
        </React.Fragment>
      ))}
      <rect x="196" y="28" width="6" height="124" rx="3" className="fill-primary" />
      {KEY_POINTS.map(({ y, state }) => {
        const t = STATUS[state]
        return (
          <React.Fragment key={y}>
            {t.band && <rect x="30" y={y - 8} width="88" height="26" rx="6" className={t.band} />}
            {[36, 208].map((x) => (
              <React.Fragment key={x}>
                <rect x={x} y={y - 3} width="64" height="6" rx="3" className="fill-muted" />
                <rect x={x} y={y + 7} width="40" height="6" rx="3" className="fill-muted" />
              </React.Fragment>
            ))}
            <path
              d={`M124 ${y}h25M171 ${y}h25`}
              strokeWidth="1.75"
              strokeDasharray={state === "pass" ? undefined : "4 4"}
              className={t.line}
            />
            <g transform={`translate(0 ${y - 94})`}>
              <circle cx="160" cy="94" r="11" strokeWidth="1.75" className={t.badge} />
              <path d={t.mark} strokeWidth="2" className={t.line} />
              {state === "warn" && <circle cx="160" cy="98.5" r="1.25" className="fill-warning" />}
            </g>
          </React.Fragment>
        )
      })}
    </Frame>
  )
}

export { TestPlanIcon, CrossCheckIcon, TestPlanIllustration, CrossCheckIllustration }
