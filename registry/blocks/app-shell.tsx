import * as React from "react"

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
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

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
  /** Sidebar footer: the user menu. */
  footer?: React.ReactNode
  /** Header, after the trigger: a stock Breadcrumb. */
  breadcrumb?: React.ReactNode
  /** Header, right side: search, theme toggle, primary action. */
  actions?: React.ReactNode
}

/* Collapsed to icons, the site-header brand keeps its mark, centred; its name stays for a screen reader. */
const COLLAPSED_BRAND = "group-data-[collapsible=icon]:[&_.lw-site-brand]:justify-center group-data-[collapsible=icon]:[&_.lw-site-brand]:px-0 group-data-[collapsible=icon]:[&_.lw-site-brand-name]:sr-only!"

/* The shape of the stock sidebar-07 block, with the nav passed in as data. */
function AppShell({ brand, nav, footer, breadcrumb, actions, children, ...props }: AppShellProps) {
  return (
    <TooltipProvider>
      <SidebarProvider {...props}>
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
                      <a href={item.url} aria-current={item.isActive ? "page" : undefined}>
                        {item.icon && <item.icon />}
                        <span>{item.title}</span>
                      </a>
                    </SidebarMenuButton>
                    {item.badge != null && <SidebarMenuBadge>{item.badge}</SidebarMenuBadge>}
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroup>
          ))}
        </SidebarContent>
        {footer != null && <SidebarFooter>{footer}</SidebarFooter>}
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header className="flex h-16 shrink-0 items-center gap-2 px-4 md:px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <SidebarTrigger className="-ml-1.5" />
          <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center" />
          {breadcrumb}
          {actions != null && <div className="ml-auto flex items-center gap-2">{actions}</div>}
        </header>
        <div className="flex flex-1 flex-col gap-4 p-4 pt-0 md:gap-6 md:p-6 md:pt-2">{children}</div>
      </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}

export { AppShell, type AppShellNavGroup, type AppShellNavItem, type AppShellProps }
