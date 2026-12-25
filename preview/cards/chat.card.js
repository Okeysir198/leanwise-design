/* GENERATED from chat.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const {
    ChatFrame,
    ChatHeader,
    ChatTitle,
    ChatLog,
    ChatMessage,
    ChatActions,
    ChatAction,
    ChatThinking,
    ChatNotice,
    ChatComposer,
    ChatTextarea,
    ChatSubmit,
    Button,
    CopyIcon,
    ThumbsUpIcon,
    ThumbsDownIcon,
    SquarePenIcon,
    XIcon,
    PlusIcon,
    RotateCwIcon
  } = window.LeanWiseDesign_f2d907;
  lwCard("Chat", "From 640px the frame is a 24rem card at the bottom end corner; the page beside it stays usable. Error and limit share one notice.", /* @__PURE__ */ React.createElement("div", { className: "flex gap-8" }, /* @__PURE__ */ React.createElement("div", { className: "flex w-80 shrink-0 flex-col gap-4" }, /* @__PURE__ */ React.createElement("h2", { className: "text-sm font-medium" }, "Notices"), /* @__PURE__ */ React.createElement(ChatNotice, { tone: "error", role: "alert", action: /* @__PURE__ */ React.createElement(Button, { variant: "outline", size: "sm" }, /* @__PURE__ */ React.createElement(RotateCwIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Try again") }, "Something went wrong. ", /* @__PURE__ */ React.createElement("a", { href: "#contact" }, "Contact us"), " if it keeps happening."), /* @__PURE__ */ React.createElement(ChatNotice, { action: /* @__PURE__ */ React.createElement(Button, { variant: "outline", size: "sm" }, /* @__PURE__ */ React.createElement(PlusIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Start a new chat") }, "This chat has reached its limit. ", /* @__PURE__ */ React.createElement("a", { href: "#contact" }, "Talk to our team"))), /* @__PURE__ */ React.createElement("div", { className: "min-w-0 flex-1 rounded-xl border bg-muted", style: { height: "42rem", transform: "translateZ(0)" } }, /* @__PURE__ */ React.createElement(ChatFrame, null, /* @__PURE__ */ React.createElement(ChatHeader, { title: /* @__PURE__ */ React.createElement(ChatTitle, null, "LeanWise AI") }, /* @__PURE__ */ React.createElement(Button, { variant: "ghost", size: "icon-sm", "aria-label": "New chat", title: "New chat" }, /* @__PURE__ */ React.createElement(SquarePenIcon, { "aria-hidden": "true" })), /* @__PURE__ */ React.createElement(Button, { variant: "ghost", size: "icon-sm", "aria-label": "Close", title: "Close" }, /* @__PURE__ */ React.createElement(XIcon, { "aria-hidden": "true" }))), /* @__PURE__ */ React.createElement(ChatLog, { "aria-label": "Conversation" }, /* @__PURE__ */ React.createElement(ChatMessage, { from: "user", label: "You" }, "Can I try it on my own documents?"), /* @__PURE__ */ React.createElement(ChatMessage, { from: "assistant", label: "LeanWise AI" }, /* @__PURE__ */ React.createElement("p", null, "Yes. Upload a requirements pack in the demo workspace and the first plan is ready in minutes."), /* @__PURE__ */ React.createElement(ChatActions, { "aria-label": "Answer actions" }, /* @__PURE__ */ React.createElement(ChatAction, { label: "Copy" }, /* @__PURE__ */ React.createElement(CopyIcon, { "aria-hidden": "true" })), /* @__PURE__ */ React.createElement(ChatAction, { label: "Helpful", pressed: false }, /* @__PURE__ */ React.createElement(ThumbsUpIcon, { "aria-hidden": "true" })), /* @__PURE__ */ React.createElement(ChatAction, { label: "Not helpful", pressed: false }, /* @__PURE__ */ React.createElement(ThumbsDownIcon, { "aria-hidden": "true" })))), /* @__PURE__ */ React.createElement(ChatMessage, { from: "user", label: "You" }, "Which file formats can it read?"), /* @__PURE__ */ React.createElement(ChatThinking, null, "Thinking\u2026")), /* @__PURE__ */ React.createElement(ChatComposer, { onSubmit: (e) => e.preventDefault(), disclosure: /* @__PURE__ */ React.createElement(React.Fragment, null, "AI-generated answers. ", /* @__PURE__ */ React.createElement("a", { href: "#privacy" }, "Read about privacy")) }, /* @__PURE__ */ React.createElement(ChatTextarea, { label: "Ask a question", placeholder: "Ask about LeanWise" }), /* @__PURE__ */ React.createElement(ChatSubmit, { mode: "stop", label: "Stop" }))))));
})();
