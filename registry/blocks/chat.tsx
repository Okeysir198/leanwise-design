"use client"

import * as React from "react"
import { Slot } from "radix-ui"
import { ArrowRightIcon, ArrowUpIcon, ArrowUpRightIcon, SquareIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { Spinner } from "@/components/ui/spinner"

/* A presentational chat: markup and styling only. The consumer owns every behaviour (sending,
   streaming, scroll pinning, focus, history) and composes these pieces:

     ChatFrame > ChatHeader (ChatTitle + icon buttons)
               > ChatLog > ChatEmpty (ChatChips) | ChatMessage (ChatSources, ChatActions, ChatChips)
                         | ChatThinking | ChatNotice
               > ChatComposer (ChatTextarea + ChatSubmit)

   The frame's geometry is `.lw-chat-frame` in marketing.css, so it lands on a stock SheetContent
   or DrawerContent (`asChild`) or a native <dialog> alike: below 640px an inset card 8px from the
   edges, from 640px a 24rem card at the bottom end corner. On a phone it reads --vv-height and
   --vv-bottom (the visual viewport, set by the consumer) and falls back to 100dvh. */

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
      className={cn("lw-chat-frame rounded-2xl border bg-popover text-sm text-popover-foreground", className)}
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

/* The scrolling conversation. Not a live region: announce the finished answer elsewhere.
   scroll-p-4: a control focused at the edge scrolls in with its ring's room. */
function ChatLog({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      role="log"
      aria-live="off"
      data-slot="chat-log"
      className={cn("relative flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4 scroll-p-4 scrollbar-subtle", className)}
      {...props}
    />
  )
}

/* No messages yet: one title line and the starters, anchored just above the composer. */
function ChatEmpty({
  title,
  className,
  children,
  ...props
}: Omit<React.ComponentProps<"div">, "title"> & { title: React.ReactNode }) {
  return (
    <div data-slot="chat-empty" className={cn("mt-auto flex flex-col gap-4", className)} {...props}>
      <p className="text-base font-semibold text-balance">{title}</p>
      {children}
    </div>
  )
}

type ChatChip = { label: React.ReactNode; onSelect?: () => void; key?: React.Key }

/* Starters and follow-ups: a labelled list of full-width question rows. Follow-ups: two at most. */
function ChatChips({
  label,
  chips,
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & { label: React.ReactNode; chips: readonly ChatChip[] }) {
  const id = React.useId()
  return (
    <div data-slot="chat-chips" className={cn("flex flex-col gap-2", className)} {...props}>
      <p id={id} className="text-xs font-medium text-muted-foreground">
        {label}
      </p>
      <ul role="list" aria-labelledby={id} className="flex flex-col gap-2">
        {chips.map((chip, i) => (
          <li key={chip.key ?? i}>
            <Button
              type="button"
              variant="outline"
              onClick={chip.onSelect}
              className="h-auto min-h-9 w-full justify-between gap-3 px-3 py-2 text-start font-normal whitespace-normal"
            >
              <span className="min-w-0 flex-1">{chip.label}</span>
              <ArrowRightIcon aria-hidden="true" className="text-muted-foreground rtl:-scale-x-100" />
            </Button>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* A user bubble (primary fill, start inset) or an assistant answer (full width below 640px).
   `label` is read before the text ("You", "LeanWise AI") and hidden from sight. */
function ChatMessage({
  from,
  label,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { from: "user" | "assistant"; label?: React.ReactNode }) {
  return (
    <div
      data-slot="chat-message"
      data-from={from}
      className={cn(
        from === "user"
          ? "ms-8 self-end rounded-2xl rounded-ee-sm bg-primary px-3 py-2 break-words whitespace-pre-wrap text-primary-foreground"
          : "flex min-w-0 flex-col gap-3 break-words sm:me-8",
        className
      )}
      {...props}
    >
      {label != null && <span className="sr-only">{label}: </span>}
      {children}
    </div>
  )
}

/* A link inside a sentence (the disclosure, a notice): still a 44px target on touch. */
const CHAT_LINK_CLASS = "underline underline-offset-3 pointer-coarse:inline-flex pointer-coarse:min-h-11 pointer-coarse:items-center"

type ChatLinkProps = { href: string; className?: string; title?: string; children?: React.ReactNode }

/* The pages an answer came from: one truncating link each. `linkAs` renders them (a router's Link). */
function ChatSources({
  label,
  links,
  linkAs: Link = "a",
  className,
  ...props
}: Omit<React.ComponentProps<"div">, "children"> & {
  label: React.ReactNode
  links: readonly { href: string; label: string }[]
  /** A click on any link bubbles to this element's onClick. */
  linkAs?: React.ElementType<ChatLinkProps>
}) {
  const id = React.useId()
  return (
    <div data-slot="chat-sources" className={cn("flex flex-wrap items-center gap-x-3 gap-y-1 text-sm sm:text-xs", className)} {...props}>
      <p id={id} className="font-medium text-muted-foreground">
        {label}
      </p>
      <ul role="list" aria-labelledby={id} className="contents">
        {links.map((link) => (
          <li key={link.href} className="max-w-full min-w-0">
            <Link
              href={link.href}
              title={link.label}
              className={cn(CHAT_LINK_CLASS, "inline-flex min-h-6 max-w-full gap-1 hover:text-primary")}
            >
              <span className="truncate">{link.label}</span>
              <ArrowUpRightIcon aria-hidden="true" className="size-3.5 shrink-0 rtl:-scale-x-100" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* The bar under an answer: ChatAction buttons (copy, helpful, not helpful). */
function ChatActions({ className, ...props }: React.ComponentProps<"div">) {
  return <div role="group" data-slot="chat-actions" className={cn("flex gap-1", className)} {...props} />
}

/* An icon button; `pressed` makes it a toggle whose pressed icon is filled. 44px on touch. */
function ChatAction({
  label,
  pressed,
  className,
  ...props
}: Omit<React.ComponentProps<typeof Button>, "aria-label" | "aria-pressed"> & { label: string; pressed?: boolean }) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn("text-muted-foreground hover:text-foreground aria-pressed:text-primary aria-pressed:[&_svg]:fill-current", className)}
      {...props}
    />
  )
}

/* Waiting for the first words of an answer, framed as an answer. Still under reduced motion. */
function ChatThinking({ className, children, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="chat-thinking" className={cn("flex items-center gap-2 text-muted-foreground sm:me-8", className)} {...props}>
      <Spinner aria-hidden="true" className="motion-reduce:animate-none" />
      {children}
    </div>
  )
}

/* An error or a limit: the text (with a CHAT_LINK_CLASS link), then an optional `action` button. */
function ChatNotice({
  tone = "neutral",
  action,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & { tone?: "neutral" | "error"; action?: React.ReactNode }) {
  return (
    <div
      data-slot="chat-notice"
      data-tone={tone}
      className={cn(
        "flex flex-col items-start gap-2 rounded-xl border px-3 py-2.5 sm:me-8",
        tone === "error" ? "border-destructive-border bg-destructive-soft text-destructive-soft-foreground" : "bg-muted text-foreground",
        className
      )}
      {...props}
    >
      <p>{children}</p>
      {action}
    </div>
  )
}

/* The input row: ChatTextarea and ChatSubmit as children. `status` (reconnecting) is a live line
   above it, `hint` (a character counter) and `disclosure` (one centred line) sit below. */
function ChatComposer({
  status,
  hint,
  disclosure,
  className,
  children,
  ...props
}: React.ComponentProps<"form"> & { status?: React.ReactNode; hint?: React.ReactNode; disclosure?: React.ReactNode }) {
  return (
    <form
      data-slot="chat-composer"
      className={cn("flex shrink-0 flex-col gap-1.5 border-t px-3 pt-2.5 pb-[max(0.5rem,env(safe-area-inset-bottom))]", className)}
      {...props}
    >
      <p role="status" className="text-xs text-muted-foreground empty:hidden">
        {status}
      </p>
      <InputGroup className="items-end rounded-3xl bg-background shadow-xs">{children}</InputGroup>
      {hint}
      {disclosure != null && <p className="text-center text-xs text-muted-foreground">{disclosure}</p>}
    </form>
  )
}

/* One line to start, centred on the button, growing to 8rem; 16px so iOS does not zoom. */
function ChatTextarea({ className, ...props }: React.ComponentProps<typeof InputGroupTextarea>) {
  return (
    <InputGroupTextarea
      rows={1}
      enterKeyHint="send"
      className={cn("max-h-32 min-h-10 ps-4 leading-6 md:text-base pointer-coarse:py-2.5", className)}
      {...props}
    />
  )
}

/* Send (submit; muted while not `ready`, never `disabled`, so focus can stay on it) or Stop,
   in the same round slot: one element whose mode changes, so focus stays on it from Send to Stop. */
function ChatSubmit({
  mode = "send",
  ready = false,
  label,
  className,
  ...props
}: Omit<React.ComponentProps<typeof InputGroupButton>, "size" | "variant" | "aria-label"> & {
  mode?: "send" | "stop"
  ready?: boolean
  label: string
}) {
  const stop = mode === "stop"
  return (
    <InputGroupAddon align="inline-end" className="py-1 pointer-coarse:py-0">
      <InputGroupButton
        type={stop ? "button" : "submit"}
        variant={stop ? "secondary" : "default"}
        size="icon-sm"
        aria-label={label}
        title={label}
        aria-disabled={(!stop && !ready) || undefined}
        className={cn(
          "rounded-full",
          !stop && "aria-disabled:cursor-not-allowed aria-disabled:bg-muted aria-disabled:text-muted-foreground aria-disabled:hover:bg-muted",
          className
        )}
        {...props}
      >
        {stop ? <SquareIcon aria-hidden="true" className="size-3 fill-current" /> : <ArrowUpIcon aria-hidden="true" />}
      </InputGroupButton>
    </InputGroupAddon>
  )
}

export {
  ChatFrame,
  ChatHeader,
  ChatTitle,
  ChatLog,
  ChatEmpty,
  ChatChips,
  ChatMessage,
  ChatSources,
  ChatActions,
  ChatAction,
  ChatThinking,
  ChatNotice,
  ChatComposer,
  ChatTextarea,
  ChatSubmit,
  CHAT_LINK_CLASS,
  type ChatFrameProps,
  type ChatChip,
  type ChatLinkProps,
}
