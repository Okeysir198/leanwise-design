"use client"

import * as React from "react"
import { ArrowLeftIcon, MenuIcon, XIcon } from "lucide-react"

import { placeOnOpen, useDisclosureDismiss } from "./site-header"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type AppHeaderItem = {
  title: string
  href: string
  icon?: React.ComponentType<{ "aria-hidden"?: "true" }>
  badge?: React.ReactNode
  current?: boolean
}

/* The bar steps aside while the page is read downwards and returns on the first move up. It stays at
   the top of the page and while its menu is open; a keyboard focus inside brings it back (CSS). */
const NEAR_TOP = 64
const STEP = 8
function useStepAside(ref: React.RefObject<HTMLElement | null>, menu: React.RefObject<HTMLDetailsElement | null>) {
  React.useEffect(() => {
    let last = window.scrollY
    const onScroll = () => {
      const y = Math.max(0, window.scrollY)
      if (Math.abs(y - last) < STEP && y > NEAR_TOP) return
      ref.current?.toggleAttribute("data-away", y > last && y > NEAR_TOP && !menu.current?.open)
      last = y
    }
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [ref, menu])
}

/* An app's header on a phone, one bar for everything: where you are, one main action, and a menu.
   Where you are is the brand on the start page, the brand's mark with `title` on another page, and a
   `back` arrow with `title` on a page below one of those; so a page needs no second line for either. The menu holds
   `account` (UserLabel), the pages and `footer` (AppHeaderRow: language, dark mode, sign-out).
   `title` is hidden from a screen reader: keep the page's own <h1>, `max-md:sr-only`.
   From md up use AppShell instead. The menu is a native
   <details>, so it opens before any script; `closeKey` (the path) closes it after a client-side
   navigation. Styled by marketing.css. */
function AppHeader({
  brand, title, back, action, account, items, footer, menuLabel = "Menu", navLabel = "Main",
  linkAs: Link = "a", closeKey, open, onOpenChange, className, ...props
}: Omit<React.ComponentProps<"header">, "children"> & {
  brand: React.ReactNode
  action?: React.ReactNode
  title?: React.ReactNode
  /** `label` names the arrow: the page it leads to. */
  back?: { href: string; label: string }
  account?: React.ReactNode
  items: AppHeaderItem[]
  footer?: React.ReactNode
  menuLabel?: string
  navLabel?: string
  linkAs?: React.ElementType
  closeKey?: unknown
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const ref = React.useRef<HTMLElement>(null)
  const menu = React.useRef<HTMLDetailsElement>(null)
  useDisclosureDismiss(ref, closeKey)
  useStepAside(ref, menu)
  React.useEffect(() => {
    if (menu.current && open !== undefined) menu.current.open = open
  }, [open])
  React.useEffect(() => {
    /* A banner above the bar moves it: the panel starts at the bar's real foot. */
    const place = () => { if (ref.current && menu.current?.open) placeOnOpen(ref.current, menu.current) }
    const d = menu.current
    place()
    d?.addEventListener("toggle", place)
    window.addEventListener("resize", place)
    return () => {
      d?.removeEventListener("toggle", place)
      window.removeEventListener("resize", place)
    }
  }, [])
  return (
    <header ref={ref} data-slot="app-header" className={cn("lw-site-header transition-transform duration-200 [--header-h:3.5rem] not-has-[:focus-visible]:data-away:-translate-y-full motion-reduce:transition-none", className)} {...props}>
      <div className="lw-container [--lw-gutter:1rem]!">
        <div className={cn("flex min-w-0 items-center gap-2.5", title != null && "[&_.lw-site-brand-name]:sr-only! [&_.lw-site-brand]:flex-none!", back && "gap-0.5")}>
          {back ? (
            <Link href={back.href} aria-label={back.label} className="-ml-3 inline-flex size-11 shrink-0 items-center justify-center rounded-lg"><ArrowLeftIcon aria-hidden="true" className="size-5" /></Link>
          ) : brand}
          {title != null ? <span aria-hidden="true" className="truncate text-lg font-semibold tracking-tight">{title}</span> : null}
        </div>
        <div className="lw-site-actions shrink-0">{action}</div>
        <details ref={menu} className="lw-site-menu" onToggle={(e) => onOpenChange?.(e.currentTarget.open)}>
          <summary aria-label={menuLabel}>
            <MenuIcon aria-hidden="true" className="lw-site-menu-open" />
            <XIcon aria-hidden="true" className="lw-site-menu-close" />
          </summary>
          <div className="lw-site-menu-panel">
            {account != null ? <div className="border-b px-3 py-2">{account}</div> : null}
            <nav aria-label={navLabel}>
              {/* Filled rows stand apart; they need no rules between them. */}
              <ul className="flex flex-col gap-1 [&>li]:border-0!">
                {items.map(({ title, href, icon: Icon, badge, current }) => (
                  <li key={href}>
                    <Link href={href} className={cn("lw-site-row min-h-13!", current ? "bg-sidebar-accent! [&_.lw-site-link-title]:font-semibold!" : "hover:bg-sidebar-accent/45!")} aria-current={current ? "page" : undefined}>
                      {Icon ? <span className="lw-site-link-icon"><Icon aria-hidden="true" /></span> : null}
                      <span className="lw-site-link-title">{title}{badge != null ? <Badge variant="secondary" className="ml-auto">{badge}</Badge> : null}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            {footer != null ? <div className="lw-site-menu-footer flex-col items-stretch! gap-0! pt-1! pb-[calc(0.25rem+env(safe-area-inset-bottom))]!">{footer}</div> : null}
          </div>
        </details>
      </div>
    </header>
  )
}

/* One line at the foot of the menu: its name, and its control at the end. */
function AppHeaderRow({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="app-header-row" className={cn("flex min-h-12 items-center justify-between pl-3 text-base", className)} {...props} />
}

export { AppHeader, AppHeaderRow, type AppHeaderItem }
