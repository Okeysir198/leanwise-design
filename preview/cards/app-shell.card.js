/* GENERATED from app-shell.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    AppShell,
    SectionNav,
    Button,
    Input,
    Avatar,
    AvatarFallback,
    StatCard,
    HomeIcon,
    MessageSquareIcon,
    DatabaseIcon,
    FlaskConicalIcon,
    UsersIcon,
    SettingsIcon,
    GalleryVerticalEndIcon,
    Breadcrumb,
    BreadcrumbList,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbPage,
    BreadcrumbSeparator,
    PlusIcon
  } = window.LeanWiseDesign_f2d907;
  const NAV = [
    { label: "Workspace", items: [
      { title: "Overview", icon: HomeIcon, url: "#overview", isActive: true },
      { title: "Ask", icon: MessageSquareIcon, url: "#ask" },
      { title: "Sources", icon: DatabaseIcon, url: "#sources", badge: "12" },
      { title: "Evaluations", icon: FlaskConicalIcon, url: "#evaluations" }
    ] },
    { label: "Admin", items: [{ title: "Members", icon: UsersIcon, url: "#members" }, { title: "Settings", icon: SettingsIcon, url: "#settings" }] }
  ];
  const METRICS = [
    { label: "Questions", value: "12,480", change: { direction: "up", tone: "good", children: "8.2 % more" } },
    { label: "Hit rate", value: "91.4", unit: "%", change: { direction: "up", tone: "good", children: "1.1 points" } },
    { label: "Latency", value: "1.8", unit: "s", change: { direction: "up", tone: "bad", children: "0.3 s slower" } }
  ];
  lwCard("App shell", "One rail for the whole product; only the current item changes per screen.", /* @__PURE__ */ React.createElement("div", { className: "overflow-hidden rounded-xl border [&_[data-slot=sidebar-container]]:absolute [&_[data-slot=sidebar-wrapper]]:relative" }, /* @__PURE__ */ React.createElement(
    AppShell,
    {
      className: "min-h-[560px]",
      brand: /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 p-2" }, /* @__PURE__ */ React.createElement("div", { className: "bg-primary text-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg" }, /* @__PURE__ */ React.createElement(GalleryVerticalEndIcon, { className: "size-4" })), /* @__PURE__ */ React.createElement("div", { className: "grid flex-1 text-left text-sm leading-tight" }, /* @__PURE__ */ React.createElement("span", { className: "truncate font-medium" }, "LeanWise AI"), /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground truncate text-xs" }, "Acme Legal"))),
      nav: NAV,
      footer: /* @__PURE__ */ React.createElement("div", { className: "flex items-center gap-2 p-2 text-sm" }, /* @__PURE__ */ React.createElement(Avatar, { className: "size-7" }, /* @__PURE__ */ React.createElement(AvatarFallback, { className: "text-xs" }, "JT")), "Jamie Tran"),
      breadcrumb: /* @__PURE__ */ React.createElement(Breadcrumb, null, /* @__PURE__ */ React.createElement(BreadcrumbList, null, /* @__PURE__ */ React.createElement(BreadcrumbItem, null, /* @__PURE__ */ React.createElement(BreadcrumbLink, { href: "#workspace" }, "Workspace")), /* @__PURE__ */ React.createElement(BreadcrumbSeparator, null), /* @__PURE__ */ React.createElement(BreadcrumbItem, null, /* @__PURE__ */ React.createElement(BreadcrumbPage, null, "Overview")))),
      actions: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Input, { className: "w-56", placeholder: "Search", "aria-label": "Search" }), /* @__PURE__ */ React.createElement(Button, null, /* @__PURE__ */ React.createElement(PlusIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "New question"))
    },
    /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-4" }, METRICS.map((m) => /* @__PURE__ */ React.createElement(StatCard, { key: m.label, ...m }))),
    /* @__PURE__ */ React.createElement("div", { className: "mt-2 grid grid-cols-[180px_1fr] gap-7" }, /* @__PURE__ */ React.createElement(SectionNav, { "aria-label": "Overview sections", items: [
      { title: "Summary", href: "#summary", current: true },
      { title: "Sources", href: "#sources" },
      { title: "Evaluations", href: "#evaluations" },
      { title: "Usage", href: "#usage" }
    ] }), /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground text-sm" }, "The sidebar marks the current page with the stock tint; the section nav marks the current section on a thin rail."))
  )));
})();
