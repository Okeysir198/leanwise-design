// @dsCard group="Blocks" name="App frame" subtitle="AppShell with UserMenu, WorkPanel at the top of the start page; the phone's AppHeader; CodeInput half typed, wrong, and wrong with its digits kept" viewport="1200x940"
const {
  AppShell, AppHeader, AppHeaderRow, UserMenu, UserLabel, WorkPanel, ThemeMenu, ThemeToggle, CodeInput, Button, DropdownMenuItem,
  HomeIcon, FileTextIcon, UsersIcon, LogOutIcon,
  BadgeCheckIcon, PlusIcon,
} = window.LeanWiseDesign_f2d907;
const COMPANY = { name: "Minh Hoa Furniture", short: "MH" };
const USER = { name: "Lan Nguyen", initials: "LN", email: "lan@example.com" };
const PAGES = [{ title: "Home", icon: HomeIcon, id: "home", now: true }, { title: "Inspections", icon: FileTextIcon, id: "inspections", badge: 4 }, { title: "People", icon: UsersIcon, id: "people" }];
const CELLS = Array.from({ length: 40 }, (_, i) => ({ tone: i === 9 || i === 21 ? "alert" : i > 35 ? "wait" : "done", label: `Lot ${2380 + i}` }));
const signOut = <DropdownMenuItem><LogOutIcon />Sign out</DropdownMenuItem>;
const cta = <Button size="sm" className="bg-cta text-cta-foreground hover:bg-cta/90"><PlusIcon data-icon="inline-start" aria-hidden="true" />New inspection</Button>;
const panel = <WorkPanel title={<h2>4 inspections wait for your approval</h2>} action={<Button><BadgeCheckIcon data-icon="inline-start" aria-hidden="true" />Open approvals</Button>} cells={CELLS} states={{ done: "Passed", wait: "Waiting", alert: "Failed" }} label="Lots this week" />;
function Frame() {
  const [code, setCode] = React.useState("481");
  return (
    <div className="flex flex-col gap-8">
      <div className="h-[34rem] overflow-hidden rounded-xl border [transform:translateZ(0)] [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full">
        <AppShell
          brand={<a href="#home" className="px-2 py-1 font-semibold">LeanWise Inspect</a>} footer={<UserMenu user={USER} company={COMPANY}><ThemeMenu />{signOut}</UserMenu>}
          nav={[{ items: PAGES.map((p) => ({ title: p.title, url: `#${p.id}`, icon: p.icon, isActive: p.now, badge: p.badge })) }]} breadcrumb={<span className="text-sm font-semibold">Home</span>}
        >
          {panel}
        </AppShell>
      </div>
      <div className="flex flex-wrap items-start gap-10">
        <div className="w-[390px] max-w-full overflow-hidden rounded-xl border">
          <AppHeader
            brand={<a href="#home" className="font-semibold">LeanWise Inspect</a>} action={cta} account={<div className="flex items-center gap-3"><UserLabel user={USER} detail={COMPANY.name} /></div>}
            items={PAGES.map((p) => ({ title: p.title, href: `#m-${p.id}`, icon: p.icon, badge: p.badge, current: p.now }))}
            footer={<><AppHeaderRow>Theme<ThemeToggle /></AppHeaderRow><AppHeaderRow>Sign out</AppHeaderRow></>}
          />
        </div>
        <CodeInput value={code} onChange={setCode} label="Code, half typed" />
        <CodeInput value="" onChange={() => {}} invalid label="Code, not right" />
        <CodeInput value="481205" onChange={() => {}} invalid label="Code, not right, digits kept" />
      </div>
    </div>
  );
}
lwCard("App frame", "One frame for every app: company, pages, person, and what needs them.", <Frame />);
