/* GENERATED from notice-bar-375.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { AppShell, AppHeader, NoticeBar, OfflineBar, StatCard, HomeIcon, FileTextIcon } = window.LeanWiseDesign_f2d907;
  const PAGES = [{ title: "Home", href: "#home", icon: HomeIcon }, { title: "Lots", href: "#lots", icon: FileTextIcon, current: true, badge: "3" }];
  lwCard("Notice bar", "One line for a state the whole app is in.", /* @__PURE__ */ React.createElement("div", { className: "-mx-4 flex flex-col gap-6" }, /* @__PURE__ */ React.createElement(
    AppShell,
    {
      className: "min-h-0!",
      nav: [{ items: [{ title: "Lots", url: "#lots", icon: FileTextIcon, isActive: true }] }],
      phoneHeader: /* @__PURE__ */ React.createElement(AppHeader, { className: "relative!", brand: null, title: "Lot 4711", back: { href: "#lots", label: "Lots", onClick: (e) => e.preventDefault() }, items: PAGES }),
      notice: /* @__PURE__ */ React.createElement(NoticeBar, { className: "relative!" }, "No connection. Your work is kept on this device.")
    },
    /* @__PURE__ */ React.createElement(StatCard, { label: "Checked", value: "8", note: "of 12 pieces" })
  ), /* @__PURE__ */ React.createElement(OfflineBar, { className: "static!" }), /* @__PURE__ */ React.createElement(NoticeBar, { className: "static!", tone: "info", action: /* @__PURE__ */ React.createElement("a", { href: "#sync", className: "underline underline-offset-4" }, "Send now") }, "3 records wait to be sent"), /* @__PURE__ */ React.createElement(NoticeBar, { className: "static!", tone: "destructive" }, "This account closes on 31 January")));
})();
