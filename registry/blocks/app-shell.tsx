import * as React from "react"

import { AppShellFrame } from "./app-shell-nav"
import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  type SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { cn } from "@/lib/utils"

type AppShellNavItem = {
  title: string
  url: string
  icon?: React.ComponentType
  isActive?: boolean
  badge?: React.ReactNode
}

type AppShellNavGroup = { label?: string; items: AppShellNavItem[] }

type AppShellProps = React.ComponentProps<typeof SidebarProvider> & {
  /** Sidebar header: logo, team switcher. */
  brand?: React.ReactNode
  nav: AppShellNavGroup[]
  /** The router's Link for the nav, so a page change does not reload the app. It takes `href` and has to pass
      every other prop on to its <a>, the ref too: the stock menu button's look and tooltip come that way. */
  linkAs?: React.ElementType
  /** Sidebar footer: the user menu. */
  footer?: React.ReactNode
  /** Header, after the trigger: a stock Breadcrumb. */
  breadcrumb?: React.ReactNode
  /** Header, right side: search, theme toggle, primary action. */
  actions?: React.ReactNode
  /** Below md, in place of that header: an AppHeader, not wrapped in anything. */
  phoneHeader?: React.ReactNode
  /** Under the header, at the top while the page scrolls: a NoticeBar or an OfflineBar. */
  notice?: React.ReactNode
  /** The name of the button and the edge that fold the sidebar, in the app's language. */
  toggleLabel?: string
  /** The page's address, for pages that share one nav item: a change closes the tablet's menu. Without it, the active item's. */
  at?: string
  /** The shell is exactly as high as the screen and the page does not scroll: for a chat or a document whose panes scroll
      by themselves. The content area is then a bare column without padding; a pane in it takes `min-h-0 flex-1 overflow-y-auto`. */
  fill?: boolean
}

/* Collapsed to icons, the site-header brand keeps its mark, centred; its name stays for a screen reader. A brand that is only words ends at the sidebar's edge. */
const COLLAPSED_BRAND = "group-data-[collapsible=icon]:overflow-hidden group-data-[collapsible=icon]:whitespace-nowrap group-data-[collapsible=icon]:[&_.lw-site-brand]:justify-center group-data-[collapsible=icon]:[&_.lw-site-brand]:px-0 group-data-[collapsible=icon]:[&_.lw-site-brand-name]:sr-only!"

/* In a filled shell no bar covers the content: it ends above a bottom-nav, so what the bars ask of a page that scrolls is taken back. */
const FILLED = "min-h-0 [--app-header-clear:0.5rem] [--bottom-nav-h:1rem] [--notice-h:0px]"

/* The shape of the stock sidebar-07 block, with the nav passed in as data. */
function AppShell({ brand, nav, linkAs: Link = "a", footer, breadcrumb, actions, phoneHeader, notice, toggleLabel = "Toggle sidebar", at, fill = false, className, children, ...props }: AppShellProps) {
  /* `signedIn && <AppHeader />` may be false: then the shell keeps its own header. */
  const phone = Boolean(phoneHeader)
  return (
    <TooltipProvider>
      <AppShellFrame at={at ?? nav.flatMap((group) => group.items).find((item) => item.isActive)?.url} className={cn(fill && "h-dvh min-h-0 print:h-auto", className)} {...props}>
      <Sidebar collapsible="icon">
        {brand != null && <SidebarHeader className={COLLAPSED_BRAND}>{brand}</SidebarHeader>}
        <SidebarContent>
          {nav.map((group, i) => (
            <SidebarGroup key={group.label ?? i}>
              {group.label != null && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={item.isActive} tooltip={typeof item.badge === "string" || typeof item.badge === "number" ? `${item.title} (${item.badge})` : item.title}>
                      <Link href={item.url} aria-current={item.isActive ? "page" : undefined}>
                        {item.icon && <item.icon />}
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                    {item.badge != null && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        {footer != null && <SidebarFooter>{footer}</SidebarFooter>}
        <SidebarRail aria-label={toggleLabel} title={toggleLabel} />
      </Sidebar>
      {/* A wide child with a scroll area of its own, such as a stock Table, scrolls there instead of widening the page. */}
      <SidebarInset className={cn("min-w-0", fill && "overflow-clip max-md:pb-(--bottom-nav-h,0px) print:overflow-visible")}>
        {phone && <div data-slot="app-shell-phone" className="contents md:hidden">{phoneHeader}</div>}
        <header className={cn("flex h-16 pointer-coarse:min-h-14 shrink-0 items-center gap-2 px-4 md:px-6 transition-[width,height] ease-linear md:group-data-folded/sidebar-wrapper:h-12 md:max-lg:h-12", phone && "max-md:hidden")}>
          <SidebarTrigger aria-label={toggleLabel} className="-ml-1.5" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center" />
          {breadcrumb}
          {actions != null && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </header>
        {notice}
        <div data-slot="app-shell-content" className={cn("flex flex-1 flex-col", fill ? FILLED : "gap-4 p-4 md:gap-6 md:p-6 md:pt-2", !fill && !phone && "max-md:pt-0")}>{children}</div>
      </SidebarInset>
      </AppShellFrame>
    </TooltipProvider>
  )
}

export { AppShell, type AppShellNavGroup, type AppShellNavItem, type AppShellProps }
