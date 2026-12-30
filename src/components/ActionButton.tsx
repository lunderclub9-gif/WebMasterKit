import { useState } from 'react';
import { Check, Copy, Download } from 'lucide-react';

interface CopyButtonProps {
  value: string;
  label?: string;
  copiedLabel?: string;
  disabled?: boolean;
}

export function CopyButton({ value, label = 'Copy', copiedLabel = 'Copied', disabled }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!value || disabled) return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
      } else {
        const el = document.createElement('textarea');
        el.value = value;
        el.setAttribute('readonly', '');
        el.className = 'sr-only';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      disabled={disabled || !value}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
    >
      {copied ? <Check className="h-3.5 w-3.5 text-[var(--status-ok)]" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{copied ? copiedLabel : label}</span>
    </button>
  );
}

interface DownloadButtonProps {
  value: string;
  filename: string;
  mimeType: string;
  label?: string;
  disabled?: boolean;
  onDownload: (content: string, filename: string, mimeType: string) => void;
}

export function DownloadButton({
  value,
  filename,
  mimeType,
  label = 'Download',
  disabled,
  onDownload,
}: DownloadButtonProps) {
  return (
    <button
      type="button"
      onClick={() => value && onDownload(value, filename, mimeType)}
      disabled={disabled || !value}
      className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
    >
      <Download className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  );
}
