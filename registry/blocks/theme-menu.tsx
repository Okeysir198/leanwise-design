"use client"

import * as React from "react"
import { useTheme, type ThemeMode } from "@leanwise/design/hooks"

import { themeIcons, themeLabels, type ThemeToggleLabels } from "./theme-toggle"
import {
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/components/ui/dropdown-menu"

const MODES: ThemeMode[] = ["light", "dark", "system"]

/* The theme as one row of a DropdownMenu, the UserMenu's above all: it names the choice in force and
   opens to light, dark and system (what the device says). In the AppHeader's menu, which is no
   DropdownMenu, an AppHeaderRow holds a ThemeToggle. `labels` are the ThemeToggle's.
   It is there only while the menu is open: to follow the device and other tabs with the menu closed, the
   app keeps one useTheme() mounted, in its frame or in a ThemeToggle. */
function ThemeMenu({ labels = themeLabels, defaultTheme }: { labels?: ThemeToggleLabels; defaultTheme?: ThemeMode }) {
  const { mode, setMode } = useTheme(defaultTheme)
  const Current = themeIcons[mode]
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className="min-h-9">
        <Current aria-hidden="true" />
        {labels.theme}
        <span className="text-muted-foreground flex-1 pl-4 text-right">{labels[mode]}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuPortal>
        <DropdownMenuSubContent>
          <DropdownMenuRadioGroup value={mode} onValueChange={(value) => setMode(value as ThemeMode)}>
            {MODES.map((value) => {
              const Icon = themeIcons[value]
              return <DropdownMenuRadioItem key={value} value={value} className="min-h-9"><Icon aria-hidden="true" />{labels[value]}</DropdownMenuRadioItem>
            })}
          </DropdownMenuRadioGroup>
        </DropdownMenuSubContent>
      </DropdownMenuPortal>
    </DropdownMenuSub>
  )
}

export { ThemeMenu }
