import * as React from "react"
import { CheckIcon } from "lucide-react"
import mark from "@/assets/logo-mark.svg"
import markOnDark from "@/assets/logo-mark-ondark.svg"

import { LanguageToggle } from "@/blocks/language-toggle"
import { ThemeToggle } from "@/blocks/theme-toggle"

/* s: the shared state (app, screen, lang, theme, ...); send(patch) changes it; t picks the language. */
export const Ctx = React.createContext(null)
export const useMock = () => React.useContext(Ctx)

export function Brand({ name, className = "" }) {
  return (
    <a href="#home" className={`lw-site-brand ${className}`}>
      <img src={mark} alt="" className="is-ink" />
      <img src={markOnDark} alt="" className="is-ondark" />
      <span className="lw-site-brand-name">{name}</span>
    </a>
  )
}

export function Language({ className }) {
  const { s } = useMock()
  const to = s.lang === "vi" ? ["en", "EN", "English"] : ["vi", "VI", "Tiếng Việt"]
  return <LanguageToggle href={`#lang-${to[0]}`} other={to[1]} label={to[2]} hrefLang={to[0]} lang={to[0]} className={className} />
}

export function Theme() {
  const { t } = useMock()
  return (
    <ThemeToggle
      binary
      labels={{ theme: t("Theme", "Giao diện"), light: t("Light", "Sáng"), dark: t("Dark", "Tối"), system: t("System", "Theo thiết bị") }}
      describe={(now, next) => t(`Theme: ${now}. Switch to ${next}`, `Giao diện: ${now}. Chuyển sang ${next}`)}
    />
  )
}

export const Initials = ({ children, className = "" }) => (
  <span aria-hidden="true" className={`bg-secondary text-secondary-foreground flex size-9 shrink-0 items-center justify-center rounded-lg text-xs font-semibold ${className}`}>{children}</span>
)

const sitesOf = (c, t) => t(c.sites === 1 ? "1 site" : `${c.sites} sites`, `${c.sites} cơ sở`)

/* Initials, name, sites and role: one row for the switcher and for the choice after sign-in. */
export function CompanyLine({ company, current }) {
  const { t, x } = useMock()
  return (
    <>
      <Initials>{company.short}</Initials>
      <span className="grid min-w-0 flex-1 text-left leading-tight">
        <span className="truncate font-medium">{company.name}</span>
        <span className="text-muted-foreground truncate text-xs font-normal">{company.pending ? t("Waiting for approval", "Chờ duyệt") : `${sitesOf(company, t)}, ${x(company.role)}`}</span>
      </span>
      {current ? <CheckIcon aria-label={t("Current", "Đang chọn")} className="text-primary size-4" /> : null}
    </>
  )
}
