"use client"

import * as React from "react"
import { ChevronsUpDownIcon } from "lucide-react"

import { CompanyLabel, type Company } from "./company-label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"

type User = { name: string; initials: string; email?: string; image?: string }

const Picture = ({ user }: { user: User }) => (
  <Avatar className="size-8">
    {user.image ? <AvatarImage src={user.image} alt="" /> : null}
    <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">{user.initials}</AvatarFallback>
  </Avatar>
)

type UserMenuProps = React.ComponentProps<typeof DropdownMenu> & { user: User; /** Where they work, at the top of the menu. */ company?: Company }

/* Picture and name, with `detail` (e-mail, company) under it: the sidebar row, and the top of a phone's menu.
   Both are shown whole; only the sidebar row, one press from the menu, cuts what is too long. */
function UserLabel({ user, detail = user.email }: { user: User; detail?: React.ReactNode }) {
  return (
    <>
      <Picture user={user} />
      <span className="grid min-w-0 flex-1 text-left leading-tight">
        <span className="font-medium wrap-anywhere">{user.name}</span>
        {detail ? <span className="text-muted-foreground text-xs wrap-anywhere">{detail}</span> : null}
      </span>
    </>
  )
}

function Menu({ user, company, side, trigger, children, ...props }: UserMenuProps & { side: "bottom" | "right"; trigger: React.ReactNode }) {
  return (
    <DropdownMenu modal={false} {...props}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" side={side} className="w-60 *:data-[slot=dropdown-menu-item]:min-h-9">
        {company ? <><DropdownMenuLabel className="text-foreground py-2 font-normal"><CompanyLabel company={company} /></DropdownMenuLabel><DropdownMenuSeparator /></> : null}
        <DropdownMenuLabel className="font-normal">
          <span className="text-foreground block text-sm font-medium wrap-anywhere">{user.name}</span>
          {user.email ? <span className="block wrap-anywhere">{user.email}</span> : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* The person signed in, and what belongs to them: company, account, language, dark mode, sign-out. A row at
   the foot of the AppShell sidebar; on a phone the AppHeader's menu holds the same.
   `children` are stock DropdownMenuItems, and a ThemeMenu for the dark mode. */
function UserMenu({ user, ...props }: UserMenuProps) {
  /* On a phone the sidebar is a sheet with no room beside it. */
  const { isMobile } = useSidebar()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <Menu
          user={user} side={isMobile ? "bottom" : "right"} {...props}
          trigger={
            <SidebarMenuButton size="lg" className="[&>span>span]:truncate">
              <UserLabel user={user} />
              <ChevronsUpDownIcon className="text-muted-foreground ml-auto size-4" />
            </SidebarMenuButton>
          }
        />
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export { UserLabel, UserMenu, type User }
