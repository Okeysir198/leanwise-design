// @dsCard group="Blocks" name="Sign-in page" subtitle="LoginCard alone, and with aside: the form beside the brand panel, a third of the page; PasswordInput shows and hides what is typed" viewport="1200x1240"
const { LoginCard, PasswordInput, HexBoard, Button, Input, Label } = window.LeanWiseDesign_f2d907;
const CELLS = Array.from({ length: 30 }, (_, i) => ({ tone: i === 8 ? "alert" : i > 26 ? "wait" : "done" }));
const Form = ({ id }) => (
  <form className="flex flex-col gap-4" onSubmit={(e) => e.preventDefault()}>
    <div className="flex flex-col gap-2"><Label htmlFor={`${id}-email`}>Email</Label><Input id={`${id}-email`} type="email" autoComplete="email" defaultValue="lan@example.com" /></div>
    <div className="flex flex-col gap-2"><Label htmlFor={`${id}-password`}>Password</Label><PasswordInput id={`${id}-password`} defaultValue="correct horse" /></div>
    <Button type="submit" className="w-full">Sign in</Button>
  </form>
);
const aside = (
  <div className="flex h-full flex-col justify-between gap-6 p-8">
    <p className="text-center text-lg font-semibold">LeanWise Inspect</p>
    <HexBoard cells={CELLS} rows={4} label="30 lots: 26 passed, 3 waiting, 1 failed" />
    <p className="text-center text-3xl font-semibold tracking-tight text-balance">Every lot checked, every result proven.</p>
  </div>
);
lwCard("Sign-in page", "One card on the muted ground, or the form beside the brand.", (
  <div className="flex flex-col gap-6">
    <LoginCard className="min-h-[34rem] overflow-hidden rounded-xl border" title="Sign in" description="to your company's workspace" aside={aside} footer={<a className="underline-offset-4 hover:underline" href="#privacy">Privacy</a>}><Form id="split" /></LoginCard>
    <LoginCard className="min-h-[28rem] rounded-xl border" title="Sign in" description="to your company's workspace"><Form id="card" /></LoginCard>
  </div>
));
