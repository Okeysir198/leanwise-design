// @dsCard group="Blocks" name="Info cards" subtitle="InfoCard: icon, title and description at the top left, the badge at the top right, more information at the bottom left, buttons at the bottom right, a destructive one apart" viewport="1100x640"
const { InfoCard, Badge, Button, CalendarIcon, FileTextIcon, UserIcon, CheckIcon, EyeIcon, SquarePenIcon, XIcon, Trash2Icon } = window.LeanWiseDesign_f2d907;
lwCard("Info cards", "Every part has one place, in every app.", (
  <div className="grid gap-4 md:grid-cols-2">
    <InfoCard
      icon={<FileTextIcon />} tone="wait" title={<h2>Lot 2416, bookshelf</h2>} description="Factory 1, line 3"
      badge={<Badge className="bg-warning-soft text-warning-soft-foreground border-warning-border">To approve</Badge>}
      info={<><UserIcon aria-hidden="true" />Sent by Tran Quoc Bao</>}
      actions={<><Button variant="outline"><EyeIcon data-icon="inline-start" />Open</Button><Button><CheckIcon data-icon="inline-start" />Approve</Button></>}
      destructive={<Button variant="destructive"><XIcon data-icon="inline-start" />Reject</Button>}
    >
      One value is above the limit: 6.42 kg, allowed up to 6.40 kg.
    </InfoCard>
    <InfoCard
      icon={<FileTextIcon />} tone="done" title={<h2>Lot 2418, oak chair</h2>} description="Factory 1, line 1"
      badge={<Badge className="bg-success-soft text-success-soft-foreground border-success-border">Passed</Badge>}
      info={<><CalendarIcon aria-hidden="true" />Today, 09:40</>}
      actions={<Button variant="outline"><EyeIcon data-icon="inline-start" />Open</Button>}
    >
      All 12 values are within the limits.
    </InfoCard>
    <InfoCard title={<h2>Checklist for chairs</h2>} description="12 points" actions={<Button variant="secondary"><SquarePenIcon data-icon="inline-start" />Edit</Button>} />
    <InfoCard
      icon={<UserIcon />} title={<h2>Le Minh Chau</h2>} description="chau.le@example.com"
      info="Member since March" destructive={<Button variant="ghost" className="text-destructive"><Trash2Icon data-icon="inline-start" />Remove</Button>}
    />
  </div>
));
