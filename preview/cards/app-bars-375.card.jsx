// @dsCard group="Blocks" name="App bars, 375px" subtitle="Bottom nav and save bar at 375px: the save bar sits on the nav; alone, 1rem above the bottom; with the reason a save was refused" viewport="375x2140"
const {
  BottomNav, SaveBar, Field, FieldGroup, FieldLabel, Input,
  UsersIcon, MessageSquareIcon, DatabaseIcon, SettingsIcon,
} = window.LeanWiseDesign_f2d907;

const SECTIONS = [
  { title: "Customers", href: "#customers", icon: UsersIcon },
  { title: "Ask", href: "#ask", icon: MessageSquareIcon },
  { title: "Sources", href: "#sources", icon: DatabaseIcon },
  { title: "Settings", href: "#settings", icon: SettingsIcon, current: true },
];

const Form = ({ id, ...bar }) => (
  <form className="flex flex-col gap-4 p-4 max-md:pb-(--bottom-nav-h)" onSubmit={(e) => e.preventDefault()}>
    <FieldGroup>
      {["Name", "Website", "Email", "Phone", "Address", "Opening hours"].map((label) => (
        <Field key={label}>
          <FieldLabel htmlFor={`${id}-${label}`}>{label}</FieldLabel>
          <Input id={`${id}-${label}`} />
        </Field>
      ))}
    </FieldGroup>
    <SaveBar changed {...bar} onUndo={() => {}} />
  </form>
);

/* The nav is position: fixed; a transformed box stands in for the phone's screen. */
const Screen = ({ title, style, children }) => (
  <section className="flex flex-col gap-2">
    <h2 className="text-sm font-medium">{title}</h2>
    <div className="bg-background -mx-8 h-[560px] border-y" style={{ transform: "translateZ(0)", ...style }}>{children}</div>
  </section>
);

lwCard("App bars, 375px", "One bar for the app's sections; the save bar shows only while there is something to save.", (
  <div className="flex flex-col gap-6">
    <Screen title="Both bars">
      <div className="h-full scroll-pb-(--bottom-clear) overflow-y-auto"><Form id="both" /></div>
      <BottomNav aria-label="Sections" items={SECTIONS} />
    </Screen>
    <Screen title="Save bar alone, saving" style={{ "--bottom-nav-h": "1rem" }}>
      <div className="h-full scroll-pb-(--bottom-clear) overflow-y-auto"><Form id="alone" saving /></div>
    </Screen>
    <Screen title="A refused save">
      <div className="h-full scroll-pb-(--bottom-clear) overflow-y-auto"><Form id="refused" error="Not saved: another person changed the website. Load the page again to see it." /></div>
      <BottomNav aria-label="Sections" items={SECTIONS} />
    </Screen>
  </div>
));
