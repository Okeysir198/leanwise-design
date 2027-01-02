import * as React from "react"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type LoginCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Above the title: the app's name or logo. Without `aside` it is the only place that says which app this is. */
  logo?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Rendered between the header and the form: an Alert for a failed sign-in. */
  notice?: React.ReactNode
  /** The form — stock Label + Input fields and one full-width primary Button. */
  children: React.ReactNode
  /** The brand side: a panel beside the form from lg, a third of the page, a band above it on a smaller screen. Its name or logo comes first, centred:
      `corner` stands at its right there, so give it the same space on both sides. A HexBoard in it shows from md up. */
  aside?: React.ReactNode
  /** Top right corner: LanguageToggle and ThemeToggle. Rendered twice with `aside` (one is hidden), so no ids in it. */
  corner?: React.ReactNode
  /** Under the form: privacy, terms, contact. */
  footer?: React.ReactNode
}

/* An Alert in the form is centred like the title above it: the icon beside its first line, the rest below. */
const NOTICE = "flex flex-col gap-4 empty:hidden [&_[data-slot=alert]]:justify-center [&_[data-slot=alert]]:text-center [&_[data-slot=alert]:has(>svg)]:grid-cols-[auto_auto] [&_[data-slot=alert]>svg]:row-span-1 [&_[data-slot=alert-description]]:col-span-full [&_[data-slot=alert-description]]:text-balance"

/**
 * The sign-in page, in two shapes on the page's ground with the light honeycomb. Alone: one Card in the
 * middle, the app's name or logo in `logo`. With `aside`: the page splits, and the brand side is the solid brand surface. Title, description, notice and footer are centred like the buttons; field labels stay left. Inputs and buttons stay stock.
 */
function LoginCard({ logo, title, description, notice, children, aside, corner, footer, className, ...props }: LoginCardProps) {
  const links = "text-muted-foreground flex flex-wrap items-center justify-center gap-x-5 text-sm"
  const said = notice ? <div className={NOTICE}>{notice}</div> : null
  const foot = footer == null ? null
    : aside != null ? <footer className="px-5 pb-3 lg:px-6"><div className={cn(links, "mx-auto max-w-sm")}>{footer}</div></footer>
    : <footer className={cn(links, "px-4 pb-3")}>{footer}</footer>
  if (aside != null)
    return (
      <div data-slot="login-card" className={cn("grid min-h-svh w-full grid-rows-[auto_1fr] lg:grid-cols-[minmax(24rem,1fr)_2fr] lg:grid-rows-1", className)} {...props}>
        <div data-slot="login-aside" className={cn("bg-panel text-panel-foreground relative isolate overflow-hidden", corner != null && "max-lg:min-h-17")}>
          {corner != null ? <div className="absolute top-3 right-3 z-10 flex min-h-11 items-center gap-1 lg:hidden">{corner}</div> : null}
          {/* On a phone the drawing is gone, also on its side: the keyboard would cover the form's button. On a low window it gives way, so that the form's button and the sentence stay in view. */}
          <div className="contents [@media(width<64rem)_and_(height<37.5rem)]:[&>*]:gap-2 [@media(width<64rem)_and_(height<37.5rem)]:[&>*]:py-3 [&_[data-slot=hex-board]>svg]:mx-auto max-md:[&_[data-slot=hex-board]]:hidden [@media(width<64rem)_and_(height<37.5rem)]:[&_[data-slot=hex-board]]:hidden [&_[data-slot=hex-board]>svg]:max-h-[max(4rem,calc(100svh-35.5rem))] lg:[&_[data-slot=hex-board]>svg]:max-h-[calc(100svh-24rem)]">{aside}</div>
        </div>
        <div className="bg-background honeycomb flex flex-col">
          {corner != null ? <div className="flex items-center justify-end gap-1 px-8 pt-7.5 pb-4 max-lg:hidden">{corner}</div> : null}
          <div className="flex flex-1 items-center justify-center px-5 py-7 lg:px-6 lg:py-4 [@media(width<64rem)_and_(height<37.5rem)]:py-3">
            <div className="flex w-full max-w-sm flex-col gap-6 [@media(width<64rem)_and_(height<37.5rem)]:gap-3">
              {logo ? <div className="flex justify-center">{logo}</div> : null}
              <div className="flex flex-col gap-1.5 text-center">
                <div className="text-3xl font-semibold tracking-tight">{title}</div>
                {description ? <div className="text-muted-foreground text-base text-balance">{description}</div> : null}
              </div>
              <div className="flex flex-col gap-4">
                {said}
                {children}
              </div>
            </div>
          </div>
          {foot}
        </div>
      </div>
    )
  const card = (
    <Card className="w-full max-w-[26rem] gap-6 [--card-spacing:1.5rem] [@media(width<64rem)_and_(height<37.5rem)]:gap-3">
      <CardHeader className="items-center gap-1.5 text-center">
        {logo ? <div className="mb-4 flex justify-center [@media(width<64rem)_and_(height<37.5rem)]:mb-0">{logo}</div> : null}
        <CardTitle className="text-3xl font-semibold tracking-tight">{title}</CardTitle>
        {description ? <CardDescription className="text-base text-balance">{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {said}
        {children}
      </CardContent>
    </Card>
  )
  const middle = "items-center justify-center p-6 md:p-10"
  const ground = "bg-background honeycomb flex min-h-svh w-full"
  if (corner == null && foot == null)
    return <div data-slot="login-card" className={cn(ground, middle, className)} {...props}>{card}</div>
  return (
    <div data-slot="login-card" className={cn(ground, "flex-col", className)} {...props}>
      {corner != null ? <div className="flex items-center justify-end gap-1 p-2 md:p-4">{corner}</div> : null}
      <div className={cn("flex flex-1", middle)}>{card}</div>
      {foot}
    </div>
  )
}

export { LoginCard }
