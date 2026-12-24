// @dsCard group="Blocks" name="Flow" subtitle="A chain of cards with a labelled connector, the same chain upright, and a graph with a fan-in, a decision and a way back" viewport="1200x1080"
const { Flow, FileTextIcon, CheckIcon, UsersIcon } = window.LeanWiseDesign_f2d907;

const STEPS = [
  { id: "send", label: "Send the file", sub: "PDF or Word", icon: <FileTextIcon /> },
  { id: "check", label: "One check", sub: "Every value, once", icon: <CheckIcon />, current: true, featured: true },
  { id: "sign", label: "Sign off", sub: "The person in charge", icon: <UsersIcon /> },
];

lwCard("Flow", "A chain when every step leads to the next one, a graph when any does not; the graph is also said in words.", (
  <>
    <Flow arrows nodes={STEPS} edges={[["send", "check"], { from: "check", to: "sign", label: "all passed" }]} />
    <Flow orientation="vertical" nodes={STEPS} className="max-w-md" />
    <Flow
      label="How a submission is checked"
      tableLabels={{ step: "Step", leadsTo: "Leads to", none: "Nothing, this is a result" }}
      nodes={[
        { id: "pack", label: "Compliance package", kind: "input" },
        { id: "standard", label: "Standard", kind: "input" },
        { id: "check", label: "One check", kind: "decision", current: true },
        { id: "result", label: "A status per value", kind: "output" },
        { id: "fix", label: "Values to correct", kind: "step" },
      ]}
      edges={[["pack", "check"], ["standard", "check"], ["check", "result"], ["check", "fix"], { from: "fix", to: "check", kind: "back" }]}
    />
  </>
));
