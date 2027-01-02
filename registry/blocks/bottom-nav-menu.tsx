"use client"

import * as React from "react"
import { MenuIcon, XIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import { cn } from "@/lib/utils"

import { BOTTOM_NAV_LINK } from "./bottom-nav"

type BottomNavMenuItem = {
  title: string
  href: string
  icon?: React.ComponentType<React.SVGProps<SVGSVGElement>>
  badge?: React.ReactNode
  current?: boolean
}

const page = (at: HTMLAnchorElement | Location) => at.origin + at.pathname + at.hash

/* The last entry of a phone's bottom nav, its `menu`: a sheet from the bottom with the pages that have no place in
   the bar, above them `account` (UserLabel, or a link around it), below them `footer` (language, dark mode, sign out).
   The entry is marked while one of its own pages is open. With it the AppHeader takes no `items`, so the phone
   has one menu. A press on any link in it closes the sheet, and so does a change of `closeKey`, or a turn of the phone to a width
   without the entry. */
function BottomNavMenu({
  items, account, footer, label = "Menu", closeLabel = "Close", navLabel = "More pages",
  linkAs: Link = "a", open: given, defaultOpen = false, onOpenChange, closeKey,
}: {
  items: BottomNavMenuItem[]
  account?: React.ReactNode
  footer?: React.ReactNode
  label?: string
  closeLabel?: string
  navLabel?: string
  linkAs?: React.ElementType
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** The path: a change of it closes the sheet, such as the browser's Back. With it the focus also returns to the entry when the app stops a page change. */
  closeKey?: unknown
}) {
  const [own, setOwn] = React.useState(defaultOpen)
  const open = given ?? own
  const show = (to: boolean) => {
    setOwn(to)
    onOpenChange?.(to)
  }
  const entry = React.useRef<HTMLSpanElement>(null)
  const button = () => entry.current?.firstElementChild as HTMLElement | null | undefined
  /* Closed by going to a page: the address it was left from, "" when the page has changed already or nobody can tell. The focus
     is the new page's, not the entry's. */
  const left = React.useRef<string | null>(null)
  const leave = (from = "") => {
    left.current = from
    show(false)
  }
  const change = (to: boolean) => {
    left.current = null
    show(to)
  }
  /* The sheet is gone and the page is still the same: the app stopped the change, or the page is slow. The entry takes a focus that
     nobody holds: at once when a question ("Leave without saving?") was closed, else after a while, so a slow page comes first. */
  const lent = React.useRef(false)
  const wait = React.useRef<ReturnType<typeof setInterval>>(undefined)
  React.useEffect(() => () => clearInterval(wait.current), [])
  const giveBack = (from: string) => {
    let asked = false, turns = 0
    clearInterval(wait.current)
    wait.current = setInterval(() => {
      const at = document.activeElement, stayed = window.location.href === from
      if (stayed && at?.closest("dialog, [role=dialog], [role=alertdialog]")) {
        asked = true
        return
      }
      const free = !at || at === document.body
      if (stayed && free && !asked && ++turns < 10) return
      clearInterval(wait.current)
      if (!stayed || !free) return
      button()?.focus()
      lent.current = true
    }, 150)
  }
  const close = React.useRef(() => {})
  React.useEffect(() => { close.current = () => { if (open) leave() } })
  /* Where the entry is gone, its sheet goes too. */
  React.useEffect(() => {
    const wide = window.matchMedia("(width >= 48rem)")
    const onChange = () => { if (!button()?.getClientRects().length) close.current() }
    wide.addEventListener("change", onChange)
    return () => wide.removeEventListener("change", onChange)
  }, [])
  const key = React.useRef(closeKey)
  React.useEffect(() => {
    if (key.current !== closeKey) {
      close.current()
      /* The page is there: the focus is its own, also when it was slow. */
      if (left.current) left.current = ""
      clearInterval(wait.current)
      if (lent.current && document.activeElement === button()) button()?.blur()
      lent.current = false
    }
    key.current = closeKey
  }, [closeKey])
  return (
    <Sheet open={open} onOpenChange={change}>
      <span ref={entry} className="contents">
        <SheetTrigger data-slot="bottom-nav-link" aria-current={items.some((i) => i.current) ? "true" : undefined} className={cn(BOTTOM_NAV_LINK, "w-full")}>
          <MenuIcon aria-hidden="true" className="size-5 shrink-0 md:size-4" />
          <span className="max-w-full truncate">{label}</span>
        </SheetTrigger>
      </span>
      {/* Radix skips links when it places the focus and would take the first button, which may sign the person out: the sheet itself takes it. */}
      <SheetContent
        side="bottom" showCloseButton={false} aria-describedby={undefined}
        onClickCapture={(e) => {
          const link = (e.target as Element).closest("a")
          if (!link) return
          /* A new tab or the page that is open already: nobody goes anywhere, so the focus returns to the entry. Read before a router
             changes the address; `current` says nothing here, a section is current on its sub-pages too. A link without a
             query is the open page also while a filter stands in the address: an app moves the focus only for a new path. */
          const stays = e.ctrlKey || e.metaKey || e.shiftKey || link.target === "_blank" || link.href === window.location.href || (!link.search && page(link) === page(window.location))
          if (stays) change(false)
          else leave(closeKey === undefined ? "" : window.location.href)
        }}
        onCloseAutoFocus={(e) => {
          if (left.current === null) return
          e.preventDefault()
          if (left.current) giveBack(left.current)
        }}
        onOpenAutoFocus={(e) => { left.current = null; lent.current = false; clearInterval(wait.current); e.preventDefault(); (e.currentTarget as HTMLElement).focus() }}
        className="mx-auto max-h-[85svh] max-w-lg gap-2 overflow-y-auto rounded-t-2xl outline-hidden p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-base"
      >
        <SheetTitle className="sr-only">{label}</SheetTitle>
        {/* Its height keeps the X clear of the first page when there is no account. */}
        <div className={cn("flex min-h-11 items-center pr-12", account != null && "border-b pb-2")}><div className="flex min-w-0 flex-1 items-center gap-3 px-3 has-[>a]:px-0 [&>a]:min-w-0 [&>a]:flex-1">{account}</div></div>
        {items.length ? (
          <nav aria-label={navLabel}>
            <ul className="flex flex-col gap-1">
              {items.map(({ title, href, icon: Icon, badge, current }) => (
                <li key={href}>
                  <Link
                    href={href}
                    aria-current={current ? "page" : undefined}
                    className="hover:bg-sidebar-accent/45 aria-[current=page]:bg-sidebar-accent flex min-h-12 items-center gap-3 rounded-lg px-3 focus-visible:-outline-offset-2 aria-[current=page]:font-semibold"
                  >
                    {Icon ? <Icon aria-hidden="true" className={cn("size-5 shrink-0", current ? "text-primary" : "text-muted-foreground")} /> : null}
                    <span className="min-w-0 flex-1">{title}</span>
                    {badge != null ? <Badge variant="secondary">{badge}</Badge> : null}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}
        {footer != null ? <div className="border-t pt-2">{footer}</div> : null}
        <SheetClose asChild>
          <Button variant="ghost" size="icon-sm" aria-label={closeLabel} className="absolute top-3 right-3"><XIcon aria-hidden="true" /></Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  )
}

export { BottomNavMenu, type BottomNavMenuItem }
