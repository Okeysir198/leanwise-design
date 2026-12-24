/* GENERATED from info-card.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { InfoCard, Badge, Button, CalendarIcon, FileTextIcon, UserIcon, CheckIcon, XIcon } = window.LeanWiseDesign_f2d907;
  lwCard("Info cards", "The whole card opens the page. Buttons stand only where something waits for a decision.", /* @__PURE__ */ React.createElement("div", { className: "grid gap-4 md:grid-cols-2" }, /* @__PURE__ */ React.createElement(
    InfoCard,
    {
      as: "h2",
      href: "#lot-2416",
      icon: /* @__PURE__ */ React.createElement(FileTextIcon, null),
      title: "Lot 2416, bookshelf",
      description: "Factory 1, line 3",
      badge: /* @__PURE__ */ React.createElement(Badge, { className: "bg-warning-soft text-warning-soft-foreground" }, "To approve"),
      info: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(UserIcon, { "aria-hidden": "true" }), "Tran Quoc Bao"),
      actions: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Button, { variant: "ghost", className: "text-destructive" }, /* @__PURE__ */ React.createElement(XIcon, { "data-icon": "inline-start" }), "Reject"), /* @__PURE__ */ React.createElement(Button, null, /* @__PURE__ */ React.createElement(CheckIcon, { "data-icon": "inline-start" }), "Approve"))
    },
    "One value is above the limit: 6.42 kg, allowed up to 6.40 kg."
  ), /* @__PURE__ */ React.createElement(
    InfoCard,
    {
      as: "h2",
      href: "#lot-2418",
      icon: /* @__PURE__ */ React.createElement(FileTextIcon, null),
      title: "Lot 2418, oak chair",
      description: "Factory 1, line 1",
      badge: /* @__PURE__ */ React.createElement(Badge, { className: "bg-success-soft text-success-soft-foreground" }, "Passed"),
      info: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(CalendarIcon, { "aria-hidden": "true" }), "Today, 09:40")
    },
    "All 12 values are within the limits."
  ), /* @__PURE__ */ React.createElement(InfoCard, { as: "h2", href: "#checklist", title: "Checklist for chairs", description: "12 points" }), /* @__PURE__ */ React.createElement(InfoCard, { as: "h2", icon: /* @__PURE__ */ React.createElement(UserIcon, null), title: "Le Minh Chau", description: "chau.le@example.com", info: "Member since March" })));
})();
