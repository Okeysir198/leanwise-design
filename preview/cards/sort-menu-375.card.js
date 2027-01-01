/* GENERATED from sort-menu-375.card.jsx by scripts/lib/card-build.mjs — do not edit. */
(() => {
  const { Badge, Card, CardContent, CardHeader, CardTitle, SortMenu, Table, TableHeader, TableBody, TableRow, TableHead, TableCell } = window.LeanWiseDesign_f2d907;
  const ROWS = [
    { name: "Alex Morgan", sent: "2 Jan", status: "New" },
    { name: "Jamie Tran", sent: "30 Dec", status: "Done" },
    { name: "Sam Lee", sent: "28 Dec", status: "Done" }
  ];
  const COLUMNS = [{ key: "name", label: "Name" }, { key: "sent", label: "Sent" }];
  lwCard("Sort menu", "One button in place of the headings.", /* @__PURE__ */ React.createElement(Card, null, /* @__PURE__ */ React.createElement(CardHeader, null, /* @__PURE__ */ React.createElement(CardTitle, null, "Requests")), /* @__PURE__ */ React.createElement(CardContent, null, /* @__PURE__ */ React.createElement("div", { "data-slot": "table-frame" }, /* @__PURE__ */ React.createElement(SortMenu, { columns: COLUMNS, sort: { key: "sent", dir: "desc" }, onSort: () => {
  } }), /* @__PURE__ */ React.createElement(Table, { className: "table-stack" }, /* @__PURE__ */ React.createElement(TableHeader, { className: "@max-[40rem]/table:hidden" }, /* @__PURE__ */ React.createElement(TableRow, null, /* @__PURE__ */ React.createElement(TableHead, null, "Name"), /* @__PURE__ */ React.createElement(TableHead, null, "Sent"), /* @__PURE__ */ React.createElement(TableHead, null, "Status"))), /* @__PURE__ */ React.createElement(TableBody, null, ROWS.map((r) => /* @__PURE__ */ React.createElement(TableRow, { key: r.name }, /* @__PURE__ */ React.createElement(TableHead, { scope: "row", "data-label": "Name" }, r.name), /* @__PURE__ */ React.createElement(TableCell, { "data-label": "Sent" }, r.sent), /* @__PURE__ */ React.createElement(TableCell, { "data-corner": true, "data-label": "Status" }, /* @__PURE__ */ React.createElement(Badge, { variant: "secondary" }, r.status))))))))));
})();
