/* GENERATED from people-list.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { PeopleList } = window.LeanWiseDesign_f2d907;
  const PEOPLE = [{ id: "1", name: "Lan Nguyen", initials: "LN", email: "lan@example.com", role: "admin", you: true }, { id: "2", name: "Bao Tran", initials: "BT", email: "bao@example.com", role: "member" }, { id: "3", email: "dung@example.com", role: "member", waiting: true }];
  const ROLES = [{ id: "admin", label: "Admin", may: "People and settings of the company." }, { id: "member", label: "Member", may: "The daily work in the app." }];
  const ROW = { onRoleChange: () => {
  }, onWithdraw: () => {
  } };
  function Demo() {
    const [people, setPeople] = React.useState(PEOPLE);
    return /* @__PURE__ */ React.createElement(
      PeopleList,
      {
        title: /* @__PURE__ */ React.createElement("h2", { className: "text-2xl font-semibold tracking-tight" }, "People"),
        people,
        roles: ROLES,
        ...ROW,
        onInvite: ({ email, role }) => setPeople((all) => [...all, { id: email, email, role, waiting: true }]),
        onRemove: (p) => setPeople((all) => all.filter((o) => o.id !== p.id))
      }
    );
  }
  lwCard("People list", "Invite someone, change a role, remove a person.", /* @__PURE__ */ React.createElement(Demo, null));
})();
