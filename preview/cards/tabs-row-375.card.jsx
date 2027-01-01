// @dsCard group="Blocks" name="Tabs row, 375px" subtitle="TabsRow in place of TabsList: more tabs than a phone has room for, in one row that scrolls, the chosen one in view" viewport="375x420"
const { Tabs, TabsRow, TabsTrigger, TabsContent } = window.LeanWiseDesign_f2d907;

const TABS = ["Company", "People", "Calendars", "Devices", "Connections"];

lwCard("Tabs row", "An edge with more behind it fades. Where all tabs fit, it is the stock list.", (
  <div className="flex flex-col gap-8">
    <Tabs defaultValue="Devices">
      <TabsRow aria-label="Settings">{TABS.map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsRow>
      {TABS.map((t) => <TabsContent key={t} value={t} className="text-muted-foreground">{t}</TabsContent>)}
    </Tabs>
    <Tabs defaultValue="Company">
      <TabsRow variant="line" aria-label="Settings, underlined">{TABS.map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsRow>
      {TABS.map((t) => <TabsContent key={t} value={t} className="text-muted-foreground">{t}</TabsContent>)}
    </Tabs>
    <Tabs defaultValue="Day">
      <TabsRow aria-label="Period">{["Day", "Week"].map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}</TabsRow>
      {["Day", "Week"].map((t) => <TabsContent key={t} value={t} className="text-muted-foreground">{t}</TabsContent>)}
    </Tabs>
  </div>
));
