/* GENERATED from setup-checklist.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    BottomNav,
    SaveBar,
    SetupChecklist,
    Field,
    FieldLabel,
    Input,
    UsersIcon,
    MessageSquareIcon,
    DatabaseIcon,
    SettingsIcon,
    UserPlusIcon,
    CopyIcon
  } = window.LeanWiseDesign_f2d907;
  const STEPS = [
    { title: "Add your website", detail: "The assistant reads its pages to learn.", done: true },
    { title: "Try the assistant", detail: "Ask what a customer would, and correct it.", action: { label: "Ask", href: "#ask", icon: MessageSquareIcon } },
    { title: "Install it", detail: "Paste one line of code.", action: { label: "Get the code", href: "#install", icon: CopyIcon } }
  ];
  lwCard("Setup checklist", "The next step is tinted and has the only primary button.", /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6" }, /* @__PURE__ */ React.createElement(BottomNav, { row: true, "aria-label": "Sections", items: [
    { title: "Customers", href: "#customers", icon: UsersIcon, current: true },
    { title: "Ask", href: "#ask", icon: MessageSquareIcon },
    { title: "Sources", href: "#sources", icon: DatabaseIcon },
    { title: "Settings", href: "#settings", icon: SettingsIcon }
  ] }), /* @__PURE__ */ React.createElement(SetupChecklist, { title: "Get started in 3 steps", steps: STEPS }), /* @__PURE__ */ React.createElement(SetupChecklist, { title: "Get started in 4 steps", steps: [...STEPS, { title: "Invite your team", detail: "They see the same customers.", action: { label: "Invite", onClick: () => {
  }, icon: UserPlusIcon } }] }), /* @__PURE__ */ React.createElement("form", { className: "flex flex-col gap-4", onSubmit: (e) => e.preventDefault() }, /* @__PURE__ */ React.createElement(Field, null, /* @__PURE__ */ React.createElement(FieldLabel, { htmlFor: "org" }, "Business name"), /* @__PURE__ */ React.createElement(Input, { id: "org", defaultValue: "Acme Dental" })), /* @__PURE__ */ React.createElement(SaveBar, { changed: true, onUndo: () => {
  } }))));
})();
