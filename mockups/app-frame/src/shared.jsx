import * as React from "react"
import mark from "@/assets/logo-mark.svg"
import markOnDark from "@/assets/logo-mark-ondark.svg"

import { LanguageToggle } from "@/blocks/language-toggle"
import { ThemeToggle } from "@/blocks/theme-toggle"

import { COMPANIES } from "./data.js"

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

/* The companies as the switcher and the choice after sign-in take them. */
export const companiesOf = (t, x) => COMPANIES.map((c) => ({
  ...c, disabled: c.pending,
  detail: c.pending ? t("Waiting for approval", "Chờ duyệt") : `${t(c.sites === 1 ? "1 site" : `${c.sites} sites`, `${c.sites} cơ sở`)}, ${x(c.role)}`,
}))
