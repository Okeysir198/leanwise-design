// @dsCard group="Blocks" name="Film player" subtitle="A product told as a short film of its app: chapter pill, app window per chapter, camera, subtitles, scrubber and chapters" viewport="1100x900"
const { FilmPlayer, Badge } = window.LeanWiseDesign_f2d907;

const Doc = ({ name, i, status, active }) => (
  <div className="lw-app-item lw-story-part" data-active={active || undefined} style={{ "--lw-part-i": i }}>
    <b>{name}</b>
    <span>
      <span className="lw-story-pop">{status}</span>
    </span>
  </div>
);

lwCard("Film player", "Every chapter's words stay in the page; with scripting off every chapter shows in order, never zoomed.", (
  <FilmPlayer
    number={1}
    title="Assistant"
    slogan="Answers from your own files"
    tag="Illustrative data"
    crumb={<><span className="lw-app-crumb-root">Home › Assistant › </span><b>Leave policy</b></>}
    label="Assistant, chapter by chapter"
    labels={{ play: "Play", pause: "Pause", seek: "Progress" }}
    chapters={[
      {
        stage: "You give",
        name: "Files",
        caption: "Drop in your files and ask a question in plain words.",
        panes: "minmax(0,1fr) minmax(0,1.4fr)",
        frame: (
          <>
            <div className="lw-app-pane">
              <div className="lw-app-pane-head">Files</div>
              <Doc i={0} name="Handbook" status={<Badge variant="outline">PDF</Badge>} />
              <Doc i={1} name="Policies" status={<Badge variant="outline">Word</Badge>} />
            </div>
            <div className="lw-app-pane" data-narrow>
              <div className="lw-app-pad">
                <p className="lw-app-bubble lw-story-part" style={{ "--lw-part-i": 2 }}>
                  <span className="lw-story-wipe">How far ahead is leave booked?</span>
                </p>
              </div>
            </div>
          </>
        ),
      },
      {
        stage: "It answers",
        name: "Answer",
        caption: "Every answer names the page it comes from.",
        panes: "minmax(0,1fr) minmax(0,1.4fr)",
        focus: [0.35, 0.85],
        frame: (
          <>
            <div className="lw-app-pane">
              <div className="lw-app-page">
                <h4>Handbook</h4>
                <i /><i /><i /><i /><i /><i /><i /><i />
              </div>
            </div>
            <div className="lw-app-pane" data-narrow>
              <div className="lw-app-pad">
                <div className="lw-app-card lw-story-part" data-tone="brand" data-focus style={{ "--lw-part-i": 0 }}>
                  <p className="lw-app-note">Leave is booked two weeks ahead.</p>
                  <p className="lw-app-quote">Handbook, page 12</p>
                </div>
              </div>
            </div>
          </>
        ),
      },
    ]}
  />
));
