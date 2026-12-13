"use client";

import { useEffect, useState } from "react";
import {
  Check,
  Download,
  ExternalLink,
  MoreVertical,
  Share2,
  Smartphone,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Locale = "en" | "ur";

const TEXT = {
  en: {
    title: "Get Old Movie Box on your phone",
    subtitle:
      "Install the app for one-tap access, full-screen viewing and quick loading. No app store needed.",
    install: "Install now",
    installed: "App installed ✓",
    openTab: "Open in new tab",
    iframeNote:
      "You are viewing this inside a preview frame, where installing is blocked. Open the site in a new tab (or directly in Chrome) to install.",
    androidTitle: "Android (Chrome)",
    androidSteps: [
      "Open this site in Google Chrome.",
      "Tap the ⋮ menu at the top-right.",
      'Choose "Add to Home screen" or "Install app".',
    ],
    iosTitle: "iPhone / iPad (Safari)",
    iosSteps: [
      "Open this site in Safari.",
      "Tap the Share button at the bottom.",
      'Choose "Add to Home Screen".',
    ],
    apkTitle: "Download APK",
    apkText: "Download the Android app file and install it directly on your phone.",
    apkDownload: "Download APK",
    apkSoon:
      "The APK is being prepared. For now, use the install steps above — it gives the same full-screen app.",
    tip: "After installing, launch Old Movie Box from your home-screen icon.",
    dir: "ltr" as const,
  },
  ur: {
    title: "Old Movie Box اپنے فون پر لائیں",
    subtitle:
      "ایک ٹیپ رسائی، فل اسکرین ویو اور تیز لوڈنگ کے لیے ایپ انسٹال کریں۔ کسی ایپ اسٹور کی ضرورت نہیں۔",
    install: "ابھی انسٹال کریں",
    installed: "ایپ انسٹال ہو گئی ✓",
    openTab: "نئے ٹیب میں کھولیں",
    iframeNote:
      "آپ اسے پری ویو فریم کے اندر دیکھ رہے ہیں جہاں انسٹال بلاک ہوتا ہے۔ انسٹال کرنے کے لیے سائٹ کو نئے ٹیب میں (یا سیدھا کروم میں) کھولیں۔",
    androidTitle: "اینڈرائیڈ (کروم)",
    androidSteps: [
      "یہ سائٹ گوگل کروم میں کھولیں۔",
      "اوپر دائیں طرف ⋮ مینو پر ٹیپ کریں۔",
      '"Add to Home screen" یا "Install app" منتخب کریں۔',
    ],
    iosTitle: "آئی فون / آئی پیڈ (سفاری)",
    iosSteps: [
      "یہ سائٹ سفاری میں کھولیں۔",
      "نیچے شئیر بٹن پر ٹیپ کریں۔",
      '"Add to Home Screen" منتخب کریں۔',
    ],
    apkTitle: "APK ڈاؤن لوڈ کریں",
    apkText: "اینڈرائیڈ ایپ فائل ڈاؤن لوڈ کریں اور سیدھا اپنے فون پر انسٹال کریں۔",
    apkDownload: "APK ڈاؤن لوڈ کریں",
    apkSoon:
      "APK تیار ہو رہا ہے۔ فی الحال اوپر دیے گئے انسٹال مراحل استعمال کریں — یہی فل اسکرین ایپ مل جاتی ہے۔",
    tip: "انسٹال کے بعد ہوم اسکرین آئیکن سے Old Movie Box کھولیں۔",
    dir: "rtl" as const,
  },
};

export function AppInstallPanel({
  locale,
  apkAvailable,
}: {
  locale: Locale;
  apkAvailable: boolean;
}) {
  const t = TEXT[locale];
  const [promptEvent, setPromptEvent] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [inFrame, setInFrame] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as unknown as { standalone?: boolean }).standalone === true;
    if (standalone) setInstalled(true);
    try {
      setInFrame(window.self !== window.top);
    } catch {
      setInFrame(true);
    }

    const handler = (event: Event) => {
      event.preventDefault();
      setPromptEvent(event as InstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", handler);
    const onInstalled = () => setInstalled(true);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", handler);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  async function install() {
    if (!promptEvent) return;
    await promptEvent.prompt();
    await promptEvent.userChoice.catch(() => null);
    setPromptEvent(null);
  }

  function openInTab() {
    window.open(window.location.href, "_blank", "noopener");
  }

  return (
    <div dir={t.dir}>
      <div className="mx-auto max-w-xl text-center">
        <span className="inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-primary/10 text-primary">
          <Smartphone className="h-8 w-8" />
        </span>
        <h1 className="mt-5 text-3xl font-extrabold tracking-tight sm:text-4xl">{t.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t.subtitle}</p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          {apkAvailable ? (
            <Button asChild size="lg" className="gap-2">
              <a href="/oldmoviebox.apk?v=1.6.0" download>
                <Download className="h-4 w-4" />
                {t.apkDownload}
              </a>
            </Button>
          ) : installed ? (
            <Button size="lg" disabled className="gap-2">
              <Check className="h-4 w-4" />
              {t.installed}
            </Button>
          ) : promptEvent ? (
            <Button size="lg" className="gap-2" onClick={install}>
              <Download className="h-4 w-4" />
              {t.install}
            </Button>
          ) : null}

          {!apkAvailable && !installed && (inFrame || !promptEvent) ? (
            <Button size="lg" variant="outline" className="gap-2" onClick={openInTab}>
              <ExternalLink className="h-4 w-4" />
              {t.openTab}
            </Button>
          ) : null}
        </div>

        {inFrame && !installed ? (
          <p className="mx-auto mt-4 max-w-md rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-600 dark:text-amber-400">
            {t.iframeNote}
          </p>
        ) : null}
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        <StepCard
          icon={<MoreVertical className="h-5 w-5" />}
          title={t.androidTitle}
          steps={t.androidSteps}
        />
        <StepCard
          icon={<Share2 className="h-5 w-5" />}
          title={t.iosTitle}
          steps={t.iosSteps}
        />
      </div>

      <div className="mt-6 rounded-2xl border border-border/70 bg-card/50 p-5">
        <h2 className="text-sm font-semibold text-foreground">{t.apkTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {apkAvailable ? t.apkText : t.apkSoon}
        </p>
      </div>

      <p className="mt-4 text-center text-xs text-muted-foreground">{t.tip}</p>
    </div>
  );
}

function StepCard({
  icon,
  title,
  steps,
}: {
  icon: React.ReactNode;
  title: string;
  steps: string[];
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-card/50 p-5">
      <div className="flex items-center gap-2 text-primary">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-primary/30 bg-primary/10">
          {icon}
        </span>
        <h2 className="text-sm font-semibold text-foreground">{title}</h2>
      </div>
      <ol className="mt-3 list-decimal space-y-1.5 ps-5 text-sm text-muted-foreground">
        {steps.map((step, i) => (
          <li key={i}>{step}</li>
        ))}
      </ol>
    </div>
  );
}
