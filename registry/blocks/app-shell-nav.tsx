"use client"

import * as React from "react"

import { SidebarMenuButton, useSidebar } from "@/components/ui/sidebar"

/* The link of one page in the AppShell, as a child. A press closes the phone's sheet: with a router's link the
   shell stays, and the sheet would cover the new page. A file of its own, so that the shell itself can render on the server. */
function AppShellNavButton(props: Omit<React.ComponentProps<typeof SidebarMenuButton>, "asChild" | "onClick">) {
  const { setOpenMobile } = useSidebar()
  return <SidebarMenuButton {...props} asChild onClick={() => setOpenMobile(false)} />
}

export { AppShellNavButton }
