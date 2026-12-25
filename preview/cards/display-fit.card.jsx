// @dsCard group="Blocks" name="Fit-to-line display" subtitle="lw-display-fit: from a 40rem container each line of a two-line hero title fills it and never wraps; on a phone it wraps at the display size; navy band and page ground" viewport="375x900"
const { Button, CalendarIcon } = window.LeanWiseDesign_f2d907;

lwCard("Fit-to-line display, 375px", "At 375px the title wraps at the display size; from a 40rem container each line fits it (--fit-em: the longest line in em plus about 4%).", (
  <div className="-mx-8 flex flex-col">
    <section className="lw-hero lw-hero-compact dark">
      <div className="lw-container">
        <h1 className="lw-display lw-display-fit" style={{ "--fit-em": 15.7 }}>
          Automated test planning.<br /> <em>Review the pack with confidence.</em>
        </h1>
        <div className="lw-hero-actions">
          <Button className="bg-cta text-cta-foreground hover:bg-cta/90" asChild><a href="#demo"><CalendarIcon data-icon="inline-start" aria-hidden="true" />Book a demo</a></Button>
        </div>
      </div>
    </section>
    <div className="lw-page-ground">
      <section className="lw-hero lw-hero-compact lw-hero-plain" lang="vi">
        <div className="lw-container">
          <h1 className="lw-display lw-display-fit" style={{ "--fit-em": 10.4 }}>
            Tạo kế hoạch tự động.<br /> <em>Tự tin rà soát hồ sơ.</em>
          </h1>
        </div>
      </section>
    </div>
  </div>
));
