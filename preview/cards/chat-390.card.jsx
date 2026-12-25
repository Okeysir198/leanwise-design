// @dsCard group="Blocks" name="Chat, 390px" subtitle="The chat block at 390px: empty, input focused and a conversation, each in a phone screen" viewport="390x2300"
const NAME = "Chat, 390px";
const {
  ChatFrame, ChatHeader, ChatTitle, ChatLog, ChatEmpty, ChatChips, ChatMessage, ChatSources, ChatActions, ChatAction,
  ChatComposer, ChatTextarea, ChatSubmit, Button, Card, CopyIcon, ThumbsUpIcon, ThumbsDownIcon, SquarePenIcon, XIcon,
  CalendarIcon,
} = window.LeanWiseDesign_f2d907;

const STARTERS = ["What does LeanWise do for test planning?", "How does cross-checking work on a 400-page requirements pack?", "Can I try it on my own documents?"];
const H = 664;

const Header = ({ newChat }) => (
  <ChatHeader title={<ChatTitle>LeanWise AI</ChatTitle>}>
    {newChat && <Button variant="ghost" size="icon-sm" aria-label="New chat" title="New chat"><SquarePenIcon aria-hidden="true" /></Button>}
    <Button variant="ghost" size="icon-sm" aria-label="Close" title="Close"><XIcon aria-hidden="true" /></Button>
  </ChatHeader>
);

const Composer = ({ draft = "", hint }) => (
  <ChatComposer onSubmit={(e) => e.preventDefault()} hint={hint} disclosure={<>AI-generated answers. <a href="#privacy">Read about privacy</a></>}>
    <ChatTextarea label="Ask a question" placeholder="Ask about LeanWise" defaultValue={draft} />
    <ChatSubmit label="Send" ready={draft !== ""} />
  </ChatComposer>
);

/* The frame is position: fixed; a transformed box stands in for the phone's screen. */
const Screen = ({ title, children }) => (
  <section className="flex flex-col gap-2">
    <h2 className="text-sm font-medium">{title}</h2>
    <div className="-mx-8 border-y bg-muted" style={{ height: H, transform: "translateZ(0)", "--vv-height": `${H}px` }}>{children}</div>
  </section>
);

const EmptyLog = () => (
  <ChatLog aria-label="Conversation"><ChatEmpty title="Ask about LeanWise"><ChatChips label="Try asking" chips={STARTERS.map((label) => ({ label }))} /></ChatEmpty></ChatLog>
);

lwCard(NAME, "The chat block on a phone: an inset card. Empty (compact, starters anchored above the composer), the input focused (full height) and a conversation with sources, a demo card, answer actions and follow-ups.", (
  <>
    <Screen title="Empty">
      <ChatFrame size="compact">
        <Header />
        <EmptyLog />
        <Composer />
      </ChatFrame>
    </Screen>
    <Screen title="Input focused (full height)">
      <ChatFrame size="full">
        <Header />
        <EmptyLog />
        <Composer draft="Which regulations do you check against?" hint="40 / 500 characters" />
      </ChatFrame>
    </Screen>
    <Screen title="Conversation">
      <ChatFrame size="full">
        <Header newChat />
        <ChatLog aria-label="Conversation">
          <ChatMessage from="user" label="You">What does LeanWise do for test planning?</ChatMessage>
          <ChatMessage from="assistant" label="LeanWise AI">
            <div className="flex flex-col gap-2">
              <p>It reads your requirements and drafts the test plan for you:</p>
              <ul className="flex list-disc flex-col gap-1 ps-5 marker:text-muted-foreground">
                <li>every requirement traced to a test case</li>
                <li>gaps and conflicts flagged before review</li>
              </ul>
            </div>
            <ChatSources label="Sources" links={[
              { href: "#test-planning", label: "Automated test planning" },
              { href: "#cross-check", label: "How we cross-check a requirements pack against every regulation it cites" },
            ]} />
            <Card className="gap-2 p-3">
              <p>See it on your own documents in a 30-minute demo.</p>
              <Button size="sm" className="self-end bg-cta text-cta-foreground hover:bg-cta/90"><CalendarIcon data-icon="inline-start" aria-hidden="true" />Book a demo</Button>
            </Card>
            <ChatActions aria-label="Answer actions">
              <ChatAction label="Copy"><CopyIcon aria-hidden="true" /></ChatAction>
              <ChatAction label="Helpful" pressed><ThumbsUpIcon aria-hidden="true" /></ChatAction>
              <ChatAction label="Not helpful" pressed={false}><ThumbsDownIcon aria-hidden="true" /></ChatAction>
            </ChatActions>
            <ChatChips label="Ask next" chips={[{ label: "How long does a first plan take?" }, { label: "Which file formats can it read?" }]} />
          </ChatMessage>
        </ChatLog>
        <Composer />
      </ChatFrame>
    </Screen>
  </>
));
