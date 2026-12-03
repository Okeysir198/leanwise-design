"use client"

import * as React from "react"
import { LanguagesIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type LanguageToggleLinkProps = { href: string; hrefLang?: string; className?: string; children?: React.ReactNode }

/* One link to the other locale, shown as "EN / VI": the current code bold in the foreground,
   the other muted. The accessible name is that text, then `label` (say, the other language's
   own name, in a visually hidden span marked `lang`), so a spoken "click VI" finds it.
   `hrefLang` describes the target. `linkAs` renders the link, so a router's Link can
   take over. A 44px target on a coarse pointer. */
function LanguageToggle({
  href,
  current,
  other,
  label,
  hrefLang,
  lang,
  linkAs: Link = "a",
  className,
}: {
  href: string
  current: string
  other: string
  label: string
  hrefLang?: string
  lang?: string
  linkAs?: React.ElementType<LanguageToggleLinkProps>
  className?: string
}) {
  return (
    <Button variant="ghost" size="sm" asChild className={cn("pointer-coarse:min-h-11 pointer-coarse:min-w-11", className)}>
      <Link href={href} hrefLang={hrefLang} data-slot="language-toggle">
        <LanguagesIcon aria-hidden="true" />
        <span>
          <span className="text-foreground font-semibold">{current}</span>
          <span className="text-muted-foreground"> / {other}</span>
        </span>
        <span className="sr-only" lang={lang}>, {label}</span>
      </Link>
    </Button>
  )
}

export { LanguageToggle, type LanguageToggleLinkProps }
