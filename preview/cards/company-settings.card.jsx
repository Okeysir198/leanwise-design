// @dsCard group="Blocks" name="Company settings" subtitle="Name, tax code and customer number; the name only LeanWise can change; closing the account asks first; someone invited who is already in a company" viewport="1200x900" press="[data-slot=alert-dialog-trigger]" shows="[data-slot=alert-dialog-content]" closes="[data-slot=alert-dialog-cancel]"
const { CompanySettings, CloseAccount, CompanyLabel, LoginCard, Button, Building2Icon } = window.LeanWiseDesign_f2d907;

lwCard("Company settings", "The company's own page, and what an invited person sees who already has one.", (
  <div className="grid grid-cols-2 items-start gap-8">
    <CompanySettings company={{ name: "Sample Workshop", taxCode: "0398765432" }} readOnly={["name"]} onSave={() => {}} />
    <CompanySettings company={{ name: "Sample Workshop", taxCode: "0398765432", customerNo: "LW-00185" }} readOnly />
    <div className="flex flex-col gap-4">
      <CompanySettings company={{ name: "Minh Hoa Furniture", taxCode: "0312345678", customerNo: "LW-00184" }} onSave={() => {}} />
      <CloseAccount name="Minh Hoa Furniture" onClose={() => {}} />
    </div>
    <LoginCard className="min-h-0! rounded-xl" title="You are already in a company" description="lan@example.com">
      <CompanyLabel company={{ name: "Sample Workshop", short: "SW" }} className="bg-muted rounded-lg p-3" />
      <p className="text-center text-balance">Close that account first. Then you can join Minh Hoa Furniture.</p>
      <Button variant="outline" className="h-11 w-full text-base md:text-sm"><Building2Icon data-icon="inline-start" aria-hidden="true" />Go to my company</Button>
    </LoginCard>
  </div>
));
