/* GENERATED from blocks.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    Button,
    StateView,
    FileUpload,
    Card,
    CardContent,
    CardHeader,
    CardTitle,
    MessageSquareIcon
  } = window.LeanWiseDesign_f2d907;
  const FILES = [
    new File([new Uint8Array(2516582)], "master-services-agreement.pdf"),
    new File([new Uint8Array(880640)], "handbook-2026.docx")
  ];
  lwCard("State, upload", "Blocks compose stock primitives; they add layout, never new colours.", /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 gap-4" }, /* @__PURE__ */ React.createElement(StateView, { className: "border border-dashed", state: "loading", description: "Fetching the latest answers." }), /* @__PURE__ */ React.createElement(StateView, { className: "border border-dashed", state: "empty", title: "No answers yet", description: "Ask a question to see it here.", action: /* @__PURE__ */ React.createElement(Button, null, /* @__PURE__ */ React.createElement(MessageSquareIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Ask a question") }), /* @__PURE__ */ React.createElement(StateView, { className: "border border-dashed", state: "error", description: "The search index is unreachable.", onRetry: () => {
  } })), /* @__PURE__ */ React.createElement("div", { className: "grid grid-cols-3 items-start gap-4" }, /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Exports")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement(StateView, { compact: true, state: "loading" }))), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Follow-up")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement(StateView, { compact: true, state: "empty" }))), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Approvers")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement(StateView, { compact: true, state: "error", description: "The list could not be read.", onRetry: () => {
  } }))), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Sync")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement(StateView, { compact: true, state: "offline", onRetry: () => {
  } }))), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Billing")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement(StateView, { compact: true, state: "denied", description: "Ask an administrator." })))), /* @__PURE__ */ React.createElement(FileUpload, { value: FILES, onValueChange: () => {
  }, multiple: true, progress: [64], hint: "PDF or DOCX, up to 25 MB" }), /* @__PURE__ */ React.createElement(FileUpload, { value: [], onValueChange: () => {
  }, dropzone: "row", hint: "PDF or DOCX, up to 25 MB" }), /* @__PURE__ */ React.createElement(FileUpload, { value: FILES.slice(1), onValueChange: () => {
  }, dropzone: false, browseLabel: "Attach a file", browseVariant: "secondary", browseSize: "default", hint: "PDF or DOCX, up to 25 MB" })));
})();
