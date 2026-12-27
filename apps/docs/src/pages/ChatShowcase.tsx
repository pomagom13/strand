import { ChatDemo } from '../showcase/ChatDemo';

export function ChatShowcase() {
  return (
    <>
      <p className="eyebrow">Patterns</p>
      <h1 className="page-title">An AI chat interface</h1>
      <p className="page-lede">
        A working screen built only from the components on this site: streaming text, tool calls that open and close,
        an abort that actually stops the stream, and a keyboard path through all of it. The responses are scripted, but
        the state machine is the real thing.
      </p>

      <div className="wide-demo">
        <ChatDemo />
      </div>

      <p className="muted" style={{ fontSize: 'var(--strand-text-size-13)' }}>
        Try it with the keyboard: Tab to the message box, type, press Enter. While it streams, Tab reaches Stop. Open a
        tool call with Enter and read its arguments and result.
      </p>

      <h2 className="section">How it is put together</h2>
      <p>
        The conversation is driven by a stream of protocol events, not by a timer in the view. Each event is one of
        five frames: <code>message_start</code>, <code>text</code> with a delta, <code>tool_start</code>,{' '}
        <code>tool_end</code> with a status, and <code>message_end</code>. A reducer applies them to the message list,
        and the UI renders from that list. The pane on the right shows the frames as they arrive, which is the cheapest
        way to prove the rendering is event-driven.
      </p>
      <p>
        The producer is a scripted async generator, so it can be swapped for a real request without changing a single
        component: a <code>fetch</code> that reads a <code>ReadableStream</code> and decodes the same frames would slot
        into the same loop. That boundary is the point of the exercise.
      </p>

      <h2 className="section">Decisions worth defending</h2>
      <ul className="notes">
        <li>
          <strong>One abort signal, passed down.</strong> Stop calls <code>abort()</code> on the controller the stream is
          reading. The generator rejects, the loop exits, and the partial message is marked stopped rather than deleted.
          A user who stops a response keeps what was already written.
        </li>
        <li>
          <strong>No live region on the transcript.</strong> A polite live region on a container that changes on every
          token is a screen reader reading a sentence one syllable at a time. The transcript is a{' '}
          <code>role="log"</code> with <code>aria-live="off"</code>, and a separate hidden status region announces the
          two things that matter: that a response started, and that it finished, with a tool-call count.
        </li>
        <li>
          <strong>Tool calls are native <code>details</code> elements.</strong> Expanding, collapsing and keyboard access
          come from the platform. The status is in a badge with a word in it, not just a coloured dot, and the failure
          state changes the border and background as well as the dot.
        </li>
        <li>
          <strong>Auto-scroll only when the user is at the bottom.</strong> If they have scrolled up to read, new tokens
          do not yank the view. A "Jump to latest" button appears instead.
        </li>
        <li>
          <strong>Reduced motion changes the stream, not just the animation.</strong> With the preference set, text
          arrives in larger steps instead of word by word, and the caret stops blinking.
        </li>
      </ul>

      <h2 className="section">What a real backend would need</h2>
      <p>
        This demo has no network, no retries and no persistence. A production version needs a server-sent events or
        fetch-stream endpoint, reconnection that resumes from the last event id, a token budget guard on the server, and
        a way to cancel server-side work when the client aborts. The component boundary already allows all of that
        without a rewrite.
      </p>
    </>
  );
}
