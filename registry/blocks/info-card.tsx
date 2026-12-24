import * as React from "react"

import { HexMark, type HexTone } from "./hex-board"
import { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type InfoCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Top left, in the logo's hexagon; a very narrow card leaves it out, so the title keeps its words whole. */
  icon?: React.ReactNode
  /** The hexagon's state. */
  tone?: HexTone | "brand"
  /** Pass a heading (`<h2>`) where the page needs one. */
  title: React.ReactNode
  /** One short line under the title. */
  description?: React.ReactNode
  /** Top right: the state, as one Badge. */
  badge?: React.ReactNode
  /** Bottom left: more information, such as a person or a date. */
  info?: React.ReactNode
  /** Bottom right: the buttons, the first choice last. */
  actions?: React.ReactNode
  /** Bottom left, far from the first choice: the button that deletes, rejects or closes. `info` then stands on a line above. */
  destructive?: React.ReactNode
}

/* `can && <Button/>` is false when it is not there. */
const has = (part: React.ReactNode) => part != null && part !== false

/* One thing with its state and what can be done with it, every part in the same place in every app:
   icon, title and description at the top left, the badge at the top right, `children` in the middle,
   more information at the bottom left and the buttons at the bottom right, a destructive one apart from them. */
function InfoCard({ icon, tone = "brand", title, description, badge, info, actions, destructive, children, className, ...props }: InfoCardProps) {
  return (
    <Card className={className} {...props}>
      <CardHeader>
        <div className="flex min-w-0 items-center gap-3">
          {has(icon) ? <HexMark aria-hidden="true" tone={tone} className="h-11 @max-[17rem]/card-header:hidden">{icon}</HexMark> : null}
          <div className="grid min-w-0 gap-0.5 wrap-anywhere">
            <CardTitle>{title}</CardTitle>
            {has(description) ? <CardDescription>{description}</CardDescription> : null}
          </div>
        </div>
        {has(badge) ? <CardAction>{badge}</CardAction> : null}
      </CardHeader>
      {has(children) ? <CardContent>{children}</CardContent> : null}
      {has(info) || has(actions) || has(destructive) ? (
        <CardFooter className="mt-auto flex-wrap justify-between gap-x-4 gap-y-2 py-3">
          {has(info) ? <div data-slot="info-card-info" className={cn("text-muted-foreground flex min-w-0 items-center gap-1.5 text-sm wrap-anywhere [&>svg]:size-4 [&>svg]:shrink-0", has(destructive) && "basis-full")}>{info}</div> : null}
          {destructive}
          {has(actions) ? <div data-slot="info-card-actions" className="ml-auto flex flex-wrap items-center justify-end gap-2">{actions}</div> : null}
        </CardFooter>
      ) : null}
    </Card>
  )
}

export { InfoCard }
