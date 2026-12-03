"use client";

import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export function InstallApp({ label }: { label: string }) {
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);

  useEffect(() => {
    const handler = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  if (!promptEvent) return null;

  return (
    <Button
      variant="outline"
      size="sm"
      className="hidden gap-1.5 lg:inline-flex"
      onClick={async () => {
        await promptEvent.prompt();
        await promptEvent.userChoice.catch(() => null);
        setPromptEvent(null);
      }}
    >
      <Download className="h-3.5 w-3.5" />
      {label}
    </Button>
  );
}
