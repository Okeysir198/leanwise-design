"use client"

import * as React from "react"
import { SaveIcon, Undo2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

import { FocusRoom } from "./focus-room"

/* A server has nothing to lay out, and React 18 warns about a layout effect there. */
const useLayoutEffect = typeof document === "undefined" ? React.useEffect : React.useLayoutEffect

/* Shown only while a form differs from what was saved: the note, Undo, Save. The last child of
   the form it saves, so it sticks to the bottom of the screen while the form is in view, and
   above a bottom-nav on a phone (--bottom-nav-h, set by theme.css). Save submits that form. The
   status line is always in the page: it announces the bar, and takes the focus when the bar
   leaves with it, so the next Tab goes on from here. `error` says why a save was refused, above
   the buttons, and is read out when it appears: clear it when the next save starts, so the same
   answer twice is read out twice. */
function SaveBar({ changed, note = "Unsaved changes", ...props }: SaveBarProps & { changed: boolean }) {
  const status = React.useRef<HTMLParagraphElement>(null)
  return (
    <>
      <p ref={status} role="status" tabIndex={-1} className="sr-only">{changed ? note : ""}</p>
      {changed && <Bar note={note} status={status} {...props} />}
    </>
  )
}

type SaveBarProps = Omit<React.ComponentProps<"div">, "children"> & {
  saving?: boolean
  note?: string
  undoLabel?: string
  saveLabel?: string
  onUndo: () => void
  error?: React.ReactNode
}

/* While saving, the buttons are aria-disabled, not disabled: they keep the focus, and the
   guard also stops an Enter in a field, which clicks Save. */
function Bar({
  saving = false,
  note,
  undoLabel = "Undo",
  saveLabel = "Save",
  onUndo,
  error,
  status,
  className,
  ...props
}: SaveBarProps & { status: React.RefObject<HTMLParagraphElement | null> }) {
  const bar = React.useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const el = bar.current
    return () => {
      if (el?.contains(document.activeElement)) status.current?.focus({ preventScroll: true })
    }
  }, [status])
  const busy = { "aria-disabled": saving || undefined, size: "lg" } as const
  return (
    <div
      ref={bar}
      data-slot="save-bar"
      className={cn(
        "bg-background sticky bottom-(--bottom-nav-h,1rem) z-10 flex items-center gap-2 rounded-xl border py-2 pr-2 pl-4 shadow-lg",
        error && "flex-wrap",
        className
      )}
      {...props}
    >
      <FocusRoom />
      {error ? <div role="alert" data-slot="save-bar-error" className="text-destructive basis-full pt-1 pr-2 text-sm">{error}</div> : null}
      <p aria-hidden="true" className="text-muted-foreground min-w-0 flex-1 text-sm">{note}</p>
      <Button {...busy} type="button" variant="ghost" className="aria-disabled:opacity-50" onClick={() => !saving && onUndo()}><Undo2Icon data-icon="inline-start" aria-hidden="true" />{undoLabel}</Button>
      <Button {...busy} type="submit" className="px-4 aria-disabled:opacity-50" onClick={(e) => saving && e.preventDefault()}>
        {saving ? <Spinner data-icon="inline-start" aria-hidden="true" /> : <SaveIcon data-icon="inline-start" aria-hidden="true" />}
        {saveLabel}
      </Button>
    </div>
  )
}

export { SaveBar }
