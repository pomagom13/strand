import { useCallback, useRef, useState } from 'react';
import { runScript } from './script';
import type { StreamEvent, ToolCall } from './script';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  toolCalls: ToolCall[];
  status: 'streaming' | 'complete' | 'stopped';
}

let counter = 0;
const nextId = (prefix: string) => `${prefix}-${++counter}`;

/**
 * Drives the conversation from a stream of protocol events. Nothing here knows
 * how the events are produced, which is what would let the script be replaced
 * by a real request without touching the UI.
 */
export function useChatStream() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [protocol, setProtocol] = useState<StreamEvent[]>([]);
  const [status, setStatus] = useState<'idle' | 'streaming'>('idle');
  const abortRef = useRef<AbortController | null>(null);

  const stop = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStatus('idle');
    setMessages((current) =>
      current.map((message) => (message.status === 'streaming' ? { ...message, status: 'stopped' } : message)),
    );
  }, []);

  const send = useCallback(
    async (input: string) => {
      const trimmed = input.trim();
      if (!trimmed || abortRef.current) return;

      const controller = new AbortController();
      abortRef.current = controller;
      setStatus('streaming');
      setProtocol([]);

      const assistantId = nextId('assistant');
      setMessages((current) => [
        ...current,
        { id: nextId('user'), role: 'user', content: trimmed, toolCalls: [], status: 'complete' },
        { id: assistantId, role: 'assistant', content: '', toolCalls: [], status: 'streaming' },
      ]);

      const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      try {
        for await (const event of runScript(assistantId, controller.signal, reducedMotion)) {
          setProtocol((current) => [...current, event]);
          setMessages((current) =>
            current.map((message) => {
              if (message.id !== event.id) return message;
              switch (event.type) {
                case 'text':
                  return { ...message, content: message.content + event.delta };
                case 'tool_start':
                  return { ...message, toolCalls: [...message.toolCalls, event.call] };
                case 'tool_end':
                  return {
                    ...message,
                    toolCalls: message.toolCalls.map((call) =>
                      call.id === event.callId ? { ...call, status: event.status, result: event.result } : call,
                    ),
                  };
                case 'message_end':
                  return { ...message, status: 'complete' };
                default:
                  return message;
              }
            }),
          );
        }
      } catch (error) {
        if ((error as DOMException).name !== 'AbortError') {
          setMessages((current) =>
            current.map((message) => (message.status === 'streaming' ? { ...message, status: 'stopped' } : message)),
          );
        }
      } finally {
        abortRef.current = null;
        setStatus('idle');
        setMessages((current) =>
          current.map((message) => (message.status === 'streaming' ? { ...message, status: 'stopped' } : message)),
        );
      }
    },
    [],
  );

  const reset = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setMessages([]);
    setProtocol([]);
    setStatus('idle');
  }, []);

  return { messages, protocol, status, send, stop, reset };
}
