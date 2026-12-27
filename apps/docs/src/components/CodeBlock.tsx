import { useState } from 'react';
import { Button, useToast } from '@strand/react';

export function CodeBlock({ code, label }: { code: string; label?: string }) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast({ title: 'Copy failed', description: 'Select the text and copy it manually.', tone: 'danger' });
    }
  };

  return (
    <div className="code-block">
      <div className="code-block__bar">
        <span className="code-block__label">{label ?? 'tsx'}</span>
        <Button size="sm" variant="ghost" onClick={copy} aria-live="polite">
          {copied ? 'Copied' : 'Copy'}
        </Button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}
