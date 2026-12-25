// @dsCard group="Blocks" name="Site header panel" subtitle="SiteHeader with a group's panel open: heading line, link cards with image, icon, status and description, a featured column and a footer link; LanguageToggle and a binary ThemeToggle in the actions" viewport="1280x900"
const {
  SiteHeader, ThemeToggle, LanguageToggle, Button, TestPlanIllustration, CrossCheckIllustration, TestPlanIcon, CrossCheckIcon,
  SearchIcon, CheckCircle2Icon,
  CalendarIcon,
} = window.LeanWiseDesign_f2d907;

const ITEMS = [
  { title: "Product", heading: "The platform", status: { label: "Beta", tone: "info" }, footer: { title: "All features", href: "#features" },
    featured: (
      <a href="#film" className="border-border bg-card text-card-foreground flex h-full flex-col gap-2 rounded-lg border p-3 no-underline">
        <TestPlanIllustration className="bg-muted rounded-md" />
        <span className="text-sm font-medium">Watch the two-minute tour</span>
        <span className="text-muted-foreground text-sm">From requirements to a reviewed plan.</span>
      </a>
    ),
    items: [
      { title: "Test planning", href: "#plan", icon: <TestPlanIcon />, image: <TestPlanIllustration />, status: { label: "New", tone: "success" }, description: "Turn requirements into a ticked plan." },
      { title: "Cross-check", href: "#check", icon: <CrossCheckIcon />, image: <CrossCheckIllustration />, description: "Match two documents row by row and flag gaps." },
      { title: "Search", href: "#search", icon: <SearchIcon />, description: "Find any clause across every pack.", current: true },
      { title: "Review", href: "#review", icon: <CheckCircle2Icon />, status: { label: "Soon", tone: "warning" }, description: "Sign off with a full audit trail." },
    ] },
  { title: "Giải pháp", href: "#solutions" },
  { title: "Khách hàng", href: "#customers" },
  { title: "Bảng giá", href: "#pricing" },
];

function OpenFirstGroup({ children }) {
  const ref = React.useRef(null);
  React.useEffect(() => { const d = ref.current?.querySelector(".lw-site-nav-group details"); if (d) d.open = true; }, []);
  return <div ref={ref} className="border-border -mx-8 min-h-[44rem] border-y">{children}</div>;
}

lwCard("Site header panel, 1280px", "A group opens a panel of link cards under its summary, inside the container; only the open summary is tinted.", (
  <OpenFirstGroup>
    <SiteHeader
      brand={<a className="lw-site-brand" href="#top"><img src="../../assets/logo-lockup.svg" alt="LeanWise" /></a>}
      items={ITEMS}
      actions={<><LanguageToggle href="#en" other="EN" label="English" hrefLang="en" lang="en" /><ThemeToggle binary /></>}
      cta={<Button className="bg-cta text-cta-foreground hover:bg-cta/90" asChild><a href="#demo"><CalendarIcon data-icon="inline-start" aria-hidden="true" />Đặt lịch demo</a></Button>}
      menuFooter={<><LanguageToggle href="#en" other="EN" label="English" hrefLang="en" lang="en" /><ThemeToggle binary /></>}
    />
  </OpenFirstGroup>
));
