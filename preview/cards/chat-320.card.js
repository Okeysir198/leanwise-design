/* GENERATED from chat-320.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const NAME = "Chat, 320px";
  const {
    ChatFrame,
    ChatHeader,
    ChatTitle,
    ChatLog,
    ChatEmpty,
    ChatChips,
    ChatMessage,
    ChatSources,
    ChatActions,
    ChatAction,
    ChatComposer,
    ChatTextarea,
    ChatSubmit,
    Button,
    Card,
    CopyIcon,
    ThumbsUpIcon,
    ThumbsDownIcon,
    SquarePenIcon,
    XIcon,
    CalendarIcon
  } = window.LeanWiseDesign_f2d907;
  const STARTERS = ["What does LeanWise do for test planning?", "How does cross-checking work on a 400-page requirements pack?", "Can I try it on my own documents?"];
  const H = 664;
  const Header = ({ newChat }) => /* @__PURE__ */ React.createElement(ChatHeader, { title: /* @__PURE__ */ React.createElement(ChatTitle, null, "LeanWise AI") }, newChat && /* @__PURE__ */ React.createElement(Button, { variant: "ghost", size: "icon-sm", "aria-label": "New chat", title: "New chat" }, /* @__PURE__ */ React.createElement(SquarePenIcon, { "aria-hidden": "true" })), /* @__PURE__ */ React.createElement(Button, { variant: "ghost", size: "icon-sm", "aria-label": "Close", title: "Close" }, /* @__PURE__ */ React.createElement(XIcon, { "aria-hidden": "true" })));
  const Composer = ({ draft = "", hint }) => /* @__PURE__ */ React.createElement(ChatComposer, { onSubmit: (e) => e.preventDefault(), hint, disclosure: /* @__PURE__ */ React.createElement(React.Fragment, null, "AI-generated answers. ", /* @__PURE__ */ React.createElement("a", { href: "#privacy" }, "Read about privacy")) }, /* @__PURE__ */ React.createElement(ChatTextarea, { label: "Ask a question", placeholder: "Ask about LeanWise", defaultValue: draft }), /* @__PURE__ */ React.createElement(ChatSubmit, { label: "Send", ready: draft !== "" }));
  const Screen = ({ title, children }) => /* @__PURE__ */ React.createElement("section", { className: "flex flex-col gap-2" }, /* @__PURE__ */ React.createElement("h2", { className: "text-sm font-medium" }, title), /* @__PURE__ */ React.createElement("div", { className: "-mx-8 border-y bg-muted", style: { height: H, transform: "translateZ(0)", "--vv-height": `${H}px` } }, children));
  const EmptyLog = () => /* @__PURE__ */ React.createElement(ChatLog, { "aria-label": "Conversation" }, /* @__PURE__ */ React.createElement(ChatEmpty, { title: "Ask about LeanWise" }, /* @__PURE__ */ React.createElement(ChatChips, { label: "Try asking", chips: STARTERS.map((label) => ({ label })) })));
  lwCard(NAME, "The chat block on a phone: an inset card. Empty (compact, starters anchored above the composer), the input focused (full height) and a conversation with sources, a demo card, answer actions and follow-ups.", /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Screen, { title: "Empty" }, /* @__PURE__ */ React.createElement(ChatFrame, { size: "compact" }, /* @__PURE__ */ React.createElement(Header, null), /* @__PURE__ */ React.createElement(EmptyLog, null), /* @__PURE__ */ React.createElement(Composer, null))), /* @__PURE__ */ React.createElement(Screen, { title: "Input focused (full height)" }, /* @__PURE__ */ React.createElement(ChatFrame, { size: "full" }, /* @__PURE__ */ React.createElement(Header, null), /* @__PURE__ */ React.createElement(EmptyLog, null), /* @__PURE__ */ React.createElement(Composer, { draft: "Which regulations do you check against?", hint: "40 / 500 characters" }))), /* @__PURE__ */ React.createElement(Screen, { title: "Conversation" }, /* @__PURE__ */ React.createElement(ChatFrame, { size: "full" }, /* @__PURE__ */ React.createElement(Header, { newChat: true }), /* @__PURE__ */ React.createElement(ChatLog, { "aria-label": "Conversation" }, /* @__PURE__ */ React.createElement(ChatMessage, { from: "user", label: "You" }, "What does LeanWise do for test planning?"), /* @__PURE__ */ React.createElement(ChatMessage, { from: "assistant", label: "LeanWise AI" }, /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-2" }, /* @__PURE__ */ React.createElement("p", null, "It reads your requirements and drafts the test plan for you:"), /* @__PURE__ */ React.createElement("ul", { className: "flex list-disc flex-col gap-1 ps-5 marker:text-muted-foreground" }, /* @__PURE__ */ React.createElement("li", null, "every requirement traced to a test case"), /* @__PURE__ */ React.createElement("li", null, "gaps and conflicts flagged before review"))), /* @__PURE__ */ React.createElement(ChatSources, { label: "Sources", links: [
    { href: "#test-planning", label: "Automated test planning" },
    { href: "#cross-check", label: "How we cross-check a requirements pack against every regulation it cites" }
  ] }), /* @__PURE__ */ React.createElement(Card, { className: "gap-2 p-3" }, /* @__PURE__ */ React.createElement("p", null, "See it on your own documents in a 30-minute demo."), /* @__PURE__ */ React.createElement(Button, { size: "sm", className: "self-end bg-cta text-cta-foreground hover:bg-cta/90" }, /* @__PURE__ */ React.createElement(CalendarIcon, { "data-icon": "inline-start", "aria-hidden": "true" }), "Book a demo")), /* @__PURE__ */ React.createElement(ChatActions, { "aria-label": "Answer actions" }, /* @__PURE__ */ React.createElement(ChatAction, { label: "Copy" }, /* @__PURE__ */ React.createElement(CopyIcon, { "aria-hidden": "true" })), /* @__PURE__ */ React.createElement(ChatAction, { label: "Helpful", pressed: true }, /* @__PURE__ */ React.createElement(ThumbsUpIcon, { "aria-hidden": "true" })), /* @__PURE__ */ React.createElement(ChatAction, { label: "Not helpful", pressed: false }, /* @__PURE__ */ React.createElement(ThumbsDownIcon, { "aria-hidden": "true" }))), /* @__PURE__ */ React.createElement(ChatChips, { label: "Ask next", chips: [{ label: "How long does a first plan take?" }, { label: "Which file formats can it read?" }] }))), /* @__PURE__ */ React.createElement(Composer, null)))));
})();
