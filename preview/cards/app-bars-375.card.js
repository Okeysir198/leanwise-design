/* GENERATED from app-bars-375.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    BottomNav,
    SaveBar,
    Field,
    FieldGroup,
    FieldLabel,
    Input,
    UsersIcon,
    MessageSquareIcon,
    DatabaseIcon,
    SettingsIcon
  } = window.LeanWiseDesign_f2d907;
  const SECTIONS = [
    { title: "Customers", href: "#customers", icon: UsersIcon },
    { title: "Ask", href: "#ask", icon: MessageSquareIcon },
    { title: "Sources", href: "#sources", icon: DatabaseIcon },
    { title: "Settings", href: "#settings", icon: SettingsIcon, current: true }
  ];
  const Form = ({ id, ...bar }) => /* @__PURE__ */ React.createElement("form", { className: "flex flex-col gap-4 p-4 max-md:pb-(--bottom-nav-h)", onSubmit: (e) => e.preventDefault() }, /* @__PURE__ */ React.createElement(FieldGroup, null, ["Name", "Website", "Email", "Phone", "Address", "Opening hours"].map((label) => /* @__PURE__ */ React.createElement(Field, { key: label }, /* @__PURE__ */ React.createElement(FieldLabel, { htmlFor: `${id}-${label}` }, label), /* @__PURE__ */ React.createElement(Input, { id: `${id}-${label}` })))), /* @__PURE__ */ React.createElement(SaveBar, { changed: true, ...bar, onUndo: () => {
  } }));
  const Screen = ({ title, style, children }) => /* @__PURE__ */ React.createElement("section", { className: "flex flex-col gap-2" }, /* @__PURE__ */ React.createElement("h2", { className: "text-sm font-medium" }, title), /* @__PURE__ */ React.createElement("div", { className: "bg-background -mx-8 h-[560px] border-y", style: { transform: "translateZ(0)", ...style } }, children));
  lwCard("App bars, 375px", "One bar for the app's sections; the save bar shows only while there is something to save.", /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6" }, /* @__PURE__ */ React.createElement(Screen, { title: "Both bars" }, /* @__PURE__ */ React.createElement("div", { className: "h-full scroll-pb-(--bottom-clear) overflow-y-auto" }, /* @__PURE__ */ React.createElement(Form, { id: "both" })), /* @__PURE__ */ React.createElement(BottomNav, { "aria-label": "Sections", items: SECTIONS })), /* @__PURE__ */ React.createElement(Screen, { title: "Save bar alone, saving", style: { "--bottom-nav-h": "1rem" } }, /* @__PURE__ */ React.createElement("div", { className: "h-full scroll-pb-(--bottom-clear) overflow-y-auto" }, /* @__PURE__ */ React.createElement(Form, { id: "alone", saving: true }))), /* @__PURE__ */ React.createElement(Screen, { title: "A refused save" }, /* @__PURE__ */ React.createElement("div", { className: "h-full scroll-pb-(--bottom-clear) overflow-y-auto" }, /* @__PURE__ */ React.createElement(Form, { id: "refused", error: "Not saved: another person changed the website. Load the page again to see it." })), /* @__PURE__ */ React.createElement(BottomNav, { "aria-label": "Sections", items: SECTIONS }))));
})();
