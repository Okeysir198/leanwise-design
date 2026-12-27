"use client"

import * as React from "react"
import { ArrowBigUpDashIcon, EyeIcon, EyeOffIcon } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group"

/* A password field with a show/hide button, on the stock InputGroup. The button's name says what
   a press does, so it needs no pressed state; the field keeps its focus and its text. Hidden again
   when the form is sent, so a browser stores it as a password. While Caps Lock is on, a line under the field says so;
   it stays when the field is left, or the button below would move away under the mouse.
   `className` sizes the group. */
function PasswordInput({
  showLabel = "Show password",
  hideLabel = "Hide password",
  capsLabel = "Caps Lock is on",
  autoComplete = "current-password",
  className,
  disabled,
  onKeyDown,
  onKeyUp,
  ...props
}: Omit<React.ComponentProps<typeof InputGroupInput>, "type"> & { showLabel?: string; hideLabel?: string; capsLabel?: string }) {
  const [shown, setShown] = React.useState(false)
  const [caps, setCaps] = React.useState(false)
  /* Read from any key, on its way up too: some systems tell of the Caps Lock key itself only then. */
  const look = (e: React.KeyboardEvent) => setCaps(e.getModifierState("CapsLock"))
  /* While the line shows, it follows the keys of the whole page: Caps Lock can be switched off in another field.
     A password manager sends key events that know no Caps Lock; they say nothing. */
  React.useEffect(() => {
    if (!caps) return
    const follow = (e: KeyboardEvent) => { if (e.getModifierState) setCaps(e.getModifierState("CapsLock")) }
    document.addEventListener("keydown", follow, true)
    document.addEventListener("keyup", follow, true)
    return () => {
      document.removeEventListener("keydown", follow, true)
      document.removeEventListener("keyup", follow, true)
    }
  }, [caps])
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
    <>
      <InputGroup data-disabled={disabled || undefined} className={className}>
        <InputGroupInput type={shown ? "text" : "password"} autoComplete={autoComplete} autoCapitalize="none" spellCheck={false} disabled={disabled} onKeyDown={(e) => { look(e); onKeyDown?.(e) }} onKeyUp={(e) => { look(e); onKeyUp?.(e) }} {...props} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label={label} title={label} disabled={disabled} onPointerDown={(e) => e.preventDefault()} onClick={(e) => { form.current = e.currentTarget.form; setShown(!shown) }}>
            {shown ? <EyeOffIcon aria-hidden="true" /> : <EyeIcon aria-hidden="true" />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <span role="status" className={caps ? "text-muted-foreground flex items-center gap-1.5 text-sm" : "sr-only"}>{caps ? <><ArrowBigUpDashIcon aria-hidden="true" className="size-4 shrink-0" />{capsLabel}</> : null}</span>
    </>
  )
}

export { PasswordInput }
