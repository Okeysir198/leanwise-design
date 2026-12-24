// @dsCard group="Blocks" name="Sign-in form" subtitle="SignInForm inside a LoginCard: an email and a code; email or username with a password; a field error; while the request runs" viewport="1200x1180"
const { LoginCard, SignInForm, Alert, AlertTitle, AlertCircleIcon } = window.LeanWiseDesign_f2d907;
const mark = (name) => <img src={`../../assets/providers/${name}.svg`} alt="" />;
const PROVIDERS = [{ label: "Continue with Google", icon: mark("google"), href: "#google" }, { label: "Continue with Microsoft", icon: mark("microsoft"), href: "#microsoft" }];
const CODE = { label: "Get a code by email", href: "#code" };
const Frame = (props) => <LoginCard className="min-h-0 rounded-xl border md:p-6" title="Sign in" {...props} />;
const wrong = <Alert variant="destructive"><AlertCircleIcon /><AlertTitle>These details are not right</AlertTitle></Alert>;
lwCard("Sign-in form", "The same form in every app; the app passes its providers and does the request.", (
  <div className="grid gap-6 md:grid-cols-2">
    <Frame><SignInForm providers={PROVIDERS} onSubmit={() => {}} /></Frame>
    <Frame><SignInForm providers={PROVIDERS} identifier="email-or-username" password link={CODE} onSubmit={() => {}} /></Frame>
    <Frame><SignInForm defaultIdentifier="lan@example" errors={{ email: "This address is not complete." }} onSubmit={() => {}} /></Frame>
    <Frame notice={wrong}><SignInForm identifier="email-or-username" password busy defaultIdentifier="lan" onSubmit={() => {}} /></Frame>
  </div>
));
