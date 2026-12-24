// @dsCard group="Blocks" name="App shell, 390px" subtitle="Without a phoneHeader the sidebar is a sheet on a phone; a press on a page closes it" viewport="390x844" press="[data-slot=sidebar-trigger]" shows="[data-slot=sidebar][data-mobile=true]" closes="[data-slot=sidebar][data-mobile=true] a[href='#people']"
const { AppShell, HomeIcon, FileTextIcon, UsersIcon } = window.LeanWiseDesign_f2d907;

lwCard("App shell, 390px", "The sidebar as a sheet over the page.", (
  <div className="-mx-8 border-y">
    <AppShell
      brand={<a href="#home" className="px-2 py-1 font-semibold">LeanWise Inspect</a>}
      nav={[{ label: "Workspace", items: [
        { title: "Home", url: "#home", icon: HomeIcon, isActive: true },
        { title: "Inspections", url: "#inspections", icon: FileTextIcon, badge: 4 },
        { title: "People", url: "#people", icon: UsersIcon },
      ] }]}
      breadcrumb={<span className="text-sm font-semibold">Home</span>}
    >
      <p className="text-muted-foreground text-sm">Four inspections wait for your approval.</p>
    </AppShell>
  </div>
));
