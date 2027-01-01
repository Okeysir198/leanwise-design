/* GENERATED from bottom-nav-menu-375.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    AppHeader,
    AppHeaderRow,
    BottomNav,
    BottomNavMenu,
    Button,
    LanguageToggle,
    SheetClose,
    ThemeToggle,
    UserLabel,
    UsersIcon,
    MessageSquareIcon,
    DatabaseIcon,
    SettingsIcon,
    FileTextIcon,
    HomeIcon,
    LogOutIcon
  } = window.LeanWiseDesign_f2d907;
  const DAILY = [
    { title: "Home", href: "#home", icon: HomeIcon },
    { title: "Ask", href: "#ask", icon: MessageSquareIcon },
    { title: "Sources", href: "#sources", icon: DatabaseIcon },
    { title: "Reports", href: "#reports", icon: FileTextIcon }
  ];
  const REST = [
    { title: "People", href: "#people", icon: UsersIcon, badge: 2, current: true },
    { title: "Settings", href: "#settings", icon: SettingsIcon }
  ];
  lwCard("Phone menu, 375px", "One menu, in the bar. Four pages stand beside it.", /* @__PURE__ */ React.createElement("div", null, /* @__PURE__ */ React.createElement(AppHeader, { brand: /* @__PURE__ */ React.createElement("a", { href: "#home", className: "font-semibold" }, "LeanWise"), title: "People" }), /* @__PURE__ */ React.createElement(BottomNav, { "aria-label": "Sections", items: DAILY, menu: /* @__PURE__ */ React.createElement(
    BottomNavMenu,
    {
      defaultOpen: true,
      items: REST,
      account: /* @__PURE__ */ React.createElement(UserLabel, { user: { name: "Lan Nguyen", initials: "LN", email: "lan@example.com" } }),
      footer: /* @__PURE__ */ React.createElement(AppHeaderRow, { className: "gap-1" }, /* @__PURE__ */ React.createElement(SheetClose, { asChild: true }, /* @__PURE__ */ React.createElement(Button, { variant: "ghost", className: "-ml-3 min-h-11 px-3 text-base font-normal" }, /* @__PURE__ */ React.createElement(LogOutIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Sign out")), /* @__PURE__ */ React.createElement("span", { className: "ml-auto flex items-center" }, /* @__PURE__ */ React.createElement(LanguageToggle, { href: "#vi", other: "VI", label: "Ti\u1EBFng Vi\u1EC7t", lang: "vi" }), /* @__PURE__ */ React.createElement(ThemeToggle, null)))
    }
  ) })));
})();
