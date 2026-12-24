/* GENERATED from user-menu.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { AppShell, UserMenu, ThemeMenu, CompanyLabel, DropdownMenuItem, HomeIcon, UsersIcon, LogOutIcon } = window.LeanWiseDesign_f2d907;
  const COMPANY = { name: "Minh Hoa Furniture", short: "MH", detail: "Site 2" };
  lwCard("User menu", "Press the person at the foot of the sidebar: where they work, the theme, and the way out.", /* @__PURE__ */ React.createElement("div", { className: "h-[34rem] overflow-hidden rounded-xl border [transform:translateZ(0)] [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full" }, /* @__PURE__ */ React.createElement(
    AppShell,
    {
      brand: /* @__PURE__ */ React.createElement("a", { href: "#home", className: "px-2 py-1 font-semibold" }, "LeanWise Inspect"),
      nav: [{ items: [{ title: "Home", url: "#home", icon: HomeIcon, isActive: true }, { title: "People", url: "#people", icon: UsersIcon }] }],
      breadcrumb: /* @__PURE__ */ React.createElement("span", { className: "text-sm font-semibold" }, "Home"),
      footer: /* @__PURE__ */ React.createElement(UserMenu, { user: { name: "Lan Nguyen", initials: "LN", email: "lan@example.com" }, company: COMPANY }, /* @__PURE__ */ React.createElement(ThemeMenu, null), /* @__PURE__ */ React.createElement(DropdownMenuItem, null, /* @__PURE__ */ React.createElement(LogOutIcon, null), "Sign out"))
    },
    /* @__PURE__ */ React.createElement(CompanyLabel, { company: COMPANY, className: "max-w-xs self-end rounded-xl border p-4" })
  )));
})();
