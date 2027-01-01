"use client"

import * as React from "react"

import { TabsList } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

/* More tabs than the place has room for, on a phone or in a narrow pane: a stock TabsList in one row that scrolls.
   The chosen tab is brought into view, and an edge with more behind it fades. It takes the place of the TabsList;
   `className` is for the row. Where all tabs fit it looks like the stock list. */
function TabsRow({ className, ...props }: React.ComponentProps<typeof TabsList>) {
  const ref = React.useRef<HTMLDivElement>(null)
  React.useEffect(() => {
    const row = ref.current
    if (!row) return
    const fade = 32
    let seen = true
    const at = () => {
      const tab = row.querySelector('[role="tab"][aria-selected="true"]')?.getBoundingClientRect(), box = row.getBoundingClientRect()
      return tab && { start: tab.left - box.left, end: tab.right - box.right, width: box.width }
    }
    const mark = () => {
      const tab = at()
      seen = !tab || (tab.start < tab.width && tab.end > -tab.width)
      row.toggleAttribute("data-more-start", row.scrollLeft > 1)
      row.toggleAttribute("data-more-end", row.scrollLeft + row.clientWidth < row.scrollWidth - 1)
    }
    /* Only the row moves, never the page; the chosen tab stands clear of the fade. */
    const show = () => {
      const tab = at()
      if (tab) row.scrollLeft += Math.min(0, tab.start - fade) || Math.max(0, tab.end + fade)
      mark()
    }
    /* The row follows its place, the list its tabs: one added, a longer word, a font that comes late. Whoever swiped the
       chosen tab away stays where they are. */
    const chosen = new MutationObserver(show), size = new ResizeObserver(() => (seen ? show() : mark()))
    chosen.observe(row, { attributeFilter: ["aria-selected"], subtree: true })
    size.observe(row)
    if (row.firstElementChild) size.observe(row.firstElementChild)
    row.addEventListener("scroll", mark, { passive: true })
    return () => {
      chosen.disconnect()
      size.disconnect()
      row.removeEventListener("scroll", mark)
    }
  }, [])
  return (
    <div
      ref={ref}
      data-slot="tabs-row"
      className={cn(
        "focus-room no-scrollbar max-w-full min-w-0 overflow-x-auto overflow-y-hidden overscroll-x-contain",
        "data-more-start:mask-l-from-[calc(100%-2rem)] data-more-end:mask-r-from-[calc(100%-2rem)]",
        className
      )}
    >
      <TabsList className="w-max min-w-fit data-[variant=line]:mb-1.5" {...props} />
    </div>
  )
}

export { TabsRow }
