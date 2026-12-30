import * as React from "react"
import { CheckIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type SetupStep = {
  title: string
  detail: string
  done?: boolean
  /** A link (`href`) or a button (`onClick`), its `icon` before the label; a done step shows none. */
  action?: { label: string; href?: string; onClick?: () => void; icon?: React.ComponentType<{ "aria-hidden"?: "true"; "data-icon"?: string }> }
}

/* Getting started in three or four steps. The first step not done is the next one: it is
   aria-current="step", takes the selected tint and the only primary button. `progress` words
   the count under the title, a done step is one line where the card is narrow, `doneLabel` names the check for a screen reader. */
function SetupChecklist({
  title,
  steps,
  progress = (done, total) => `${done} of ${total} done`,
  doneLabel = "Done",
  linkAs: Link = "a",
  ...props
}: Omit<React.ComponentProps<typeof Card>, "title" | "children"> & {
  title: React.ReactNode
  steps: SetupStep[]
  progress?: (done: number, total: number) => React.ReactNode
  doneLabel?: string
  linkAs?: React.ElementType<{ href: string; children?: React.ReactNode }>
}) {
  const next = steps.findIndex((step) => !step.done)
  return (
    <Card {...props}>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{progress(steps.filter((step) => step.done).length, steps.length)}</CardDescription>
      </CardHeader>
      <CardContent className="@container">
        <ol className={cn("grid gap-3", steps.length === 4 ? "@lg:grid-cols-2 @4xl:grid-cols-4" : "@2xl:grid-cols-3")}>
          {steps.map(({ title, detail, done, action }, i) => {
            const isNext = i === next
            const label = action && <>{action.icon && <action.icon data-icon="inline-start" aria-hidden="true" />}{action.label}</>
            return (
              <li
                key={title}
                data-slot="setup-step"
                aria-current={isNext ? "step" : undefined}
                className={cn("flex flex-col gap-3 rounded-lg border p-4", done && "@max-lg:py-2.5", isNext && "border-primary-border bg-selected text-selected-foreground")}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold",
                      done && "border-primary bg-primary text-primary-foreground",
                      isNext && "border-current"
                    )}
                  >
                    {done ? <CheckIcon role="img" aria-label={doneLabel} className="size-4" /> : i + 1}
                  </span>
                  <span className="font-medium">{title}</span>
                </div>
                <p className={cn("text-sm", !isNext && "text-muted-foreground", done && "@max-lg:hidden")}>{detail}</p>
                {!done && action && (
                  <Button asChild={action.href != null} type={action.href == null ? "button" : undefined} variant={isNext ? "default" : "outline"} size="lg" className="mt-auto self-end" onClick={action.onClick}>
                    {action.href != null ? <Link href={action.href}>{label}</Link> : label}
                  </Button>
                )}
              </li>
            )
          })}
        </ol>
      </CardContent>
    </Card>
  )
}

export { SetupChecklist, type SetupStep }
