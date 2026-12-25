/* GENERATED from app-frame.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    AppShell,
    AppHeader,
    AppHeaderRow,
    UserMenu,
    UserLabel,
    WorkPanel,
    ThemeMenu,
    ThemeToggle,
    CodeInput,
    Button,
    DropdownMenuItem,
    HomeIcon,
    FileTextIcon,
    UsersIcon,
    LogOutIcon,
    BadgeCheckIcon,
    PlusIcon
  } = window.LeanWiseDesign_f2d907;
  const COMPANY = { name: "Minh Hoa Furniture", short: "MH" };
  const USER = { name: "Lan Nguyen", initials: "LN", email: "lan@example.com" };
  const PAGES = [{ title: "Home", icon: HomeIcon, id: "home", now: true }, { title: "Inspections", icon: FileTextIcon, id: "inspections", badge: 4 }, { title: "People", icon: UsersIcon, id: "people" }];
  const CELLS = Array.from({ length: 40 }, (_, i) => ({ tone: i === 9 || i === 21 ? "alert" : i > 35 ? "wait" : "done", label: `Lot ${2380 + i}` }));
  const signOut = /* @__PURE__ */ React.createElement(DropdownMenuItem, null, /* @__PURE__ */ React.createElement(LogOutIcon, null), "Sign out");
  const cta = /* @__PURE__ */ React.createElement(Button, { size: "sm", className: "bg-cta text-cta-foreground hover:bg-cta/90" }, /* @__PURE__ */ React.createElement(PlusIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "New inspection");
  const panel = /* @__PURE__ */ React.createElement(WorkPanel, { title: /* @__PURE__ */ React.createElement("h2", null, "4 inspections wait for your approval"), action: /* @__PURE__ */ React.createElement(Button, null, /* @__PURE__ */ React.createElement(BadgeCheckIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Open approvals"), cells: CELLS, states: { done: "Passed", wait: "Waiting", alert: "Failed" }, label: "Lots this week" });
  function Frame() {
    const [code, setCode] = React.useState("481");
    return /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-8" }, /* @__PURE__ */ React.createElement("div", { className: "h-[34rem] overflow-hidden rounded-xl border [transform:translateZ(0)] [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full" }, /* @__PURE__ */ React.createElement(
      AppShell,
      {
        brand: /* @__PURE__ */ React.createElement("a", { href: "#home", className: "px-2 py-1 font-semibold" }, "LeanWise Inspect"),
        footer: /* @__PURE__ */ React.createElement(UserMenu, { user: USER, company: COMPANY }, /* @__PURE__ */ React.createElement(ThemeMenu, null), signOut),
        nav: [{ items: PAGES.map((p) => ({ title: p.title, url: `#${p.id}`, icon: p.icon, isActive: p.now, badge: p.badge })) }],
        breadcrumb: /* @__PURE__ */ React.createElement("span", { className: "text-sm font-semibold" }, "Home")
      },
      panel
    )), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-start gap-10" }, /* @__PURE__ */ React.createElement("div", { className: "w-[390px] max-w-full overflow-hidden rounded-xl border" }, /* @__PURE__ */ React.createElement(
      AppHeader,
      {
        brand: /* @__PURE__ */ React.createElement("a", { href: "#home", className: "font-semibold" }, "LeanWise Inspect"),
        action: cta,
        account: /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-3" }, /* @__PURE__ */ React.createElement(UserLabel, { user: USER, detail: COMPANY.name })),
        items: PAGES.map((p) => ({ title: p.title, href: `#m-${p.id}`, icon: p.icon, badge: p.badge, current: p.now })),
        footer: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(AppHeaderRow, null, "Theme", /* @__PURE__ */ React.createElement(ThemeToggle, null)), /* @__PURE__ */ React.createElement(AppHeaderRow, null, "Sign out"))
      }
    )), /* @__PURE__ */ React.createElement(CodeInput, { value: code, onChange: setCode, label: "Code, half typed" }), /* @__PURE__ */ React.createElement(CodeInput, { value: "", onChange: () => {
    }, invalid: true, label: "Code, not right" }), /* @__PURE__ */ React.createElement(CodeInput, { value: "481205", onChange: () => {
    }, invalid: true, label: "Code, not right, digits kept" })));
  }
  lwCard("App frame", "One frame for every app: company, pages, person, and what needs them.", /* @__PURE__ */ React.createElement(Frame, null));
})();
