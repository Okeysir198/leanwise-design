/* GENERATED from marketing-mobile.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { SiteHeader, ThemeToggle, SectionNav, Button, Badge, Card, CardHeader, CardTitle, CardDescription, CardContent, CalendarIcon } = window.LeanWiseDesign_f2d907;
  const ITEMS = [
    { title: "Product", items: [
      { title: "Overview", href: "#overview" },
      { title: "Workflow", href: "#workflow" },
      { title: "Security", href: "#security" }
    ] },
    { title: "Customers", href: "#customers" },
    { title: "Pricing", href: "#pricing", current: true },
    { title: "Blog", href: "#blog" }
  ];
  const LONG = "Ph\xE1t h\xE0nh gi\u1EDBi h\u1EA1n, b\u1EADt theo t\u1EEBng ng\u01B0\u1EDDi d\xF9ng";
  lwCard("Marketing chrome, 320px", "The header works with JavaScript off; a chip wraps a long label instead of clipping it.", /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "border-border -mx-8 border-y" }, /* @__PURE__ */ React.createElement(
    SiteHeader,
    {
      brand: /* @__PURE__ */ React.createElement("a", { className: "lw-site-brand", href: "#top" }, /* @__PURE__ */ React.createElement("picture", null, /* @__PURE__ */ React.createElement("source", { media: "(max-width: 479.98px)", srcSet: "../../assets/logo-mark.svg" }), /* @__PURE__ */ React.createElement("img", { src: "../../assets/logo-lockup.svg", alt: "LeanWise" }))),
      items: ITEMS,
      actions: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(ThemeToggle, { binary: true }), /* @__PURE__ */ React.createElement(Button, { variant: "ghost", size: "sm", asChild: true }, /* @__PURE__ */ React.createElement("a", { href: "#vi", hrefLang: "vi", lang: "vi" }, "VI"))),
      cta: /* @__PURE__ */ React.createElement(Button, { className: "bg-cta text-cta-foreground hover:bg-cta/90", asChild: true }, /* @__PURE__ */ React.createElement("a", { href: "#demo" }, /* @__PURE__ */ React.createElement(CalendarIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Book a demo"))
    }
  )), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6" }, /* @__PURE__ */ React.createElement(SectionNav, { sticky: true, "aria-label": "On this page", items: [
    { title: "Status chips", href: "#chips", current: true },
    { title: "On a stock Badge", href: "#badge" }
  ] }), /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6" }, /* @__PURE__ */ React.createElement("div", { id: "chips", className: "flex flex-wrap items-start gap-4" }, ["success", "warning", "danger", "info", "neutral"].map((tone) => /* @__PURE__ */ React.createElement(Card, { key: tone, className: "w-full" }, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Rollout"), /* @__PURE__ */ React.createElement(CardDescription, null, 'data-tone="', tone, '"')), /* @__PURE__ */ React.createElement(CardContent, { className: "flex flex-wrap gap-2" }, /* @__PURE__ */ React.createElement("span", { className: "lw-chip", "data-tone": tone }, LONG), /* @__PURE__ */ React.createElement("span", { className: "lw-chip", "data-tone": tone }, "Live"))))), /* @__PURE__ */ React.createElement("div", { id: "badge", className: "flex flex-wrap items-center gap-2" }, /* @__PURE__ */ React.createElement(Badge, null, "Stock Badge"), /* @__PURE__ */ React.createElement(Badge, { className: "lw-chip", "data-tone": "warning" }, LONG), /* @__PURE__ */ React.createElement(Badge, { className: "lw-chip", "data-tone": "success" }, "Generally available"))))));
})();
