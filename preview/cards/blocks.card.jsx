// @dsCard group="Blocks" name="State, upload" subtitle="StateView (loading / empty / error, and compact inside a card) and FileUpload, with its drop zone and without" viewport="1100x900"
const {
  Button, StateView, FileUpload, Card, CardContent, CardHeader, CardTitle,
  MessageSquareIcon,
} = window.LeanWiseDesign_f2d907;

const FILES = [
  new File([new Uint8Array(2516582)], "master-services-agreement.pdf"),
  new File([new Uint8Array(880640)], "handbook-2026.docx"),
];

lwCard("State, upload", "Blocks compose stock primitives; they add layout, never new colours.", (
  <>
    <div className="grid grid-cols-3 gap-4">
      <StateView className="border border-dashed" state="loading" description="Fetching the latest answers." />
      <StateView className="border border-dashed" state="empty" title="No answers yet" description="Ask a question to see it here." action={<Button><MessageSquareIcon data-icon="inline-start" aria-hidden="true" />Ask a question</Button>} />
      <StateView className="border border-dashed" state="error" description="The search index is unreachable." onRetry={() => {}} />
    </div>
    <div className="grid grid-cols-3 items-start gap-4">
      <Card><CardHeader><CardTitle>Exports</CardTitle></CardHeader><CardContent><StateView compact state="loading" /></CardContent></Card>
      <Card><CardHeader><CardTitle>Follow-up</CardTitle></CardHeader><CardContent><StateView compact state="empty" /></CardContent></Card>
      <Card><CardHeader><CardTitle>Approvers</CardTitle></CardHeader><CardContent><StateView compact state="error" description="The list could not be read." onRetry={() => {}} /></CardContent></Card>
      <Card><CardHeader><CardTitle>Sync</CardTitle></CardHeader><CardContent><StateView compact state="offline" onRetry={() => {}} /></CardContent></Card>
      <Card><CardHeader><CardTitle>Billing</CardTitle></CardHeader><CardContent><StateView compact state="denied" description="Ask an administrator." /></CardContent></Card>
    </div>
    <FileUpload value={FILES} onValueChange={() => {}} multiple progress={[64]} hint="PDF or DOCX, up to 25 MB" />
    <FileUpload value={[]} onValueChange={() => {}} dropzone="row" hint="PDF or DOCX, up to 25 MB" />
    <FileUpload value={FILES.slice(1)} onValueChange={() => {}} dropzone={false} browseLabel="Attach a file" browseVariant="secondary" browseSize="default" hint="PDF or DOCX, up to 25 MB" />
  </>
));
