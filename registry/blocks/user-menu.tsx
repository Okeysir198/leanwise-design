import * as React from "react"
import { ChevronsUpDownIcon } from "lucide-react"

import { CompanyLabel, type Company } from "./company-label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from "@/components/ui/sidebar"

type User = { name: string; initials: string; email?: string; image?: string }

const Picture = ({ user }: { user: User }) => (
  <Avatar className="size-8">
    {user.image ? <AvatarImage src={user.image} alt="" /> : null}
    <AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">{user.initials}</AvatarFallback>
  </Avatar>
)

type UserMenuProps = React.ComponentProps<typeof DropdownMenu> & { user: User; /** Where they work, at the top of the menu. */ company?: Company; compact?: boolean; label?: string }

function Menu({ user, company, side, trigger, children, ...props }: Omit<UserMenuProps, "compact" | "label"> & { side: "bottom" | "right"; trigger: React.ReactNode }) {
  return (
    <DropdownMenu modal={false} {...props}>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent align="end" side={side} className="w-60 *:data-[slot=dropdown-menu-item]:min-h-9">
        {company ? <><DropdownMenuLabel className="text-foreground py-2 font-normal"><CompanyLabel company={company} /></DropdownMenuLabel><DropdownMenuSeparator /></> : null}
        <DropdownMenuLabel className="font-normal">
          <span className="text-foreground block truncate text-sm font-medium">{user.name}</span>
          {user.email ? <span className="block truncate">{user.email}</span> : null}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

function SidebarUserMenu({ user, ...props }: Omit<UserMenuProps, "compact" | "label">) {
  /* On a phone the sidebar is a sheet with no room beside it. */
  const { isMobile } = useSidebar()
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <Menu
          user={user} side={isMobile ? "bottom" : "right"} {...props}
          trigger={
            <SidebarMenuButton size="lg">
              <Picture user={user} />
              <span className="grid min-w-0 flex-1 text-left leading-tight">
                <span className="truncate font-medium">{user.name}</span>
                {user.email ? <span className="text-muted-foreground truncate text-xs">{user.email}</span> : null}
              </span>
              <ChevronsUpDownIcon className="text-muted-foreground ml-auto size-4" />
            </SidebarMenuButton>
          }
        />
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

/* The person signed in, and what belongs to them: company, account, language, dark mode, sign-out. A row at
   the foot of the AppShell sidebar or, `compact`, the round picture alone for a phone's header.
   `children` are stock DropdownMenuItems. `label` names the compact button. */
function UserMenu({ compact = false, label, ...props }: UserMenuProps) {
  if (!compact) return <SidebarUserMenu {...props} />
  return (
    <Menu
      side="bottom" {...props}
      trigger={<Button variant="ghost" size="icon" className="size-11 rounded-full" aria-label={label ?? `Account of ${props.user.name}`}><Picture user={props.user} /></Button>}
    />
  )
}

export { UserMenu, type User }
