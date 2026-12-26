"use client"

import * as React from "react"
import { GlobeIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type LanguageToggleLinkProps = { href: string; hrefLang?: string; className?: string; children?: React.ReactNode }

/* One link to the other locale: a globe and the code of the language it goes to ("VI" on an
   English page). The accessible name is that code, then `label` (say, the other language's
   own name, in a visually hidden span marked `lang`), so a spoken "click VI" finds it.
   `hrefLang` describes the target. `linkAs` renders the link, so a router's Link can
   take over. A 44px target on a coarse pointer. `compact` drops the globe below 480px, where
   a phone bar needs the room. With `onClick` in place of `href` it is a button, for an app whose
   languages share one address. */
function LanguageToggle({
  href,
  other,
  label,
  hrefLang,
  lang,
  linkAs: Link = "a",
  compact,
  className,
  onClick,
}: {
  other: string
  label: string
  hrefLang?: string
  lang?: string
  linkAs?: React.ElementType<LanguageToggleLinkProps>
  compact?: boolean
  className?: string
} & ({ href: string; onClick?: never } | { href?: never; onClick: () => void })) {
  const globe = compact ? "max-[479.98px]:hidden" : undefined
  const words = (
    <>
      <span className="text-foreground font-semibold">{other}</span>
      <span className="sr-only" lang={lang}>, {label}</span>
    </>
  )
  const look = cn("text-sm pointer-coarse:min-h-11 pointer-coarse:min-w-11", compact && "max-[479.98px]:px-2", className)
  if (href == null)
    return <Button type="button" variant="ghost" size="sm" data-slot="language-toggle" className={look} onClick={onClick}><GlobeIcon aria-hidden="true" className={globe} />{words}</Button>
  return (
    <Button variant="ghost" size="sm" asChild className={look}>
      <Link href={href} hrefLang={hrefLang} data-slot="language-toggle"><GlobeIcon aria-hidden="true" className={globe} />{words}</Link>
    </Button>
  )
}

export { LanguageToggle, type LanguageToggleLinkProps }
