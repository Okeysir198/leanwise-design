// @dsCard group="Blocks" name="Sort menu, 375px" subtitle="SortMenu above a stacked table: one button names the column in force, its menu holds the columns; shown in a place narrower than 40rem" viewport="375x560" press="[data-slot=sort-menu] button" shows="[data-slot=dropdown-menu-content]" closes="[data-slot=dropdown-menu-radio-item]"
const { Badge, Card, CardContent, CardHeader, CardTitle, SortMenu, Table, TableHeader, TableBody, TableRow, TableHead, TableCell } = window.LeanWiseDesign_f2d907;

const ROWS = [
  { name: "Alex Morgan", sent: "2 Jan", status: "New" },
  { name: "Jamie Tran", sent: "30 Dec", status: "Done" },
  { name: "Sam Lee", sent: "28 Dec", status: "Done" },
];
const COLUMNS = [{ key: "name", label: "Name" }, { key: "sent", label: "Sent" }];

lwCard("Sort menu", "One button in place of the headings.", (
  <Card>
    <CardHeader><CardTitle>Requests</CardTitle></CardHeader>
    <CardContent>
      <div data-slot="table-frame">
      <SortMenu columns={COLUMNS} sort={{ key: "sent", dir: "desc" }} onSort={() => {}} />
      <Table className="table-stack">
        <TableHeader className="@max-[40rem]/table:hidden"><TableRow><TableHead>Name</TableHead><TableHead>Sent</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
        <TableBody>
          {ROWS.map((r) => (
            <TableRow key={r.name}>
              <TableHead scope="row" data-label="Name">{r.name}</TableHead>
              <TableCell data-label="Sent">{r.sent}</TableCell>
              <TableCell data-corner data-label="Status"><Badge variant="secondary">{r.status}</Badge></TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      </div>
    </CardContent>
  </Card>
));
