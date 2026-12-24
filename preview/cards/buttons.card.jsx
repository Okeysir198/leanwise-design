// @dsCard group="Components" name="Buttons" subtitle="Stock shadcn Button: six variants, four sizes, the amber CTA, loading and disabled" viewport="1000x700"
const { Button, Spinner, PlusIcon, CopyIcon, Trash2Icon, SaveIcon, UserPlusIcon, FunnelIcon, EyeIcon, CheckIcon, XIcon, SquarePenIcon } = window.LeanWiseDesign_f2d907;

const VARIANTS = ["default", "secondary", "outline", "ghost", "link", "destructive"];

lwCard("Buttons", "Amber is a CTA — one per view: bg-cta text-cta-foreground on the stock Button.", (
  <>
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">Variants</h2>
      <div className="flex flex-wrap items-center gap-3">
        {VARIANTS.map((v) => <Button key={v} variant={v}>{v}</Button>)}
      </div>
    </section>
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">Call to action</h2>
      <div className="flex flex-wrap items-center gap-3">
        <Button className="bg-cta text-cta-foreground hover:bg-cta/90"><PlusIcon data-icon="inline-start" />New inspection</Button>
        <Button variant="outline" size="lg"><UserPlusIcon data-icon="inline-start" />Invite colleagues</Button>
      </div>
    </section>
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">Order: the first choice at the right, a destructive one far from it</h2>
      <div className="flex max-w-xl flex-wrap items-center gap-2">
        <Button variant="destructive" className="mr-auto"><Trash2Icon data-icon="inline-start" />Delete</Button>
        <Button variant="outline">Cancel</Button>
        <Button><SaveIcon data-icon="inline-start" />Save</Button>
      </div>
    </section>
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">One icon for each action</h2>
      <div className="flex flex-wrap items-center gap-2">
        <Button><CheckIcon data-icon="inline-start" />Approve</Button>
        <Button variant="outline"><EyeIcon data-icon="inline-start" />Open</Button>
        <Button variant="secondary"><SquarePenIcon data-icon="inline-start" />Edit</Button>
        <Button variant="secondary"><FunnelIcon data-icon="inline-start" />Filter</Button>
        <Button variant="destructive"><XIcon data-icon="inline-start" />Reject</Button>
      </div>
    </section>
    <section className="flex flex-col gap-3">
      <h2 className="text-sm font-semibold">Sizes and states</h2>
      <div className="flex flex-wrap items-center gap-3">
        <Button size="sm">Small</Button>
        <Button>Default</Button>
        <Button variant="outline"><CopyIcon data-icon="inline-start" />Copy link</Button>
        <Button size="lg">Large</Button>
        <Button size="icon" variant="outline" aria-label="Add"><PlusIcon /></Button>
        <Button disabled><Spinner data-icon="inline-start" />Saving</Button>
        <Button disabled variant="outline">Disabled</Button>
      </div>
    </section>
  </>
));
