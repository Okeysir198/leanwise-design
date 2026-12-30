"use client"

import * as React from "react"

/* A browser scrolls to the caret of a text area, not to its box: reached with Tab, a tall one stays half behind a bar at
   the foot of the screen. This brings the whole box in view; scroll-padding on the page keeps it clear of the bar. */
function FocusRoom() {
  React.useEffect(() => {
    let tab = false
    const onDown = (e: KeyboardEvent) => { tab = e.key === "Tab" && !e.ctrlKey && !e.altKey && !e.metaKey }
    const onUp = () => { tab = false }
    /* A frame later: the browser's own scroll comes first. */
    const onFocus = ({ target }: FocusEvent) => { if (tab && target instanceof HTMLTextAreaElement) requestAnimationFrame(() => target.scrollIntoView({ block: "nearest" })) }
    window.addEventListener("keydown", onDown, true)
    window.addEventListener("keyup", onUp, true)
    window.addEventListener("focusin", onFocus)
    return () => {
      window.removeEventListener("keydown", onDown, true)
      window.removeEventListener("keyup", onUp, true)
      window.removeEventListener("focusin", onFocus)
    }
  }, [])
  return null
}

export { FocusRoom }
