"use client"

import * as React from "react"
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

type Sort = { key: string; dir: "asc" | "desc" }

const sortLabels = { sort: "Sort", asc: "ascending", desc: "descending" }

/* The one button that sorts a list on a phone, where the column headings of a `table-stack` are gone. It names
   the column in force. Choosing another column sorts it up, choosing the same one again turns it round. The
   headings' aria-sort goes with them, so the direction is said here. It stands above the table in one
   plain block, `data-slot="table-frame"`, whose gap it would otherwise double where it is hidden, and like the
   table asks its own place: it shows below 40rem only. */
function SortMenu({ columns, sort, onSort, labels = sortLabels, className, ...props }: Omit<React.ComponentProps<"div">, "children"> & {
  columns: { key: string; label: string }[]
  /** The column in force; null when the list has an order of its own. */
  sort?: Sort | null
  onSort: (sort: Sort) => void
  labels?: typeof sortLabels
}) {
  const active = sort ? columns.find((c) => c.key === sort.key) : undefined
  const dir = active && sort ? sort.dir : undefined
  const Icon = dir === "asc" ? ArrowUpIcon : dir === "desc" ? ArrowDownIcon : ArrowUpDownIcon
  const said = dir ? <span className="sr-only">, {labels[dir]}</span> : null
  return (
    <div data-slot="sort-menu" className={cn("@container/sort", className)} {...props}>
      <div className="hidden justify-end pb-2 @max-[40rem]/sort:flex">
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button type="button" variant="outline" className="max-w-full pointer-coarse:min-h-11">
              <Icon data-icon="inline-start" aria-hidden="true" />
              <span className="truncate">{active ? `${labels.sort}: ${active.label}` : labels.sort}</span>
              {said}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="min-w-44">
            <DropdownMenuRadioGroup value={active?.key ?? ""} onValueChange={(key) => onSort({ key, dir: key === active?.key && dir === "asc" ? "desc" : "asc" })}>
              {columns.map((c) => (
                <DropdownMenuRadioItem key={c.key} value={c.key} className="min-h-9 pointer-coarse:min-h-11">
                  {c.label}
                  {c.key === active?.key ? <>{said}<Icon aria-hidden="true" className="ml-auto" /></> : null}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

export { SortMenu, sortLabels, type Sort }
