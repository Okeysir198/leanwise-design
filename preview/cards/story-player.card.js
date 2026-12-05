/* GENERATED from story-player.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { StoryPlayer, Badge } = window.LeanWiseDesign_f2d907;
  const Row = ({ name, status, i }) => /* @__PURE__ */ React.createElement("div", { className: "lw-story-row lw-story-part justify-between", style: { "--lw-part-i": i } }, /* @__PURE__ */ React.createElement("span", null, name), /* @__PURE__ */ React.createElement("span", { className: "lw-story-pop" }, status));
  lwCard("Story player", "Every scene's words stay in the page; with scripting off every scene shows in order.", /* @__PURE__ */ React.createElement(
    StoryPlayer,
    {
      label: "How a request is answered",
      title: "Assistant",
      tag: "Illustrative data",
      labels: { play: "Play", pause: "Pause", seek: "Progress" },
      steps: [
        {
          stage: "You give",
          caption: "Drop in your files and ask a question in plain words.",
          frame: /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-2" }, /* @__PURE__ */ React.createElement(Row, { i: 0, name: "handbook.pdf", status: /* @__PURE__ */ React.createElement(Badge, { variant: "outline" }, "PDF") }), /* @__PURE__ */ React.createElement(Row, { i: 1, name: "policies.docx", status: /* @__PURE__ */ React.createElement(Badge, { variant: "outline" }, "Word") }))
        },
        {
          stage: "It answers",
          caption: "Every answer names the page it comes from.",
          frame: /* @__PURE__ */ React.createElement("p", { className: "lw-story-part lw-story-bubble" }, /* @__PURE__ */ React.createElement("span", { className: "lw-story-wipe" }, "Leave is booked two weeks ahead."), " ", /* @__PURE__ */ React.createElement("span", { className: "relative text-muted-foreground" }, "Handbook, p. 12", /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", className: "lw-story-cursor", style: { "--lw-cursor-at": 1 } })))
        }
      ]
    }
  ));
})();
