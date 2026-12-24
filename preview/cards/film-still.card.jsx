// @dsCard group="Blocks" name="Film still" subtitle="One chapter of a film as a still: the poster, with no clock and no controls" viewport="900x420"
const { FilmStill, Badge } = window.LeanWiseDesign_f2d907;

lwCard("Film still", "The poster of a film: one chapter's picture, its words in the page.", (
  <FilmStill
    crumb={<><span className="lw-app-crumb-root">Home › Assistant › </span><b>Leave policy</b></>}
    chapter={{
      stage: "It answers",
      panes: "minmax(0,1fr) minmax(0,1.4fr)",
      frame: (
        <>
          <div className="lw-app-pane">
            <div className="lw-app-pane-head">Files</div>
            <div className="lw-app-item" data-active><b>Handbook</b><span><Badge variant="outline">PDF</Badge></span></div>
          </div>
          <div className="lw-app-pane" data-narrow>
            <div className="lw-app-pad">
              <div className="lw-app-card" data-tone="brand">
                <p className="lw-app-note">Leave is booked two weeks ahead.</p>
                <p className="lw-app-quote">Handbook, page 12</p>
              </div>
            </div>
          </div>
        </>
      ),
    }}
  />
));
