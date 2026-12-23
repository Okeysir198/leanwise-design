"use client"

import * as React from "react"
import { CheckIcon, ChevronsUpDownIcon, PlusIcon } from "lucide-react"

import { HexMark } from "./hex-board"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"

type Company = {
  id: string
  name: string
  /** Two or three letters for its hexagon. */
  short: string
  /** Under the name: its sites and the person's role, or that it waits for approval. */
  detail?: React.ReactNode
  disabled?: boolean
}

/* Hexagon, name and detail: the row of the switcher, and of a choice after sign-in. */
function CompanyLine({ company, current }: { company: Company; /** Marks the row, in words for a screen reader. */ current?: string }) {
  return (
    <>
      <HexMark aria-hidden="true">{company.short}</HexMark>
      <span className="grid min-w-0 flex-1 text-left leading-tight">
        <span className="truncate font-medium">{company.name}</span>
        {company.detail != null ? <span className="text-muted-foreground truncate text-xs font-normal">{company.detail}</span> : null}
      </span>
      {current ? <CheckIcon aria-label={current} className="text-primary size-4" /> : null}
    </>
  )
}

/* Collapsed to icons the button is 32px: only the hexagon is left, whole and centred. */
const COLLAPSED = "group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:inset-ring-0 group-data-[collapsible=icon]:[&>*:not([data-slot=hex-mark])]:hidden group-data-[collapsible=icon]:[&>[data-slot=hex-mark]]:h-6.5"

const LABELS = { list: "Your companies", add: "Add a company", current: "Current", none: "Choose a company", trigger: (name: string) => `Company: ${name}. Switch` }

/* Which company the app shows. A dropdown at the top of the AppShell sidebar or, `inline`, a list
   that unfolds in place inside a phone's menu. Leave `onAdd` out where people cannot add one. */
function CompanySwitcher({ companies, value, onSelect, onAdd, labels, inline = false, open: openProp, onOpenChange }: {
  companies: Company[]
  value: string
  onSelect: (id: string) => void
  onAdd?: () => void
  labels?: Partial<typeof LABELS>
  inline?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
}) {
  const text = { ...LABELS, ...labels }
  const [own, setOwn] = React.useState(false)
  const open = openProp ?? own
  const setOpen = (v: boolean) => { setOwn(v); onOpenChange?.(v) }
  if (!companies.length && !onAdd) return null
  /* A company the person has lost still leaves them the list. */
  const now = companies.find((c) => c.id === value) ?? { id: "", name: text.none, short: "?" }
  const name = now.id ? text.trigger(now.name) : text.none
  if (inline) {
    const row = "hover:bg-accent flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 disabled:pointer-events-none disabled:opacity-60"
    return (
      <div data-slot="company-switcher" className="bg-card m-3 rounded-xl p-1">
        <button type="button" className={row} aria-expanded={open} aria-label={name} onClick={() => setOpen(!open)}>
          <CompanyLine company={now} />
          <ChevronsUpDownIcon className="text-muted-foreground size-5" />
        </button>
        {open ? (
          <div className="border-t pt-1">
            {companies.filter((c) => c !== now).map((c) => (
              <button key={c.id} type="button" disabled={c.disabled} className={row} onClick={() => { onSelect(c.id); setOpen(false) }}><CompanyLine company={c} /></button>
            ))}
            {onAdd ? (
              <button type="button" className={row} onClick={onAdd}>
                <span className="flex h-9 w-[2.58rem] items-center justify-center"><PlusIcon className="size-5" /></span>
                <span className="font-medium">{text.add}</span>
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    )
  }
  return (
    <SidebarMenu data-slot="company-switcher">
      <SidebarMenuItem>
        <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className={cn("inset-ring inset-ring-sidebar-border", COLLAPSED)} aria-label={name}>
              <CompanyLine company={now} />
              <ChevronsUpDownIcon className="text-muted-foreground ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72">
            <DropdownMenuLabel>{text.list}</DropdownMenuLabel>
            {companies.map((c) => (
              <DropdownMenuItem key={c.id} disabled={c.disabled} onSelect={() => onSelect(c.id)} className="gap-2 py-2">
                <CompanyLine company={c} current={c === now ? text.current : undefined} />
              </DropdownMenuItem>
            ))}
            {onAdd ? <><DropdownMenuSeparator /><DropdownMenuItem onSelect={onAdd} className="py-2"><PlusIcon />{text.add}</DropdownMenuItem></> : null}
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

export { CompanyLine, CompanySwitcher, type Company }
