"use client"

import * as React from "react"
import { MonitorIcon, MoonIcon, SunIcon } from "lucide-react"
import { useTheme, type ThemeMode } from "@leanwise/design/hooks"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const NEXT: Record<ThemeMode, ThemeMode> = { light: "dark", dark: "system", system: "light" }
const ICON = { light: SunIcon, dark: MoonIcon, system: MonitorIcon }

type ThemeToggleLabels = Record<ThemeMode, string> & { theme: string }

/* What <html> shows now: a press before useTheme's mount effect still flips the page. */
const painted = () => (document.documentElement.classList.contains("dark") ? "dark" : "light")

const LABELS: ThemeToggleLabels = { theme: "Theme", light: "Light", dark: "Dark", system: "System" }

/* One compact button. By default it cycles light -> dark -> system and shows the chosen
   mode; `binary` shows what is painted and a press sets the other one, so with nothing
   stored the page follows the system until the first press. The server and the first
   client render are useTheme's fixed default (`defaultTheme`, else "system", painted
   "light"), so the HTML depends on that prop alone, never on the visitor; the stored
   choice arrives in useTheme's mount effect. Pair it with THEME_BOOTSTRAP from
   @leanwise/design/theme-script so the page paints that choice before React runs. The
   accessible name states what is shown, and in `binary` what a press switches to;
   `describe(current, next)` (the labels) words it for another language. Every toggle on
   the page follows a press in any of them. A page that sets
   <html data-theme-default="dark"> passes `defaultTheme="dark"` so the server HTML shows
   that theme too. */
function ThemeToggle({
  labels = LABELS,
  binary = false,
  describe,
  defaultTheme,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "onClick" | "children"> & {
  labels?: ThemeToggleLabels
  binary?: boolean
  describe?: (current: string, next: string) => string
  defaultTheme?: ThemeMode
}) {
  const { mode, resolved, setMode } = useTheme(defaultTheme)
  const shown = binary ? resolved : mode
  const next = binary ? (shown === "dark" ? "light" : "dark") : NEXT[mode]
  const name = describe
    ? describe(labels[shown], labels[next])
    : `${labels.theme}: ${labels[shown]}` + (binary ? `. Switch to ${labels[next]}` : "")
  return (
    <Button
      data-slot="theme-toggle"
      data-mode={mode}
      variant="ghost"
      size="icon"
      aria-label={name}
      title={name}
      className={cn("size-10 pointer-coarse:size-11", className)}
      onClick={() => setMode(binary ? (painted() === "dark" ? "light" : "dark") : NEXT[mode])}
      {...props}
    >
      {binary ? (
        /* What is painted, from <html class="dark"> itself (not a .dark island around the
           toggle): right before hydration too. */
        <>
          <ICON.light aria-hidden="true" className="[:root.dark_&]:hidden" />
          <ICON.dark aria-hidden="true" className="hidden [:root.dark_&]:block" />
        </>
      ) : (
        React.createElement(ICON[mode], { "aria-hidden": true })
      )}
    </Button>
  )
}

export { ICON as themeIcons, LABELS as themeLabels, ThemeToggle, type ThemeToggleLabels }
