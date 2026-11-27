"use client";

import { Check, type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";

type CopyButtonProps = {
  label: string;
  icon: LucideIcon;
  /** Text to copy, or a function that builds it at click time (e.g. the current URL). */
  text: string | (() => string);
  disabled?: boolean;
};

/** Copies text to the clipboard and shows "Copied" for a moment. */
export function CopyButton({ label, icon: Icon, text, disabled }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(typeof text === "function" ? text() : text);
      setCopied(true);
    } catch {
      // Clipboard can be blocked (e.g. non-HTTPS); nothing useful to do.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      disabled={disabled}
      className="flex h-8 items-center gap-1.5 rounded border border-border bg-surface px-2.5 text-xs text-muted transition-colors hover:border-border-strong hover:text-fg disabled:pointer-events-none disabled:opacity-50"
    >
      {copied ? <Check size={14} aria-hidden="true" className="text-accent" /> : <Icon size={14} aria-hidden="true" />}
      <span aria-live="polite">{copied ? "Copied" : label}</span>
    </button>
  );
}
