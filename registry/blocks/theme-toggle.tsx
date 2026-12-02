"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme, type ThemeMode } from "@leanwise/design/hooks"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const NEXT: Record<ThemeMode, ThemeMode> = { light: "dark", dark: "system", system: "light" }
const ICON = { light: SunIcon, dark: MoonIcon, system: MonitorIcon }

type ThemeToggleLabels = Record<ThemeMode, string> & { theme: string }

const LABELS: ThemeToggleLabels = { theme: "Theme", light: "Light", dark: "Dark", system: "System" }

/* One compact button cycling light -> dark -> system. The server and the first client
   render both show "system" (useTheme's fixed default), so the HTML is the same for
   every visitor; the stored choice arrives in useTheme's mount effect. Pair it with
   THEME_BOOTSTRAP from @leanwise/design/theme-script so the page paints that choice
   before React runs. The accessible name states the current mode. */
function ThemeToggle({
  labels = LABELS,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick" | "children"> & { labels?: ThemeToggleLabels }) {
  const { mode, setMode } = useTheme()
  const Icon = ICON[mode]
  const name = `${labels.theme}: ${labels[mode]}`
  return (
    <Button
      data-slot="theme-toggle"
      data-mode={mode}
      variant="ghost"
      size="icon"
      aria-label={name}
      title={name}
      className={cn("size-10 pointer-coarse:size-11", className)}
      onClick={() => setMode(NEXT[mode])}
      {...props}
    >
      <Icon aria-hidden="true" />
    </Button>
  )
}

export { ThemeToggle, type ThemeToggleLabels }
