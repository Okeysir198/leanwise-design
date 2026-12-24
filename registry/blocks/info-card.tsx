import * as React from "react"
import { ArrowRightIcon } from "lucide-react"

import { HexMark, type HexTone } from "./hex-board"
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { cn } from "@/lib/utils"

type InfoCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Top left, in the logo's hexagon; a very narrow card leaves it out, so the title keeps its words whole. */
  icon?: React.ReactNode
  /** The hexagon's colour. Leave it calm: the badge already says the state. */
  tone?: HexTone | "brand"
  title: React.ReactNode
  /** The heading level of the title. */
  as?: "h2" | "h3" | "h4" | "div"
  /** Where the whole card leads; no "Open" button then. */
  href?: string
  /** The router's Link; it gets href, className and children. */
  linkAs?: React.ElementType
  /** One short line under the title. */
  description?: React.ReactNode
  /** Top right: the state, as one Badge. */
  badge?: React.ReactNode
  /** Bottom left: more information, such as a person or a date. */
  info?: React.ReactNode
  /** Bottom right: what can be decided here, the first choice last. One or two. */
  actions?: React.ReactNode
}

/* `can && <Button/>` is false when it is not there. */
const has = (part: React.ReactNode) => part != null && part !== false

/* One thing with its state, on one calm surface, every part in the same place in every app: icon, title
   and description at the top left, the badge at the top right, `children` in the middle, more information
   at the bottom left. With `href` the whole card is the link, and an arrow at the bottom right says so
   where no button stands; only `actions` can then hold something else to press. It takes its width from its
   place: a grid, or a width of its own in a flex row. */
function InfoCard({ icon, tone = "brand", title, as: Title = "div", href, linkAs: Link = "a", description, badge, info, actions, children, className, ...props }: InfoCardProps) {
  const foot = has(info) || has(actions) || href != null
  return (
    <Card className={cn("@container/info relative", href != null && "group/info hover:ring-primary/50 hover:bg-row-hover active:bg-row-hover transition-[box-shadow,background-color] has-[a[data-card-link]:focus-visible]:ring-0", className)} {...props}>
      {/* The Card is the container: one between it and the link would hold the link's overlay in older browsers. */}
      <CardHeader className="[container-type:normal]!">
        <div className="flex min-w-0 items-center gap-4">
          {has(icon) ? <HexMark aria-hidden="true" tone={tone} className="h-12 @max-[19rem]/info:hidden">{icon}</HexMark> : null}
          <div className="grid min-w-0 gap-0.5 wrap-anywhere">
            <CardTitle className="text-lg leading-snug">
              <Title>
                {href != null
                  ? <Link href={href} data-card-link="" className="outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring">{title}</Link>
                  : title}
              </Title>
            </CardTitle>
            {has(description) ? <CardDescription>{description}</CardDescription> : null}
          </div>
        </div>
        {has(badge) ? <CardAction className="pl-2">{badge}</CardAction> : null}
      </CardHeader>
      {has(children) ? <div className="px-(--card-spacing)">{children}</div> : null}
      {foot ? (
        <div data-slot="info-card-foot" className="mt-auto flex min-h-8 flex-wrap items-center gap-x-4 gap-y-3 px-(--card-spacing)">
          {has(info) ? <div className="text-muted-foreground flex min-w-0 items-center gap-2 text-sm wrap-anywhere [&>svg]:size-4 [&>svg]:shrink-0">{info}</div> : null}
          {has(actions)
            ? <div className="relative z-10 ml-auto flex flex-wrap items-center justify-end gap-2">{actions}</div>
            : href != null ? <ArrowRightIcon aria-hidden="true" className="text-muted-foreground group-hover/info:text-primary ml-auto size-4 transition-transform group-hover/info:translate-x-0.5 motion-reduce:transition-none" /> : null}
        </div>
      ) : null}
    </Card>
  )
}

export { InfoCard }
