/* GENERATED from app-shell-tablet.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { AppShell, StatCard, Card, CardContent, CardHeader, CardTitle, HomeIcon, FileTextIcon, UsersIcon } = window.LeanWiseDesign_f2d907;
  lwCard("App shell, 800px", "The open sidebar lies over the page, which keeps its width.", /* @__PURE__ */ React.createElement("div", { className: "-mx-8 h-[40rem] overflow-hidden border-y [transform:translateZ(0)] [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full" }, /* @__PURE__ */ React.createElement(
    AppShell,
    {
      brand: /* @__PURE__ */ React.createElement("a", { href: "#home", className: "px-2 py-1 font-semibold" }, "LeanWise Inspect"),
      nav: [{ label: "Workspace", items: [
        { title: "Home", url: "#home", icon: HomeIcon, isActive: true },
        { title: "Inspections", url: "#inspections", icon: FileTextIcon, badge: 4 },
        { title: "People", url: "#people", icon: UsersIcon }
      ] }],
      breadcrumb: /* @__PURE__ */ React.createElement("span", { className: "text-sm font-semibold" }, "Home")
    },
    /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-4" }, /* @__PURE__ */ React.createElement(StatCard, { label: "Lots inspected", value: "36" }), /* @__PURE__ */ React.createElement(StatCard, { label: "Failed", value: "2" }), /* @__PURE__ */ React.createElement(StatCard, { label: "Waiting", value: "4" })),
    /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Latest inspections")), /* @__PURE__ */ React.createElement(CardContent, { className: "text-muted-foreground text-sm" }, "Four inspections wait for your approval."))
  )));
})();
