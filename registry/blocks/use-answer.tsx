"use client"

import * as React from "react"

/* What the app says to a request: a sentence is why it was refused, nothing is a yes. */
type Answer = string | void | null | undefined
type Request = () => Answer | Promise<Answer>

/* One request at a time: `busy` while it runs, `refused` when the answer is no. A request that throws shows
   `failed`, and the error goes on to the app's own error reporting. */
function useAnswer(failed: string) {
  const running = React.useRef(false)
  const [busy, setBusy] = React.useState(false)
  /* An object, so the same answer twice is news twice. */
  const [refused, setRefused] = React.useState<{ text: string } | null>(null)
  const ask = async (request: Request, done?: () => void) => {
    if (running.current) return
    running.current = true
    setBusy(true)
    setRefused(null)
    try {
      const no = await request()
      if (no) setRefused({ text: no })
      else done?.()
    } catch (error) {
      setRefused({ text: failed })
      throw error
    } finally {
      running.current = false
      setBusy(false)
    }
  }
  return { busy, refused, setRefused, ask }
}

export { useAnswer, type Answer }
