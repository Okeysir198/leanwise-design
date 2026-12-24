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
   UserMenu, and an invitation. */
function CompanyLabel({ company, className, ...props }: { company: Company } & Omit<React.ComponentProps<"div">, "children">) {
  return (
    <div
      data-slot="company-label" title={company.name}
      className={cn("flex items-center gap-3 text-sm", className)}
      {...props}
    >
      <HexMark aria-hidden="true">{company.short}</HexMark>
      <span className="grid min-w-0 flex-1 leading-tight">
        <span className="truncate font-medium">{company.name}</span>
        {company.detail != null ? <span className="text-muted-foreground truncate text-xs">{company.detail}</span> : null}
      </span>
    </div>
  )
}

export { CompanyLabel, type Company }
