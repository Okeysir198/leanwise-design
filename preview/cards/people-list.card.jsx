// @dsCard group="Blocks" name="People list" subtitle="Who works in the company, the invitation open" viewport="1100x720" press="[data-slot=people-list] [data-slot=dialog-trigger]" shows="[data-slot=dialog-content]" closes="[data-slot=dialog-footer] [data-slot=dialog-close]"
const { PeopleList } = window.LeanWiseDesign_f2d907;
const PEOPLE = [{ id: "1", name: "Lan Nguyen", initials: "LN", email: "lan@example.com", role: "admin", you: true }, { id: "2", name: "Bao Tran", initials: "BT", email: "bao@example.com", role: "member" }, { id: "3", email: "dung@example.com", role: "member", waiting: true }];
const ROLES = [{ id: "admin", label: "Admin", may: "People and settings of the company." }, { id: "member", label: "Member", may: "The daily work in the app." }];
const ROW = { onRoleChange: () => {}, onWithdraw: () => {} };

function Demo() {
  const [people, setPeople] = React.useState(PEOPLE);
  return (
    <PeopleList
      title={<h2 className="text-2xl font-semibold tracking-tight">People</h2>} people={people} roles={ROLES} {...ROW}
      onInvite={({ email, role }) => setPeople((all) => [...all, { id: email, email, role, waiting: true }])}
      onRemove={(p) => setPeople((all) => all.filter((o) => o.id !== p.id))}
    />
  );
}
lwCard("People list", "Invite someone, change a role, remove a person.", <Demo />);
