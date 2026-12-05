// @dsCard group="Blocks" name="Story" subtitle="A product told as app frames beside their captions; static below 1024px, scroll-scrubbed and sticky above" viewport="900x1400"
const { Story, Badge } = window.LeanWiseDesign_f2d907;

const Row = ({ name, status }) => (
  <div className="lw-story-row justify-between">
    <span>{name}</span>
    {status}
  </div>
);

lwCard("Story", "Each frame is a drawing whose words stay in the page; the motion only replays what is already there.", (
  <Story
    label="How a request is answered"
    tag="Illustrative data"
    steps={[
      {
        stage: "You give",
        title: "Assistant",
        caption: "Drop in your files and ask a question in plain words.",
        frame: (
          <div className="flex flex-col gap-2">
            <Row name="handbook.pdf" status={<Badge variant="outline">PDF</Badge>} />
            <Row name="policies.docx" status={<Badge variant="outline">Word</Badge>} />
          </div>
        ),
      },
      {
        stage: "It answers",
        title: "Assistant",
        caption: "Every answer names the page it comes from.",
        frame: (
          <p className="lw-story-part lw-story-bubble">Leave is booked two weeks ahead. <span className="text-muted-foreground">Handbook, p. 12</span></p>
        ),
      },
    ]}
  />
));
