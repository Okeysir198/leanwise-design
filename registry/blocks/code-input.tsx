import * as React from "react"

import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { cn } from "@/lib/utils"

const DIGITS = 6
/* The six sides of the logo's hexagon, clockwise from the top. */
const SIDES = ["M35 5H75", "M75 5L95 40", "M95 40L75 75", "M75 75H35", "M35 75L15 40", "M15 40L35 5"]

/* A 6-digit sign-in code on the stock InputOTP: each digit draws one side of the logo's hexagon,
   the sixth closes it; all of them are red while `invalid`. The drawing is hidden from a screen reader; say what is wrong in words. */
function CodeInput({ value, onChange, invalid = false, disabled, label = "Code, 6 digits", id, name, autoFocus, className }: {
  value: string
  onChange: (value: string) => void
  invalid?: boolean
  disabled?: boolean
  label?: string
  id?: string
  name?: string
  autoFocus?: boolean
  className?: string
}) {
  const bad = invalid || undefined
  return (
    <div data-slot="code-input" className={cn("flex flex-col gap-4", className)}>
      <svg viewBox="11.5 1.5 87 77" aria-hidden="true" className="h-24 self-center" fill="none" strokeLinecap="round" strokeWidth="7">
        {/* One path: six see-through lines would show a dark dot where their round ends overlap. */}
        <path d="M35 5H75L95 40L75 75H35L15 40Z" strokeLinejoin="round" className={invalid ? "stroke-destructive/40" : "stroke-border"} />
        {SIDES.map((d, i) => (
          <path
            key={d} d={d} pathLength="1" strokeDasharray="1.2" strokeDashoffset={i < value.length ? 0 : 1.2} opacity={i < value.length ? 1 : 0}
            className={cn("transition-[stroke-dashoffset] duration-200 motion-reduce:transition-none", invalid ? "stroke-destructive-bright" : "stroke-primary")}
          />
        ))}
        <path
          d={invalid ? "M46 31L64 49M64 31L46 49" : "M42 41L51 50L69 31"} opacity={invalid || value.length === DIGITS ? 1 : 0}
          className={cn("transition-opacity duration-200 motion-reduce:transition-none", invalid ? "stroke-destructive" : "stroke-primary")}
        />
      </svg>
      <InputOTP
        id={id} name={name} autoFocus={autoFocus} maxLength={DIGITS} value={value} onChange={onChange} disabled={disabled}
        containerClassName="justify-center" inputMode="numeric" autoComplete="one-time-code" pattern="^[0-9]+$" pasteTransformer={(s) => s.replace(/\D/g, "")} aria-label={label} aria-invalid={bad}
      >
        <InputOTPGroup>{SIDES.map((d, i) => <InputOTPSlot key={d} index={i} aria-invalid={bad} className="size-11 text-lg" />)}</InputOTPGroup>
      </InputOTP>
    </div>
  )
}

export { CodeInput }
