// @dsCard group="Blocks" name="Marketing chrome, 320px" subtitle="SiteHeader at the narrowest width: menu disclosure, a binary ThemeToggle, actions and CTA in one row, chips wrapping" viewport="320x900"
const { SiteHeader, ThemeToggle, SectionNav, Button, Badge, Card, CardHeader, CardTitle, CardDescription, CardContent, CalendarIcon } = window.LeanWiseDesign_f2d907;

const ITEMS = [
  { title: "Product", items: [
    { title: "Overview", href: "#overview" },
    { title: "Workflow", href: "#workflow" },
    { title: "Security", href: "#security" },
  ] },
  { title: "Customers", href: "#customers" },
  { title: "Pricing", href: "#pricing", current: true },
  { title: "Blog", href: "#blog" },
];

const LONG = "Phát hành giới hạn, bật theo từng người dùng";

lwCard("Marketing chrome, 320px", "The header works with JavaScript off; a chip wraps a long label instead of clipping it.", (
  <>
    <div className="border-border -mx-8 border-y">
      <SiteHeader
        brand={<a className="lw-site-brand" href="#top"><picture><source media="(max-width: 479.98px)" srcSet="../../assets/logo-mark.svg" /><img src="../../assets/logo-lockup.svg" alt="LeanWise" /></picture></a>}
        items={ITEMS}
        actions={<><ThemeToggle binary /><Button variant="ghost" size="sm" asChild><a href="#vi" hrefLang="vi" lang="vi">VI</a></Button></>}
        cta={<Button className="bg-cta text-cta-foreground hover:bg-cta/90" asChild><a href="#demo"><CalendarIcon data-icon="inline-start" aria-hidden="true" />Book a demo</a></Button>}
      />
    </div>
    <div className="flex flex-col gap-6">
      <SectionNav sticky aria-label="On this page" items={[
        { title: "Status chips", href: "#chips", current: true },
        { title: "On a stock Badge", href: "#badge" },
      ]} />
      <div className="flex flex-col gap-6">
        <div id="chips" className="flex flex-wrap items-start gap-4">
          {["success", "warning", "danger", "info", "neutral"].map((tone) => (
            <Card key={tone} className="w-full">
              <CardHeader>
                <CardTitle>Rollout</CardTitle>
                <CardDescription>data-tone="{tone}"</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                <span className="lw-chip" data-tone={tone}>{LONG}</span>
                <span className="lw-chip" data-tone={tone}>Live</span>
              </CardContent>
            </Card>
          ))}
        </div>
        <div id="badge" className="flex flex-wrap items-center gap-2">
          <Badge>Stock Badge</Badge>
          <Badge className="lw-chip" data-tone="warning">{LONG}</Badge>
          <Badge className="lw-chip" data-tone="success">Generally available</Badge>
        </div>
      </div>
    </div>
  </>
));
