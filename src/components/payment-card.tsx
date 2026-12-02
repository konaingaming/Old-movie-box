"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Copy, QrCode } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Dictionary } from "@/lib/i18n";

const TILL_ID = "98388088";
const SHOP_NAME = "SHAGUFTA Shop";

export function PaymentCard({ dict }: { dict: Dictionary }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(TILL_ID);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="grid gap-6 rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card/60 to-card/40 p-5 sm:p-7 md:grid-cols-[auto_1fr]">
      <div className="mx-auto w-full max-w-[260px]">
        <div className="overflow-hidden rounded-2xl border border-border/70 bg-white p-2 shadow-lg">
          <Image
            src="/payments/jazzcash-qr.jpg"
            alt="JazzCash and Raast payment QR for SHAGUFTA Shop"
            width={460}
            height={618}
            className="h-auto w-full rounded-xl object-contain"
            priority={false}
          />
        </div>
      </div>

      <div className="flex flex-col justify-center">
        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
          <QrCode className="h-3.5 w-3.5" />
          {dict.advertise.paymentTitle}
        </span>
        <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          {dict.advertise.paymentSubtitle}
        </p>

        <dl className="mt-5 grid gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-border/70 bg-background/70 p-3">
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {dict.advertise.paymentShop}
            </dt>
            <dd className="mt-0.5 text-sm font-bold">{SHOP_NAME}</dd>
          </div>
          <div className="rounded-xl border border-border/70 bg-background/70 p-3">
            <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
              {dict.advertise.paymentTill}
            </dt>
            <dd className="mt-0.5 flex items-center justify-between gap-2">
              <span className="font-mono text-base font-bold tracking-[0.15em]">{TILL_ID}</span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={copy}
                className="h-7 gap-1.5 px-2 text-xs"
                aria-label={dict.advertise.paymentCopy}
              >
                {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? dict.advertise.paymentCopied : dict.advertise.paymentCopy}
              </Button>
            </dd>
          </div>
        </dl>

        <div className="mt-5">
          <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
            {dict.advertise.paymentHow}
          </h3>
          <ol className="mt-3 space-y-2 text-sm text-muted-foreground">
            {[dict.advertise.paymentStep1, dict.advertise.paymentStep2, dict.advertise.paymentStep3].map(
              (step, index) => (
                <li key={step} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/15 text-[11px] font-bold text-primary">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ),
            )}
          </ol>
        </div>

        <p className="mt-4 rounded-xl border border-dashed border-border/80 bg-background/50 p-3 text-xs leading-relaxed text-muted-foreground">
          {dict.advertise.paymentNote}
        </p>
      </div>
    </div>
  );
}
