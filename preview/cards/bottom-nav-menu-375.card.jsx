// @dsCard group="Blocks" name="Phone menu, 375px" subtitle="BottomNavMenu as the last entry of a BottomNav: the other pages, the person, language, theme and sign out in one sheet; the header has no menu of its own" viewport="375x700"
const {
  AppHeader, AppHeaderRow, BottomNav, BottomNavMenu, Button, LanguageToggle, SheetClose, ThemeToggle, UserLabel,
  UsersIcon, MessageSquareIcon, DatabaseIcon, SettingsIcon, FileTextIcon, HomeIcon, LogOutIcon,
} = window.LeanWiseDesign_f2d907;

const DAILY = [
  { title: "Home", href: "#home", icon: HomeIcon },
  { title: "Ask", href: "#ask", icon: MessageSquareIcon },
  { title: "Sources", href: "#sources", icon: DatabaseIcon },
  { title: "Reports", href: "#reports", icon: FileTextIcon },
];
const REST = [
  { title: "People", href: "#people", icon: UsersIcon, badge: 2, current: true },
  { title: "Settings", href: "#settings", icon: SettingsIcon },
];

lwCard("Phone menu, 375px", "One menu, in the bar. Four pages stand beside it.", (
  <div>
    <AppHeader brand={<a href="#home" className="font-semibold">LeanWise</a>} title="People" />
    <BottomNav aria-label="Sections" items={DAILY} menu={
      <BottomNavMenu
        defaultOpen items={REST} account={<UserLabel user={{ name: "Lan Nguyen", initials: "LN", email: "lan@example.com" }} />}
        footer={<AppHeaderRow className="gap-1"><SheetClose asChild><Button variant="ghost" className="-ml-3 min-h-11 px-3 text-base font-normal"><LogOutIcon data-icon="inline-start" aria-hidden="true" />Sign out</Button></SheetClose><span className="ml-auto flex items-center"><LanguageToggle href="#vi" other="VI" label="Tiếng Việt" lang="vi" /><ThemeToggle /></span></AppHeaderRow>}
      />
    } />
  </div>
));
