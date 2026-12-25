/* GENERATED from people-list-own-375.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { PeopleList, StateView, Button, Input, EyeIcon, SquarePenIcon, UserPlusIcon } = window.LeanWiseDesign_f2d907;
  const PEOPLE = [
    { id: "1", name: "Lan Nguyen", initials: "LN", email: "lan@example.com", role: "admin", you: true },
    { id: "2", name: "Bao Tran", initials: "BT", email: "bao@example.com", role: "member", detail: "TSS-014, warehouse, approved by Lan Nguyen" },
    { id: "3", name: "Chau Le", initials: "CL", email: "chau@example.com", role: "member", invitable: true, status: { label: "Not invited" } },
    { id: "4", name: "Dung Pham", initials: "DP", email: "dung@example.com", role: "member", status: { label: "Deactivated", tone: "destructive" } },
    { id: "5", email: "ha@example.com", role: "member", waiting: true, status: { label: "Letter not sent", tone: "warning" } },
    { id: "7", email: "ngan@example.com", role: "member", waiting: true },
    { id: "6", email: "quyen@example.com", role: "member", status: { label: "New today", tone: "success" } }
  ];
  const ON = { roles: [{ id: "admin", label: "Admin" }, { id: "member", label: "Member" }], onInvite: () => {
  }, onRoleChange: () => {
  }, onWithdraw: () => {
  }, onResend: () => {
  } };
  const edit = (p) => p.id === "7" ? /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Button, { type: "button", variant: "ghost", size: "sm", className: "max-md:min-h-11" }, /* @__PURE__ */ React.createElement(EyeIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Open"), /* @__PURE__ */ React.createElement(Button, { type: "button", variant: "ghost", size: "sm", className: "max-md:min-h-11" }, /* @__PURE__ */ React.createElement(SquarePenIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Edit")) : /* @__PURE__ */ React.createElement(Button, { type: "button", variant: "ghost", size: "sm", className: "max-md:min-h-11" }, /* @__PURE__ */ React.createElement(SquarePenIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Edit");
  const many = /* @__PURE__ */ React.createElement(Button, { variant: "outline", className: "h-10 px-4" }, /* @__PURE__ */ React.createElement(UserPlusIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Invite several");
  lwCard("People list, own parts, 375px", "What only this app has goes into slots.", /* @__PURE__ */ React.createElement("div", { className: "grid gap-8" }, /* @__PURE__ */ React.createElement(PeopleList, { title: /* @__PURE__ */ React.createElement("h2", { className: "text-2xl font-semibold tracking-tight" }, "People"), people: PEOPLE, ...ON, rowActions: edit, actions: many, className: "-mx-4" }), /* @__PURE__ */ React.createElement(
    PeopleList,
    {
      title: /* @__PURE__ */ React.createElement("h2", { className: "sr-only" }, "Search"),
      people: [],
      ...ON,
      className: "-mx-4",
      actions: /* @__PURE__ */ React.createElement(Input, { type: "search", "aria-label": "Search people", defaultValue: "Quynh", className: "h-10 w-40" }),
      empty: /* @__PURE__ */ React.createElement(StateView, { state: "empty", compact: true, title: "Nobody found", description: "Try another name or address." })
    }
  )));
})();
