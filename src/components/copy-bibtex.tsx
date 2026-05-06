"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

async function writeToClipboard(text: string): Promise<boolean> {
  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.clipboard?.writeText &&
      window.isSecureContext
    ) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fall through to legacy path
  }

  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "0";
    ta.style.left = "0";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

export function CopyBibtex({ bibtex }: { bibtex: string }) {
  const [copied, setCopied] = useState(false);

  function handleCopy() {
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
    void writeToClipboard(bibtex).then((ok) => {
      if (!ok) console.warn("Clipboard write failed");
    });
  }

  return (
    <div className="relative rounded-lg border bg-background/60 backdrop-blur-md">
      <pre className="overflow-x-auto whitespace-pre-wrap break-words p-4 pr-14 font-mono text-sm leading-relaxed">
        <code>{bibtex}</code>
      </pre>

      <Button
        type="button"
        size="icon"
        variant="ghost"
        onClick={handleCopy}
        aria-label={copied ? "Copied" : "Copy citation"}
        className="absolute right-2 top-2 size-8"
      >
        {copied ? (
          <Check
            className="size-4"
            style={{ color: "#10b981" }}
            aria-hidden
          />
        ) : (
          <Copy className="size-4 text-muted-foreground" aria-hidden />
        )}
      </Button>

      <span className="sr-only" aria-live="polite">
        {copied ? "Citation copied to clipboard" : ""}
      </span>
    </div>
  );
}
