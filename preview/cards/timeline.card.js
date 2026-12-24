/* GENERATED from timeline.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { Timeline, ArrowUpIcon, Card, CardHeader, CardTitle, CardContent } = window.LeanWiseDesign_f2d907;
  const STATES = { done: "done", now: "current", next: "to come", late: "late" };
  const STEPS = [
    { title: "Received", time: "21 Dec, 08:10" },
    { title: "Inspected", time: "23 Dec, 09:40" },
    { title: "Approval", time: "Today", state: "now" },
    { title: "Shipping", time: "28 Dec", state: "next" }
  ];
  const EVENTS = [
    { title: "Sent for approval", time: "23 Dec, 10:02", detail: "2 photos and the signed checklist are attached.", state: "now", icon: /* @__PURE__ */ React.createElement(ArrowUpIcon, null) },
    { title: "Moisture above the limit", time: "23 Dec, 09:31", detail: "Two pieces set aside.", state: "late" },
    { title: "Inspection started", time: "23 Dec, 09:05" }
  ];
  lwCard("Timeline and milestones", "One order of events, two shapes.", /* @__PURE__ */ React.createElement("div", { className: "flex flex-col gap-6" }, /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Milestones")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement(Timeline, { milestones: true, items: STEPS, stateLabels: STATES, "aria-label": "Milestones of lot 2416" }))), /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "History")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement(Timeline, { items: EVENTS, stateLabels: STATES, "aria-label": "History of lot 2416" })))));
})();
