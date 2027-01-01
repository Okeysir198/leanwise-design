import * as React from "react"

import { cn } from "@/lib/utils"

import { FocusRoom } from "./focus-room"

type BottomNavItem = { title: string; href: string; icon: React.ComponentType<React.SVGProps<SVGSVGElement>>; current?: boolean }
type BottomNavLinkProps = { href: string; className?: string; "aria-current"?: "page"; children?: React.ReactNode }

/* One entry of the bar: a link, or the button of BottomNavMenu. */
const BOTTOM_NAV_LINK = cn(
  "text-muted-foreground hover:text-foreground flex items-center font-medium transition-colors focus-visible:-outline-offset-2",
  "max-md:min-h-14 max-md:flex-col max-md:justify-center max-md:gap-1 max-md:px-1 max-md:text-xs max-md:aria-[current]:text-primary max-[22.5rem]:px-0 max-[22.5rem]:tracking-tight",
  "md:aria-[current]:border-primary md:aria-[current]:text-foreground md:-mb-px md:min-h-11 md:gap-2 md:border-b-2 md:border-transparent md:px-3 md:text-sm"
)

/* The app's three to five sections. Below md: a bar fixed to the bottom, icon above label.
   From md up: hidden, or with `row` an underlined row where the component sits, so one nav
   serves both. Keep titles to a word or two; a longer one truncates. On the narrowest phones
   (under 22.5rem) the letters stand closer and the links lose their side padding, so five short titles still fit.
   While the bar is on the page theme.css sets --bottom-nav-h and keeps a focused field clear of
   it; end the page content with `max-md:pb-(--bottom-nav-h)` so its last line is too.
   The ring is inset: the links reach the edge of the screen. */
function BottomNav({
  items,
  menu,
  row = false,
  linkAs: Link = "a",
  className,
  "aria-label": ariaLabel = "Main",
  ...props
}: Omit<React.ComponentProps<"nav">, "children"> & {
  items: BottomNavItem[]
  /** The last entry, a BottomNavMenu, on a phone and in the `row`: the other pages, the person, language and sign out. Four `items` at most beside it. */
  menu?: React.ReactNode
  row?: boolean
  linkAs?: React.ElementType<BottomNavLinkProps>
}) {
  return (
    <nav
      data-slot="bottom-nav"
      aria-label={ariaLabel}
      className={cn(
        "bg-background max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-20 max-md:border-t max-md:pb-[env(safe-area-inset-bottom)]",
        row ? "md:border-b" : "md:hidden",
        className
      )}
      {...props}
    >
      <ul className="max-md:grid max-md:auto-cols-fr max-md:grid-flow-col md:flex md:gap-1">
        {items.map(({ title, href, icon: Icon, current }) => (
          <li key={href} className="min-w-0">
            <Link
              data-slot="bottom-nav-link"
              href={href}
              aria-current={current ? "page" : undefined}
              className={BOTTOM_NAV_LINK}
            >
              <Icon aria-hidden="true" className="size-5 shrink-0 md:size-4" />
              <span className="max-w-full truncate">{title}</span>
            </Link>
          </li>
        ))}
        {menu != null ? <li className={cn("min-w-0", row ? "md:ml-auto" : "md:hidden")}>{menu}</li> : null}
      </ul>
      <FocusRoom />
    </nav>
  )
}

export { BottomNav, BOTTOM_NAV_LINK, type BottomNavItem, type BottomNavLinkProps }
