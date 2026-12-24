/* GENERATED from hex-board.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { HexBoard, HexLegend, HexMark, FileTextIcon, UsersIcon, Card, CardHeader, CardTitle, CardDescription, CardContent } = window.LeanWiseDesign_f2d907;
  const WORD = { done: "passed", wait: "waiting", alert: "failed", empty: "planned" };
  const cells = Array.from({ length: 40 }, (_, i) => i > 35 ? "empty" : i > 31 ? "wait" : i === 9 || i === 22 ? "alert" : "done").map((tone, i) => ({ tone, label: `Lot ${2380 + i}: ${WORD[tone]}` }));
  const LEGEND = [
    { tone: "done", label: "Passed", value: 30 },
    { tone: "wait", label: "Waiting", value: 4 },
    { tone: "alert", label: "Failed", value: 2 },
    { tone: "empty", label: "Planned", value: 4 }
  ];
  const Board = () => /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6" }, /* @__PURE__ */ React.createElement(HexBoard, { cells, label: "40 lots this week: 30 passed, 4 waiting, 2 failed, 4 planned", caption: "One cell is one lot, the newest at the end." }), /* @__PURE__ */ React.createElement(HexLegend, { items: LEGEND }));
  lwCard("Hex board", "The logo's hexagon carries the work itself, so the picture is information.", /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6" }, /* @__PURE__ */ React.createElement("div", { className: "grid gap-6 md:grid-cols-2" }, /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Lots this week"), /* @__PURE__ */ React.createElement(CardDescription, null, "On a card")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement(Board, null))), /* @__PURE__ */ React.createElement("div", { className: "dark bg-brand-900 from-brand-900 to-background text-foreground rounded-xl bg-linear-160 p-5" }, /* @__PURE__ */ React.createElement("p", { className: "pb-4 font-semibold" }, "On the navy panel"), /* @__PURE__ */ React.createElement(Board, null))), /* @__PURE__ */ React.createElement("div", { className: "flex flex-wrap items-center gap-3" }, /* @__PURE__ */ React.createElement(HexMark, null, "MH"), /* @__PURE__ */ React.createElement(HexMark, { className: "h-12 text-sm" }, "VD"), /* @__PURE__ */ React.createElement(HexMark, { tone: "done" }, /* @__PURE__ */ React.createElement(FileTextIcon, null)), /* @__PURE__ */ React.createElement(HexMark, { tone: "wait" }, /* @__PURE__ */ React.createElement(UsersIcon, null)), /* @__PURE__ */ React.createElement(HexMark, { tone: "alert" }, /* @__PURE__ */ React.createElement(UsersIcon, null)), /* @__PURE__ */ React.createElement(HexMark, { tone: "empty" }, /* @__PURE__ */ React.createElement(FileTextIcon, null)))));
})();
