import * as React from "react"

import { HexMark } from "./hex-board"
import { cn } from "@/lib/utils"

type Company = {
  name: string
  /** Two or three letters for its hexagon. */
  short: string
  /** Under the name, only where it helps: the person's site. */
  detail?: React.ReactNode
}

/* Which company the person works in: its hexagon and name, nothing to press. For the top of the
   AppShell sidebar, where the hexagon alone is left when it collapses to icons, and of a phone's menu. */
function CompanyLabel({ company, className, ...props }: { company: Company } & Omit<React.ComponentProps<"div">, "children">) {
  return (
    <div
      data-slot="company-label" title={company.name}
      className={cn("flex min-h-12 items-center gap-3 px-2 text-sm group-data-[collapsible=icon]:relative group-data-[collapsible=icon]:min-h-8 group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:px-0 group-data-[collapsible=icon]:[&>[data-slot=hex-mark]]:h-6.5", className)}
      {...props}
    >
      <HexMark aria-hidden="true">{company.short}</HexMark>
      <span className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:sr-only">
        <span className="truncate font-medium">{company.name}</span>
        {company.detail != null ? <span className="text-muted-foreground truncate text-xs">{company.detail}</span> : null}
      </span>
    </div>
  )
}

export { CompanyLabel, type Company }
