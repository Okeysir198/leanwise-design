// @dsCard group="Blocks" name="People list, 375px" subtitle="On a phone the actions stand under the name; an invitation that ran out, with who sent it; the question before a removal" viewport="375x860" press="[data-slot=people-list] button.text-destructive" shows="[data-slot=alert-dialog-content]" closes="[data-slot=alert-dialog-cancel]"
const { PeopleList } = window.LeanWiseDesign_f2d907;
const PEOPLE = [{ id: "1", name: "Lan Nguyen", initials: "LN", email: "lan@example.com", role: "admin", you: true }, { id: "2", name: "Bao Tran", initials: "BT", email: "bao@example.com", role: "member" }, { id: "3", email: "dung@example.com", role: "member", waiting: true }];
const ROLES = [{ id: "admin", label: "Admin", may: "People and settings of the company." }, { id: "member", label: "Member", may: "The daily work in the app." }];

lwCard("People list, 375px", "Removing someone asks first.", (
  <PeopleList
    title={<h2 className="sr-only">People</h2>} people={[...PEOPLE, { id: "4", email: "ha@example.com", role: "member", waiting: true, state: "Expired", ended: true, detail: "Sent by Lan Nguyen, was good until 20 December" }]} roles={ROLES} className="-mx-4"
    onInvite={() => {}} onRoleChange={() => {}} onWithdraw={() => {}} onResend={() => {}} onRemove={() => "Bao still has open work. Hand it over first."}
  />
));
