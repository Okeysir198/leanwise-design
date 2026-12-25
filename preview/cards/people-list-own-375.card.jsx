// @dsCard group="Blocks" name="People list, own parts, 375px" subtitle="A status, the app's own buttons in a row and beside Invite, no Remove; below, a search that finds nobody" viewport="375x1000"
const { PeopleList, StateView, Button, Input, EyeIcon, SquarePenIcon, UserPlusIcon } = window.LeanWiseDesign_f2d907;
const PEOPLE = [
  { id: "1", name: "Lan Nguyen", initials: "LN", email: "lan@example.com", role: "admin", you: true },
  { id: "2", name: "Bao Tran", initials: "BT", email: "bao@example.com", role: "member", detail: "TSS-014, warehouse, approved by Lan Nguyen" },
  { id: "3", name: "Chau Le", initials: "CL", email: "chau@example.com", role: "member", invitable: true, status: { label: "Not invited" } },
  { id: "4", name: "Dung Pham", initials: "DP", email: "dung@example.com", role: "member", status: { label: "Deactivated", tone: "destructive" } },
  { id: "5", email: "ha@example.com", role: "member", waiting: true, status: { label: "Letter not sent", tone: "warning" } },
  { id: "7", email: "ngan@example.com", role: "member", waiting: true },
  { id: "6", email: "quyen@example.com", role: "member", status: { label: "New today", tone: "success" } },
];
const ON = { roles: [{ id: "admin", label: "Admin" }, { id: "member", label: "Member" }], onInvite: () => {}, onRoleChange: () => {}, onWithdraw: () => {}, onResend: () => {} };
/* One invitation with one button of the app, one with two: the block's own pair stays together. */
const edit = (p) => (p.id === "7" ? <><Button type="button" variant="ghost" size="sm" className="max-md:min-h-11"><EyeIcon data-icon="inline-start" aria-hidden="true" />Open</Button><Button type="button" variant="ghost" size="sm" className="max-md:min-h-11"><SquarePenIcon data-icon="inline-start" aria-hidden="true" />Edit</Button></> : <Button type="button" variant="ghost" size="sm" className="max-md:min-h-11"><SquarePenIcon data-icon="inline-start" aria-hidden="true" />Edit</Button>);
const many = <Button variant="outline" className="h-10 px-4"><UserPlusIcon data-icon="inline-start" aria-hidden="true" />Invite several</Button>;

lwCard("People list, own parts, 375px", "What only this app has goes into slots.", (
  <div className="grid gap-8">
    <PeopleList title={<h2 className="text-2xl font-semibold tracking-tight">People</h2>} people={PEOPLE} {...ON} rowActions={edit} actions={many} className="-mx-4" />
    <PeopleList
      title={<h2 className="sr-only">Search</h2>} people={[]} {...ON} className="-mx-4"
      actions={<Input type="search" aria-label="Search people" defaultValue="Quynh" className="h-10 w-40" />}
      empty={<StateView state="empty" compact title="Nobody found" description="Try another name or address." />}
    />
  </div>
));
