// @dsCard group="Components" name="Slider, toggle, scroll area, navigation menu" subtitle="Slider, Toggle, ScrollArea and NavigationMenu with a panel open — stock shadcn" viewport="1000x640" press="[data-slot=navigation-menu-trigger]" shows="[data-slot=navigation-menu-content]" closes="[data-slot=navigation-menu-trigger]"
const {
  Slider, Label, Toggle, ScrollArea, Separator,
  NavigationMenu, NavigationMenuList, NavigationMenuItem, NavigationMenuTrigger, NavigationMenuContent, NavigationMenuLink,
} = window.LeanWiseDesign_f2d907;

/* The stock Slider passes no name to its thumb, so the page gives it one. */
function Named() {
  const box = React.useRef(null);
  React.useEffect(() => { box.current.querySelector("[role=slider]").setAttribute("aria-labelledby", "warn-at"); }, []);
  return (
    <div ref={box} className="flex max-w-sm flex-col gap-3">
      <Label id="warn-at">Warn at 60 % of the plan</Label>
      <Slider defaultValue={[60]} max={100} step={5} />
    </div>
  );
}

/* Beside its open trigger Radix keeps a hidden stop for the Tab key that hands the focus on into the panel. */
const tabStop = () => requestAnimationFrame(() => document.querySelector("[data-slot=navigation-menu] span[aria-hidden][tabindex]")?.setAttribute("data-a11y-expect", "aria-hidden-focus"));

lwCard("Slider, toggle, scroll area, navigation menu", "Four stock parts with the theme alone.", (
  <>
    <NavigationMenu viewport={false} className="z-10" onValueChange={tabStop}>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuTrigger>Products</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul className="grid w-64 gap-1">
              <li><NavigationMenuLink href="#inspect">Inspect</NavigationMenuLink></li>
              <li><NavigationMenuLink href="#time">Time</NavigationMenuLink></li>
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem><NavigationMenuLink href="#pricing">Pricing</NavigationMenuLink></NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
    <div className="mt-28 grid grid-cols-2 gap-8">
      <div className="flex flex-col items-start gap-6 *:w-full">
        <Named />
        <div className="flex gap-2"><Toggle variant="outline" defaultPressed>Only failed</Toggle><Toggle variant="outline">Only mine</Toggle></div>
      </div>
      <ScrollArea className="h-48 rounded-lg border" type="always">
        <div className="p-4 text-sm">
          {Array.from({ length: 16 }, (_, i) => <div key={i}><a href={`#lot-${2380 + i}`}>Lot {2380 + i}</a><Separator className="my-2" /></div>)}
        </div>
      </ScrollArea>
    </div>
  </>
));
