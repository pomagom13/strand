import { useEffect, useMemo, useRef, useState } from 'react';
import { Avatar, Badge, Button, Skeleton, Textarea } from '@strand/react';
import type { ToolCall } from './script';
import { useChatStream } from './useChatStream';
import type { ChatMessage } from './useChatStream';
import './chat.css';

const SUGGESTIONS = [
  'Add rate limiting to the upload endpoint',
  'Why does the build take 41 seconds?',
  'Write the empty state for deployments',
];

function RichText({ content }: { content: string }) {
  const parts = content.split('```');
  return (
    <>
      {parts.map((part, index) => {
        if (index % 2 === 1) {
          const body = part.replace(/^[a-z]+\n/, '');
          return (
            <pre className="chat__code" key={index}>
              <code>{body.trimEnd()}</code>
            </pre>
          );
        }
        const trimmed = part.trim();
        return trimmed ? <p key={index}>{trimmed}</p> : null;
      })}
    </>
  );
}

function statusTone(status: ToolCall['status']) {
  if (status === 'done') return 'success' as const;
  if (status === 'error') return 'danger' as const;
  return 'neutral' as const;
}

function ToolCard({ call }: { call: ToolCall }) {
  const summary = typeof call.args.path === 'string' ? call.args.path : (call.args.pattern as string | undefined);
  return (
    <details className="chat-tool" data-status={call.status}>
      <summary className="chat-tool__summary">
        <span className="chat-tool__dot" aria-hidden="true" />
        <code className="chat-tool__name">{call.name}</code>
        {summary ? <span className="chat-tool__path">{summary}</span> : null}
        <Badge tone={statusTone(call.status)} dot>
          {call.status === 'running' ? 'Running' : call.status === 'done' ? 'Done' : 'Failed'}
        </Badge>
      </summary>
      <div className="chat-tool__body">
        <p className="chat-tool__label">Arguments</p>
        <pre className="chat__code">
          <code>{JSON.stringify(call.args, null, 2)}</code>
        </pre>
        {call.result ? (
          <>
            <p className="chat-tool__label">Result</p>
            <pre className="chat__code">
              <code>{call.result}</code>
            </pre>
          </>
        ) : (
          <div className="chat-tool__pending">
            <Skeleton width="70%" height="10px" />
            <Skeleton width="45%" height="10px" />
          </div>
        )}
      </div>
    </details>
  );
}

function Message({ message }: { message: ChatMessage }) {
  if (message.role === 'user') {
    return (
      <li className="chat__row chat__row--user">
        <div className="chat__bubble">{message.content}</div>
      </li>
    );
  }
  return (
    <li className="chat__row">
      <Avatar name="Strand assistant" size="sm" />
      <div className="chat__assistant">
        <div className="chat__author">
          Assistant
          {message.status === 'streaming' ? <span className="chat__caret" aria-hidden="true" /> : null}
          {message.status === 'stopped' ? <span className="chat__stopped">Stopped</span> : null}
        </div>
        {message.toolCalls.map((call) => (
          <ToolCard key={call.id} call={call} />
        ))}
        {message.content ? (
          <div className="chat__prose">
            <RichText content={message.content} />
          </div>
        ) : null}
        {!message.content && message.toolCalls.length === 0 ? (
          <div className="chat__thinking">
            <Skeleton width="80%" />
            <Skeleton width="52%" />
          </div>
        ) : null}
      </div>
    </li>
  );
}

function protocolLine(event: ReturnType<typeof useChatStream>['protocol'][number]): string {
  switch (event.type) {
    case 'text':
      return `text ${JSON.stringify(event.delta)}`;
    case 'tool_start':
      return `tool_start ${event.call.name}(${Object.values(event.call.args)[0] as string})`;
    case 'tool_end':
      return `tool_end ${event.callId} → ${event.status}`;
    default:
      return event.type;
  }
}

export function ChatDemo() {
  const { messages, protocol, status, send, stop, reset } = useChatStream();
  const [draft, setDraft] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  const [pinned, setPinned] = useState(true);
  const streaming = status === 'streaming';

  const announcement = useMemo(() => {
    if (streaming) return 'Assistant is responding.';
    const last = messages[messages.length - 1];
    if (!last || last.role !== 'assistant') return '';
    if (last.status === 'stopped') return 'Response stopped.';
    const toolCount = last.toolCalls.length;
    return toolCount > 0
      ? `Response complete. ${toolCount} tool calls.`
      : 'Response complete.';
  }, [messages, streaming]);

  useEffect(() => {
    if (!pinned || !scrollRef.current) return;
    scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, pinned]);

  const submit = () => {
    if (!draft.trim() || streaming) return;
    void send(draft);
    setDraft('');
  };

  return (
    <div className="chat-demo">
      <section className="chat" aria-label="Assistant conversation">
        <header className="chat__head">
          <div className="chat__identity">
            <span className="chat__mark" aria-hidden="true" />
            <div>
              <p className="chat__title">strand-1</p>
              <p className="chat__subtitle">Streaming demo · scripted responses</p>
            </div>
          </div>
          <div className="chat__head-actions">
            {streaming ? (
              <Button size="sm" variant="secondary" onClick={stop}>
                Stop
              </Button>
            ) : null}
            <Button size="sm" variant="ghost" onClick={reset} disabled={messages.length === 0}>
              Reset
            </Button>
          </div>
        </header>

        <div
          className="chat__scroll"
          ref={scrollRef}
          onScroll={(event) => {
            const el = event.currentTarget;
            setPinned(el.scrollHeight - el.scrollTop - el.clientHeight < 48);
          }}
        >
          {messages.length === 0 ? (
            <div className="chat__empty">
              <p className="chat__empty-title">Ask about the codebase</p>
              <p className="chat__empty-body">
                This is a scripted demo of the interface, not a live model. It streams text, runs tool calls and
                renders their results.
              </p>
              <div className="chat__suggestions">
                {SUGGESTIONS.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    className="chat__suggestion"
                    onClick={() => setDraft(suggestion)}
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <ul className="chat__list" role="log" aria-live="off" aria-label="Conversation">
              {messages.map((message) => (
                <Message key={message.id} message={message} />
              ))}
            </ul>
          )}
        </div>

        {!pinned ? (
          <button
            type="button"
            className="chat__jump"
            onClick={() => {
              setPinned(true);
              scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
            }}
          >
            Jump to latest
          </button>
        ) : null}

        <form
          className="chat__composer"
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
        >
          <Textarea
            label="Message"
            labelHidden
            rows={2}
            value={draft}
            placeholder="Ask a question, or describe a change"
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                submit();
              }
            }}
          />
          <div className="chat__composer-actions">
            <span className="chat__hint">Enter to send · Shift+Enter for a new line</span>
            <Button type="submit" disabled={!draft.trim() || streaming} loading={streaming}>
              {streaming ? 'Responding' : 'Send'}
            </Button>
          </div>
        </form>

        <p className="visually-hidden" role="status" aria-live="polite">
          {announcement}
        </p>
      </section>

      <aside className="protocol" aria-label="Event stream">
        <header className="protocol__head">
          <p className="protocol__title">Event stream</p>
          <Badge tone={streaming ? 'accent' : 'neutral'} dot>
            {streaming ? 'Streaming' : 'Idle'}
          </Badge>
        </header>
        {protocol.length === 0 ? (
          <p className="protocol__empty">
            Frames appear here as they arrive. The UI renders from these events, not from a timer.
          </p>
        ) : (
          <ol className="protocol__list">
            {protocol.slice(-40).map((event, index) => (
              <li key={index} className="protocol__row" data-type={event.type}>
                <span className="protocol__index">{String(index + 1).padStart(2, '0')}</span>
                <code>{protocolLine(event)}</code>
              </li>
            ))}
          </ol>
        )}
      </aside>
    </div>
  );
}
