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
}

function StateView({ state, title, description, icon, action, onRetry, texts, page, className, ...props }: StateViewProps) {
  const text = { ...TEXT, ...texts }
  const retry = state === "error" && onRetry
  const media =
    icon ??
    (state === "loading" ? (
      <Spinner className="size-5" />
    ) : state === "error" ? (
      <AlertCircleIcon />
    ) : (
      <InboxIcon />
    ))
  return (
    <Empty
      data-slot="state-view"
      data-state={state}
      data-page={page || undefined}
      role={state === "error" ? "alert" : state === "loading" ? "status" : undefined}
      aria-busy={state === "loading" || undefined}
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
      {(retry || action != null) && (
        <EmptyContent>
          {retry && <Button type="button" variant="outline" onClick={() => retry()}><RotateCwIcon data-icon="inline-start" aria-hidden="true" />{text.retry}</Button>}
          {action}
        </EmptyContent>
      )}
    </Empty>
  )
}

export { StateView, type StateViewProps }
