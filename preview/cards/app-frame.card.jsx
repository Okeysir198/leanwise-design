// @dsCard group="Blocks" name="App frame" subtitle="AppShell with CompanySwitcher and UserMenu, WorkPanel at the top of the start page; the phone's AppHeader; CodeInput empty, half typed and wrong" viewport="1200x940"
const {
  AppShell, AppHeader, AppHeaderRow, CompanySwitcher, UserMenu, WorkPanel, CodeInput, Button, DropdownMenuItem,
  HomeIcon, FileTextIcon, UsersIcon, LogOutIcon,
} = window.LeanWiseDesign_f2d907;
const COMPANIES = [
  { id: "minh", name: "Minh Hoa Furniture", short: "MH", detail: "3 sites, Administrator" },
  { id: "vidu", name: "Vi Du Packaging", short: "VD", detail: "1 site, Member" },
  { id: "thu", name: "Thu Nghiem Metal", short: "TN", detail: "Waiting for approval", disabled: true },
];
const USER = { name: "Lan Nguyen", initials: "LN", email: "lan@example.com" };
const PAGES = [{ title: "Home", icon: HomeIcon, id: "home", now: true }, { title: "Inspections", icon: FileTextIcon, id: "inspections", badge: 4 }, { title: "People", icon: UsersIcon, id: "people" }];
const CELLS = Array.from({ length: 40 }, (_, i) => ({ tone: i === 9 || i === 21 ? "alert" : i > 35 ? "wait" : "done", label: `Lot ${2380 + i}` }));
const signOut = <DropdownMenuItem><LogOutIcon />Sign out</DropdownMenuItem>;
const cta = <Button size="sm" className="bg-cta text-cta-foreground hover:bg-cta/90">New inspection</Button>;
const panel = <WorkPanel title={<h2>4 inspections wait for your approval</h2>} action={<Button>Open approvals</Button>} cells={CELLS} states={{ done: "Passed", wait: "Waiting", alert: "Failed" }} label="Lots this week" />;
function Frame() {
  const [co, setCo] = React.useState("minh");
  const [code, setCode] = React.useState("481");
  return (
    <div className="flex flex-col gap-8">
      <div className="h-[34rem] overflow-hidden rounded-xl border [transform:translateZ(0)] [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full">
        <AppShell
          brand={<CompanySwitcher companies={COMPANIES} value={co} onSelect={setCo} onAdd={() => {}} />} footer={<UserMenu user={USER}>{signOut}</UserMenu>}
          nav={[{ items: PAGES.map((p) => ({ title: p.title, url: `#${p.id}`, icon: p.icon, isActive: p.now, badge: p.badge })) }]} breadcrumb={<span className="text-sm font-semibold">Home</span>}
        >
          {panel}
        </AppShell>
      </div>
      <div className="flex flex-wrap items-start gap-10">
        <div className="w-[390px] max-w-full overflow-hidden rounded-xl border">
          <AppHeader
            brand={<a href="#home" className="font-semibold">LeanWise Inspect</a>} action={cta} user={<UserMenu compact user={USER}>{signOut}</UserMenu>}
            top={<CompanySwitcher inline companies={COMPANIES} value={co} onSelect={setCo} />} items={PAGES.map((p) => ({ title: p.title, href: `#m-${p.id}`, icon: p.icon, badge: p.badge, current: p.now }))}
            footer={<AppHeaderRow>Sign out</AppHeaderRow>}
          />
        </div>
        <CodeInput value={code} onChange={setCode} label="Code, half typed" />
        <CodeInput value="" onChange={() => {}} invalid label="Code, not right" />
      </div>
    </div>
  );
}
lwCard("App frame", "One frame for every app: company, pages, person, and what needs them.", <Frame />);
