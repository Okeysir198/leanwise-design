// @dsCard group="Components" name="Selected rows" subtitle="bg-selected on a table row and a list item: muted text and links inside take the inks that read on it" viewport="720x560"
const { Button, Checkbox, Table, TableHeader, TableBody, TableRow, TableHead, TableCell, EyeIcon, UserPlusIcon } = window.LeanWiseDesign_f2d907;

const ROWS = [
  { name: "Pressure test", clause: "Clause 4.2", note: "Two samples" },
  { name: "Leak test", clause: "Clause 4.3", note: "One sample" },
  { name: "Visual check", clause: "Clause 5.1", note: "Every unit" },
];

lwCard("Selected rows", "The selected ground brings its own muted and link inks; the row's checkbox and buttons keep theirs.", (
  <>
    <Table>
      <TableHeader>
        <TableRow><TableHead><span className="sr-only">Select</span></TableHead><TableHead>Test</TableHead><TableHead>Source</TableHead><TableHead>Note</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        {ROWS.map((r, i) => (
          <TableRow key={r.name} data-state={i === 1 ? "selected" : undefined} className="hover:bg-row-hover data-[state=selected]:bg-selected">
            <TableCell><Checkbox defaultChecked={i === 1} aria-label={`Select ${r.name}`} /></TableCell>
            <TableCell className="font-medium">{r.name}</TableCell>
            <TableCell><a href="#" className="text-primary underline underline-offset-4">{r.clause}</a></TableCell>
            <TableCell className="text-xs text-muted-foreground">{r.note}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
    <ul className="flex flex-col gap-2">
      {ROWS.slice(0, 2).map((r, i) => (
        <li key={r.name} className={`flex items-center gap-3 rounded-lg border p-3 ${i === 0 ? "bg-selected text-selected-foreground" : ""}`}>
          <span className="flex flex-1 flex-col">
            <span className="text-sm font-medium">{r.name}</span>
            <span className="text-xs text-muted-foreground">{r.note}</span>
          </span>
          <Button variant="link" size="sm"><EyeIcon data-icon="inline-start" aria-hidden="true" />Open</Button>
          <Button size="sm"><UserPlusIcon data-icon="inline-start" aria-hidden="true" />Assign</Button>
        </li>
      ))}
    </ul>
  </>
));
