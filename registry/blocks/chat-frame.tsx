"use client"

import * as React from "react"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

/* The chat's frame and bar, apart from the rest of the `chat` block so a loading stand-in
   (a native <dialog> in a site's entry chunk) carries only these. The frame's geometry,
   radius and entrance are `.lw-chat-frame` in marketing.css. */

type ChatFrameProps = React.ComponentProps<"div"> & {
  /** `compact` (no messages yet): min(34rem, 68% of the visual viewport) on a phone, growing to
      `full` while the composer has focus. `full`: the visual viewport less 1.5rem. */
  size?: "compact" | "full"
  /** Put the frame on the child: a SheetContent, a DrawerContent or a <dialog>. */
  asChild?: boolean
}

function ChatFrame({ size = "full", asChild = false, className, ...props }: ChatFrameProps) {
  const Comp = asChild ? Slot.Root : "div"
  return (
    <Comp
      data-size={size}
      className={cn("lw-chat-frame border bg-popover text-sm text-popover-foreground", className)}
      {...props}
    />
  )
}

/* The bar: the mark, the title and the icon buttons (new chat, close) as children. */
function ChatHeader({
  title,
  mark,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & {
  /** A ChatTitle, or one wrapping the overlay's own title (`<ChatTitle asChild><SheetTitle>`). */
  title: React.ReactNode
  /** Replaces the brand mark (ink in light, on-dark under `.dark`). */
  mark?: React.ReactNode
}) {
  return (
    <div
      data-slot="chat-header"
      className={cn(
        "flex shrink-0 items-center gap-2 border-b bg-linear-to-r from-primary/15 via-primary/5 to-transparent px-3 py-2 rtl:bg-linear-to-l",
        className
      )}
      {...props}
    >
      {mark ?? <span aria-hidden="true" className="lw-chat-mark" />}
      {title}
      {children}
    </div>
  )
}

function ChatTitle({ asChild = false, className, ...props }: React.ComponentProps<"h2"> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "h2"
  return <Comp data-slot="chat-title" className={cn("me-auto text-sm font-semibold text-primary", className)} {...props} />
}

/* An underlined link, a 44px target on touch. Every link without a data-slot inside the frame
   already looks like this (marketing.css); the class is for one outside it. */
const CHAT_LINK_CLASS = "underline underline-offset-3 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"

export { ChatFrame, ChatHeader, ChatTitle, CHAT_LINK_CLASS, type ChatFrameProps }
