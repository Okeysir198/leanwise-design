/* GENERATED from company-settings.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { CompanySettings, CloseAccount, CompanyLabel, LoginCard, Button } = window.LeanWiseDesign_f2d907;
  lwCard("Company settings", "The company's own page, and what an invited person sees who already has one.", /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-2 items-start gap-8" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-4" }, /* @__PURE__ */ React.createElement(CompanySettings, { company: { name: "Minh Hoa Furniture", taxCode: "0312345678", customerNo: "LW-00184" }, onSave: () => {
  } }), /* @__PURE__ */ React.createElement(CloseAccount, { name: "Minh Hoa Furniture", onClose: () => {
  } })), /* @__PURE__ */ React.createElement(LoginCard, { className: "min-h-0! rounded-xl", title: "You are already in a company", description: "lan@example.com" }, /* @__PURE__ */ React.createElement(CompanyLabel, { company: { name: "Sample Workshop", short: "SW" }, className: "bg-muted rounded-lg p-3" }), /* @__PURE__ */ React.createElement("p", { className: "text-center text-balance" }, "Close that account first. Then you can join Minh Hoa Furniture."), /* @__PURE__ */ React.createElement(Button, { variant: "outline", className: "h-11 w-full text-base md:text-sm" }, "Go to my company"))));
})();
