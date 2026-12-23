import * as React from "react"
import { ChevronsUpDownIcon, GlobeIcon, LogOutIcon, MenuIcon, MoonIcon, PlusIcon, SunIcon, UserIcon, XIcon } from "lucide-react"

import { AppShell } from "@/blocks/app-shell"
import { BottomNav } from "@/blocks/bottom-nav"
import { useDisclosureDismiss } from "@/blocks/site-header"
import { StateView } from "@/blocks/state-view"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { useIsMobile } from "@/hooks/use-mobile"

import { APPS, COMPANIES, USER } from "./data.js"
import { Brand, CompanyLine, Language, Theme, useMock } from "./shared.jsx"

const TONE = {
  ok: "bg-success-soft text-success-soft-foreground",
  warn: "bg-warning-soft text-warning-soft-foreground",
  bad: "bg-destructive-soft text-destructive-soft-foreground",
  info: "bg-info-soft text-info-soft-foreground",
}
const CTA = "bg-cta text-cta-foreground hover:bg-cta/90"

/* Open state that the "Menu open" and "Company switcher open" screens can set. */
function useOpen(screen, on = true) {
  const { s, send } = useMock()
  const [open, setOpen] = React.useState(on && s.screen === screen)
  React.useEffect(() => { setOpen(on && s.screen === screen) }, [s.n, s.screen === screen, on])
  const change = (v) => {
    setOpen(v)
    if (!v) send({ screen: "home", from: screen })
  }
  return [open, change]
}

/* Computer: a dropdown at the top of the sidebar. */
function CompanyMenu() {
  const { s, send, t } = useMock()
  const [open, setOpen] = useOpen("switcher")
  const now = COMPANIES.find((c) => c.id === s.co)
  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
          <DropdownMenuTrigger asChild>
            <SidebarMenuButton size="lg" className="border" aria-label={t(`Company: ${now.name}. Switch`, `Công ty: ${now.name}. Chuyển`)}>
              <CompanyLine company={now} />
              <ChevronsUpDownIcon className="text-muted-foreground ml-auto size-4" />
            </SidebarMenuButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-72">
            <DropdownMenuLabel>{t("Your companies", "Công ty của bạn")}</DropdownMenuLabel>
            {COMPANIES.map((c) => (
              <DropdownMenuItem key={c.id} disabled={c.pending} onSelect={() => send({ co: c.id })} className="gap-2 py-2">
                <CompanyLine company={c} current={c.id === s.co} />
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => send({ screen: "newco" })} className="py-2"><PlusIcon />{t("Add a company", "Thêm công ty")}</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}

/* Phone: the same list, unfolding inside the full-screen menu. */
function CompanyRows() {
  const { s, send, t } = useMock()
  const [open, setOpen] = useOpen("switcher")
  const now = COMPANIES.find((c) => c.id === s.co)
  const row = "hover:bg-accent flex min-h-14 w-full items-center gap-3 rounded-lg px-3 py-2 disabled:pointer-events-none disabled:opacity-60"
  return (
    <div className="bg-muted m-3 rounded-xl p-1">
      <button type="button" className={row} aria-expanded={open} onClick={() => setOpen(!open)} aria-label={t(`Company: ${now.name}. Switch`, `Công ty: ${now.name}. Chuyển`)}>
        <CompanyLine company={now} />
        <ChevronsUpDownIcon className="text-muted-foreground size-5" />
      </button>
      {open ? (
        <div className="border-border border-t pt-1">
          {COMPANIES.filter((c) => c.id !== s.co).map((c) => (
            <button key={c.id} type="button" disabled={c.pending} className={row} onClick={() => { send({ co: c.id }); setOpen(false) }}>
              <CompanyLine company={c} />
            </button>
          ))}
          <button type="button" className={row} onClick={() => send({ screen: "newco" })}>
            <span className="flex size-9 items-center justify-center"><PlusIcon className="size-5" /></span>
            <span className="font-medium">{t("Add a company", "Thêm công ty")}</span>
          </button>
        </div>
      ) : null}
    </div>
  )
}

/* One user menu: behind the small picture on a phone, at the foot of the sidebar on a computer. */
function UserMenu({ phone }) {
  const { s, send, t } = useMock()
  const [open, setOpen] = useOpen("menu", !phone)
  const dark = s.theme === "dark"
  return (
    <DropdownMenu open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenuTrigger asChild>
        {phone ? (
          <Button variant="ghost" size="icon" className="size-11 rounded-full" aria-label={t(`Account of ${USER.name}`, `Tài khoản của ${USER.name}`)}>
            <Avatar className="size-8"><AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">{USER.initials}</AvatarFallback></Avatar>
          </Button>
        ) : (
          <SidebarMenuButton size="lg">
            <Avatar className="size-8"><AvatarFallback className="bg-secondary text-secondary-foreground text-xs font-semibold">{USER.initials}</AvatarFallback></Avatar>
            <span className="grid flex-1 text-left leading-tight">
              <span className="truncate font-medium">{USER.name}</span>
              <span className="text-muted-foreground truncate text-xs">{USER.email}</span>
            </span>
            <ChevronsUpDownIcon className="text-muted-foreground ml-auto size-4" />
          </SidebarMenuButton>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" side={phone ? "bottom" : "right"} className="w-60 *:data-[slot=dropdown-menu-item]:min-h-9">
        <DropdownMenuLabel className="font-normal">
          <span className="text-foreground block text-sm font-medium">{USER.name}</span>
          <span className="block truncate">{USER.email}</span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => send({ page: "account", screen: "home" })}><UserIcon />{t("My account", "Tài khoản của tôi")}</DropdownMenuItem>
        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); send({ lang: s.lang === "vi" ? "en" : "vi" }) }}>
          <GlobeIcon />{t("Language", "Ngôn ngữ")}<span className="text-muted-foreground ml-auto">{t("English", "Tiếng Việt")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={(e) => { e.preventDefault(); send({ theme: dark ? "light" : "dark" }) }}>
          {dark ? <MoonIcon /> : <SunIcon />}{t("Dark mode", "Nền tối")}<span className="text-muted-foreground ml-auto">{dark ? t("On", "Bật") : t("Off", "Tắt")}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => send({ screen: "signin" })}><LogOutIcon />{t("Sign out", "Đăng xuất")}</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/* The website's phone header with the app's own parts: same classes (marketing.css), plus a place
   above the pages for the company. */
function AppHeader({ app, page }) {
  const { s, send, t, x } = useMock()
  const ref = React.useRef(null)
  const menu = React.useRef(null)
  useDisclosureDismiss(ref, `${s.app}/${page}`)
  React.useEffect(() => {
    if (menu.current) menu.current.open = s.screen === "menu" || s.screen === "switcher"
  }, [s.n])
  const closed = (e) => { if (!e.currentTarget.open) send({ screen: "home", from: "menu" }) }
  return (
    <header ref={ref} className="lw-site-header">
      <div className="lw-container">
        <Brand name={app.name} />
        <div className="lw-site-actions">
          <Button size="sm" className={`${CTA} min-h-9 px-2.5`} onClick={() => send({ page: "action", screen: "home" })}>{x(app.action.label)}</Button>
          <UserMenu phone />
        </div>
        <details ref={menu} className="lw-site-menu" onToggle={closed}>
          <summary aria-label="Menu">
            <MenuIcon aria-hidden="true" className="lw-site-menu-open" />
            <XIcon aria-hidden="true" className="lw-site-menu-close" />
          </summary>
          <div className="lw-site-menu-panel">
            <CompanyRows />
            <nav aria-label={t("Main", "Chính")} className="pt-0!">
              <ul>
                {app.pages.map((p) => (
                  <li key={p.id}>
                    <a href={`#${p.id}`} className="lw-site-row min-h-14!" aria-current={p.id === page ? "page" : undefined}>
                      <span className="lw-site-link-icon"><p.icon aria-hidden="true" /></span>
                      <span className="lw-site-link-title">{x(p.title)}{p.badge ? <Badge variant="secondary" className="ml-auto">{p.badge}</Badge> : null}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
            <div className="lw-site-menu-footer flex-col items-stretch! gap-0! py-1!">
              <div className="flex min-h-12 items-center justify-between pl-3 text-base">{t("Language", "Ngôn ngữ")}<Language /></div>
              <div className="flex min-h-12 items-center justify-between pl-3 text-base">{t("Dark mode", "Nền tối")}<Theme /></div>
              <Button variant="ghost" className="min-h-12 justify-between px-3 text-base font-normal" onClick={() => send({ screen: "signin" })}>
                {t("Sign out", "Đăng xuất")}<LogOutIcon className="size-4" />
              </Button>
            </div>
          </div>
        </details>
      </div>
    </header>
  )
}

function Content({ app, page }) {
  const { s, t, x, send } = useMock()
  const company = COMPANIES.find((c) => c.id === s.co)
  const first = page === app.pages[0].id
  const title = page === "action" ? app.action.label : page === "account" ? ["My account", "Tài khoản của tôi"] : app.pages.find((p) => p.id === page).title
  const head = (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{x(title)}</h1>
        <p className="text-muted-foreground text-sm">{company.name}</p>
      </div>
      {first && s.app !== "chat" && company.sites > 1 ? (
        <NativeSelect aria-label={t("Site", "Cơ sở")} key={company.id}>
          <NativeSelectOption>{t("All sites", "Tất cả cơ sở")}</NativeSelectOption>
          <NativeSelectOption>{t("Factory 1", "Nhà máy 1")}</NativeSelectOption>
          <NativeSelectOption>{t("Factory 2", "Nhà máy 2")}</NativeSelectOption>
          <NativeSelectOption>{t("Warehouse", "Kho")}</NativeSelectOption>
        </NativeSelect>
      ) : null}
    </div>
  )
  if (!first) {
    return (
      <>
        {head}
        <StateView
          state="empty"
          className="border"
          title={t("Not part of this mock-up", "Không có trong bản mẫu này")}
          description={t("Only the frame around the page matters here.", "Ở đây chỉ xem phần khung quanh trang.")}
          action={<Button variant="outline" onClick={() => send({ page: null })}>{t("Back to the start page", "Về trang đầu")}</Button>}
        />
      </>
    )
  }
  return (
    <>
      {head}
      <div className="grid grid-cols-3 gap-2 md:gap-4">
        {app.stats.map(([value, label]) => (
          <Card key={label[0]} size="sm">
            <CardHeader>
              <CardTitle className="text-2xl! font-semibold tabular-nums">{s.lang === "en" ? value.replace(",", ".") : value}</CardTitle>
              <CardDescription className="text-xs md:text-sm">{x(label)}</CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle>{x(app.list)}</CardTitle></CardHeader>
        <CardContent>
          <ItemGroup className="gap-0!">
            {app.rows.map(([name, meta, tone, status]) => (
              <Item key={x(name)} role="listitem" className="not-first:border-t-border rounded-none px-0">
                <ItemContent><ItemTitle>{x(name)}</ItemTitle><ItemDescription>{x(meta)}</ItemDescription></ItemContent>
                <ItemActions><Badge className={TONE[tone]}>{x(status)}</Badge></ItemActions>
              </Item>
            ))}
          </ItemGroup>
        </CardContent>
      </Card>
    </>
  )
}

export function Frame() {
  const { s, send, t, x } = useMock()
  const phone = useIsMobile()
  const app = APPS[s.app]
  const page = s.page && (s.page === "action" || s.page === "account" || app.pages.some((p) => p.id === s.page)) ? s.page : app.pages[0].id
  const tabs = s.tabs ? app.pages.filter((p) => p.tab) : []
  if (phone) {
    return (
      <>
        <AppHeader app={app} page={page} />
        <main className={`flex flex-col gap-4 p-4 ${tabs.length ? "pb-[calc(var(--bottom-nav-h)+1rem)]" : ""}`}><Content app={app} page={page} /></main>
        {tabs.length ? (
          <BottomNav aria-label={t("Daily pages", "Trang dùng hằng ngày")} items={tabs.map((p) => ({ title: x(p.title), href: `#${p.id}`, icon: p.icon, current: p.id === page }))} />
        ) : null}
      </>
    )
  }
  const current = app.pages.find((p) => p.id === page)
  return (
    <AppShell
      className="[&_header>[data-slot=separator]]:self-center!"
      brand={<><Brand name={app.name} className="px-2 py-2 [--site-brand-h:1.75rem] group-data-[collapsible=icon]:px-0" /><CompanyMenu /></>}
      nav={[{ items: app.pages.map((p) => ({ title: x(p.title), url: `#${p.id}`, icon: p.icon, isActive: p.id === page, badge: p.badge })) }]}
      footer={<SidebarMenu><SidebarMenuItem><UserMenu /></SidebarMenuItem></SidebarMenu>}
      breadcrumb={<span className="text-sm font-medium">{current ? x(current.title) : null}</span>}
      actions={<Button className={CTA} onClick={() => send({ page: "action", screen: "home" })}><app.action.icon />{x(app.action.label)}</Button>}
    >
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-4 pt-2"><Content app={app} page={page} /></div>
    </AppShell>
  )
}
