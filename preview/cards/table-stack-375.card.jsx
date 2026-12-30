// @dsCard group="Components" name="Stacked table, 375px" subtitle="table-stack on the stock Table: in a place narrower than 40rem each row is a card and each cell shows its data-label" viewport="375x1060"
const { Badge, Button, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, TableFooter, TableCaption, ReplyIcon } = window.LeanWiseDesign_f2d907;

const ROWS = [
  { name: "Jamie Tran", contact: "jamie@acme.com", status: "New" },
  { name: "Alex Morgan", contact: "alex@acme.com", status: "Done" },
  { name: "Sam Lee", contact: "https://www.example.com/forms/a-very-long-unbroken-path-0123456789abcdef", status: "Done" },
];

lwCard("Stacked table", "One table at both widths: cards in a narrow place, columns from 40rem.", (
  <Table className="table-stack">
    <TableCaption>Requests this week</TableCaption>
    <TableHeader>
      <TableRow><TableHead>Name</TableHead><TableHead>Contact</TableHead><TableHead>Status</TableHead><TableHead><span className="sr-only">Action</span></TableHead></TableRow>
    </TableHeader>
    <TableBody>
      {ROWS.map((r) => (
        <TableRow key={r.name}>
          <TableHead scope="row" data-label="Name">{r.name}</TableHead>
          <TableCell data-label="Contact">{r.contact}</TableCell>
          <TableCell data-corner data-label="Status"><Badge variant="secondary">{r.status}</Badge></TableCell>
          <TableCell className="text-right"><Button variant="outline" size="sm"><ReplyIcon data-icon="inline-start" aria-hidden="true" />Reply</Button></TableCell>
        </TableRow>
      ))}
      <TableRow><TableCell colSpan={4} className="h-16 text-center">No older requests.</TableCell></TableRow>
    </TableBody>
    <TableFooter>
      <TableRow><TableCell colSpan={3} data-label="Total">3 requests</TableCell><TableCell className="@max-[40rem]/table:hidden" /></TableRow>
    </TableFooter>
  </Table>
));
