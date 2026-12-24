"use client"

import * as React from "react"
import { MenuIcon, XIcon } from "lucide-react"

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

/* An app's header on a phone, the site-header's bar and full-screen menu: brand, one main action,
   the person's picture, and a menu with `top` (CompanyLabel), the pages, and `footer`
   (AppHeaderRow: language, dark mode, sign-out). From md up use AppShell instead. The menu is a native
   <details>, so it opens before any script; `closeKey` (the path) closes it after a client-side
   navigation. Styled by marketing.css. */
function AppHeader({
  brand, action, user, items, top, footer, menuLabel = "Menu", navLabel = "Main",
  linkAs: Link = "a", closeKey, open, onOpenChange, className, ...props
}: Omit<React.ComponentProps<"header">, "children"> & {
  brand: React.ReactNode
  action?: React.ReactNode
  user?: React.ReactNode
  items: AppHeaderItem[]
  top?: React.ReactNode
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
    <header ref={ref} data-slot="app-header" className={cn("lw-site-header", className)} {...props}>
      <div className="lw-container [--lw-gutter:1rem]!">
        {brand}
        <div className="lw-site-actions">{action}{user}</div>
        <details ref={menu} className="lw-site-menu" onToggle={(e) => onOpenChange?.(e.currentTarget.open)}>
          <summary aria-label={menuLabel}>
            <MenuIcon aria-hidden="true" className="lw-site-menu-open" />
            <XIcon aria-hidden="true" className="lw-site-menu-close" />
          </summary>
          <div className="lw-site-menu-panel">
            {top}
            <nav aria-label={navLabel} className={cn(top != null && "pt-0!")}>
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
