/* GENERATED from story.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { Story, Badge } = window.LeanWiseDesign_f2d907;
  const Row = ({ name, status }) => /* @__PURE__ */ React.createElement("div", { className: "lw-story-row justify-between" }, /* @__PURE__ */ React.createElement("span", null, name), status);
  lwCard("Story", "Each frame is a drawing whose words stay in the page; the motion only replays what is already there.", /* @__PURE__ */ React.createElement(
    Story,
    {
      label: "How a request is answered",
      tag: "Illustrative data",
      steps: [
        {
          stage: "You give",
          title: "Assistant",
          caption: "Drop in your files and ask a question in plain words.",
          frame: /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-2" }, /* @__PURE__ */ React.createElement(Row, { name: "handbook.pdf", status: /* @__PURE__ */ React.createElement(Badge, { variant: "outline" }, "PDF") }), /* @__PURE__ */ React.createElement(Row, { name: "policies.docx", status: /* @__PURE__ */ React.createElement(Badge, { variant: "outline" }, "Word") }))
        },
        {
          stage: "It answers",
          title: "Assistant",
          caption: "Every answer names the page it comes from.",
          frame: /* @__PURE__ */ React.createElement("p", { className: "lw-story-part lw-story-bubble" }, "Leave is booked two weeks ahead. ", /* @__PURE__ */ React.createElement("span", { className: "text-muted-foreground" }, "Handbook, p. 12"))
        }
      ]
    }
  ));
})();
