/* GENERATED from film-player.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { FilmPlayer, Badge } = window.LeanWiseDesign_f2d907;
  const Doc = ({ name, i, status, active }) => /* @__PURE__ */ React.createElement("div", { className: "lw-app-item lw-story-part", "data-active": active || void 0, style: { "--lw-part-i": i } }, /* @__PURE__ */ React.createElement("b", null, name), /* @__PURE__ */ React.createElement("span", null, /* @__PURE__ */ React.createElement("span", { className: "lw-story-pop" }, status)));
  lwCard("Film player", "Every chapter's words stay in the page; with scripting off every chapter shows in order, never zoomed.", /* @__PURE__ */ React.createElement(
    FilmPlayer,
    {
      number: 1,
      title: "Assistant",
      slogan: "Answers from your own files",
      tag: "Illustrative data",
      crumb: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("span", { className: "lw-app-crumb-root" }, "Home \u203A Assistant \u203A "), /* @__PURE__ */ React.createElement("b", null, "Leave policy")),
      label: "Assistant, chapter by chapter",
      labels: { play: "Play", pause: "Pause", seek: "Progress" },
      chapters: [
        {
          stage: "You give",
          name: "Files",
          caption: "Drop in your files and ask a question in plain words.",
          panes: "minmax(0,1fr) minmax(0,1.4fr)",
          frame: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "lw-app-pane" }, /* @__PURE__ */ React.createElement("div", { className: "lw-app-pane-head" }, "Files"), /* @__PURE__ */ React.createElement(Doc, { i: 0, name: "Handbook", status: /* @__PURE__ */ React.createElement(Badge, { variant: "outline" }, "PDF") }), /* @__PURE__ */ React.createElement(Doc, { i: 1, name: "Policies", status: /* @__PURE__ */ React.createElement(Badge, { variant: "outline" }, "Word") })), /* @__PURE__ */ React.createElement("div", { className: "lw-app-pane", "data-narrow": true }, /* @__PURE__ */ React.createElement("div", { className: "lw-app-pad" }, /* @__PURE__ */ React.createElement("p", { className: "lw-app-bubble lw-story-part", style: { "--lw-part-i": 2 } }, /* @__PURE__ */ React.createElement("span", { className: "lw-story-wipe" }, "How far ahead is leave booked?")))))
        },
        {
          stage: "It answers",
          name: "Answer",
          caption: "Every answer names the page it comes from.",
          panes: "minmax(0,1fr) minmax(0,1.4fr)",
          focus: [0.35, 0.85],
          frame: /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement("div", { className: "lw-app-pane" }, /* @__PURE__ */ React.createElement("div", { className: "lw-app-page" }, /* @__PURE__ */ React.createElement("h4", null, "Handbook"), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("i", null), /* @__PURE__ */ React.createElement("i", null))), /* @__PURE__ */ React.createElement("div", { className: "lw-app-pane", "data-narrow": true }, /* @__PURE__ */ React.createElement("div", { className: "lw-app-pad" }, /* @__PURE__ */ React.createElement("div", { className: "lw-app-card lw-story-part", "data-tone": "brand", "data-focus": true, style: { "--lw-part-i": 0 } }, /* @__PURE__ */ React.createElement("p", { className: "lw-app-note" }, "Leave is booked two weeks ahead."), /* @__PURE__ */ React.createElement("p", { className: "lw-app-quote" }, "Handbook, page 12")))))
        }
      ]
    }
  ));
})();
