/* GENERATED from flow.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { Flow, FileTextIcon, CheckIcon, UsersIcon } = window.LeanWiseDesign_f2d907;
  const STEPS = [
    { id: "send", label: "Send the file", sub: "PDF or Word", icon: /* @__PURE__ */ React.createElement(FileTextIcon, null) },
    { id: "check", label: "One check", sub: "Every value, once", icon: /* @__PURE__ */ React.createElement(CheckIcon, null), current: true, featured: true },
    { id: "sign", label: "Sign off", sub: "The person in charge", icon: /* @__PURE__ */ React.createElement(UsersIcon, null) }
  ];
  lwCard("Flow", "A chain when every step leads to the next one, a graph when any does not; the graph is also said in words.", /* @__PURE__ */ React.createElement(React.Fragment, null, /* @__PURE__ */ React.createElement(Flow, { arrows: true, nodes: STEPS, edges: [["send", "check"], { from: "check", to: "sign", label: "all passed" }] }), /* @__PURE__ */ React.createElement(Flow, { orientation: "vertical", nodes: STEPS, className: "max-w-md" }), /* @__PURE__ */ React.createElement(
    Flow,
    {
      label: "How a submission is checked",
      tableLabels: { step: "Step", leadsTo: "Leads to", none: "Nothing, this is a result" },
      nodes: [
        { id: "pack", label: "Compliance package", kind: "input" },
        { id: "standard", label: "Standard", kind: "input" },
        { id: "check", label: "One check", kind: "decision", current: true },
        { id: "result", label: "A status per value", kind: "output" },
        { id: "fix", label: "Values to correct", kind: "step" }
      ],
      edges: [["pack", "check"], ["standard", "check"], ["check", "result"], ["check", "fix"], { from: "fix", to: "check", kind: "back" }]
    }
  )));
})();
