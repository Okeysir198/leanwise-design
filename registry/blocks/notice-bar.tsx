"use client"

import * as React from "react"
import { CircleAlertIcon, InfoIcon, TriangleAlertIcon, WifiOffIcon } from "lucide-react"

import { cn } from "@/lib/utils"

const TONES = {
  warning: { look: "bg-warning-soft text-warning-soft-foreground", Icon: TriangleAlertIcon },
  info: { look: "bg-info-soft text-info-soft-foreground", Icon: InfoIcon },
  destructive: { look: "bg-destructive-soft text-destructive-soft-foreground", Icon: CircleAlertIcon },
}

type NoticeBarProps = React.ComponentProps<"div"> & {
  tone?: keyof typeof TONES
  icon?: React.ReactNode
  /** One link or small button at the end: "Sync now". */
  action?: React.ReactNode
}

/* Under a shown AppHeader, in its place when that has stepped aside. Two forms: the header right before the
   bar, and the header in the wrapper AppShell puts around `phoneHeader`, which is gone from md up. */
const UNDER_HEADER = "[[data-slot=app-header]:is(:not([data-away]),:has(:focus-visible))~&]:top-14 [:has(>[data-slot=app-header]:not([data-away]))~&]:max-md:top-14 [:has(>[data-slot=app-header]_:focus-visible)~&]:max-md:top-14"

/* A server has nothing to lay out, and React 18 warns about a layout effect there. */
const useLayoutEffect = typeof document === "undefined" ? React.useEffect : React.useLayoutEffect

/* The focus a leaving action held goes to the words' place, so the next Tab goes on from here. */
function Action({ said, children }: { said: React.RefObject<HTMLSpanElement | null>; children: React.ReactNode }) {
  const ref = React.useRef<HTMLSpanElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    return () => {
      if (el?.contains(document.activeElement)) said.current?.focus({ preventScroll: true })
    }
  }, [said])
  return <span ref={ref} className="shrink-0">{children}</span>
}

/* One line across the page for a state the whole app is in: the `notice` of an AppShell, or right after an
   AppHeader that stands alone. Without `children` it takes no room but stays in the page, so the words are
   read out when they come. It stays at the top while the page scrolls; theme.css sets --notice-h while it
   speaks and keeps a focused field and a #fragment clear of it. Not for a page under a SiteHeader. */
function NoticeBar({ tone = "warning", icon, action, className, children, ...props }: NoticeBarProps) {
  const { look, Icon } = TONES[tone]
  const words = React.useRef<HTMLSpanElement>(null)
  /* Without null, false and true; a 0 is a word. */
  const said = React.Children.toArray(children).some((c) => c !== "")
  return (
    <div data-slot="notice-bar" className={cn("sticky top-0 z-30 transition-[top] duration-200 motion-reduce:transition-none", UNDER_HEADER, className)} {...props}>
      <div data-tone={said ? tone : undefined} className={said ? cn("flex min-h-10 flex-wrap items-center justify-center gap-x-3 gap-y-1 px-4 py-2 text-sm font-medium", look) : undefined}>
        <span ref={words} role="status" tabIndex={-1} className={said ? "flex min-w-0 items-center gap-2 [&>svg]:size-4 [&>svg]:shrink-0" : undefined}>
          {said ? <>{icon ?? <Icon aria-hidden="true" />}<span className="min-w-0 wrap-anywhere">{children}</span></> : null}
        </span>
        {said && action != null ? <Action said={words}>{action}</Action> : null}
      </div>
    </div>
  )
}

const watch = (changed: () => void) => {
  window.addEventListener("online", changed)
  window.addEventListener("offline", changed)
  return () => {
    window.removeEventListener("online", changed)
    window.removeEventListener("offline", changed)
  }
}

/* What the browser knows: false is certain, true only says that there is a network. The server says true. */
const useOnline = () => React.useSyncExternalStore(watch, () => navigator.onLine, () => true)

/* The notice of a lost connection, gone by itself. An app that keeps work on the device says so here:
   "No connection. Your work is kept on this device." */
function OfflineBar({ children = "No connection", ...props }: NoticeBarProps) {
  const online = useOnline()
  return <NoticeBar icon={<WifiOffIcon aria-hidden="true" />} {...props}>{online ? null : children}</NoticeBar>
}

export { NoticeBar, OfflineBar, useOnline, type NoticeBarProps }
