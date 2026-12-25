import * as React from "react"
import { AlertCircleIcon, InboxIcon, RotateCwIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { Item, ItemActions, ItemContent, ItemDescription, ItemMedia, ItemTitle } from "@/components/ui/item"
import { Spinner } from "@/components/ui/spinner"

const TEXT = { empty: "Nothing here yet", loading: "Loading", error: "Something went wrong", retry: "Try again" }

type StateViewProps = Omit<React.ComponentProps<typeof Empty>, "title"> & {
  state: "empty" | "loading" | "error"
  title?: React.ReactNode
  description?: React.ReactNode
  icon?: React.ReactNode
  /** Buttons or links: "Create one". */
  action?: React.ReactNode
  /** Shows the retry button of an error; the other states leave it out. */
  onRetry?: () => void
  /** The words in the app's language: the title of each state when no `title` is given, and the retry button. */
  texts?: Partial<typeof TEXT>
  /** The page holds nothing else: the view fills it, and the honeycomb of `theme.css` lights its <main>. */
  page?: boolean
  /** One row at the left, for a place inside a card beside other content; without `page`. */
  compact?: boolean
}

function StateView({ state, title, description, icon, action, onRetry, texts, page, compact, className, ...props }: StateViewProps) {
  const text = { ...TEXT, ...texts }
  const retry = state === "error" && onRetry
  const media =
    icon ??
    (state === "loading" ? (
      <Spinner className={compact ? "size-4" : "size-5"} />
    ) : state === "error" ? (
      <AlertCircleIcon />
    ) : (
      <InboxIcon />
    ))
  const what = {
    "data-slot": "state-view",
    "data-state": state,
    role: state === "error" ? "alert" : state === "loading" ? "status" : undefined,
    "aria-busy": state === "loading" || undefined,
  }
  const again = retry && <Button type="button" variant="outline" size={compact ? "sm" : "default"} onClick={() => retry()}><RotateCwIcon data-icon="inline-start" aria-hidden="true" />{text.retry}</Button>
  if (compact)
    return (
      <Item {...what} data-compact="true" className={cn("p-0", className)} {...props}>
        <ItemMedia variant="icon" className={state === "error" ? "text-destructive" : "text-muted-foreground"}>{media}</ItemMedia>
        <ItemContent className="min-w-40">
          <ItemTitle className="line-clamp-none">{title ?? text[state]}</ItemTitle>
          {description != null && <ItemDescription className="line-clamp-none">{description}</ItemDescription>}
        </ItemContent>
        {(again || action != null) && <ItemActions>{again}{action}</ItemActions>}
      </Item>
    )
  return (
    <Empty
      {...what}
      data-page={page || undefined}
      className={cn(page && "md:min-h-[70svh]", className)}
      {...props}
    >
      <EmptyHeader>
        <EmptyMedia variant="icon" className={cn(state === "error" && "bg-destructive-soft text-destructive-soft-foreground")}>
          {media}
        </EmptyMedia>
        <EmptyTitle>{title ?? text[state]}</EmptyTitle>
        {description != null && <EmptyDescription>{description}</EmptyDescription>}
      </EmptyHeader>
      {(again || action != null) && (
        <EmptyContent>
          {again}
          {action}
        </EmptyContent>
      )}
    </Empty>
  )
}

export { StateView, type StateViewProps }
