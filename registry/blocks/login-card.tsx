import * as React from "react"

import { cn } from "@/lib/utils"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

type LoginCardProps = Omit<React.ComponentProps<"div">, "title"> & {
  /** Brand mark above the title, e.g. <img src="/brand/logo-icon.png" className="size-12" />. */
  logo?: React.ReactNode
  title: React.ReactNode
  description?: React.ReactNode
  /** Rendered between the header and the form: an Alert for a failed sign-in. */
  notice?: React.ReactNode
  /** The form — stock Label + Input fields and one full-width primary Button. */
  children: React.ReactNode
  /** The brand side: a navy panel beside the form from lg, a band above it on a smaller screen. */
  aside?: React.ReactNode
  /** Top right corner: LanguageToggle and ThemeToggle. Rendered twice with `aside` (one is hidden), so no ids in it. */
  corner?: React.ReactNode
  /** Under the form: privacy, terms, contact. */
  footer?: React.ReactNode
}

/**
 * The sign-in page. Alone: a single max-w-sm Card centred on the muted ground (the shadcn
 * login-02 frame without the image column). With `aside`: the page splits, the form stands on
 * the plain ground and the brand panel is navy in both themes. Inputs and buttons stay stock.
 */
function LoginCard({ logo, title, description, notice, children, aside, corner, footer, className, ...props }: LoginCardProps) {
  const foot = footer != null ? <footer className="text-muted-foreground flex flex-wrap items-center justify-center gap-x-5 px-4 pb-3 text-sm">{footer}</footer> : null
  if (aside != null)
    return (
      <div data-slot="login-card" data-split="" className={cn("grid min-h-svh w-full grid-rows-[auto_1fr] lg:grid-cols-[1.1fr_1fr] lg:grid-rows-1", className)} {...props}>
        <div data-slot="login-aside" className="dark bg-brand-900 from-brand-900 to-background text-foreground relative isolate overflow-hidden bg-linear-160 lg:to-80%">
          {corner != null ? <div className="absolute top-2 right-2 z-10 flex items-center gap-1 lg:hidden">{corner}</div> : null}
          {aside}
        </div>
        <div className="bg-background relative flex flex-col">
          {corner != null ? <div className="flex items-center justify-end gap-1 p-4 max-lg:hidden">{corner}</div> : null}
          <div className="flex flex-1 justify-center px-5 py-7 lg:items-center lg:px-6 lg:py-4">
            <div className="flex w-full max-w-sm flex-col gap-6">
              {logo}
              <div className="flex flex-col gap-1.5">
                <div className="text-3xl font-semibold tracking-tight">{title}</div>
                {description ? <div className="text-muted-foreground text-base">{description}</div> : null}
              </div>
              <div className="flex flex-col gap-4">
                {notice}
                {children}
              </div>
            </div>
          </div>
          {foot}
        </div>
      </div>
    )
  const card = (
    <Card className="w-full max-w-sm">
      <CardHeader className="items-center text-center">
        {logo ? <div className="mb-2 flex justify-center">{logo}</div> : null}
        <CardTitle className="text-2xl">{title}</CardTitle>
        {description ? <CardDescription className="text-balance">{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {notice}
        {children}
      </CardContent>
    </Card>
  )
  const middle = "items-center justify-center p-6 md:p-10"
  if (corner == null && foot == null)
    return <div data-slot="login-card" className={cn("bg-muted flex min-h-svh w-full", middle, className)} {...props}>{card}</div>
  return (
    <div data-slot="login-card" className={cn("bg-muted flex min-h-svh w-full flex-col", className)} {...props}>
      {corner != null ? <div className="flex items-center justify-end gap-1 p-2 md:p-4">{corner}</div> : null}
      <div className={cn("flex flex-1", middle)}>{card}</div>
      {foot}
    </div>
  )
}

export { LoginCard }
