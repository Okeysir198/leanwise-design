"use client"

import * as React from "react"
import { MenuIcon, XIcon } from "lucide-react"

import { cn } from "@/lib/utils"

type SiteHeaderStatus = { label: string; tone?: "success" | "info" | "warning" }
type SiteHeaderLink = {
  title: string
  href: string
  current?: boolean
  description?: React.ReactNode
  status?: SiteHeaderStatus
  icon?: React.ReactNode
  /* A thumbnail (an <img> or <svg>), shown 16:9 on the desktop panel's card only. */
  image?: React.ReactNode
}
type SiteHeaderGroup = {
  title: string
  items: SiteHeaderLink[]
  /* The panel's header line: a heading and a status chip. */
  heading?: React.ReactNode
  status?: SiteHeaderStatus
  /* A right-hand column of the desktop panel. */
  featured?: React.ReactNode
  /* A last link row: "Title →"; `current` marks it (and the group) as the page. */
  footer?: { title: string; href: string; current?: boolean }
  /* The group's own page is the current one (its items may all be #hash links). */
  current?: boolean
}
type SiteHeaderItem = SiteHeaderLink | SiteHeaderGroup

type SiteHeaderLinkProps = { href: string; className?: string; "aria-current"?: "page" | "location"; children?: React.ReactNode }

const isGroup = (item: SiteHeaderItem): item is SiteHeaderGroup => "items" in item
const openDetails = (root: HTMLElement) => [...root.querySelectorAll<HTMLDetailsElement>("details[open]")]

/* On open (and on resize), a desktop panel moves under its summary, as far as the container's gutter allows
   (without JavaScript it sits at the container's end), and the menu's sheet and backdrop
   start at the bar's real bottom edge (an announcement bar above it, a page not yet
   scrolled; without JavaScript, at --header-h). */
function placeOnOpen(header: HTMLElement, d: HTMLDetailsElement) {
  if (d.classList.contains("lw-site-menu")) {
    d.style.setProperty("--lw-menu-top", `${header.getBoundingClientRect().bottom}px`)
    return
  }
  const panel = d.querySelector<HTMLElement>(":scope > .lw-site-nav-panel")
  const box = d.closest(".lw-container")
  if (!panel || !box) return
  const b = box.getBoundingClientRect()
  const pad = parseFloat(getComputedStyle(box).paddingLeft) || 0
  const at = d.querySelector("summary")!.getBoundingClientRect().left - b.left
  panel.style.left = `${Math.max(pad, Math.min(at, b.width - pad - panel.offsetWidth))}px`
  panel.style.right = "auto"
}

/* Places every open <details> under `ref`: at mount (one opened before hydration), on open and on resize. */
function usePlaceOnOpen(ref: React.RefObject<HTMLElement | null>) {
  React.useEffect(() => {
    const header = ref.current
    if (!header) return
    const onToggle = (e: Event) => {
      const d = e.target as HTMLDetailsElement
      if (d.open) placeOnOpen(header, d)
    }
    const placeAll = () => openDetails(header).forEach((d) => placeOnOpen(header, d))
    placeAll()
    header.addEventListener("toggle", onToggle, true)
    window.addEventListener("resize", placeAll)
    return () => {
      header.removeEventListener("toggle", onToggle, true)
      window.removeEventListener("resize", placeAll)
    }
  }, [ref])
}

/* Closes every open <details> under `ref` on Escape (focus returns to its summary), on a
   pointerdown outside it or on its own box (the menu's backdrop), when focus moves out of it
   (Tab past a menu's last link), on a click on a link
   inside it (a #hash link changes no pathname), and whenever `closeKey` changes after mount
   (pass the route's pathname): a menu opened before hydration stays open.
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
    /* A pointer outside (or on the menu's backdrop, its own box), or focus moving out. */
    const onOutside = (e: Event) => {
      for (const d of openDetails(root)) if (e.target === d || !d.contains(e.target as Node)) d.open = false
    }
    /* iPhone Safari gives a tapped link's focus to the nearest focusable ancestor, such as a
       <main tabindex="-1"> around the header: that is not leaving, and closing here loses the tap. */
    const onFocus = (e: FocusEvent) => {
      const to = e.target as Node
      for (const d of openDetails(root)) if (!d.contains(to) && !to.contains(d)) d.open = false
    }
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element).closest?.("a")) for (const d of openDetails(root)) d.open = false
    }
    document.addEventListener("keydown", onKey)
    document.addEventListener("pointerdown", onOutside)
    document.addEventListener("focusin", onFocus)
    root.addEventListener("click", onClick)
    return () => {
      document.removeEventListener("keydown", onKey)
      document.removeEventListener("pointerdown", onOutside)
      document.removeEventListener("focusin", onFocus)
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

const Status = ({ status }: { status?: SiteHeaderStatus }) =>
  status ? <span className="lw-chip" data-tone={status.tone ?? "info"}>{status.label}</span> : null

/* The marketing header, complete with JavaScript off: nav groups and the small-screen menu
   are native <details>. A group opens a panel of link cards (image, icon, title, status,
   description), with an optional heading line, `featured` column and `footer` link. Below
   1024px the nav moves into a menu: a sheet under the bar over a dimmed page, rows for
   every link and `menuFooter` pinned at its foot. `actions` and `cta` stay in the bar at
   every width. `linkAs` renders every link, so a router's Link can take over: it receives
   href, className, aria-current and children. A current #hash item is
   aria-current="location", as in SectionNav; a route item is "page".
   Styled by site.css (.lw-site-*), or by marketing.css, which holds the same. */
function SiteHeader({
  brand,
  items,
  actions,
  cta,
  menuFooter,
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
  menuFooter?: React.ReactNode
  linkAs?: React.ElementType<SiteHeaderLinkProps>
  closeKey?: unknown
  menuLabel?: string
}) {
  const ref = React.useRef<HTMLElement>(null)
  useDisclosureDismiss(ref, closeKey)
  usePlaceOnOpen(ref)
  const current = (l: SiteHeaderLink) => (l.current ? (l.href.includes("#") ? "location" : "page") : undefined)
  /* A link with its parts, each a grid item: icon, title (its status on the same line),
     description and, on the desktop panel's card only, the image at the foot. */
  const rich = (l: SiteHeaderLink, card: boolean) => (
    <Link href={l.href} className={card ? "lw-site-card" : "lw-site-row"} aria-current={current(l)}>
      {l.icon ? <span className="lw-site-link-icon">{l.icon}</span> : null}
      <span className="lw-site-link-title">
        {l.title}
        {l.status ? <span className="lw-site-link-status"><Status status={l.status} /></span> : null}
      </span>
      {l.description ? <span className="lw-site-link-desc">{l.description}</span> : null}
      {card && l.image ? <span className="lw-site-link-image">{l.image}</span> : null}
    </Link>
  )
  const foot = (g: SiteHeaderGroup) =>
    g.footer ? <Link href={g.footer.href} className="lw-site-panel-foot" aria-current={current(g.footer)}>{g.footer.title} <span aria-hidden="true">→</span></Link> : null
  return (
    <header ref={ref} data-slot="site-header" className={cn("lw-site-header", className)} {...props}>
      <div className="lw-container">
        {brand}
        <nav aria-label={ariaLabel} className="lw-site-nav">
          <ul className="lw-site-nav-list">
            {items.map((item) =>
              isGroup(item) ? (
                <li key={item.title} className="lw-site-nav-group">
                  <details>
                    <summary data-current={item.current || [...item.items, item.footer].some((l) => l?.current) || undefined}>{item.title}</summary>
                    <div className="lw-site-nav-panel" data-featured={item.featured ? "" : undefined}>
                      {item.heading || item.status ? (
                        <p className="lw-site-panel-head">{item.heading}<Status status={item.status} /></p>
                      ) : null}
                      <ul className="lw-site-panel-cards">
                        {item.items.map((l) => <li key={l.href}>{rich(l, true)}</li>)}
                      </ul>
                      {item.featured ? <div className="lw-site-panel-featured">{item.featured}</div> : null}
                      {foot(item)}
                    </div>
                  </details>
                </li>
              ) : (
                <li key={item.href}>
                  <Link href={item.href} aria-current={current(item)}>{item.title}</Link>
                </li>
              )
            )}
          </ul>
        </nav>
        <div data-slot="site-header-actions" className="lw-site-actions">
          {actions}
          {cta}
        </div>
        <details data-slot="site-header-menu" className="lw-site-menu">
          <summary aria-label={menuLabel}>
            <MenuIcon aria-hidden="true" className="lw-site-menu-open" />
            <XIcon aria-hidden="true" className="lw-site-menu-close" />
          </summary>
          <div className="lw-site-menu-panel">
            <nav aria-label={ariaLabel}>
              <ul>
                {items.map((item) =>
                  isGroup(item) ? (
                    <li key={item.title} className="lw-site-menu-section">
                      <p className="lw-site-menu-group" data-current={item.current || undefined}>{item.title}</p>
                      <ul>
                        {item.items.map((l) => <li key={l.href}>{rich(l, false)}</li>)}
                      </ul>
                      {foot(item)}
                    </li>
                  ) : (
                    <li key={item.href}>{rich(item, false)}</li>
                  )
                )}
              </ul>
            </nav>
            {menuFooter ? <div className="lw-site-menu-footer">{menuFooter}</div> : null}
          </div>
        </details>
      </div>
    </header>
  )
}

export {
  SiteHeader,
  useDisclosureDismiss,
  usePlaceOnOpen,
  type SiteHeaderLinkProps,
  type SiteHeaderItem,
  type SiteHeaderLink,
  type SiteHeaderGroup,
  type SiteHeaderStatus,
}
