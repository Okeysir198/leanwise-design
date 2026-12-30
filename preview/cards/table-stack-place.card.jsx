// @dsCard group="Components" name="Stacked table, by its place" subtitle="The same table-stack twice in one window: columns where there is room, cards where the table has less than 40rem, under the heading that sorts" viewport="1200x1000"
const { Badge, Button, Card, CardContent, CardHeader, CardTitle, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, ArrowUpDownIcon, ReplyIcon } = window.LeanWiseDesign_f2d907;

const ROWS = [
  { name: "Nguyễn Hoàng Phương Anh", contact: "phuong.anh.nguyen@xuong-go.example.com", status: "Mới" },
  { name: "Alex Morgan", contact: "alex@example.com", status: "Đã trả lời" },
];
const Requests = ({ title }) => (
  <Card>
    <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
    <CardContent>
      <Table className="table-stack">
        <TableHeader>
          <TableRow><TableHead aria-sort="none"><Button variant="ghost" size="sm">Name<ArrowUpDownIcon data-icon="inline-end" aria-hidden="true" /></Button></TableHead><TableHead>Contact</TableHead><TableHead>Status</TableHead><TableHead><span className="sr-only">Action</span></TableHead></TableRow>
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
        </TableBody>
      </Table>
    </CardContent>
  </Card>
);

lwCard("Stacked table, by its place", "The table asks how much room it has, not how wide the window is.", (
  <div className="flex flex-col gap-6">
    <Requests title="A wide place" />
    <div className="w-[26rem]"><Requests title="A narrow place" /></div>
  </div>
));
