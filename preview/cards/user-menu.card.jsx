// @dsCard group="Blocks" name="User menu" subtitle="UserMenu at the foot of the sidebar, opened by a press: company, person, ThemeMenu with its choices, sign-out; CompanyLabel on its own" viewport="1200x760" press="[data-slot=dropdown-menu-trigger]; [data-slot=dropdown-menu-sub-trigger]" shows="[data-slot=dropdown-menu-content]; [data-slot=dropdown-menu-sub-content]" closes="[data-slot=dropdown-menu-item]"
const { AppShell, UserMenu, ThemeMenu, CompanyLabel, DropdownMenuItem, HomeIcon, UsersIcon, LogOutIcon } = window.LeanWiseDesign_f2d907;
const COMPANY = { name: "Minh Hoa Furniture", short: "MH", detail: "Site 2" };

lwCard("User menu", "Press the person at the foot of the sidebar: where they work, the theme, and the way out.", (
  <div className="h-[34rem] overflow-hidden rounded-xl border [transform:translateZ(0)] [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full">
    <AppShell
      brand={<a href="#home" className="px-2 py-1 font-semibold">LeanWise Inspect</a>}
      nav={[{ items: [{ title: "Home", url: "#home", icon: HomeIcon, isActive: true }, { title: "People", url: "#people", icon: UsersIcon }] }]}
      breadcrumb={<span className="text-sm font-semibold">Home</span>}
      footer={<UserMenu user={{ name: "Lan Nguyen", initials: "LN", email: "lan@example.com" }} company={COMPANY}><ThemeMenu /><DropdownMenuItem><LogOutIcon />Sign out</DropdownMenuItem></UserMenu>}
    >
      <CompanyLabel company={COMPANY} className="max-w-xs self-end rounded-xl border p-4" />
    </AppShell>
  </div>
));
