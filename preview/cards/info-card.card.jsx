// @dsCard group="Blocks" name="Info cards" subtitle="InfoCard: one calm surface; icon, title and description at the top left, the badge at the top right, more information at the bottom left; the whole card is the link, buttons only for a decision" viewport="1100x640"
const { InfoCard, Badge, Button, CalendarIcon, FileTextIcon, UserIcon, CheckIcon, XIcon } = window.LeanWiseDesign_f2d907;
lwCard("Info cards", "The whole card opens the page. Buttons stand only where something waits for a decision.", (
  <div className="grid gap-4 md:grid-cols-2">
    <InfoCard
      as="h2" href="#lot-2416" icon={<FileTextIcon />} title="Lot 2416, bookshelf" description="Factory 1, line 3"
      badge={<Badge className="bg-warning-soft text-warning-soft-foreground">To approve</Badge>}
      info={<><UserIcon aria-hidden="true" />Tran Quoc Bao</>}
      actions={<><Button variant="ghost" className="text-destructive"><XIcon data-icon="inline-start" />Reject</Button><Button><CheckIcon data-icon="inline-start" />Approve</Button></>}
    >
      One value is above the limit: 6.42 kg, allowed up to 6.40 kg.
    </InfoCard>
    <InfoCard
      as="h2" href="#lot-2418" icon={<FileTextIcon />} title="Lot 2418, oak chair" description="Factory 1, line 1"
      badge={<Badge className="bg-success-soft text-success-soft-foreground">Passed</Badge>}
      info={<><CalendarIcon aria-hidden="true" />Today, 09:40</>}
    >
      All 12 values are within the limits.
    </InfoCard>
    <InfoCard as="h2" href="#checklist" title="Checklist for chairs" description="12 points" />
    <InfoCard as="h2" icon={<UserIcon />} title="Le Minh Chau" description="chau.le@example.com" info="Member since March" />
  </div>
));
