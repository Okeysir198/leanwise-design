// @dsCard group="Blocks" name="Timeline and milestones" subtitle="Timeline as a vertical history and, with milestones, side by side; solid line up to the current step, dashed after it" viewport="1100x640"
const { Timeline, ArrowUpIcon, Card, CardHeader, CardTitle, CardContent } = window.LeanWiseDesign_f2d907;
const STATES = { done: "done", now: "current", next: "to come", late: "late" };
const STEPS = [
  { title: "Received", time: "21 Dec, 08:10" }, { title: "Inspected", time: "23 Dec, 09:40" },
  { title: "Approval", time: "Today", state: "now" }, { title: "Shipping", time: "28 Dec", state: "next" },
];
const EVENTS = [
  { title: "Sent for approval", time: "23 Dec, 10:02", detail: "2 photos and the signed checklist are attached.", state: "now", icon: <ArrowUpIcon /> },
  { title: "Moisture above the limit", time: "23 Dec, 09:31", detail: "Two pieces set aside.", state: "late" },
  { title: "Inspection started", time: "23 Dec, 09:05" },
];
lwCard("Timeline and milestones", "One order of events, two shapes.", (
  <div className="flex flex-col gap-6">
    <Card><CardHeader><CardTitle>Milestones</CardTitle></CardHeader><CardContent><Timeline milestones items={STEPS} stateLabels={STATES} aria-label="Milestones of lot 2416" /></CardContent></Card>
    <Card><CardHeader><CardTitle>History</CardTitle></CardHeader><CardContent><Timeline items={EVENTS} stateLabels={STATES} aria-label="History of lot 2416" /></CardContent></Card>
  </div>
));
