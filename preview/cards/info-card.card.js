/* GENERATED from info-card.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { InfoCard, Badge, Button, CalendarIcon, FileTextIcon, UserIcon, CheckIcon, EyeIcon, SquarePenIcon, XIcon, Trash2Icon } = window.LeanWiseDesign_f2d907;
  lwCard("Info cards", "Every part has one place, in every app.", /* @__PURE__ */ React.createElement("div", { className: "grid gap-4 md:grid-cols-2" }, /* @__PURE__ */ React.createElement(
    InfoCard,
    {
      icon: /* @__PURE__ */ React.createElement(FileTextIcon, null),
      tone: "wait",
      title: /* @__PURE__ */ React.createElement("h2", null, "Lot 2416, bookshelf"),
      description: "Factory 1, line 3",
      badge: /* @__PURE__ */ React.createElement(Badge, { className: "bg-warning-soft text-warning-soft-foreground border-warning-border" }, "To approve"),
      info: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(UserIcon, { "aria-hidden": "true" }), "Sent by Tran Quoc Bao"),
      actions: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, /* @__PURE__ */ React.createElement(EyeIcon, { "data-icon": "inline-start" }), "Open"), /* @__PURE__ */ React.createElement(Button, null, /* @__PURE__ */ React.createElement(CheckIcon, { "data-icon": "inline-start" }), "Approve")),
      destructive: /* @__PURE__ */ React.createElement(Button, { variant: "destructive" }, /* @__PURE__ */ React.createElement(XIcon, { "data-icon": "inline-start" }), "Reject")
    },
    "One value is above the limit: 6.42 kg, allowed up to 6.40 kg."
  ), /* @__PURE__ */ React.createElement(
    InfoCard,
    {
      icon: /* @__PURE__ */ React.createElement(FileTextIcon, null),
      tone: "done",
      title: /* @__PURE__ */ React.createElement("h2", null, "Lot 2418, oak chair"),
      description: "Factory 1, line 1",
      badge: /* @__PURE__ */ React.createElement(Badge, { className: "bg-success-soft text-success-soft-foreground border-success-border" }, "Passed"),
      info: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(CalendarIcon, { "aria-hidden": "true" }), "Today, 09:40"),
      actions: /* @__PURE__ */ React.createElement(Button, { variant: "outline" }, /* @__PURE__ */ React.createElement(EyeIcon, { "data-icon": "inline-start" }), "Open")
    },
    "All 12 values are within the limits."
  ), /* @__PURE__ */ React.createElement(InfoCard, { title: /* @__PURE__ */ React.createElement("h2", null, "Checklist for chairs"), description: "12 points", actions: /* @__PURE__ */ React.createElement(Button, { variant: "secondary" }, /* @__PURE__ */ React.createElement(SquarePenIcon, { "data-icon": "inline-start" }), "Edit") }), /* @__PURE__ */ React.createElement(
    InfoCard,
    {
      icon: /* @__PURE__ */ React.createElement(UserIcon, null),
      title: /* @__PURE__ */ React.createElement("h2", null, "Le Minh Chau"),
      description: "chau.le@example.com",
      info: "Member since March",
      destructive: /* @__PURE__ */ React.createElement(Button, { variant: "ghost", className: "text-destructive" }, /* @__PURE__ */ React.createElement(Trash2Icon, { "data-icon": "inline-start" }), "Remove")
    }
  )));
})();
