"use client";

import { useEffect, useState } from "react";
import { Check, Link2, MessageCircle, Send, Share2 } from "lucide-react";

export function ShareRow({
  title,
  locale = "en",
}: {
  title: string;
  locale?: "en" | "ur";
}) {
  const [url, setUrl] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setUrl(window.location.href);
  }, []);

  const text = locale === "ur" ? `${title} — Old Movie Box پر دیکھیں` : `Watch ${title} on Old Movie Box`;
  const encodedText = encodeURIComponent(text);
  const encodedUrl = encodeURIComponent(url);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked */
    }
  }

  async function nativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        /* user cancelled */
      }
    }
    void copy();
  }

  const base =
    "inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border/70 text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary";

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="me-1 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
        {locale === "ur" ? "شیئر کریں" : "Share"}
      </span>
      <button type="button" onClick={nativeShare} className={base} aria-label="Share">
        <Share2 className="h-4 w-4" />
      </button>
      <a
        href={`https://wa.me/?text=${encodedText}%20${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className={base}
        aria-label="Share on WhatsApp"
      >
        <MessageCircle className="h-4 w-4" />
      </a>
      <a
        href={`https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`}
        target="_blank"
        rel="noopener noreferrer"
        className={base}
        aria-label="Share on Telegram"
      >
        <Send className="h-4 w-4" />
      </a>
      <button type="button" onClick={copy} className={base} aria-label="Copy link">
        {copied ? <Check className="h-4 w-4 text-primary" /> : <Link2 className="h-4 w-4" />}
      </button>
    </div>
  );
}
