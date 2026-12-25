// @dsCard group="Blocks" name="Chat" subtitle="The chat block from 640px: a card at the bottom end corner, answering (thinking row, Stop in the send slot), with the error and limit notices" viewport="1100x800"
const {
  ChatFrame, ChatHeader, ChatTitle, ChatLog, ChatMessage, ChatActions, ChatAction, ChatThinking, ChatNotice,
  ChatComposer, ChatTextarea, ChatSubmit, Button, CopyIcon, ThumbsUpIcon, ThumbsDownIcon, SquarePenIcon, XIcon,
  PlusIcon, RotateCwIcon,
} = window.LeanWiseDesign_f2d907;

lwCard("Chat", "From 640px the frame is a 24rem card at the bottom end corner; the page beside it stays usable. Error and limit share one notice.", (
  <div className="flex gap-8">
    <div className="flex w-80 shrink-0 flex-col gap-4">
      <h2 className="text-sm font-medium">Notices</h2>
      <ChatNotice tone="error" role="alert" action={<Button variant="outline" size="sm"><RotateCwIcon data-icon="inline-start" aria-hidden="true" />Try again</Button>}>
        Something went wrong. <a href="#contact">Contact us</a> if it keeps happening.
      </ChatNotice>
      <ChatNotice action={<Button variant="outline" size="sm"><PlusIcon data-icon="inline-start" aria-hidden="true" />Start a new chat</Button>}>
        This chat has reached its limit. <a href="#contact">Talk to our team</a>
      </ChatNotice>
    </div>
    {/* The frame is position: fixed; a transformed box stands in for the page. */}
    <div className="min-w-0 flex-1 rounded-xl border bg-muted" style={{ height: "42rem", transform: "translateZ(0)" }}>
      <ChatFrame>
        <ChatHeader title={<ChatTitle>LeanWise AI</ChatTitle>}>
          <Button variant="ghost" size="icon-sm" aria-label="New chat" title="New chat"><SquarePenIcon aria-hidden="true" /></Button>
          <Button variant="ghost" size="icon-sm" aria-label="Close" title="Close"><XIcon aria-hidden="true" /></Button>
        </ChatHeader>
        <ChatLog aria-label="Conversation">
          <ChatMessage from="user" label="You">Can I try it on my own documents?</ChatMessage>
          <ChatMessage from="assistant" label="LeanWise AI">
            <p>Yes. Upload a requirements pack in the demo workspace and the first plan is ready in minutes.</p>
            <ChatActions aria-label="Answer actions">
              <ChatAction label="Copy"><CopyIcon aria-hidden="true" /></ChatAction>
              <ChatAction label="Helpful" pressed={false}><ThumbsUpIcon aria-hidden="true" /></ChatAction>
              <ChatAction label="Not helpful" pressed={false}><ThumbsDownIcon aria-hidden="true" /></ChatAction>
            </ChatActions>
          </ChatMessage>
          <ChatMessage from="user" label="You">Which file formats can it read?</ChatMessage>
          <ChatThinking>Thinking…</ChatThinking>
        </ChatLog>
        <ChatComposer onSubmit={(e) => e.preventDefault()} disclosure={<>AI-generated answers. <a href="#privacy">Read about privacy</a></>}>
          <ChatTextarea label="Ask a question" placeholder="Ask about LeanWise" />
          <ChatSubmit mode="stop" label="Stop" />
        </ChatComposer>
      </ChatFrame>
    </div>
  </div>
));
