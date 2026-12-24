/* GENERATED from app-header-menu.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { AppHeader, AppHeaderRow, UserLabel, ThemeToggle, HomeIcon, FileTextIcon, UsersIcon } = window.LeanWiseDesign_f2d907;
  const PAGES = [{ title: "Home", icon: HomeIcon, href: "#home" }, { title: "Inspections", icon: FileTextIcon, href: "#inspections", badge: 4 }, { title: "People", icon: UsersIcon, href: "#people" }];
  function Phone() {
    const [at, setAt] = React.useState("#home");
    React.useEffect(() => {
      const go = () => setAt(location.hash || "#home");
      window.addEventListener("hashchange", go);
      return () => window.removeEventListener("hashchange", go);
    }, []);
    return /* @__PURE__ */ React.createElement("div", { className: "-mx-8 border-y" }, /* @__PURE__ */ React.createElement(
      AppHeader,
      {
        brand: /* @__PURE__ */ React.createElement("a", { href: "#home", className: "font-semibold" }, "LeanWise Inspect"),
        closeKey: at,
        account: /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement(UserLabel, { user: { name: "Lan Nguyen", initials: "LN" }, detail: "Minh Hoa Furniture" })),
        items: PAGES.map((p) => ({ ...p, current: p.href === at })),
        footer: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(AppHeaderRow, null, "Theme", /* @__PURE__ */ React.createElement(ThemeToggle, null)), /* @__PURE__ */ React.createElement(AppHeaderRow, null, "Sign out"))
      }
    ));
  }
  lwCard("App header menu, 390px", "One bar on a phone; the menu holds the person, the pages and the theme.", /* @__PURE__ */ React.createElement(Phone, null));
})();
