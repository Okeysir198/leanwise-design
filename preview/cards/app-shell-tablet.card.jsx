// @dsCard group="Blocks" name="App shell, 800px" subtitle="On a tablet held upright the sidebar starts folded and opens over the page; a press on a page, beside it or Escape closes it" viewport="800x900" press="[data-slot=sidebar-trigger]" shows="[data-slot=app-shell-shade]" closes="[data-slot=sidebar-inner] a[href='#people']" escape="[data-slot=sidebar-inner] a[href='#home'][data-active]"
const { AppShell, StatCard, Card, CardContent, CardHeader, CardTitle, HomeIcon, FileTextIcon, UsersIcon } = window.LeanWiseDesign_f2d907;

lwCard("App shell, 800px", "The open sidebar lies over the page, which keeps its width.", (
  <div className="-mx-8 h-[40rem] overflow-hidden border-y [transform:translateZ(0)] [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full">
    <AppShell
      brand={<a href="#home" className="px-2 py-1 font-semibold">LeanWise Inspect</a>}
      nav={[{ label: "Workspace", items: [
        { title: "Home", url: "#home", icon: HomeIcon, isActive: true },
        { title: "Inspections", url: "#inspections", icon: FileTextIcon, badge: 4 },
        { title: "People", url: "#people", icon: UsersIcon },
      ] }]}
      breadcrumb={<span className="text-sm font-semibold">Home</span>}
    >
      <div className="grid grid-cols-3 gap-4"><StatCard label="Lots inspected" value="36" /><StatCard label="Failed" value="2" /><StatCard label="Waiting" value="4" /></div>
      <Card><CardHeader><CardTitle>Latest inspections</CardTitle></CardHeader><CardContent className="text-muted-foreground text-sm">Four inspections wait for your approval.</CardContent></Card>
    </AppShell>
  </div>
));
