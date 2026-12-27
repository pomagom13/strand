/**
 * A scripted stand-in for a streaming model API.
 *
 * The shape is deliberately close to the real thing: message start, text
 * deltas, tool calls that open and close, message end. The UI is written
 * against this protocol, so swapping the script for a real fetch that reads a
 * ReadableStream would not change a single component.
 */

export type ToolStatus = 'running' | 'done' | 'error';

export interface ToolCall {
  id: string;
  name: string;
  args: Record<string, unknown>;
  status: ToolStatus;
  result?: string;
}

export type StreamEvent =
  | { type: 'message_start'; id: string }
  | { type: 'text'; id: string; delta: string }
  | { type: 'tool_start'; id: string; call: ToolCall }
  | { type: 'tool_end'; id: string; callId: string; status: ToolStatus; result: string }
  | { type: 'message_end'; id: string };

export interface Step {
  delay: number;
  event: StreamEvent;
}

const text = (id: string, value: string): StreamEvent[] =>
  value.split(/(\s+)/).map((delta) => ({ type: 'text', id, delta }));

function buildScript(messageId: string): Step[] {
  const steps: Step[] = [];
  const push = (delay: number, event: StreamEvent) => steps.push({ delay, event });

  push(120, { type: 'message_start', id: messageId });

  for (const event of text(messageId, "I'll read the upload handler before changing it. ")) {
    push(16, event);
  }

  const readCall: ToolCall = {
    id: 'call_read',
    name: 'read_file',
    args: { path: 'src/api/upload.ts' },
    status: 'running',
  };
  push(260, { type: 'tool_start', id: messageId, call: readCall });
  push(900, {
    type: 'tool_end',
    id: messageId,
    callId: 'call_read',
    status: 'done',
    result: '42 lines · exports handleUpload(req, res) · no shared state between requests',
  });

  for (const event of text(
    messageId,
    'The handler keeps no shared state, so an in-memory token bucket would reset on every cold start and differ per instance. ',
  )) {
    push(14, event);
  }

  const editCall: ToolCall = {
    id: 'call_edit',
    name: 'edit_file',
    args: { path: 'src/api/upload.ts', change: 'wrap handler in withRateLimit({ limit: 10, windowMs: 60000 })' },
    status: 'running',
  };
  push(220, { type: 'tool_start', id: messageId, call: editCall });
  push(700, {
    type: 'tool_end',
    id: messageId,
    callId: 'call_edit',
    status: 'done',
    result: '+18 −0 · added limiter import and wrapped the exported handler',
  });

  for (const event of text(messageId, 'I put the limiter behind a small interface so it can move to Redis later without touching the route. ')) {
    push(14, event);
  }

  const lintCall: ToolCall = {
    id: 'call_lint',
    name: 'run_lint',
    args: { path: 'src/api/upload.ts' },
    status: 'running',
  };
  push(200, { type: 'tool_start', id: messageId, call: lintCall });
  push(650, {
    type: 'tool_end',
    id: messageId,
    callId: 'call_lint',
    status: 'error',
    result: '2 warnings · unused import on line 3 · explicit any on line 27',
  });

  for (const event of text(messageId, 'Lint found two warnings, so the change is not finished yet. ')) {
    push(14, event);
  }

  const testCall: ToolCall = {
    id: 'call_test',
    name: 'run_tests',
    args: { pattern: 'upload' },
    status: 'running',
  };
  push(200, { type: 'tool_start', id: messageId, call: testCall });
  push(1100, {
    type: 'tool_end',
    id: messageId,
    callId: 'call_test',
    status: 'done',
    result: '7 passed · 0 failed · 1.4s · includes a new 429 case after the 11th request',
  });

  for (const event of text(messageId, 'Tests pass, including the new case that sends an 11th request and expects a 429.\n\n')) {
    push(14, event);
  }

  for (const event of text(messageId, '```ts\n// src/api/upload.ts\nconst limiter = createRateLimit({ limit: 10, windowMs: 60_000 });\n\nexport const handleUpload = limiter(async (req, res) => {\n  // unchanged handler body\n});\n```')) {
    push(10, event);
  }

  push(160, { type: 'message_end', id: messageId });
  return steps;
}

const sleep = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    if (signal.aborted) return reject(new DOMException('Aborted', 'AbortError'));
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });

export async function* runScript(messageId: string, signal: AbortSignal, reducedMotion: boolean) {
  const steps = buildScript(messageId);
  let buffer: StreamEvent[] = [];
  for (const step of steps) {
    // Under reduced motion, collapse the word-by-word streaming into a few
    // larger steps instead of animating every token.
    if (reducedMotion && step.event.type === 'text') {
      buffer.push(step.event);
      if (buffer.length < 12) continue;
      yield* buffer;
      buffer = [];
      await sleep(40, signal);
      continue;
    }
    if (buffer.length > 0) {
      yield* buffer;
      buffer = [];
    }
    await sleep(step.delay, signal);
    yield step.event;
  }
  if (buffer.length > 0) yield* buffer;
}
