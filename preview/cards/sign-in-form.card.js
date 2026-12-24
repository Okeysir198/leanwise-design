/* GENERATED from sign-in-form.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { LoginCard, SignInForm, Alert, AlertTitle, AlertCircleIcon } = window.LeanWiseDesign_f2d907;
  const mark = (name) => /* @__PURE__ */ React.createElement("img", { src: `../../assets/providers/${name}.svg`, alt: "" });
  const PROVIDERS = [{ label: "Continue with Google", icon: mark("google"), href: "#google" }, { label: "Continue with Microsoft", icon: mark("microsoft"), href: "#microsoft" }];
  const CODE = { label: "Get a code by email", href: "#code" };
  const Frame = (props) => /* @__PURE__ */ React.createElement(LoginCard, { className: "min-h-0 rounded-xl border md:p-6", title: "Sign in", ...props });
  const wrong = /* @__PURE__ */ React.createElement(Alert, { variant: "destructive" }, /* @__PURE__ */ React.createElement(AlertCircleIcon, null), /* @__PURE__ */ React.createElement(AlertTitle, null, "These details are not right"));
  lwCard("Sign-in form", "The same form in every app; the app passes its providers and does the request.", /* @__PURE__ */ React.createElement("div", { className: "grid gap-6 md:grid-cols-2" }, /* @__PURE__ */ React.createElement(Frame, null, /* @__PURE__ */ React.createElement(SignInForm, { providers: PROVIDERS, onSubmit: () => {
  } })), /* @__PURE__ */ React.createElement(Frame, null, /* @__PURE__ */ React.createElement(SignInForm, { providers: PROVIDERS, identifier: "email-or-username", password: true, link: CODE, onSubmit: () => {
  } })), /* @__PURE__ */ React.createElement(Frame, null, /* @__PURE__ */ React.createElement(SignInForm, { defaultIdentifier: "lan@example", errors: { email: "This address is not complete." }, onSubmit: () => {
  } })), /* @__PURE__ */ React.createElement(Frame, { notice: wrong }, /* @__PURE__ */ React.createElement(SignInForm, { identifier: "email-or-username", password: true, busy: true, defaultIdentifier: "lan", onSubmit: () => {
  } }))));
})();
