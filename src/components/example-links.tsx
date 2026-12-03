"use client";

import { Sparkles } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

const EXAMPLES = [
  {
    key: "wikimedia" as const,
    url: "https://commons.wikimedia.org/wiki/File:Big_Buck_Bunny_medium.ogv",
  },
  {
    key: "archive" as const,
    url: "https://archive.org/details/BigBuckBunny_328",
  },
  {
    key: "direct" as const,
    url: "https://upload.wikimedia.org/wikipedia/commons/transcoded/4/41/Big_Buck_Bunny_medium.ogv/Big_Buck_Bunny_medium.ogv.240p.vp9.webm",
  },
];

export function ExampleLinks({ dict }: { dict: Dictionary }) {
  return (
    <div className="mx-auto mt-5 w-full max-w-3xl">
      <div className="flex flex-wrap items-center justify-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-primary" />
          {dict.examples.title}
        </span>
        {EXAMPLES.map((example) => (
          <button
            key={example.key}
            type="button"
            onClick={() => {
              window.dispatchEvent(
                new CustomEvent("udp-try-url", { detail: { url: example.url } }),
              );
            }}
            className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-semibold text-primary transition-colors hover:bg-primary/20"
          >
            {dict.examples[example.key]}
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-[11px] text-muted-foreground">{dict.examples.note}</p>
    </div>
  );
}
