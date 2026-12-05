// @dsCard group="Blocks" name="Story player" subtitle="One app window that plays its scenes like a short film, beside the steps; play/pause, step and scrubber seeking" viewport="900x900"
const { StoryPlayer, Badge } = window.LeanWiseDesign_f2d907;

const Row = ({ name, status, i }) => (
  <div className="lw-story-row lw-story-part justify-between" style={{ "--lw-part-i": i }}>
    <span>{name}</span>
    <span className="lw-story-pop">{status}</span>
  </div>
);

lwCard("Story player", "Every scene's words stay in the page; with scripting off every scene shows in order.", (
  <StoryPlayer
    label="How a request is answered"
    title="Assistant"
    tag="Illustrative data"
    labels={{ play: "Play", pause: "Pause", seek: "Progress" }}
    steps={[
      {
        stage: "You give",
        caption: "Drop in your files and ask a question in plain words.",
        frame: (
          <div className="flex flex-col gap-2">
            <Row i={0} name="handbook.pdf" status={<Badge variant="outline">PDF</Badge>} />
            <Row i={1} name="policies.docx" status={<Badge variant="outline">Word</Badge>} />
          </div>
        ),
      },
      {
        stage: "It answers",
        caption: "Every answer names the page it comes from.",
        frame: (
          <p className="lw-story-part lw-story-bubble">
            <span className="lw-story-wipe">Leave is booked two weeks ahead.</span>{" "}
            <span className="relative text-muted-foreground">Handbook, p. 12<span aria-hidden="true" className="lw-story-cursor" style={{ "--lw-cursor-at": 1 }} /></span>
          </p>
        ),
      },
    ]}
  />
));
