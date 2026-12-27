// @dsCard group="Blocks" name="Notice bar" subtitle="NoticeBar as the notice of an AppShell on a phone, under the AppHeader with its way back; the three tones" viewport="375x760"
const { AppShell, AppHeader, NoticeBar, OfflineBar, StatCard, HomeIcon, FileTextIcon } = window.LeanWiseDesign_f2d907;
const PAGES = [{ title: "Home", href: "#home", icon: HomeIcon }, { title: "Lots", href: "#lots", icon: FileTextIcon, current: true, badge: "3" }];

lwCard("Notice bar", "One line for a state the whole app is in.", (
  <div className="-mx-4 flex flex-col gap-6">
    <AppShell
      className="min-h-0!"
      nav={[{ items: [{ title: "Lots", url: "#lots", icon: FileTextIcon, isActive: true }] }]}
      phoneHeader={<AppHeader className="relative!" brand={null} title="Lot 4711" back={{ href: "#lots", label: "Lots", onClick: (e) => e.preventDefault() }} items={PAGES} />}
      notice={<NoticeBar className="relative!">No connection. Your work is kept on this device.</NoticeBar>}
    >
      <StatCard label="Checked" value="8" note="of 12 pieces" />
    </AppShell>
    <OfflineBar className="static!" />
    <NoticeBar className="static!" tone="info" action={<a href="#sync" className="underline underline-offset-4">Send now</a>}>3 records wait to be sent</NoticeBar>
    <NoticeBar className="static!" tone="destructive">This account closes on 31 January</NoticeBar>
  </div>
));
