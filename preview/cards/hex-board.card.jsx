// @dsCard group="Blocks" name="Hex board" subtitle="HexBoard, HexLegend and HexMark: one cell per piece of work in the logo's hexagon; a waiting cell has a dot, an alert a cross" viewport="1100x760"
const { HexBoard, HexLegend, HexMark, FileTextIcon, UsersIcon, Card, CardHeader, CardTitle, CardDescription, CardContent } = window.LeanWiseDesign_f2d907;

const WORD = { done: "passed", wait: "waiting", alert: "failed", empty: "planned" };
const cells = Array.from({ length: 40 }, (_, i) => (i > 35 ? "empty" : i > 31 ? "wait" : i === 9 || i === 22 ? "alert" : "done"))
  .map((tone, i) => ({ tone, label: `Lot ${2380 + i}: ${WORD[tone]}` }));
const LEGEND = [
  { tone: "done", label: "Passed", value: 30 }, { tone: "wait", label: "Waiting", value: 4 },
  { tone: "alert", label: "Failed", value: 2 }, { tone: "empty", label: "Planned", value: 4 },
];
const Board = () => (
  <div className="flex flex-col gap-6">
    <HexBoard cells={cells} label="40 lots this week: 30 passed, 4 waiting, 2 failed, 4 planned" caption="One cell is one lot, the newest at the end." />
    <HexLegend items={LEGEND} />
  </div>
);

lwCard("Hex board", "The logo's hexagon carries the work itself, so the picture is information.", (
  <div className="flex flex-col gap-6">
    <div className="grid gap-6 md:grid-cols-2">
      <Card><CardHeader><CardTitle>Lots this week</CardTitle><CardDescription>On a card</CardDescription></CardHeader><CardContent><Board /></CardContent></Card>
      <div className="dark bg-brand-900 from-brand-900 to-background text-foreground rounded-xl bg-linear-160 p-5"><p className="pb-4 font-semibold">On the navy panel</p><Board /></div>
    </div>
    <div className="flex flex-wrap items-center gap-3">
      <HexMark>MH</HexMark><HexMark className="h-12 text-sm">VD</HexMark>
      <HexMark tone="done"><FileTextIcon /></HexMark><HexMark tone="wait"><UsersIcon /></HexMark><HexMark tone="alert"><UsersIcon /></HexMark><HexMark tone="empty"><FileTextIcon /></HexMark>
    </div>
  </div>
));
