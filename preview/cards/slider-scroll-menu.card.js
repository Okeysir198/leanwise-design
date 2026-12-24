/* GENERATED from slider-scroll-menu.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    Slider,
    Label,
    Toggle,
    ScrollArea,
    Separator,
    NavigationMenu,
    NavigationMenuList,
    NavigationMenuItem,
    NavigationMenuTrigger,
    NavigationMenuContent,
    NavigationMenuLink
  } = window.LeanWiseDesign_f2d907;
  function Named() {
    const box = React.useRef(null);
    React.useEffect(() => {
      box.current.querySelector("[role=slider]").setAttribute("aria-labelledby", "warn-at");
    }, []);
    return /* @__PURE__ */ React.createElement("div", { ref: box, className: "flex max-w-sm flex-col gap-3" }, /* @__PURE__ */ React.createElement(Label, { id: "warn-at" }, "Warn at 60 % of the plan"), /* @__PURE__ */ React.createElement(Slider, { defaultValue: [60], max: 100, step: 5 }));
  }
  const tabStop = () => requestAnimationFrame(() => document.querySelector("[data-slot=navigation-menu] span[aria-hidden][tabindex]")?.setAttribute("data-a11y-expect", "aria-hidden-focus"));
  lwCard("Slider, toggle, scroll area, navigation menu", "Four stock parts with the theme alone.", /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(NavigationMenu, { viewport: false, className: "z-10", onValueChange: tabStop }, /* @__PURE__ */ React.createElement(NavigationMenuList, null, /* @__PURE__ */ React.createElement(NavigationMenuItem, null, /* @__PURE__ */ React.createElement(NavigationMenuTrigger, null, "Products"), /* @__PURE__ */ React.createElement(NavigationMenuContent, null, /* @__PURE__ */ React.createElement("ul", { className: "grid w-64 gap-1" }, /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement(NavigationMenuLink, { href: "#inspect" }, "Inspect")), /* @__PURE__ */ React.createElement("li", null, /* @__PURE__ */ React.createElement(NavigationMenuLink, { href: "#time" }, "Time"))))), /* @__PURE__ */ React.createElement(NavigationMenuItem, null, /* @__PURE__ */ React.createElement(NavigationMenuLink, { href: "#pricing" }, "Pricing")))), /* @__PURE__ */ React.createElement("div", { className: "mt-28 grid grid-cols-2 gap-8" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col items-start gap-6 *:w-full" }, /* @__PURE__ */ React.createElement(Named, null), /* @__PURE__ */ React.createElement("div", { className: "flex gap-2" }, /* @__PURE__ */ React.createElement(Toggle, { variant: "outline", defaultPressed: true }, "Only failed"), /* @__PURE__ */ React.createElement(Toggle, { variant: "outline" }, "Only mine"))), /* @__PURE__ */ React.createElement(ScrollArea, { className: "h-48 rounded-lg border", type: "always" }, /* @__PURE__ */ React.createElement("div", { className: "p-4 text-sm" }, Array.from({ length: 16 }, (_, i) => /* @__PURE__ */ React.createElement("div", { key: i }, /* @__PURE__ */ React.createElement("a", { href: `#lot-${2380 + i}` }, "Lot ", 2380 + i), /* @__PURE__ */ React.createElement(Separator, { className: "my-2" }))))))));
})();
