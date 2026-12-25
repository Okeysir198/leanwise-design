//@ Button | Actions | 190
mount(<div className="flex flex-col gap-4">
  <div className="flex flex-wrap items-center gap-3"><Button className="bg-cta text-cta-foreground hover:bg-cta/90"><CalendarIcon data-icon="inline-start" aria-hidden="true" />Book a demo</Button><Button><SaveIcon data-icon="inline-start" aria-hidden="true" />Save changes</Button><Button variant="outline">Cancel</Button><Button variant="secondary"><DownloadIcon data-icon="inline-start" aria-hidden="true" />Export</Button><Button variant="ghost">Skip</Button><Button variant="destructive"><Trash2Icon data-icon="inline-start" aria-hidden="true" />Delete</Button><Button variant="link">Read more</Button></div>
  <div className="flex flex-wrap items-center gap-3"><Button size="lg">Large</Button><Button>Default</Button><Button size="sm">Small</Button><Button size="icon" aria-label="Add"><PlusIcon /></Button><Button disabled>Disabled</Button><Button disabled><Spinner />Saving</Button></div>
</div>);
//@ ButtonGroup | Actions | 90
mount(<div className="flex flex-wrap gap-4">
  <ButtonGroup><Button variant="outline"><ArchiveIcon data-icon="inline-start" aria-hidden="true" />Archive</Button><Button variant="outline"><FlagIcon data-icon="inline-start" aria-hidden="true" />Report</Button><Button variant="outline"><ClockIcon data-icon="inline-start" aria-hidden="true" />Snooze</Button></ButtonGroup>
  <ButtonGroup><Button><SendIcon data-icon="inline-start" aria-hidden="true" />Publish</Button><ButtonGroupSeparator /><Button size="icon" aria-label="More publish options"><ChevronsUpDownIcon /></Button></ButtonGroup>
</div>);
//@ Toggle | Actions | 90
mount(<div className="flex flex-wrap gap-3"><Toggle defaultPressed variant="outline"><CheckIcon />Follow</Toggle><Toggle variant="outline">Mute</Toggle><Toggle disabled variant="outline">Locked</Toggle></div>);
//@ ToggleGroup | Actions | 90
mount(<ToggleGroup type="single" defaultValue="week" variant="outline" aria-label="Period"><ToggleGroupItem value="day">Day</ToggleGroupItem><ToggleGroupItem value="week">Week</ToggleGroupItem><ToggleGroupItem value="month">Month</ToggleGroupItem></ToggleGroup>);
//@ Input | Forms | 240
mount(<div className="flex max-w-sm flex-col gap-4"><Input aria-label="Email" placeholder="name@company.com" /><Input aria-label="Name" defaultValue="Acme Legal" /><Input aria-label="Wrong value" aria-invalid defaultValue="lan@example" /><Input aria-label="Disabled" disabled defaultValue="Not editable" /></div>);
//@ Textarea | Forms | 140
mount(<Textarea className="max-w-sm" aria-label="Note" defaultValue="Two samples were set aside; the rest passed." />);
//@ Label | Forms | 120
mount(<div className="flex max-w-sm flex-col gap-2"><Label htmlFor="l-name">Workspace name</Label><Input id="l-name" defaultValue="Acme Legal" /></div>);
//@ Field | Forms | 330
mount(<FieldGroup className="max-w-sm">
  <Field><FieldLabel htmlFor="f-name">Name</FieldLabel><Input id="f-name" defaultValue="Contracts / 2024" /><FieldDescription>Shown to everyone in the workspace.</FieldDescription></Field>
  <Field data-invalid><FieldLabel htmlFor="f-mail">Email</FieldLabel><Input id="f-mail" aria-invalid defaultValue="lan@example" /><FieldError>This address is not complete.</FieldError></Field>
  <Field orientation="horizontal"><Checkbox id="f-sync" defaultChecked /><FieldLabel htmlFor="f-sync">Sync every night</FieldLabel></Field>
</FieldGroup>);
//@ InputGroup | Forms | 290
mount(<div className="flex max-w-sm flex-col gap-4">
  <InputGroup><InputGroupInput placeholder="Search…" aria-label="Search" /><InputGroupAddon><SearchIcon /></InputGroupAddon><InputGroupAddon align="inline-end">12 results</InputGroupAddon></InputGroup>
  <InputGroup><InputGroupAddon><InputGroupText>https://</InputGroupText></InputGroupAddon><InputGroupInput defaultValue="example.com/s/8f2k" aria-label="Share link" /><InputGroupAddon align="inline-end"><InputGroupButton size="icon-xs" aria-label="Copy link"><CopyIcon /></InputGroupButton></InputGroupAddon></InputGroup>
  <InputGroup><InputGroupTextarea placeholder="Ask about your documents…" aria-label="Question" /><InputGroupAddon align="block-end"><InputGroupText>12 sources</InputGroupText><InputGroupButton variant="default" size="icon-xs" className="ml-auto rounded-full" aria-label="Send"><ArrowUpIcon /></InputGroupButton></InputGroupAddon></InputGroup>
</div>);
//@ InputOTP | Forms | 90
mount(<InputOTP maxLength={6} value="481" onChange={() => {}} aria-label="Code"><InputOTPGroup><InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /></InputOTPGroup><InputOTPSeparator /><InputOTPGroup><InputOTPSlot index={3} /><InputOTPSlot index={4} /><InputOTPSlot index={5} /></InputOTPGroup></InputOTP>);
//@ Select | Forms | 260
mount(<Select open value="review" onValueChange={() => {}}><SelectTrigger className="w-56" aria-label="Status"><SelectValue /></SelectTrigger><SelectContent position="popper"><SelectGroup><SelectLabel>Status</SelectLabel><SelectItem value="draft">Draft</SelectItem><SelectItem value="review">In review</SelectItem><SelectItem value="done">Approved</SelectItem></SelectGroup></SelectContent></Select>);
//@ NativeSelect | Forms | 90
mount(<NativeSelect aria-label="Role" defaultValue="editor"><NativeSelectOption value="viewer">Viewer</NativeSelectOption><NativeSelectOption value="editor">Editor</NativeSelectOption><NativeSelectOption value="admin">Admin</NativeSelectOption></NativeSelect>);
//@ Checkbox | Forms | 130
mount(<div className="flex flex-col gap-3">{[["Contracts", true], ["Support transcripts", false], ["Policies", "indeterminate"]].map(([t, c]) => <div key={t} className="flex items-center gap-2"><Checkbox id={t} defaultChecked={c} /><Label htmlFor={t}>{t}</Label></div>)}</div>);
//@ RadioGroup | Forms | 130
mount(<RadioGroup defaultValue="team" aria-label="Who can open it">{[["me", "Only me"], ["team", "My team"], ["all", "Everyone at the company"]].map(([v, t]) => <div key={v} className="flex items-center gap-2"><RadioGroupItem value={v} id={v} /><Label htmlFor={v}>{t}</Label></div>)}</RadioGroup>);
//@ Switch | Forms | 110
mount(<div className="flex flex-col gap-3"><div className="flex items-center gap-2"><Switch id="s-on" defaultChecked /><Label htmlFor="s-on">Email me when a lot fails</Label></div><div className="flex items-center gap-2"><Switch id="s-off" /><Label htmlFor="s-off">Weekly summary</Label></div></div>);
//@ Slider | Forms | 80
mount(<div className="max-w-sm py-3"><Slider defaultValue={[60]} max={100} aria-label="Threshold" /></div>);
//@ Calendar | Forms | 370
const DAY = new Date(2026, 8, 24);
mount(<Calendar mode="single" selected={DAY} today={DAY} defaultMonth={DAY} className="rounded-lg border" />);
//@ Card | Layout | 260
mount(<Card className="max-w-sm"><CardHeader><CardTitle>Contracts / 2024</CardTitle><CardDescription>1,204 documents, synced 4 minutes ago</CardDescription><CardAction><Badge variant="secondary">Live</Badge></CardAction></CardHeader><CardContent>Answers may quote any document in this source.</CardContent><CardFooter className="flex justify-end gap-2"><Button variant="outline"><SettingsIcon data-icon="inline-start" aria-hidden="true" />Settings</Button><Button><EyeIcon data-icon="inline-start" aria-hidden="true" />Open</Button></CardFooter></Card>);
//@ Item | Layout | 230
mount(<ItemGroup className="divide-y rounded-lg border">{[["Contracts / 2024", "1,204 documents"], ["Support transcripts", "8,930 documents"]].map(([t, d]) => <Item key={t} role="listitem"><ItemMedia variant="icon"><FileTextIcon /></ItemMedia><ItemContent><ItemTitle>{t}</ItemTitle><ItemDescription>{d}</ItemDescription></ItemContent><ItemActions><Button variant="outline" size="sm"><RotateCwIcon data-icon="inline-start" aria-hidden="true" />Re-index</Button></ItemActions></Item>)}</ItemGroup>);
//@ Separator | Layout | 130
mount(<div className="flex max-w-sm flex-col gap-3 text-sm"><span>Overview</span><Separator /><span>Documents</span></div>);
//@ ScrollArea | Layout | 210
mount(<ScrollArea type="always" className="w-56 rounded-lg border" style={{ height: 160 }}><div className="flex flex-col gap-3 p-4 text-sm">{Array.from({ length: 14 }, (_, i) => <span key={i}>Lot {2380 + i}</span>)}</div></ScrollArea>);
//@ Accordion | Layout | 240
mount(<Accordion type="single" collapsible defaultValue="a" className="w-full"><AccordionItem value="a"><AccordionTrigger>How are answers cited?</AccordionTrigger><AccordionContent>Every sentence links to the paragraph it rests on.</AccordionContent></AccordionItem><AccordionItem value="b"><AccordionTrigger>Who can see an answer?</AccordionTrigger><AccordionContent>People who can open its sources.</AccordionContent></AccordionItem></Accordion>);
//@ Collapsible | Layout | 190
mount(<Collapsible defaultOpen className="flex w-full max-w-sm flex-col gap-2"><div className="flex items-center justify-between gap-4 px-4"><span className="text-sm font-semibold">2 sources syncing</span><CollapsibleTrigger asChild><Button variant="ghost" size="icon" className="size-8" aria-label="Toggle sources"><ChevronsUpDownIcon /></Button></CollapsibleTrigger></div><div className="rounded-md border px-4 py-2 font-mono text-sm">Contracts / 2024</div><CollapsibleContent><div className="rounded-md border px-4 py-2 font-mono text-sm">Support transcripts</div></CollapsibleContent></Collapsible>);
//@ Sidebar | Navigation | 400 | 900
mount(<div className="overflow-hidden rounded-xl border [transform:translateZ(0)] [&_[data-slot=sidebar-container]]:h-full [&_[data-slot=sidebar-wrapper]]:min-h-full" style={{ height: 342 }}><SidebarProvider style={{ height: 340 }}><Sidebar collapsible="icon"><SidebarHeader><span className="px-2 py-1 font-semibold">LeanWise</span></SidebarHeader><SidebarContent><SidebarGroup><SidebarGroupLabel>Workspace</SidebarGroupLabel><SidebarGroupContent><SidebarMenu>{[["Overview", HomeIcon, true], ["Sources", DatabaseIcon], ["Members", UsersIcon], ["Settings", SettingsIcon]].map(([t, I, on]) => <SidebarMenuItem key={t}><SidebarMenuButton isActive={!!on}><I /><span>{t}</span></SidebarMenuButton></SidebarMenuItem>)}</SidebarMenu></SidebarGroupContent></SidebarGroup></SidebarContent><SidebarRail /></Sidebar><SidebarInset><div className="flex items-center gap-2 border-b p-3"><SidebarTrigger /><span className="text-sm font-semibold">Overview</span></div></SidebarInset></SidebarProvider></div>);
//@ Breadcrumb | Navigation | 70
mount(<Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbLink href="#">Workspace</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbEllipsis /></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>Contracts / 2024</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>);
//@ Tabs | Navigation | 220
const T = ({ v }) => <Tabs defaultValue="overview"><TabsList variant={v}><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="documents">Documents</TabsTrigger><TabsTrigger value="audit" disabled>Audit</TabsTrigger></TabsList><TabsContent value="overview" className="text-muted-foreground pt-2 text-sm">1,284 documents</TabsContent><TabsContent value="documents" className="pt-2 text-sm">Documents</TabsContent></Tabs>;
mount(<div className="flex flex-col gap-6"><T /><T v="line" /></div>);
//@ Pagination | Navigation | 80
mount(<Pagination><PaginationContent><PaginationItem><PaginationPrevious href="#" /></PaginationItem><PaginationItem><PaginationLink href="#">1</PaginationLink></PaginationItem><PaginationItem><PaginationLink href="#" isActive>2</PaginationLink></PaginationItem><PaginationItem><PaginationEllipsis /></PaginationItem><PaginationItem><PaginationNext href="#" /></PaginationItem></PaginationContent></Pagination>);
//@ NavigationMenu | Navigation | 240 | 700
mount(<NavigationMenu defaultValue="product"><NavigationMenuList><NavigationMenuItem value="product"><NavigationMenuTrigger>Product</NavigationMenuTrigger><NavigationMenuContent><div className="flex w-72 flex-col gap-1">{[["Overview", "What it does"], ["Security", "How data is kept"]].map(([t, d]) => <NavigationMenuLink key={t} href="#"><span className="flex flex-col"><span className="font-medium">{t}</span><span className="text-muted-foreground text-sm">{d}</span></span></NavigationMenuLink>)}</div></NavigationMenuContent></NavigationMenuItem><NavigationMenuItem><NavigationMenuLink href="#" className={navigationMenuTriggerStyle()}>Pricing</NavigationMenuLink></NavigationMenuItem></NavigationMenuList></NavigationMenu>);
//@ Command | Navigation | 340
mount(<Command className="max-w-sm rounded-lg border"><CommandInput placeholder="Type a command or search…" /><CommandList><CommandEmpty>No results found.</CommandEmpty><CommandGroup heading="Sources"><CommandItem><FileTextIcon />Contracts / 2024</CommandItem><CommandItem><PlusIcon />Add a source</CommandItem></CommandGroup><CommandGroup heading="Settings"><CommandItem><UserIcon />Profile<CommandShortcut>⌘P</CommandShortcut></CommandItem><CommandItem><SettingsIcon />Settings<CommandShortcut>⌘S</CommandShortcut></CommandItem></CommandGroup></CommandList></Command>);
//@ Dialog | Overlays | 320
mount(<Dialog open modal={false}><DialogContent className="max-w-sm" onOpenAutoFocus={(e) => e.preventDefault()}><DialogHeader><DialogTitle>Invite members</DialogTitle><DialogDescription>They join as viewers; change roles later.</DialogDescription></DialogHeader><Input placeholder="name@company.com" aria-label="Email" /><DialogFooter><Button variant="outline">Cancel</Button><Button><SendIcon data-icon="inline-start" aria-hidden="true" />Send invite</Button></DialogFooter></DialogContent></Dialog>);
//@ AlertDialog | Overlays | 300
mount(<AlertDialog open><AlertDialogContent onOpenAutoFocus={(e) => e.preventDefault()}><AlertDialogHeader><AlertDialogTitle>Delete this source?</AlertDialogTitle><AlertDialogDescription>Answers will stop quoting its 1,204 documents. You cannot undo this.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction variant="destructive"><Trash2Icon data-icon="inline-start" aria-hidden="true" />Delete source</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>);
//@ Sheet | Overlays | 440 | 900
mount(<Sheet open modal={false}><SheetContent onOpenAutoFocus={(e) => e.preventDefault()}><SheetHeader><SheetTitle>Edit source</SheetTitle><SheetDescription>Changes re-index the source on save.</SheetDescription></SheetHeader><div className="grid flex-1 auto-rows-min gap-3 px-4"><Label htmlFor="sh-name">Name</Label><Input id="sh-name" defaultValue="Contracts / 2024" /></div><SheetFooter className="flex-row justify-end"><SheetClose asChild><Button variant="outline">Cancel</Button></SheetClose><Button><SaveIcon data-icon="inline-start" aria-hidden="true" />Save changes</Button></SheetFooter></SheetContent></Sheet>);
//@ Popover | Overlays | 200
mount(<Popover open><PopoverTrigger asChild><Button variant="outline"><Share2Icon data-icon="inline-start" aria-hidden="true" />Share</Button></PopoverTrigger><PopoverContent align="start" aria-label="Share link" onOpenAutoFocus={(e) => e.preventDefault()}><div className="flex flex-col gap-2"><Label htmlFor="po-link">Link</Label><Input id="po-link" readOnly defaultValue="example.com/s/8f2k" /></div></PopoverContent></Popover>);
//@ HoverCard | Overlays | 170
mount(<HoverCard open><HoverCardTrigger asChild><a href="#" className="self-start text-sm font-medium underline underline-offset-4">Contracts team</a></HoverCardTrigger><HoverCardContent align="start" className="w-64"><div className="flex flex-col gap-1"><span className="text-sm font-semibold">Contracts team</span><span className="text-muted-foreground text-sm">4 people, owns Contracts / 2024</span></div></HoverCardContent></HoverCard>);
//@ Tooltip | Overlays | 90
mount(<TooltipProvider><Tooltip open><TooltipTrigger asChild><Button variant="outline" size="icon" aria-label="Copy"><CopyIcon /></Button></TooltipTrigger><TooltipContent side="right">Copy</TooltipContent></Tooltip></TooltipProvider>);
//@ DropdownMenu | Overlays | 240
mount(<DropdownMenu open modal={false}><DropdownMenuTrigger asChild><Button variant="outline"><MoreHorizontalIcon data-icon="inline-start" aria-hidden="true" />Actions</Button></DropdownMenuTrigger><DropdownMenuContent align="start" className="w-48"><DropdownMenuLabel>Source</DropdownMenuLabel><DropdownMenuItem>Re-index<DropdownMenuShortcut>⌘R</DropdownMenuShortcut></DropdownMenuItem><DropdownMenuItem>Rename</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem variant="destructive">Delete</DropdownMenuItem></DropdownMenuContent></DropdownMenu>);
//@ ContextMenu | Overlays | 240
function Pressed({ children }) {
  const ref = React.useRef(null);
  React.useEffect(() => { const t = ref.current.querySelector('[data-slot="context-menu-trigger"]'), r = t.getBoundingClientRect(); t.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, clientX: r.left + 24, clientY: r.top + 24 })); }, []);
  return <div ref={ref}>{children}</div>;
}
mount(<Pressed><ContextMenu modal={false}><ContextMenuTrigger className="text-muted-foreground flex h-24 w-56 items-center justify-center rounded-md border border-dashed text-sm">Right-click a source</ContextMenuTrigger><ContextMenuContent className="w-48"><ContextMenuItem>Open<ContextMenuShortcut>⌘O</ContextMenuShortcut></ContextMenuItem><ContextMenuItem>Re-index</ContextMenuItem><ContextMenuSeparator /><ContextMenuItem variant="destructive">Remove</ContextMenuItem></ContextMenuContent></ContextMenu></Pressed>);
//@ Alert | Feedback | 300
mount(<div className="flex flex-col gap-3"><Alert><InfoIcon /><AlertTitle>Sync runs every night</AlertTitle><AlertDescription>New documents are searchable the next morning.</AlertDescription></Alert><Alert className="bg-info-soft text-info-soft-foreground border-info-border"><InfoIcon /><AlertTitle>Two sources are re-indexing</AlertTitle></Alert><Alert variant="destructive"><AlertCircleIcon /><AlertTitle>The upload failed</AlertTitle><AlertDescription>The file is larger than 25 MB.</AlertDescription></Alert></div>);
//@ Badge | Feedback | 80
mount(<div className="flex flex-wrap gap-2"><Badge>New</Badge><Badge variant="secondary">Draft</Badge><Badge variant="outline">Archived</Badge><Badge variant="destructive">Failed</Badge><Badge className="lw-chip" data-tone="success">Passed</Badge><Badge className="lw-chip" data-tone="warning">Waiting</Badge></div>);
//@ Toaster | Feedback | 160
function Demo() { React.useEffect(() => { toast.success("Changes saved", { duration: Infinity }); }, []); return <><Button variant="outline" onClick={() => toast.success("Changes saved")}>Show a toast</Button><Toaster richColors position="bottom-right" /></>; }
mount(<Demo />);
//@ Progress | Feedback | 70
mount(<Progress className="max-w-sm" value={64} aria-label="Upload" />);
//@ Spinner | Feedback | 70
mount(<div className="flex items-center gap-2 text-sm"><Spinner />Fetching the latest answers</div>);
//@ Skeleton | Feedback | 110
mount(<div role="status" aria-busy="true" aria-label="Loading" className="flex items-center gap-4"><Skeleton className="size-10 rounded-full" /><div className="flex flex-1 flex-col gap-2"><Skeleton style={{ height: 16, width: 240 }} /><Skeleton style={{ height: 16, width: 180 }} /></div></div>);
//@ Empty | Feedback | 260
mount(<Empty className="border border-dashed"><EmptyHeader><EmptyMedia variant="icon"><FileTextIcon /></EmptyMedia><EmptyTitle>No documents yet</EmptyTitle><EmptyDescription>Upload a file or connect a source.</EmptyDescription></EmptyHeader><EmptyContent><Button><PlusIcon data-icon="inline-start" aria-hidden="true" />Add a source</Button></EmptyContent></Empty>);
//@ Table | Data | 250
const ROWS = [["Pressure test", "Clause 4.2", "Two samples"], ["Leak test", "Clause 4.3", "One sample"], ["Visual check", "Clause 5.1", "Every unit"]];
mount(<Table><TableHeader><TableRow><TableHead>Test</TableHead><TableHead>Source</TableHead><TableHead>Note</TableHead></TableRow></TableHeader><TableBody>{ROWS.map((r, i) => <TableRow key={r[0]} data-state={i === 1 ? "selected" : undefined} className="hover:bg-row-hover data-[state=selected]:bg-selected"><TableCell className="font-medium">{r[0]}</TableCell><TableCell><a href="#" className="text-primary underline underline-offset-4">{r[1]}</a></TableCell><TableCell className="text-muted-foreground">{r[2]}</TableCell></TableRow>)}</TableBody></Table>);
//@ Avatar | Data | 80
mount(<div className="flex items-center gap-4"><Avatar><AvatarFallback>LN</AvatarFallback></Avatar><AvatarGroup><Avatar><AvatarFallback>MH</AvatarFallback></Avatar><Avatar><AvatarFallback>VD</AvatarFallback></Avatar><AvatarGroupCount>+3</AvatarGroupCount></AvatarGroup></div>);
//@ Kbd | Data | 70
mount(<p className="text-muted-foreground flex flex-wrap items-center gap-2 text-sm">Open the palette with <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>, close with <Kbd>Esc</Kbd></p>);
//@ ChartContainer | Data | 330
const data = [["Mon", 42, 30], ["Tue", 48, 28], ["Wed", 55, 34], ["Thu", 51, 38], ["Fri", 60, 36]].map(([day, contracts, policy]) => ({ day, contracts, policy }));
mount(<ChartContainer config={{ contracts: { label: "Contracts", color: "var(--chart-1)" }, policy: { label: "Policy", color: "var(--chart-2)" } }} className="min-h-[240px] w-full" style={{ maxHeight: 280 }} role="img" aria-label="Answers per day, by source"><BarChart accessibilityLayer data={data}><CartesianGrid vertical={false} /><XAxis dataKey="day" tickLine={false} tickMargin={10} axisLine={false} /><ChartTooltip content={<ChartTooltipContent />} /><ChartLegend content={<ChartLegendContent />} /><Bar isAnimationActive={false} dataKey="contracts" fill="var(--color-contracts)" radius={[4, 4, 0, 0]} maxBarSize={28} /><Bar isAnimationActive={false} dataKey="policy" fill="var(--color-policy)" radius={[4, 4, 0, 0]} maxBarSize={28} /></BarChart></ChartContainer>);
