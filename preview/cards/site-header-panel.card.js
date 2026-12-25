/* GENERATED from site-header-panel.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    SiteHeader,
    ThemeToggle,
    LanguageToggle,
    Button,
    TestPlanIllustration,
    CrossCheckIllustration,
    TestPlanIcon,
    CrossCheckIcon,
    SearchIcon,
    CheckCircle2Icon,
    CalendarIcon
  } = window.LeanWiseDesign_f2d907;
  const ITEMS = [
    {
      title: "Product",
      heading: "The platform",
      status: { label: "Beta", tone: "info" },
      footer: { title: "All features", href: "#features" },
      featured: /* @__PURE__ */ React.createElement("a", { href: "#film", className: "border-border bg-card text-card-foreground flex h-full flex-col gap-2 rounded-lg border p-3 no-underline" }, /* @__PURE__ */ React.createElement(TestPlanIllustration, { className: "bg-muted rounded-md" }), /* @__PURE__ */ React.createElement("span", { className: "text-sm font-medium" }, "Watch the two-minute tour"), /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground text-sm" }, "From requirements to a reviewed plan.")),
      items: [
        { title: "Test planning", href: "#plan", icon: /* @__PURE__ */ React.createElement(TestPlanIcon, null), image: /* @__PURE__ */ React.createElement(TestPlanIllustration, null), status: { label: "New", tone: "success" }, description: "Turn requirements into a ticked plan." },
        { title: "Cross-check", href: "#check", icon: /* @__PURE__ */ React.createElement(CrossCheckIcon, null), image: /* @__PURE__ */ React.createElement(CrossCheckIllustration, null), description: "Match two documents row by row and flag gaps." },
        { title: "Search", href: "#search", icon: /* @__PURE__ */ React.createElement(SearchIcon, null), description: "Find any clause across every pack.", current: true },
        { title: "Review", href: "#review", icon: /* @__PURE__ */ React.createElement(CheckCircle2Icon, null), status: { label: "Soon", tone: "warning" }, description: "Sign off with a full audit trail." }
      ]
    },
    { title: "Gi\u1EA3i ph\xE1p", href: "#solutions" },
    { title: "Kh\xE1ch h\xE0ng", href: "#customers" },
    { title: "B\u1EA3ng gi\xE1", href: "#pricing" }
  ];
  function OpenFirstGroup({ children }) {
    const ref = React.useRef(null);
    React.useEffect(() => {
      const d = ref.current?.querySelector(".lw-site-nav-group details");
      if (d) d.open = true;
    }, []);
    return /* @__PURE__ */ React.createElement("div", { ref, className: "border-border -mx-8 min-h-[44rem] border-y" }, children);
  }
  lwCard("Site header panel, 1280px", "A group opens a panel of link cards under its summary, inside the container; only the open summary is tinted.", /* @__PURE__ */ React.createElement(OpenFirstGroup, null, /* @__PURE__ */ React.createElement(
    SiteHeader,
    {
      brand: /* @__PURE__ */ React.createElement("a", { className: "lw-site-brand", href: "#top" }, /* @__PURE__ */ React.createElement("img", { src: "../../assets/logo-lockup.svg", alt: "LeanWise" })),
      items: ITEMS,
      actions: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(LanguageToggle, { href: "#en", other: "EN", label: "English", hrefLang: "en", lang: "en" }), /* @__PURE__ */ React.createElement(ThemeToggle, { binary: true })),
      cta: /* @__PURE__ */ React.createElement(Button, { className: "bg-cta text-cta-foreground hover:bg-cta/90", asChild: true }, /* @__PURE__ */ React.createElement("a", { href: "#demo" }, /* @__PURE__ */ React.createElement(CalendarIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "\u0110\u1EB7t l\u1ECBch demo")),
      menuFooter: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(LanguageToggle, { href: "#en", other: "EN", label: "English", hrefLang: "en", lang: "en" }), /* @__PURE__ */ React.createElement(ThemeToggle, { binary: true }))
    }
  )));
})();
