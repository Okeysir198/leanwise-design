// @dsCard group="Blocks" name="Statistic cards" subtitle="StatCard, HexGauge on the one filled FeatureCard, and Meter in a full-width table: the numbers of a report page" viewport="1100x900"
const {
  StatCard, StatChange, HexGauge, FeatureCard, Meter, HexMark, Card, CardHeader, CardTitle, CardContent,
  Table, TableHeader, TableBody, TableRow, TableHead, TableCell, FileTextIcon, UsersIcon,
} = window.LeanWiseDesign_f2d907;
const ROWS = [["Oak chair", 12, 100, "good"], ["Side table", 8, 88, "good"], ["Drawer cabinet", 5, 60, "bad"]];
lwCard("Statistic cards", "One filled card for the number that matters most, white ones for the rest.", (
  <div className="flex flex-col gap-6">
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
      <FeatureCard className="col-span-2 lg:col-span-1 lg:row-span-2">
        <HexGauge value={94} label="Pass rate: 94 percent"><span className="text-5xl font-semibold tracking-tight tabular-nums">94%</span></HexGauge>
        <p className="text-lg font-semibold">Pass rate</p>
      </FeatureCard>
      <StatCard label="Lots inspected" value="36" icon={<FileTextIcon />} trend={[22, 25, 24, 30, 28, 33, 36]} change={{ children: "6 more", direction: "up", tone: "good" }} />
      <StatCard label="Failed" value="2" icon={<FileTextIcon />} trend={[6, 5, 7, 4, 5, 3, 2]} change={{ children: "3 fewer", direction: "down", tone: "good" }} />
      <StatCard label="Time to approve" value="1.8" unit="h" icon={<UsersIcon />} trend={[1.2, 1.1, 1.4, 1.3, 1.6, 1.5, 1.8]} change={{ children: "0.6 longer", direction: "up", tone: "bad" }} />
      <StatCard label="Claims" value="25" unit="%" note="3 of 12 lots" icon={<UsersIcon />} change={{ children: "No change" }} />
    </div>
    <Card>
      <CardHeader><CardTitle>By product</CardTitle></CardHeader>
      <CardContent className="px-0">
        <Table>
          <TableHeader><TableRow><TableHead>Product</TableHead><TableHead className="text-right">Lots</TableHead><TableHead>Passed</TableHead><TableHead>Change</TableHead></TableRow></TableHeader>
          <TableBody>
            {ROWS.map(([name, lots, rate, tone]) => (
              <TableRow key={name}>
                <TableCell><span className="flex items-center gap-3 font-medium"><HexMark aria-hidden="true" tone={tone === "bad" ? "alert" : "brand"}><FileTextIcon /></HexMark>{name}</span></TableCell>
                <TableCell className="text-right">{lots}</TableCell>
                <TableCell><Meter value={rate} tone={tone} className="max-w-60" /></TableCell>
                <TableCell><StatChange direction={tone === "bad" ? "down" : "up"} tone={tone}>4</StatChange></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  </div>
));
