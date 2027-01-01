import * as React from "react"
import { ArrowUpIcon, CameraIcon, CheckIcon, ChevronRightIcon, EyeIcon, FunnelIcon, GlobeIcon, HouseIcon, LogOutIcon, MoonIcon, PackageIcon, SaveIcon, SunIcon, TimerIcon, Trash2Icon, UserIcon, UserPlusIcon, WrenchIcon, XIcon } from "lucide-react"

import { AppHeader, AppHeaderRow } from "@/blocks/app-header"
import { AppShell } from "@/blocks/app-shell"
import { BottomNav } from "@/blocks/bottom-nav"
import { BottomNavMenu } from "@/blocks/bottom-nav-menu"
import { HexMark } from "@/blocks/hex-board"
import { InfoCard } from "@/blocks/info-card"
import { FeatureCard, HexGauge, Meter, StatCard, StatChange } from "@/blocks/stat-card"
import { OfflineBar } from "@/blocks/notice-bar"
import { StateView } from "@/blocks/state-view"
import { Timeline } from "@/blocks/timeline"
import { UserLabel, UserMenu } from "@/blocks/user-menu"
import { WorkPanel } from "@/blocks/work-panel"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/components/ui/item"
import { useIsMobile } from "@/hooks/use-mobile"

import { APPS, cellsOf, USER } from "./data.js"
import { CompanyPage, People } from "./company.jsx"
import { Brand, companyOf, Language, Theme, useMock } from "./shared.jsx"

const TONE = {
  ok: "bg-success-soft text-success-soft-foreground",
  warn: "bg-warning-soft text-warning-soft-foreground",
  bad: "bg-destructive-soft text-destructive-soft-foreground",
  info: "bg-info-soft text-info-soft-foreground",
}
const CTA = "bg-cta text-cta-foreground hover:bg-cta/90"

/* Open state that the "Menu open" screen can set. */
function useOpen(screen, on = true, then = "home") {
  const { s, send } = useMock()
  const [open, setOpen] = React.useState(on && s.screen === screen)
  React.useEffect(() => { setOpen(on && s.screen === screen) }, [s.n, s.screen === screen, on])
  const change = (v) => {
    setOpen(v)
    if (!v) send({ screen: then, from: screen })
  }
  return [open, change]
}

function Person() {
  const { s, send, t } = useMock()
  const [open, setOpen] = useOpen("menu", true)
  const dark = s.theme === "dark"
  return (
    <UserMenu user={USER} company={companyOf(s)} open={open} onOpenChange={setOpen}>
      <DropdownMenuItem onSelect={() => send({ page: "account", screen: "home" })}><UserIcon />{t("My account", "Tài khoản của tôi")}</DropdownMenuItem>
      <DropdownMenuItem onSelect={(e) => { e.preventDefault(); send({ lang: s.lang === "vi" ? "en" : "vi" }) }}>
        <GlobeIcon />{t("Language", "Ngôn ngữ")}<span className="text-muted-foreground ml-auto">{t("English", "Tiếng Việt")}</span>
      </DropdownMenuItem>
      <DropdownMenuItem onSelect={(e) => { e.preventDefault(); send({ theme: dark ? "light" : "dark" }) }}>
        {dark ? <MoonIcon /> : <SunIcon />}{t("Dark mode", "Nền tối")}<span className="text-muted-foreground ml-auto">{dark ? t("On", "Bật") : t("Off", "Tắt")}</span>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onSelect={() => send({ screen: "signin" })}><LogOutIcon />{t("Sign out", "Đăng xuất")}</DropdownMenuItem>
    </UserMenu>
  )
}

/* What the bar says instead of the brand: the page's title, with the way back before it on a row. */
function place(app, page, t, x) {
  const row = rowOf(app, page)
  if (row) return { title: x(row[1]), back: { href: `#${app.pages[0].id}`, label: x(app.pages[0].title) } }
  if (page === app.pages[0].id) return {}
  return { title: titleOf(app, page, t, x) }
}
const titleOf = (app, page, t, x) =>
  page === "action" ? x(app.action.label)
  : page === "account" ? t("My account", "Tài khoản của tôi")
  : page === "buttons" ? t("Buttons", "Nút bấm")
  : page === "cards" ? t("Cards", "Thẻ")
  : x(app.pages.find((p) => p.id === page).title)

/* The phone's one menu: in the bottom bar where the app has one, else in the header. */
function usePhoneMenu(app, page, pages) {
  const { s, send, t, x } = useMock()
  return {
    account: <a href="#account" className="hover:bg-sidebar-accent/45 flex min-h-13 items-center gap-3 rounded-lg px-3"><UserLabel user={USER} detail={companyOf(s).name} /><ChevronRightIcon aria-hidden="true" className="text-muted-foreground size-4" /></a>,
    items: pages.map((p) => ({ title: x(p.title), href: `#${p.id}`, icon: p.icon, badge: s.company ? undefined : p.badge, current: p.id === page })),
    open: s.screen === "menu",
    onOpenChange: (open) => send(open ? { screen: "menu" } : { screen: "home", from: "menu" }),
    footer: (
      <AppHeaderRow className="gap-1">
        <Button variant="ghost" className="-ml-3 min-h-11 px-3 text-base font-normal" onClick={() => send({ screen: "signin" })}><LogOutIcon className="size-4" />{t("Sign out", "Đăng xuất")}</Button>
        <span className="ml-auto flex items-center"><Language /><Theme /></span>
      </AppHeaderRow>
    ),
  }
}

function PhoneHeader({ app, page, bar }) {
  const { s, send, t, x } = useMock()
  const menu = usePhoneMenu(app, page, app.pages)
  return (
    <AppHeader
      brand={<Brand name={app.name} />} {...place(app, page, t, x)}
      action={rowOf(app, page) ? null : <Button size="sm" className={`${CTA} min-h-9 px-2.5`} onClick={() => send({ page: "action", screen: "home" })}><app.action.icon data-icon="inline-start" className="max-[23rem]:hidden" />{x(app.action.label)}</Button>}
      {...(bar ? null : { ...menu, onOpenChange: (open) => { if (!open) menu.onOpenChange(false) } })}
      navLabel={t("Main", "Chính")} closeKey={`${s.app}/${page}`}
    />
  )
}

function PhoneBar({ app, page, tabs }) {
  const { t, x } = useMock()
  const menu = usePhoneMenu(app, page, app.pages.filter((p) => !tabs.includes(p)))
  return (
    <BottomNav
      aria-label={t("Daily pages", "Trang dùng hằng ngày")} items={tabs.map((p) => ({ title: x(p.short ?? p.title), href: `#${p.id}`, icon: p.icon, current: p.id === page }))}
      menu={<BottomNavMenu {...menu} closeLabel={t("Close", "Đóng")} navLabel={t("More pages", "Trang khác")} />}
    />
  )
}

/* The first thing on the start page: what needs you, and all the work it is part of. */
function Now({ app }) {
  const { s, send, x } = useMock()
  const b = app.board
  const cells = cellsOf(app, x)
  const Go = app.pages.find((p) => p.id === b.go)?.icon
  return (
    <WorkPanel
      key={s.app} className="max-md:-mx-4 max-md:-mt-4 max-md:rounded-none max-md:inset-ring-0 max-md:border-b" cells={cells} rows={cells.length < 20 ? 3 : 4} label={x(b.title)}
      title={<h1 className="headline">{x(b.now(cells.filter((c) => c.tone === b.from).length))}</h1>}
      action={<Button className="h-10 px-4" onClick={() => send({ page: b.go })}>{Go ? <Go data-icon="inline-start" /> : null}{x(b.button)}</Button>}
      states={{ done: x(b.names.done), wait: x(b.names.wait), alert: x(b.names.alert) }}
    />
  )
}

const OPENS = ["inspect", "quality"]
const MARK = { ok: "done", warn: "wait", bad: "alert", info: "empty" }
const ICONS = { chat: GlobeIcon, time: TimerIcon, inspect: PackageIcon, vision: WrenchIcon, quality: CameraIcon }

function Rows({ app }) {
  const { send, x } = useMock()
  return (
    <Card className="max-md:gap-1 max-md:py-3">
      <CardHeader><CardTitle className="text-lg">{x(app.list)}</CardTitle></CardHeader>
      <CardContent>
        <ItemGroup className="item-rows max-md:[&_[data-slot=item]]:py-2! max-md:[@media(height<46rem)]:[&>:nth-child(n+3)]:hidden">
          {app.rows.map(([Icon, name, meta, tone, status], i) => {
            const I = Icon ?? ICONS[app.id]
            const opens = OPENS.includes(app.id)
            const line = (
              <>
                <HexMark tone={MARK[tone]} className="h-9 md:h-11"><I /></HexMark>
                <ItemContent className="min-w-0"><ItemTitle className="max-w-full text-base"><span className="truncate">{x(name)}</span></ItemTitle><ItemDescription className="truncate">{x(meta)}</ItemDescription></ItemContent>
                <ItemActions><Badge className={TONE[tone]}>{x(status)}</Badge>{opens ? <ChevronRightIcon className="text-muted-foreground size-4" /> : null}</ItemActions>
              </>
            )
            return opens
              ? <div key={x(name)} role="listitem"><Item asChild><button type="button" className="hover:bg-row-hover flex-nowrap text-left" onClick={() => send({ page: `row-${i}`, screen: "home" })}>{line}</button></Item></div>
              : <Item key={x(name)} role="listitem" className="flex-nowrap">{line}</Item>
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
        <div className="min-w-0 flex-1"><h1 className="headline text-3xl leading-tight max-md:sr-only">{x(name)}</h1><p className="text-muted-foreground max-md:text-base md:text-sm">{x(meta)}</p></div>
        <Badge className={TONE[tone]}>{x(status)}</Badge>
      </div>
      <Card><CardContent><Timeline milestones items={steps} stateLabels={states} aria-label={t("Milestones", "Các mốc")} /></CardContent></Card>
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.4fr_1fr]">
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

/* The way back, on a computer. A phone has it in the bar. */
function Trail({ app, page }) {
  const { t, x } = useMock()
  const first = app.pages[0]
  const row = rowOf(app, page)
  if (!row) return null
  return (
    <Breadcrumb>
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href={`#${first.id}`}>{x(first.title)}</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator />
        <BreadcrumbItem><BreadcrumbPage>{x(row[1])}</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  )
}

/* The start page of a company that has just begun: two things to do, no made-up numbers. */
function First({ app }) {
  const { send, t, x } = useMock()
  return (
    <StateView
      state="empty" page icon={<app.action.icon />} title={<h1 className="headline text-2xl">{t("Ready to start", "Đã sẵn sàng")}</h1>}
      action={
        <div className="flex flex-wrap justify-center gap-2">
          <Button className="h-10 px-4" onClick={() => send({ page: "action" })}><app.action.icon data-icon="inline-start" />{x(app.action.label)}</Button>
          <Button variant="outline" className="h-10 px-4" onClick={() => send({ page: "people" })}><UserPlusIcon data-icon="inline-start" />{t("Invite colleagues", "Mời đồng nghiệp")}</Button>
        </div>
      }
    />
  )
}

/* Every kind of button with what it is for, in the order of its weight. */
function Buttons({ app }) {
  const { t, x } = useMock()
  const kinds = [
    [t("Main action of the page, once", "Việc chính của trang, chỉ một nút"), <Button className={CTA}><app.action.icon data-icon="inline-start" />{x(app.action.label)}</Button>],
    [t("First choice", "Lựa chọn thứ nhất"), <Button className="h-10 px-4"><SaveIcon data-icon="inline-start" />{t("Save", "Lưu")}</Button>],
    [t("Second choice, beside the first", "Lựa chọn thứ hai, cạnh nút thứ nhất"), <Button variant="outline" className="h-10 px-4"><UserPlusIcon data-icon="inline-start" />{t("Invite colleagues", "Mời đồng nghiệp")}</Button>],
    [t("Small tool in a list or table", "Công cụ nhỏ trong danh sách hoặc bảng"), <Button variant="secondary" className="h-10 px-4"><FunnelIcon data-icon="inline-start" />{t("Filter", "Lọc")}</Button>],
    [t("Least important", "Ít quan trọng nhất"), <Button variant="ghost" className="h-10 px-4">{t("Cancel", "Hủy")}</Button>],
    [t("Delete, remove, reject", "Xóa, gỡ, từ chối"), <Button variant="destructive" className="h-10 px-4"><Trash2Icon data-icon="inline-start" />{t("Delete", "Xóa")}</Button>],
  ]
  return (
    <>
      <h1 className="headline text-3xl max-md:sr-only">{t("Buttons", "Nút bấm")}</h1>
      <Card><CardContent><ItemGroup className="item-rows">
        {kinds.map(([name, button]) => <Item key={name} role="listitem" className="px-0"><ItemContent><ItemTitle className="text-base">{name}</ItemTitle></ItemContent><ItemActions>{button}</ItemActions></Item>)}
      </ItemGroup></CardContent></Card>
      <Card>
        <CardHeader><CardTitle className="text-lg">{t("Where they stand", "Vị trí")}</CardTitle><CardDescription>{t("First choice at the right, delete far from it at the left.", "Nút chính bên phải, nút xóa tách riêng bên trái.")}</CardDescription></CardHeader>
        <CardFooter className="flex-wrap gap-2 py-3">
          <Button variant="destructive" className="mr-auto"><Trash2Icon data-icon="inline-start" />{t("Delete", "Xóa")}</Button>
          <Button variant="outline">{t("Cancel", "Hủy")}</Button>
          <Button><SaveIcon data-icon="inline-start" />{t("Save", "Lưu")}</Button>
        </CardFooter>
      </Card>
    </>
  )
}

/* The app's own rows as cards: every part in its place. */
function Cards({ app }) {
  const { t, x } = useMock()
  return (
    <>
      <h1 className="headline text-3xl max-md:sr-only">{t("Cards", "Thẻ")}</h1>
      <div className="grid gap-4 lg:grid-cols-2">
        {app.rows.map(([Icon, name, meta, tone, status], i) => {
          const I = Icon ?? ICONS[app.id]
          const waits = tone === "warn" && OPENS.includes(app.id)
          const who = [["TB", "Trần Quốc Bảo"], ["MC", "Lê Minh Châu"]][i % 2]
          return (
            <InfoCard
              key={x(name)} as="h2" icon={<I />} title={x(name)} description={x(meta)} href={OPENS.includes(app.id) ? `#row-${i}` : undefined}
              badge={<Badge className={TONE[tone]}>{x(status)}</Badge>}
              info={<><Avatar className="size-6"><AvatarFallback className="bg-secondary text-secondary-foreground text-[0.625rem] font-semibold">{who[0]}</AvatarFallback></Avatar>{who[1]}</>}
              actions={waits ? <><Button variant="ghost" className="text-destructive"><XIcon data-icon="inline-start" />{t("Reject", "Từ chối")}</Button><Button><CheckIcon data-icon="inline-start" />{t("Approve", "Duyệt")}</Button></> : null}
            />
          )
        })}
      </div>
    </>
  )
}

/* The report: the number that matters most on the one filled card, four more, and where they come from. */
function Report({ app }) {
  const { t, x } = useMock()
  const { share: [part, name, of], stats, head, rows } = app.report
  const I = ICONS[app.id]
  return (
    <>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4">
        <h1 className="headline text-3xl max-md:sr-only">{t("Reports", "Báo cáo")}</h1>
        <p className="text-muted-foreground text-sm">{t("This week, compared with last week", "Tuần này, so với tuần trước")}</p>
      </div>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-[1.15fr_1fr_1fr]">
        <FeatureCard className="col-span-2 gap-3 max-md:flex-row max-md:justify-start max-md:gap-5 max-md:py-4 max-md:text-left md:py-7 xl:col-span-1 xl:row-span-2">
          <HexGauge key={app.id} value={part} label={`${x(name)}: ${part}%`} className="max-md:w-30 xl:w-64"><span className="text-3xl md:text-5xl font-semibold tracking-tight tabular-nums xl:text-6xl">{part}%</span></HexGauge>
          <div><p className="text-xl font-semibold">{x(name)}</p><p className="text-base">{x(of)}</p></div>
        </FeatureCard>
        {stats.map(([Icon, label, value, unit, change, direction, tone, trend]) => (
          <StatCard key={x(label)} label={x(label)} value={t(value.replace(/[.,]/, (c) => (c === "," ? "." : ",")), value)} unit={x(unit)} icon={<Icon />} trend={trend} change={{ children: x(change), direction, tone }} />
        ))}
      </div>
      <Card>
        <CardHeader><CardTitle className="text-lg">{x(head[0])}</CardTitle></CardHeader>
        <CardContent className="px-0">
          <Table>
            <TableHeader><TableRow><TableHead>{x(head[1])}</TableHead><TableHead className="text-right max-md:hidden">{x(head[2])}</TableHead><TableHead className="md:pl-10">{x(head[3])}</TableHead><TableHead className="pl-8 max-md:hidden">{t("Change", "Thay đổi")}</TableHead></TableRow></TableHeader>
            <TableBody>
              {rows.map(([label, count, rate, change, direction, tone]) => (
                <TableRow key={x(label)}>
                  <TableCell className="h-15">
                    <span className="flex items-center gap-3">
                      <HexMark aria-hidden="true" tone={tone === "bad" ? "alert" : "brand"}><I /></HexMark>
                      <span className="grid"><span className="text-base font-medium">{x(label)}</span><span className="text-muted-foreground text-xs md:hidden">{x(head[2])}: {count}</span></span>
                    </span>
                  </TableCell>
                  <TableCell className="text-right text-base max-md:hidden">{count}</TableCell>
                  <TableCell className="w-2/5 max-md:pr-(--card-spacing) md:pl-10"><Meter value={rate} tone={tone} /></TableCell>
                  <TableCell className="pl-8 max-md:hidden"><StatChange direction={direction} tone={tone}>{direction === "same" ? t("No change", "Không đổi") : t(`${change[0]} points`, `${change[1]} điểm`)}</StatChange></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  )
}

function Content({ app, page }) {
  const { s, t, x, send } = useMock()
  const row = rowOf(app, page)
  if (row) return <Detail app={app} row={row} />
  if (page === app.pages[0].id) return s.company ? <First app={app} /> : <><Now app={app} /><Rows app={app} /></>
  if (page === "people") return <People key={`${s.company}/${s.n}`} app={app} />
  if (page === "settings") return <CompanyPage key={`${s.company}/${s.n}`} />
  if (page === "buttons") return <Buttons app={app} />
  if (page === "cards") return <Cards app={app} />
  if (page === "reports" && !s.company) return <Report app={app} />
  return (
    <>
      <h1 className="headline text-3xl max-md:sr-only">{titleOf(app, page, t, x)}</h1>
      <StateView
        state="empty" page
        title={t("Not in this mock-up", "Chưa có trong bản mẫu")}
        action={<Button variant="outline" onClick={() => send({ page: null })}><HouseIcon data-icon="inline-start" />{t("Go to start", "Về trang đầu")}</Button>}
      />
    </>
  )
}

export function Frame() {
  const { s, send, t, x } = useMock()
  const phone = useIsMobile()
  const app = { ...APPS[s.app], id: s.app }
  const asked = s.page ?? (["reports", "people", "settings", "buttons", "cards"].includes(s.screen) ? s.screen : null)
  const page = asked && (rowOf(app, asked) || asked === "action" || ["buttons", "cards"].includes(asked) || asked === "account" || app.pages.some((p) => p.id === asked)) ? asked : app.pages[0].id
  const tabs = s.tabs ? app.pages.filter((p) => p.tab).slice(0, 4) : []
  const offline = t("No connection. Your work is kept on this device.", "Mất kết nối. Dữ liệu vẫn lưu trên máy này.")
  if (phone) {
    return (
      <>
        <PhoneHeader app={app} page={page} bar={tabs.length > 0} />
        <OfflineBar>{offline}</OfflineBar>
        <main className={`flex min-h-[calc(100svh-3.5rem-1px)] flex-col gap-3 px-4 pt-4 ${tabs.length ? "pb-[calc(var(--bottom-nav-h)+0.75rem)]" : "pb-4"}`}><Content app={app} page={page} /></main>
        {tabs.length ? (
          <PhoneBar app={app} page={page} tabs={tabs} />
        ) : null}
      </>
    )
  }
  const current = app.pages.find((p) => p.id === page)
  return (
    <AppShell
      brand={<Brand name={app.name} className="px-2 py-2 [--site-brand-h:1.75rem]" />}
      nav={[{ items: app.pages.map((p) => ({ title: x(p.title), url: `#${p.id}`, icon: p.icon, isActive: p.id === page, badge: s.company ? undefined : p.badge })) }]}
      footer={<Person />}
      notice={<OfflineBar>{offline}</OfflineBar>}
      toggleLabel={t("Fold or open the menu", "Thu gọn hoặc mở menu")}
      breadcrumb={rowOf(app, page) ? <Trail app={app} page={page} /> : <span className="text-sm font-semibold">{current ? x(current.title) : ["buttons", "cards"].includes(page) ? titleOf(app, page, t, x) : null}</span>}
      actions={<Button className={CTA} onClick={() => send({ page: "action", screen: "home" })}><app.action.icon data-icon="inline-start" />{x(app.action.label)}</Button>}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 md:gap-6"><Content app={app} page={page} /></div>
    </AppShell>
  )
}
