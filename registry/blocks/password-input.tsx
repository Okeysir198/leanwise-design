"use client"

import * as React from "react"
import { EyeIcon, EyeOffIcon } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

/* A password field with a show/hide button, on the stock InputGroup. The button's name says what
   a press does, so it needs no pressed state; the field keeps its focus and its text. Hidden again
   when the form is sent, so a browser stores it as a password. `className` sizes the group. */
function PasswordInput({
  showLabel = "Show password",
  hideLabel = "Hide password",
  autoComplete = "current-password",
  className,
  disabled,
  ...props
}: Omit<React.ComponentProps<typeof InputGroupInput>, "type"> & { showLabel?: string; hideLabel?: string }) {
  const [shown, setShown] = React.useState(false)
  /* Taken from the press, not from a ref: React 18 drops a ref on the stock InputGroup. */
  const form = React.useRef<HTMLFormElement | null>(null)
  React.useEffect(() => {
    const sent = form.current
    if (!shown || !sent) return
    const hide = () => setShown(false)
    sent.addEventListener("submit", hide)
    return () => sent.removeEventListener("submit", hide)
  }, [shown])
  const label = shown ? hideLabel : showLabel
  return (
    <InputGroup data-disabled={disabled || undefined} className={className}>
      <InputGroupInput type={shown ? "text" : "password"} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} disabled={disabled} {...props} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton size="icon-xs" aria-label={label} title={label} disabled={disabled} onPointerDown={(e) => e.preventDefault()} onClick={(e) => { form.current = e.currentTarget.form; setShown(!shown) }}>
          {shown ? <EyeOffIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  )
}

export { PasswordInput }
