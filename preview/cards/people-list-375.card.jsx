// @dsCard group="Blocks" name="People list, 375px" subtitle="On a phone the actions stand under the name; the last removal was refused" viewport="375x760"
const { PeopleList } = window.LeanWiseDesign_f2d907;
const PEOPLE = [{ id: "1", name: "Lan Nguyen", initials: "LN", email: "lan@example.com", role: "admin", you: true }, { id: "2", name: "Bao Tran", initials: "BT", email: "bao@example.com", role: "member" }, { id: "3", email: "dung@example.com", role: "member", waiting: true }];
const ROLES = [{ id: "admin", label: "Admin", may: "People and settings of the company." }, { id: "member", label: "Member", may: "The daily work in the app." }];

lwCard("People list, 375px", "Remove someone: the app says no, in the row.", (
  <PeopleList
    title={<h2 className="sr-only">People</h2>} people={PEOPLE} roles={ROLES} className="-mx-4"
    onInvite={() => {}} onRoleChange={() => {}} onWithdraw={() => {}} onRemove={() => "Bao still has open work. Hand it over first."}
  />
));
