"use client"

import * as React from "react"

import { SidebarProvider, useSidebar } from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

/* Around everything in the AppShell. A press on a link of the sidebar, a page, the brand or one in the user menu, closes
   the phone's sheet and the tablet's menu: with a router's link the shell stays, and they would cover the new page. */
function AppShellLinks({ frame, onGo, children }: { frame?: React.Ref<HTMLDivElement>; onGo: () => void; children: React.ReactNode }) {
  const { setOpenMobile } = useSidebar()
  return (
    <div ref={frame} className="contents" onClick={(e) => {
      const link = (e.target as Element).closest("a")
      if (link && !link.closest('[data-slot="sidebar-inset"]')) { setOpenMobile(false); onGo() }
    }}>{children}</div>
  )
}

const TABLET = "(48rem <= width < 64rem)"
/* What Escape closes before the menu. A tooltip is not among them, though it takes the key for itself. */
const FRONT = ["menu", "listbox", "dialog", "alertdialog"].map((role) => `[role=${role}][data-state=open]`).join()
/* The stock provider notes every toggle in its cookie, right after `onOpenChange`; the wide screen's state goes back into it. */
const keep = (open: boolean) => queueMicrotask(() => { document.cookie = `sidebar_state=${open}; path=/; max-age=604800` })
const listen = (onChange: () => void) => {
  const media = window.matchMedia(TABLET)
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}

/* The stock provider. From lg up the sidebar stands beside the page. On a tablet held upright an open one would leave
   the page 500px: there it starts folded, opens over the page, and closes on a press beside it, on Escape and when
   `at`, the address of the current page, changes. A file of its own, so that the shell itself can render on the server. `open` and `onOpenChange` are about the wide screen alone. */
function AppShellFrame({ at, defaultOpen = true, open, onOpenChange, className, children, ...props }: React.ComponentProps<typeof SidebarProvider> & { at?: string }) {
  const tablet = React.useSyncExternalStore(listen, () => window.matchMedia(TABLET).matches, () => false)
  const [beside, setBeside] = React.useState(defaultOpen)
  const [pulled, setPulled] = React.useState(false)
  const over = tablet && pulled, wide = open ?? beside, shown = tablet ? pulled : wide
  const frame = React.useRef<HTMLDivElement>(null)
  const close = React.useCallback(() => setPulled(false), [])
  React.useEffect(close, [at, tablet, close])
  /* While it is over the page, the page behind can't be reached; the focus goes into the menu and back. */
  React.useEffect(() => {
    const page = frame.current?.querySelector<HTMLElement>('[data-slot="sidebar-inset"]')
    if (!over || !page) return
    page.inert = true
    frame.current?.querySelector<HTMLElement>('[data-slot="sidebar-inner"] :is(a, button)')?.focus({ preventScroll: true })
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !document.querySelector(FRONT)) close() }
    window.addEventListener("keydown", onKey, true)
    return () => {
      window.removeEventListener("keydown", onKey, true)
      page.inert = false
      page.querySelector<HTMLElement>('[data-sidebar="trigger"]')?.focus({ preventScroll: true })
    }
  }, [over, close])
  return (
    <SidebarProvider
      {...props}
      /* What the header's height reads. A :has() on this wrapper would do it too, but then each element added to the page restyles all of it. */
      data-folded={shown ? undefined : ""}
      open={shown}
      onOpenChange={(to) => { if (tablet) { setPulled(to); keep(wide) } else { setBeside(to); onOpenChange?.(to) } }}
      className={cn(tablet && "**:data-[slot=sidebar-gap]:w-(--sidebar-width-icon)!", over && "**:data-[slot=sidebar-container]:z-50 **:data-[slot=sidebar-inset]:isolate", className)}
    >
      <AppShellLinks frame={frame} onGo={close}>
        {over ? <div aria-hidden="true" data-slot="app-shell-shade" className="animate-in fade-in-0 fixed inset-0 z-40 bg-black/40 motion-reduce:animate-none" onClick={close} /> : null}
        {children}
      </AppShellLinks>
    </SidebarProvider>
  )
}

export { AppShellFrame, AppShellLinks }
