// @dsCard group="Blocks" name="App header menu, 390px" subtitle="The phone's AppHeader with its menu open: person, pages, theme and sign-out; going to a page closes it" viewport="390x844" press=".lw-site-menu > summary" shows=".lw-site-menu-panel" closes=".lw-site-menu-panel a[href='#people']"
const { AppHeader, AppHeaderRow, UserLabel, ThemeToggle, HomeIcon, FileTextIcon, UsersIcon } = window.LeanWiseDesign_f2d907;
const PAGES = [{ title: "Home", icon: HomeIcon, href: "#home" }, { title: "Inspections", icon: FileTextIcon, href: "#inspections", badge: 4 }, { title: "People", icon: UsersIcon, href: "#people" }];

function Phone() {
  const [at, setAt] = React.useState("#home");
  React.useEffect(() => {
    const go = () => setAt(location.hash || "#home");
    window.addEventListener("hashchange", go);
    return () => window.removeEventListener("hashchange", go);
  }, []);
  return (
    <div className="-mx-8 border-y">
      <AppHeader
        brand={<a href="#home" className="font-semibold">LeanWise Inspect</a>} closeKey={at}
        account={<div className="flex items-center gap-3"><UserLabel user={{ name: "Lan Nguyen", initials: "LN" }} detail="Minh Hoa Furniture" /></div>}
        items={PAGES.map((p) => ({ ...p, current: p.href === at }))}
        footer={<><AppHeaderRow>Theme<ThemeToggle /></AppHeaderRow><AppHeaderRow>Sign out</AppHeaderRow></>}
      />
    </div>
  );
}
lwCard("App header menu, 390px", "One bar on a phone; the menu holds the person, the pages and the theme.", <Phone />);
