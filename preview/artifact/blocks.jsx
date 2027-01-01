//@ PasswordInput | Blocks | 140
mount(<div className="flex max-w-sm flex-col gap-2"><Label htmlFor="pw">Password</Label><PasswordInput id="pw" defaultValue="correct horse" /></div>);
//@ CodeInput | Blocks | 240 | 1000
function Codes() { const [code, setCode] = React.useState("481"); return <div className="flex flex-wrap items-start gap-10"><CodeInput value={code} onChange={setCode} label="Code, half typed" /><CodeInput value="481205" onChange={() => {}} label="Code, complete" /><CodeInput value="481205" onChange={() => {}} invalid label="Code, not right" /></div>; }
mount(<Codes />);
//@ AppHeader | Blocks | 160
const ITEMS = [{ title: "Home", href: "#home", icon: HomeIcon, current: true }, { title: "Inspections", href: "#inspections", icon: FileTextIcon, badge: 4 }, { title: "People", href: "#people", icon: UsersIcon }];
mount(<div className="w-[390px] max-w-full overflow-hidden rounded-xl border"><AppHeader brand={<a href="#home" className="font-semibold">LeanWise Inspect</a>} action={<Button size="sm" className="bg-cta text-cta-foreground hover:bg-cta/90"><PlusIcon data-icon="inline-start" />New inspection</Button>} account={<div className="flex items-center gap-3"><UserLabel user={{ name: "Lan Nguyen", initials: "LN", email: "lan@example.com" }} detail="Minh Hoa Furniture" /></div>} items={ITEMS} footer={<AppHeaderRow>Sign out</AppHeaderRow>} /></div>);
//@ UserMenu | Blocks | 345 | 900
mount(<div className="overflow-hidden rounded-xl border [transform:translateZ(0)] [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full" style={{ height: 290 }}><SidebarProvider style={{ height: 288 }}><Sidebar><SidebarContent /><SidebarFooter><UserMenu open user={{ name: "Lan Nguyen", initials: "LN", email: "lan@example.com" }} company={{ name: "Minh Hoa Furniture", short: "MH" }}><DropdownMenuItem>Settings</DropdownMenuItem><DropdownMenuItem>Sign out</DropdownMenuItem></UserMenu></SidebarFooter></Sidebar></SidebarProvider></div>);
//@ CompanyLabel | Blocks | 150
mount(<div className="flex max-w-sm flex-col gap-4"><CompanyLabel company={{ name: "Minh Hoa Furniture", short: "MH" }} /><CompanyLabel company={{ name: "Viet Duc Tools", short: "VD", detail: "Plant 2" }} /></div>);
//@ PeopleList | Blocks | 330 | 900
const PEOPLE = [{ id: "1", name: "Lan Nguyen", initials: "LN", email: "lan@example.com", role: "admin", you: true }, { id: "2", name: "Bao Tran", initials: "BT", email: "bao@example.com", role: "member" }, { id: "3", email: "dung@example.com", role: "member", waiting: true }];
const ROLES = [{ id: "admin", label: "Admin", may: "People and settings of the company." }, { id: "member", label: "Member", may: "The daily work in the app." }];
mount(<PeopleList title={<h2 className="text-2xl font-semibold tracking-tight">People</h2>} people={PEOPLE} roles={ROLES} onInvite={() => {}} onRoleChange={() => {}} onRemove={() => {}} onWithdraw={() => {}} />);
//@ CompanySettings | Blocks | 530 | 720
mount(<div className="flex flex-col gap-4"><CompanySettings company={{ name: "Minh Hoa Furniture", taxCode: "0312345678", customerNo: "LW-00184" }} onSave={() => {}} /><CloseAccount name="Minh Hoa Furniture" onClose={() => {}} /></div>);
//@ WorkPanel | Blocks | 380 | 1200
const CELLS = Array.from({ length: 40 }, (_, i) => ({ tone: i === 9 || i === 21 ? "alert" : i > 35 ? "wait" : "done", label: `Lot ${2380 + i}` }));
mount(<WorkPanel title={<h2>4 inspections wait for your approval</h2>} action={<Button><BadgeCheckIcon data-icon="inline-start" aria-hidden="true" />Open approvals</Button>} cells={CELLS} states={{ done: "Passed", wait: "Waiting", alert: "Failed" }} label="Lots this week" />);
//@ SectionNav | Blocks | 190
mount(<div className="w-56"><SectionNav aria-label="Settings sections" items={[{ title: "General", href: "#general", current: true }, { title: "Members", href: "#members" }, { title: "Billing", href: "#billing" }, { title: "Security", href: "#security" }]} /></div>);
//@ StateView | Blocks | 260 | 1000
mount(<div className="grid grid-cols-3 gap-4"><StateView className="border border-dashed" state="loading" description="Fetching the latest answers." /><StateView className="border border-dashed" state="empty" title="No answers yet" description="Ask a question to see it here." action={<Button><MessageSquareIcon data-icon="inline-start" aria-hidden="true" />Ask a question</Button>} /><StateView className="border border-dashed" state="error" description="The search index is unreachable." onRetry={() => {}} /></div>);
//@ FileUpload | Blocks | 420
const FILES = [new File([new Uint8Array(2516582)], "master-services-agreement.pdf"), new File([new Uint8Array(880640)], "handbook.docx")];
mount(<FileUpload value={FILES} onValueChange={() => {}} multiple progress={[64]} hint="PDF or DOCX, up to 25 MB" />);
//@ BottomNav | Blocks | 100 | 800
const S = [{ title: "Customers", href: "#customers", icon: UsersIcon, current: true }, { title: "Ask", href: "#ask", icon: MessageSquareIcon }, { title: "Sources", href: "#sources", icon: DatabaseIcon }, { title: "Settings", href: "#settings", icon: SettingsIcon }];
mount(<BottomNav row aria-label="Sections" items={S} />);
//@ BottomNavMenu | Blocks | 160
const S = [{ title: "Customers", href: "#customers", icon: UsersIcon, current: true }, { title: "Ask", href: "#ask", icon: MessageSquareIcon }, { title: "Sources", href: "#sources", icon: DatabaseIcon }];
mount(<BottomNav row aria-label="Sections" items={S} menu={<BottomNavMenu items={[{ title: "People", href: "#people", icon: UsersIcon }, { title: "Settings", href: "#settings", icon: SettingsIcon }]} account={<UserLabel user={{ name: "Lan Nguyen", initials: "LN", email: "lan@example.com" }} />} />} />);
//@ NoticeBar | Blocks | 160
mount(<div className="flex flex-col gap-3"><NoticeBar>No connection. Your work is kept on this device.</NoticeBar><NoticeBar tone="info" action={<a href="#sync" className="underline underline-offset-4">Send now</a>}>3 records wait to be sent</NoticeBar><NoticeBar tone="destructive">This account closes on 31 January</NoticeBar></div>);
//@ TabsRow | Blocks | 150
const TABS = ["Company", "People", "Calendars", "Devices", "Connections"];
mount(<div className="w-80 max-w-full"><Tabs defaultValue="Devices"><TabsRow aria-label="Settings">{TABS.map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsRow>{TABS.map((t) => <TabsContent key={t} value={t}>{t}</TabsContent>)}</Tabs></div>);
//@ SortMenu | Blocks | 260
const SORTED = [{ key: "name", label: "Name" }, { key: "sent", label: "Sent" }, { key: "status", label: "Status" }];
function SortedList() {
  const [sort, setSort] = React.useState({ key: "sent", dir: "desc" });
  return <div className="w-80 max-w-full"><SortMenu columns={SORTED} sort={sort} onSort={setSort} /></div>;
}
mount(<SortedList />);
//@ SaveBar | Blocks | 380
mount(<div className="flex flex-col gap-8"><form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}><Field><FieldLabel htmlFor="org">Business name</FieldLabel><Input id="org" defaultValue="Acme Dental" /></Field><SaveBar changed onUndo={() => {}} /></form><form onSubmit={(e) => e.preventDefault()}><SaveBar changed error="Not saved: another person changed the name. Load the page again to see it." onUndo={() => {}} /></form></div>);
//@ SetupChecklist | Blocks | 340 | 900
mount(<SetupChecklist title="Get started in 3 steps" steps={[{ title: "Add your website", detail: "The assistant reads its pages to learn.", done: true }, { title: "Try the assistant", detail: "Ask what a customer would, and correct it.", action: { label: "Ask", href: "#ask", icon: MessageSquareIcon } }, { title: "Install it", detail: "Paste one line of code.", action: { label: "Get the code", href: "#install", icon: CopyIcon } }]} />);
//@ ThemeToggle | Blocks | 100
mount(<div className="flex items-center gap-3"><ThemeToggle /><ThemeToggle binary /></div>);
//@ ThemeMenu | Blocks | 200
mount(<DropdownMenu open modal={false}><DropdownMenuTrigger asChild><Button variant="outline">Lan Nguyen</Button></DropdownMenuTrigger><DropdownMenuContent align="start" className="w-60"><ThemeMenu /><DropdownMenuItem>Sign out</DropdownMenuItem></DropdownMenuContent></DropdownMenu>);
//@ LanguageToggle | Blocks | 80
mount(<LanguageToggle href="#vi" other="VI" label="Tiếng Việt" hrefLang="vi" lang="vi" />);
//@ Flow | Blocks | 210 | 1000
mount(<Flow aria-label="From requirement to report" arrows nodes={[{ id: "a", label: "Read the pack", sub: "Requirements and drawings", icon: <FileTextIcon /> }, { id: "b", label: "Plan the tests", sub: "One test for each clause", icon: <TestPlanIcon />, current: true }, { id: "c", label: "Cross-check", sub: "Results against the plan", icon: <CrossCheckIcon /> }]} />);
//@ TestPlanIllustration | Blocks | 300 | 800
mount(<div className="grid gap-6 md:grid-cols-2"><div className="flex flex-col gap-3"><TestPlanIllustration className="bg-muted rounded-md" /><span className="flex items-center gap-2 text-sm"><TestPlanIcon />Test plan</span></div><div className="flex flex-col gap-3"><CrossCheckIllustration className="bg-muted rounded-md" /><span className="flex items-center gap-2 text-sm"><CrossCheckIcon />Cross-check</span></div></div>);
//@ InfoCard | Blocks | 220 | 1000
mount(<div className="grid gap-4 md:grid-cols-2"><InfoCard href="#lot-2416" icon={<FileTextIcon />} title="Lot 2416, bookshelf" description="Factory 1, line 3" badge={<Badge className="bg-warning-soft text-warning-soft-foreground">To approve</Badge>} info={<><UserIcon aria-hidden="true" />Tran Quoc Bao</>} actions={<><Button variant="ghost" className="text-destructive"><XIcon data-icon="inline-start" />Reject</Button><Button><CheckIcon data-icon="inline-start" />Approve</Button></>} /><InfoCard href="#lot-2418" icon={<FileTextIcon />} title="Lot 2418, oak chair" description="Factory 1, line 1" badge={<Badge className="bg-success-soft text-success-soft-foreground">Passed</Badge>} info={<><CalendarIcon aria-hidden="true" />Today, 09:40</>} /></div>);
