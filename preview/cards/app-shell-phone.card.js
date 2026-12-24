/* GENERATED from app-shell-phone.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { AppShell, HomeIcon, FileTextIcon, UsersIcon } = window.LeanWiseDesign_f2d907;
  lwCard("App shell, 390px", "The sidebar as a sheet over the page.", /* @__PURE__ */ React.createElement("div", { className: "-mx-8 border-y" }, /* @__PURE__ */ React.createElement(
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
    /* @__PURE__ */ React.createElement("p", { className: "text-muted-foreground text-sm" }, "Four inspections wait for your approval.")
  )));
})();
