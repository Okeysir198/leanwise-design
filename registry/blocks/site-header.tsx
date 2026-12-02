"use client"

import * as React from "react"
import { MenuIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type SiteHeaderLink = { title: string; href: string; current?: boolean }
type SiteHeaderGroup = { title: string; items: SiteHeaderLink[] }
type SiteHeaderItem = SiteHeaderLink | SiteHeaderGroup

type SiteHeaderLinkProps = { href: string; className?: string; "aria-current"?: "page" | "location"; children?: React.ReactNode }

const isGroup = (item: SiteHeaderItem): item is SiteHeaderGroup => "items" in item
const openDetails = (root: HTMLElement) => [...root.querySelectorAll<HTMLDetailsElement>("details[open]")]

/* Closes every open <details> under `ref` on Escape (focus returns to its summary), on a
   pointerdown outside it, on a click on a link inside it (a #hash link changes no pathname),
   and whenever `closeKey` changes after mount (pass the route's pathname): a menu opened
   before hydration stays open.
   An enhancement only: with JavaScript off the <details> still open and close. */
function useDisclosureDismiss(ref: React.RefObject<HTMLElement | null>, closeKey?: unknown) {
  React.useEffect(() => {
    const root = ref.current
    if (!root) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      const open = openDetails(root)
      const inside = open.filter((d) => d.contains(document.activeElement))
      for (const d of open) d.open = false
      inside[inside.length - 1]?.querySelector("summary")?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      for (const d of openDetails(root)) if (!d.contains(e.target as Node)) d.open = false
    }
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.("a")) for (const d of openDetails(root)) d.open = false
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onPointer)
    root.addEventListener("click", onClick)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onPointer)
      root.removeEventListener("click", onClick)
    }
  }, [ref])
  const lastKey = React.useRef(closeKey)
  React.useEffect(() => {
    if (Object.is(lastKey.current, closeKey)) return
    lastKey.current = closeKey
    if (ref.current) for (const d of openDetails(ref.current)) d.open = false
  }, [ref, closeKey])
}

/* The marketing header, complete with JavaScript off: nav groups and the small-screen menu
   are native <details>. `actions` (theme toggle, language links) and `cta` stay visible at
   every width; below 768px the nav moves into the menu. `linkAs` renders every link, so a
   router's Link can take over: it receives href, className, aria-current and children. A
   current #hash item is aria-current="location", as in SectionNav; a route item is "page".
   Styled by marketing.css (.lw-site-*). */
function SiteHeader({
  brand,
  items,
  actions,
  cta,
  linkAs: Link = "a",
  closeKey,
  "aria-label": ariaLabel = "Main",
  menuLabel = "Menu",
  className,
  ...props
}: Omit<React.ComponentProps<"header">, "children"> & {
  brand: React.ReactNode
  items: SiteHeaderItem[]
  actions?: React.ReactNode
  cta?: React.ReactNode
  linkAs?: React.ElementType<SiteHeaderLinkProps>
  closeKey?: unknown
  menuLabel?: string
}) {
  const ref = React.useRef<HTMLElement>(null)
  useDisclosureDismiss(ref, closeKey)
  /* One walk for both copies of the nav; only a group's wrapper differs. */
  const list = (group: (g: SiteHeaderGroup, links: React.ReactNode) => React.ReactNode) =>
    items.map((item) =>
      isGroup(item) ? (
        <React.Fragment key={item.title}>
          {group(item, item.items.map((l) => <li key={l.href}>{link(l)}</li>))}
        </React.Fragment>
      ) : (
        <li key={item.href}>{link(item)}</li>
      )
    )
  const link = (l: SiteHeaderLink) => (
    <Link href={l.href} aria-current={l.current ? (l.href.includes("#") ? "location" : "page") : undefined}>
      {l.title}
    </Link>
  )
  return (
    <header ref={ref} data-slot="site-header" className={cn("lw-site-header", className)} {...props}>
      <div className="lw-container">
        {brand}
        <nav aria-label={ariaLabel} className="lw-site-nav">
          <ul className="lw-site-nav-list">
            {list((g, links) => (
              <li className="lw-site-nav-group">
                <details>
                  <summary data-current={g.items.some((l) => l.current) || undefined}>{g.title}</summary>
                  <ul className="lw-site-nav-panel">{links}</ul>
                </details>
              </li>
            ))}
          </ul>
        </nav>
        <div data-slot="site-header-actions" className="lw-site-actions">
          {actions}
          {cta}
        </div>
        <details data-slot="site-header-menu" className="lw-site-menu">
          <summary aria-label={menuLabel}>
            <MenuIcon aria-hidden="true" />
          </summary>
          <nav aria-label={ariaLabel} className="lw-site-menu-panel">
            <ul>
              {list((g, links) => (
                <li>
                  <p className="lw-site-menu-group">{g.title}</p>
                  <ul>{links}</ul>
                </li>
              ))}
            </ul>
          </nav>
        </details>
      </div>
    </header>
  )
}

export { SiteHeader, useDisclosureDismiss, type SiteHeaderLinkProps, type SiteHeaderItem, type SiteHeaderLink, type SiteHeaderGroup }
