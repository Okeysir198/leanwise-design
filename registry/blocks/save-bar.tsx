"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/* Shown only while a form differs from what was saved: the note, Undo, Save. The last child of
   the form it saves, so it sticks to the bottom of the screen while the form is in view, and
   above a bottom-nav on a phone (--bottom-nav-h, set by theme.css). Save submits that form. The
   status line is always in the page: it announces the bar, and takes the focus when the bar
   leaves with it, so the next Tab goes on from here. */
function SaveBar({ changed, note = "Unsaved changes", ...props }: SaveBarProps & { changed: boolean }) {
  const status = React.useRef<HTMLParagraphElement>(null)
  return (
    <>
      <p ref={status} role="status" tabIndex={-1} className="sr-only">{changed ? note : ""}</p>
      {changed && <Bar note={note} onLeave={() => status.current?.focus({ preventScroll: true })} {...props} />}
    </>
  )
}

type SaveBarProps = Omit<React.ComponentProps<"div">, "children"> & {
  saving?: boolean
  note?: string
  undoLabel?: string
  saveLabel?: string
  onUndo: () => void
}

/* While saving, the buttons are aria-disabled, not disabled: they keep the focus, and the
   guard also stops an Enter in a field, which clicks Save. */
function Bar({
  saving = false,
  note,
  undoLabel = "Undo",
  saveLabel = "Save",
  onUndo,
  onLeave,
  className,
  ...props
}: SaveBarProps & { onLeave: () => void }) {
  const bar = React.useRef<HTMLDivElement>(null)
  const leave = React.useRef(onLeave)
  React.useLayoutEffect(() => {
    const el = bar.current
    return () => {
      if (el?.contains(document.activeElement)) leave.current()
    }
  }, [])
  const busy = { "aria-disabled": saving || undefined, size: "lg" } as const
  return (
    <div
      ref={bar}
      data-slot="save-bar"
      className={cn(
        "bg-background sticky bottom-(--bottom-nav-h,1rem) z-10 flex items-center gap-2 rounded-xl border py-2 pr-2 pl-4 shadow-lg",
        className
      )}
      {...props}
    >
      <p aria-hidden="true" className="text-muted-foreground min-w-0 flex-1 text-sm">{note}</p>
      <Button {...busy} type="button" variant="ghost" className="aria-disabled:opacity-50" onClick={() => !saving && onUndo()}>{undoLabel}</Button>
      <Button {...busy} type="submit" className="px-4 aria-disabled:opacity-50" onClick={(e) => saving && e.preventDefault()}>
        {saving && <Spinner aria-hidden="true" />}
        {saveLabel}
      </Button>
    </div>
  )
}

export { SaveBar }
