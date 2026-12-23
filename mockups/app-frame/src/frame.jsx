import * as React from "react"
import { ArrowLeftIcon, ArrowUpIcon, CameraIcon, ChevronRightIcon, ChevronsUpDownIcon, GlobeIcon, LogOutIcon, MenuIcon, MoonIcon, PackageIcon, PlusIcon, SunIcon, TimerIcon, UserIcon, WrenchIcon, XIcon } from "lucide-react"

import { AppShell } from "@/blocks/app-shell"
import { BottomNav } from "@/blocks/bottom-nav"
import { useDisclosureDismiss } from "@/blocks/site-header"
import { HexBoard, HexLegend, HexMark } from "@/blocks/hex-board"
import { StateView } from "@/blocks/state-view"
import { Timeline } from "@/blocks/timeline"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
import { SidebarMenu, SidebarMenuButton, SidebarMenuItem } from "@/components/ui/sidebar"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useIsMobile } from "@/hooks/use-mobile"

import { APPS, cellsOf, COMPANIES, USER } from "./data.js"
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
    <div className="bg-card m-3 rounded-xl p-1">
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
    <header ref={ref} className={`lw-site-header text-foreground ${s.navy ? "dark before:bg-background!" : ""}`}>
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

/* The first thing on the start page: what needs you, and all the work it is part of. */
function Now({ app }) {
  const { s, send, x } = useMock()
  const b = app.board
  const cells = cellsOf(app, s.co, x)
  const count = (tone) => cells.filter((c) => c.tone === tone).length
  const legend = ["done", "wait", "alert"].map((tone) => ({ tone, label: x(b.names[tone]), value: count(tone) }))
  return (
    <section className="dark bg-brand-900 from-brand-900 to-background text-foreground max-md:-mx-4 max-md:-mt-4 grid gap-6 bg-linear-160 p-5 md:rounded-xl md:p-8 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-10">
      <div className="flex flex-col items-start gap-5">
        <h1 className="headline text-3xl leading-[1.12] lg:text-4xl">{x(b.now(count(b.from)))}</h1>
        <Button className="h-10 px-4" onClick={() => send({ page: b.go })}>{x(b.button)}</Button>
        <HexLegend items={legend} className="max-lg:hidden" />
      </div>
      <HexBoard key={`${s.app}/${s.co}`} cells={cells} rows={cells.length < 20 ? 3 : 4} label={`${x(b.title)}: ${legend.map((l) => `${l.label} ${l.value}`).join(", ")}`} caption={x(b.title)} />
      <HexLegend items={legend} className="lg:hidden" />
    </section>
  )
}

const OPENS = ["inspect", "quality"]
const MARK = { ok: "done", warn: "wait", bad: "alert", info: "empty" }
const ICONS = { chat: GlobeIcon, time: TimerIcon, inspect: PackageIcon, vision: WrenchIcon, quality: CameraIcon }

function Rows({ app }) {
  const { send, x } = useMock()
  return (
    <Card>
      <CardHeader><CardTitle className="text-lg">{x(app.list)}</CardTitle></CardHeader>
      <CardContent>
        <ItemGroup className="item-rows">
          {app.rows.map(([Icon, name, meta, tone, status], i) => {
            const I = Icon ?? ICONS[app.id]
            const opens = OPENS.includes(app.id)
            const line = (
              <>
                <HexMark tone={MARK[tone]} className="h-11"><I /></HexMark>
                <ItemContent><ItemTitle className="text-base">{x(name)}</ItemTitle><ItemDescription>{x(meta)}</ItemDescription></ItemContent>
                <ItemActions><Badge className={TONE[tone]}>{x(status)}</Badge>{opens ? <ChevronRightIcon className="text-muted-foreground size-4" /> : null}</ItemActions>
              </>
            )
            return opens
              ? <div key={x(name)} role="listitem"><Item asChild><button type="button" className="hover:bg-row-hover text-left" onClick={() => send({ page: `row-${i}`, screen: "home" })}>{line}</button></Item></div>
              : <Item key={x(name)} role="listitem">{line}</Item>
          })}
        </ItemGroup>
      </CardContent>
    </Card>
  )
}

/* One piece of work: where it stands, what happened, and its figures. */
function Detail({ app, row }) {
  const { t, x } = useMock()
  const [Icon, name, meta, tone, status] = row
  const I = Icon ?? ICONS[app.id]
  const states = { done: t("done", "xong"), now: t("current", "hiện tại"), next: t("to come", "sắp tới"), late: t("late", "trễ") }
  const steps = [
    { title: t("Received", "Đã nhận"), time: "21/12, 08:10" }, { title: t("Checked", "Đã kiểm"), time: "23/12, 09:40" },
    { title: t("Approval", "Phê duyệt"), time: t("Today", "Hôm nay"), state: "now" }, { title: t("Finished", "Hoàn tất"), time: "28/12", state: "next" },
  ]
  const events = [
    { title: t("Sent for approval", "Đã gửi duyệt"), time: "23/12, 10:02", detail: t("Two photos are attached.", "Kèm hai ảnh."), state: "now", icon: <ArrowUpIcon /> },
    { title: t("One value above the limit", "Một giá trị vượt giới hạn"), time: "23/12, 09:31", state: "late" },
    { title: t("Work started", "Bắt đầu kiểm"), time: "23/12, 09:05" },
  ]
  const figures = [[t("Moisture", "Độ ẩm"), t("11.8 %", "11,8 %"), "8–12 %", true], [t("Seat height", "Chiều cao ghế"), "452 mm", "448–452 mm", true], [t("Weight", "Khối lượng"), t("6.42 kg", "6,42 kg"), t("6.00–6.40 kg", "6,00–6,40 kg"), false]]
  return (
    <>
      <div className="flex items-center gap-4">
        <HexMark tone={MARK[tone]} className="h-14"><I /></HexMark>
        <div className="min-w-0 flex-1"><h1 className="headline text-2xl leading-tight md:text-3xl">{x(name)}</h1><p className="text-muted-foreground text-sm">{x(meta)}</p></div>
        <Badge className={TONE[tone]}>{x(status)}</Badge>
      </div>
      <Card><CardContent><Timeline milestones items={steps} stateLabels={states} aria-label={t("Milestones", "Các mốc")} /></CardContent></Card>
      <div className="grid items-start gap-4 md:gap-6 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader><CardTitle className="text-lg">{t("Measured", "Kết quả đo")}</CardTitle></CardHeader>
          <CardContent>
            <Table>
              <TableHeader><TableRow><TableHead>{t("Value", "Chỉ tiêu")}</TableHead><TableHead className="text-right">{t("Result", "Kết quả")}</TableHead><TableHead className="text-right max-md:hidden">{t("Allowed", "Cho phép")}</TableHead><TableHead className="text-right">{t("State", "Trạng thái")}</TableHead></TableRow></TableHeader>
              <TableBody>{figures.map(([what, got, range, ok]) => (
                <TableRow key={what}><TableCell className="font-medium">{what}</TableCell><TableCell className="text-right">{got}</TableCell><TableCell className="text-muted-foreground text-right max-md:hidden">{range}</TableCell><TableCell className="text-right"><Badge className={ok ? TONE.ok : TONE.bad}>{ok ? t("Within", "Đạt") : t("Above", "Vượt")}</Badge></TableCell></TableRow>
              ))}</TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle className="text-lg">{t("History", "Lịch sử")}</CardTitle></CardHeader><CardContent><Timeline items={events} stateLabels={states} aria-label={t("History", "Lịch sử")} /></CardContent></Card>
      </div>
    </>
  )
}

/* The detail page shows a measured piece of work, so only these two apps open one. */
const rowOf = (app, page) => (OPENS.includes(app.id) && page?.startsWith("row-") ? app.rows[page.slice(4)] : null)

/* The way back. A phone shows only the step above. */
function Trail({ app, page }) {
  const { t, x } = useMock()
  const first = app.pages[0]
  const row = rowOf(app, page)
  if (!row) return null
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href={`#${first.id}`} className="inline-flex items-center gap-1 max-md:min-h-11"><ArrowLeftIcon aria-hidden="true" className="size-4 md:hidden" />{x(first.title)}</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator className="max-md:hidden" />
        <BreadcrumbItem className="max-md:hidden"><BreadcrumbPage>{x(row[1])}</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

function Content({ app, page }) {
  const { t, x, send } = useMock()
  const row = rowOf(app, page)
  if (row) return <Detail app={app} row={row} />
  if (page === app.pages[0].id) return <><Now app={app} /><Rows app={app} /></>
  const title = page === "action" ? app.action.label : page === "account" ? ["My account", "Tài khoản của tôi"] : app.pages.find((p) => p.id === page).title
  return (
    <>
      <h1 className="headline text-3xl">{x(title)}</h1>
      <StateView
        state="empty" className="bg-card border"
        title={t("Not part of this mock-up", "Không có trong bản mẫu này")}
        description={t("Look at the start page, or open a row in its list.", "Hãy xem trang đầu, hoặc mở một dòng trong danh sách.")}
        action={<Button variant="outline" onClick={() => send({ page: null })}>{t("Back to the start page", "Về trang đầu")}</Button>}
      />
    </>
  )
}

export function Frame() {
  const { s, send, t, x } = useMock()
  const phone = useIsMobile()
  const app = { ...APPS[s.app], id: s.app }
  const page = s.page && (rowOf(app, s.page) || s.page === "action" || s.page === "account" || app.pages.some((p) => p.id === s.page)) ? s.page : app.pages[0].id
  const tabs = s.tabs ? app.pages.filter((p) => p.tab) : []
  if (phone) {
    return (
      <>
        <AppHeader app={app} page={page} />
        <main className={`bg-muted/40 dark:bg-background flex min-h-[calc(100svh-4rem)] flex-col gap-4 p-4 ${tabs.length ? "pb-[calc(var(--bottom-nav-h)+1rem)]" : ""}`}><Trail app={app} page={page} /><Content app={app} page={page} /></main>
        {tabs.length ? (
          <BottomNav aria-label={t("Daily pages", "Trang dùng hằng ngày")} items={tabs.map((p) => ({ title: x(p.title), href: `#${p.id}`, icon: p.icon, current: p.id === page }))} />
        ) : null}
      </>
    )
  }
  const current = app.pages.find((p) => p.id === page)
  return (
    <AppShell
      tone={s.navy ? "navy" : "default"}
      brand={<><Brand name={app.name} className="px-2 py-2 [--site-brand-h:1.75rem] group-data-[collapsible=icon]:px-0" /><CompanyMenu /></>}
      nav={[{ items: app.pages.map((p) => ({ title: x(p.title), url: `#${p.id}`, icon: p.icon, isActive: p.id === page, badge: p.badge })) }]}
      footer={<SidebarMenu><SidebarMenuItem><UserMenu /></SidebarMenuItem></SidebarMenu>}
      breadcrumb={rowOf(app, page) ? <Trail app={app} page={page} /> : <span className="text-sm font-semibold">{current ? x(current.title) : null}</span>}
      actions={<Button className={CTA} onClick={() => send({ page: "action", screen: "home" })}><app.action.icon />{x(app.action.label)}</Button>}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 md:gap-6"><Content app={app} page={page} /></div>
    </AppShell>
  )
}
