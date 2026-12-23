import * as React from "react"
import { createRoot } from "react-dom/client"
import { useTheme } from "@leanwise/design/hooks"

import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

import { Auth, isAuth } from "./auth.jsx"
import { APPS, SCREENS, USER } from "./data.js"
import { Frame } from "./frame.jsx"
import { Site } from "./site.jsx"
import { Ctx } from "./shared.jsx"

const root = document.documentElement
const dark = () => root.dataset.theme === "dark" || (root.dataset.theme !== "light" && matchMedia("(prefers-color-scheme: dark)").matches)
const START = { app: "inspect", screen: "home", lang: "vi", theme: "light", tabs: false, navy: true, archivo: true, co: "minh", page: null, email: USER.email, after: "choose", n: 0 }

/* A patch with `from` counts only while that screen is still shown: a menu that closes because
   another screen was picked must not undo the pick. */
const apply = (old, { from, ...p }) =>
  (from && old.screen !== from) || Object.keys(p).every((k) => old[k] === p[k]) ? old : { ...old, ...p }

/* A sandboxed frame may refuse cookies; the stock sidebar writes one. */
try { void document.cookie } catch { Object.defineProperty(document, "cookie", { value: "", writable: true }) }

/* ---- one app, inside a frame ---- */
function App() {
  const framed = window.parent !== window
  const [s, setS] = React.useState(framed ? null : START)
  React.useEffect(() => {
    if (!framed) return
    const on = (e) => { if (e.source === window.parent && e.data?.state) setS(e.data.state) }
    window.addEventListener("message", on)
    window.parent.postMessage({ ready: true }, "*")
    return () => window.removeEventListener("message", on)
  }, [framed])
  const send = React.useCallback((patch) => {
    if (framed) window.parent.postMessage({ patch }, "*")
    else setS((old) => apply(old, patch))
  }, [framed])
  return s ? <Shown s={s} send={send} /> : null
}

function Shown({ s, send }) {
  const { setMode } = useTheme()
  /* Only a press in this frame goes up, never the echo of the theme that came down. */
  const down = React.useRef(false)
  React.useEffect(() => { down.current = true; setMode(s.theme); down.current = false }, [s.theme, setMode])
  React.useEffect(() => { root.lang = s.lang }, [s.lang])
  React.useEffect(() => { root.style.setProperty("--headline", s.archivo ? "" : "var(--font-sans)") }, [s.archivo])
  React.useEffect(() => { window.scrollTo(0, 0) }, [s.app, s.screen, s.page])
  React.useEffect(() => {
    const on = (e) => { if (!down.current) send({ theme: e.detail.resolved }) }
    window.addEventListener("lw-theme-change", on)
    return () => window.removeEventListener("lw-theme-change", on)
  }, [send])
  const t = (en, vi) => (s.lang === "vi" ? vi : en)
  const x = (v) => (Array.isArray(v) ? t(...v) : v)
  /* Links are pages of the mock-up, not addresses. A language link leaves the menu open. */
  const link = (e) => {
    const to = e.target.closest?.("a")?.getAttribute("href")
    if (!to?.startsWith("#")) return
    e.preventDefault()
    if (to.startsWith("#lang-")) { e.stopPropagation(); send({ lang: to.slice(6) }) }
    else if (!isAuth(s.screen) && s.screen !== "site") send({ page: to.slice(1), screen: "home" })
  }
  return (
    <Ctx.Provider value={{ s, send, t, x }}>
      <div onClickCapture={link}>{s.screen === "site" ? <Site /> : isAuth(s.screen) ? <Auth /> : <Frame key={s.app} />}</div>
    </Ctx.Provider>
  )
}

/* ---- the page around the frames ---- */
const PHONE = [390, 844]
const DESK = 1280

function Stage() {
  const [s, setS] = React.useState(() => ({ ...START, theme: dark() ? "dark" : "light", ...window.claude?.hot?.data }))
  const [device, setDevice] = React.useState(innerWidth >= 1100 ? "both" : "phone")
  const [size, setSize] = React.useState([innerWidth, innerHeight])
  const frames = React.useRef(new Set())
  const area = React.useRef(null)
  const latest = React.useRef(s)
  latest.current = s

  React.useEffect(() => {
    root.classList.toggle("dark", s.theme === "dark")
    root.style.colorScheme = s.theme
    for (const f of frames.current) f.contentWindow?.postMessage({ state: s }, "*")
  }, [s])
  React.useEffect(() => {
    const on = (e) => {
      if (![...frames.current].some((f) => f.contentWindow === e.source)) return
      if (e.data?.ready) e.source.postMessage({ state: latest.current }, "*")
      const p = e.data?.patch
      if (p) setS((old) => apply(old, p))
    }
    window.addEventListener("message", on)
    window.claude?.hot?.snapshot?.(() => latest.current)
    const fit = new ResizeObserver(() => setSize([area.current.clientWidth, innerHeight]))
    fit.observe(area.current)
    return () => { window.removeEventListener("message", on); fit.disconnect() }
  }, [])

  const pick = (patch) => setS((old) => ({ ...old, after: "choose", ...patch, n: old.n + 1 }))
  const hold = React.useCallback((el) => { if (!el) return; frames.current.add(el); return () => frames.current.delete(el) }, [])
  const hint = SCREENS.flatMap(([, list]) => list).find(([id]) => id === s.screen)?.[2]
  const canTab = APPS[s.app].pages.some((p) => p.tab)

  const [wide, high] = size
  const small = wide < 440
  const room = Math.max(560, high - 210)
  const ps = small ? 1 : Math.min(1, room / PHONE[1])
  const phone = small ? [wide, room] : PHONE
  const left = device === "both" ? wide - PHONE[0] * ps - 32 : wide
  const ds = Math.min(1, Math.max(0.45, left / DESK))
  const deskHigh = Math.min(room / ds, 900)
  const box = (w, h, k, name) => (
    <div className="border-input bg-background shrink-0 overflow-hidden rounded-xl border shadow-md" style={{ width: w * k + 2, height: h * k + 2 }}>
      <iframe ref={hold} src="app.html" title={name} style={{ width: w, height: h, transform: `scale(${k})`, transformOrigin: "0 0", border: 0, display: "block" }} />
    </div>
  )
  const group = (value, onChange, label, items) => (
    <ToggleGroup type="single" variant="outline" spacing={0} value={value} onValueChange={(v) => v && onChange(v)} aria-label={label}>
      {items.map(([id, name]) => <ToggleGroupItem key={id} value={id} className="pointer-coarse:min-h-11">{name}</ToggleGroupItem>)}
    </ToggleGroup>
  )
  return (
    <div className="mx-auto flex max-w-[1760px] flex-col gap-3 p-3 md:p-5">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <h1 className="mr-auto text-lg font-semibold tracking-tight">App frame and sign-in</h1>
        {group(s.app, (app) => pick({ app, page: null, tabs: app === "time" }), "App", Object.entries(APPS).map(([id, a]) => [id, a.name.replace("LeanWise ", "")]))}
        <div className="flex flex-wrap gap-2">
          {group(device, setDevice, "Device", [["phone", "Phone"], ["desk", "Computer"], ...(wide >= 860 ? [["both", "Both"]] : [])])}
          {group(s.lang, (lang) => setS((o) => ({ ...o, lang })), "Language", [["vi", "VI"], ["en", "EN"]])}
          {group(s.theme, (theme) => setS((o) => ({ ...o, theme })), "Theme", [["light", "Light"], ["dark", "Dark"]])}
        </div>
      </header>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Label htmlFor="screen" className="lg:hidden">Screen</Label>
        <NativeSelect id="screen" value={s.screen} onChange={(e) => pick({ screen: e.target.value, page: null })} className="lg:hidden [&_select]:pointer-coarse:h-11">
          {SCREENS.map(([name, list]) => (
            <NativeSelectOptGroup key={name} label={name}>{list.map(([id, title]) => <NativeSelectOption key={id} value={id}>{title}</NativeSelectOption>)}</NativeSelectOptGroup>
          ))}
        </NativeSelect>
        <Label className={canTab ? "min-h-8" : "text-muted-foreground min-h-8"}>
          <Switch checked={canTab && s.tabs} disabled={!canTab} onCheckedChange={(tabs) => pick({ tabs, screen: "home" })} />
          Bottom tabs on the phone (Time and Inspect)
        </Label>
        {[["navy", "Navy frame"], ["archivo", "New headline face"]].map(([k, name]) => (
          <Label key={k} className="min-h-8"><Switch checked={s[k]} onCheckedChange={(v) => setS((o) => ({ ...o, [k]: v }))} />{name}</Label>
        ))}
        <p className="text-muted-foreground text-sm">{hint}</p>
      </div>
      <div className="flex gap-5">
        <nav aria-label="Screens" className="hidden w-48 shrink-0 flex-col gap-3 lg:flex">
          {SCREENS.map(([name, list]) => (
            <div key={name}>
              <h2 className="px-2 pb-1 text-sm font-semibold">{name}</h2>
              {list.map(([id, title]) => (
                <button key={id} type="button" aria-current={s.screen === id || undefined} onClick={() => pick({ screen: id, page: null })}
                  className="hover:bg-row-hover aria-[current]:bg-selected aria-[current]:text-selected-foreground block w-full rounded-md px-2 py-1 text-left text-sm aria-[current]:font-medium">{title}</button>
              ))}
            </div>
          ))}
        </nav>
        <div ref={area} className="min-w-0 flex-1">
          <div className="flex items-start justify-center-safe gap-7 overflow-x-auto">
            {device !== "phone" ? box(DESK, deskHigh, ds, "Computer, 1280 pixels") : null}
            {device !== "desk" ? box(phone[0] - (small ? 2 : 0), phone[1], ps, "Phone, 390 pixels") : null}
          </div>
          <p className="text-muted-foreground pt-3 text-center text-sm">All companies, people and numbers are made up.</p>
        </div>
      </div>
    </div>
  )
}

createRoot(document.getElementById("root")).render(root.dataset.role === "stage" ? <Stage /> : <App />)
