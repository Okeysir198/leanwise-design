import * as React from "react"

import { cn } from "@/lib/utils"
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
  /** "navy": the sidebar is the brand's dark panel in both themes. */
  tone?: "default" | "navy"
}

/* The shape of the stock sidebar-07 block, with the nav passed in as data. The content stands on a
   soft tint, so a Card in it reads as a sheet. `.dark` on the sidebar swaps every role in it. */
function AppShell({ brand, nav, footer, breadcrumb, actions, tone = "default", children, ...props }: AppShellProps) {
  return (
    <TooltipProvider>
      <SidebarProvider {...props}>
      <Sidebar collapsible="icon" className={cn(tone === "navy" && "dark text-sidebar-foreground")}>
        {/* On a phone the stock Sidebar is a sheet that ignores className, so the scope is here too. */}
        <div className={cn("flex size-full min-h-0 flex-col", tone === "navy" && "dark bg-sidebar text-sidebar-foreground")}>
        {brand != null && <SidebarHeader>{brand}</SidebarHeader>}
        <SidebarContent>
          {nav.map((group, i) => (
            <SidebarGroup key={group.label ?? i}>
              {group.label != null && <SidebarGroupLabel>{group.label}</SidebarGroupLabel>}
              <SidebarMenu>
                {group.items.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={item.isActive} tooltip={item.title}>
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
        </div>
        <SidebarRail />
      </Sidebar>
      <SidebarInset className="bg-muted/40 dark:bg-background">
        <header className="flex h-16 shrink-0 items-center gap-2 px-4 md:px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12">
          <SidebarTrigger className="-ml-1" />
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
