import * as React from "react"
import mark from "@/assets/logo-mark.svg"
import markOnDark from "@/assets/logo-mark-ondark.svg"

import { LanguageToggle } from "@/blocks/language-toggle"
import { ThemeToggle } from "@/blocks/theme-toggle"

import { COMPANY } from "./data.js"

/* s: the shared state (app, screen, lang, theme, ...); send(patch) changes it; t picks the language. */
export const Ctx = React.createContext(null)
export const useMock = () => React.useContext(Ctx)

/* The sample company, or the one just started: its letters are the first of its last two words. */
/* company: the one just started (an empty app); name: a new name saved in the settings. */
export const companyOf = (s) => s.name || s.company ? { name: s.name || s.company, short: (s.name || s.company).split(/\s+/).slice(-2).map((w) => w[0]).join("").toUpperCase() } : COMPANY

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

/* The sandbox this page runs in may block a form from being sent, so the press is handed on as the event the
   blocks listen for. */
export function Handed(props) {
  const hand = (e, form) => { if (form) { e.preventDefault(); form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })) } }
  return (
    <div
      className="contents"
      onClickCapture={(e) => hand(e, e.target.closest('button[type="submit"]')?.form)}
      onKeyDownCapture={(e) => { if (e.key === "Enter" && e.target.tagName === "INPUT") hand(e, e.target.form) }}
      {...props}
    />
  )
}
