"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Copy, Loader2, MessageCircle, QrCode, Sparkles, Ticket } from "lucide-react";
import { paymentWhatsappMessage, whatsappLink } from "@/lib/whatsapp";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ACCESS_PLANS, formatPkr, type AccessPlan } from "@/lib/plans";
import { PAYMENT, formatMobile } from "@/lib/payment";
import type { AccessStatus } from "@/lib/access";
import type { Dictionary, Locale } from "@/lib/i18n";

export function PaywallDialog({
  open,
  onOpenChange,
  dict,
  locale,
  status,
  onUnlocked,
  mode = "limit",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dict: Dictionary;
  locale: Locale;
  status: AccessStatus | null;
  onUnlocked: (status: AccessStatus) => void;
  mode?: "limit" | "purchase" | "expired";
}) {
  const badge =
    mode === "purchase"
      ? dict.nav.payment
      : mode === "expired"
        ? dict.access.renew
        : dict.access.limitReached;
  const title =
    mode === "purchase"
      ? dict.access.payTitle
      : mode === "expired"
        ? dict.access.expiredTitle
        : dict.access.title;
  const subtitle =
    mode === "purchase"
      ? dict.access.paySubtitle
      : mode === "expired"
        ? dict.access.expiredSubtitle
        : dict.access.subtitle;
  const [plan, setPlan] = useState<AccessPlan>(
    ACCESS_PLANS.find((item) => item.popular) ?? ACCESS_PLANS[0],
  );
  const [code, setCode] = useState("");
  const [redeeming, setRedeeming] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [codeCopied, setCodeCopied] = useState(false);

  const accountCode = status?.accountCode ?? null;

  useEffect(() => {
    if (!open) {
      setMessage(null);
      setCode("");
    }
  }, [open]);

  async function copyTill() {
    try {
      await navigator.clipboard.writeText(PAYMENT.tillId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function copyAccountCode() {
    if (!accountCode) return;
    try {
      await navigator.clipboard.writeText(accountCode);
      setCodeCopied(true);
      setTimeout(() => setCodeCopied(false), 2000);
    } catch {
      setCodeCopied(false);
    }
  }

  async function redeem(event: React.FormEvent) {
    event.preventDefault();
    if (!code.trim()) return;
    setRedeeming(true);
    setMessage(null);
    try {
      const res = await fetch("/api/access/redeem", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      const data = (await res.json()) as { ok?: boolean; status?: AccessStatus; error?: string };
      if (res.ok && data.ok && data.status) {
        onUnlocked(data.status);
        setMessage({ tone: "ok", text: dict.access.redeemSuccess });
        setCode("");
        return;
      }
      const text =
        data.error === "used"
          ? dict.access.redeemUsed
          : data.error === "inactive"
            ? dict.access.redeemInactive
            : data.error === "expired"
              ? dict.access.redeemExpired
              : data.error === "invalid"
                ? dict.access.redeemInvalid
                : dict.access.redeemError;
      setMessage({ tone: "error", text });
    } catch {
      setMessage({ tone: "error", text: dict.access.redeemError });
    } finally {
      setRedeeming(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
            <Sparkles className="h-3 w-3" />
            {badge}
          </span>
          <DialogTitle className="mt-2 text-xl">{title}</DialogTitle>
          <DialogDescription>{subtitle}</DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted-foreground">
              {dict.access.choosePlan}
            </p>
            <div className="mt-2 grid gap-2 sm:grid-cols-3">
              {ACCESS_PLANS.map((item) => {
                const active = item.id === plan.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setPlan(item)}
                    className={`relative rounded-xl border p-3 text-start transition-colors ${
                      active
                        ? "border-primary bg-primary/10"
                        : "border-border/70 bg-background/50 hover:border-primary/40"
                    }`}
                  >
                    {item.popular && (
                      <span className="absolute -top-2 end-2 rounded-full bg-primary px-1.5 py-0.5 text-[9px] font-bold uppercase text-primary-foreground">
                        {dict.access.popular}
                      </span>
                    )}
                    <span className="block text-xs font-semibold">{item.name[locale]}</span>
                    <span className="mt-1 block text-sm font-extrabold">{formatPkr(item.price)}</span>
                    <span className="text-[11px] text-muted-foreground">
                      {item.durationDays} {item.durationDays === 1 ? dict.access.day : dict.access.days}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border border-border/70 bg-card/60 p-3 sm:grid-cols-[110px_1fr]">
            <div className="overflow-hidden rounded-xl border border-border/70 bg-white p-1.5">
              <Image
                src={PAYMENT.qr}
                alt={`JazzCash and Raast payment QR for ${PAYMENT.shopName}`}
                width={460}
                height={618}
                className="h-auto w-full"
              />
            </div>
            <div className="flex flex-col justify-center gap-2">
              <p className="text-xs text-muted-foreground">{dict.access.paySubtitle}</p>
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background/60 px-2.5 py-1.5">
                <span className="font-mono text-sm font-bold tracking-[0.12em]">{PAYMENT.tillId}</span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={copyTill}
                  className="h-7 gap-1 px-2 text-[11px]"
                >
                  {copied ? <Check className="h-3 w-3 text-primary" /> : <Copy className="h-3 w-3" />}
                  {copied ? dict.advertise.paymentCopied : dict.advertise.paymentCopy}
                </Button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="rounded-lg border border-border/70 bg-background/60 px-2.5 py-1.5">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {dict.advertise.paymentJazzcash}
                  </p>
                  <p className="font-mono font-bold tracking-[0.08em]">
                    {formatMobile(PAYMENT.jazzcash)}
                  </p>
                </div>
                <div className="rounded-lg border border-border/70 bg-background/60 px-2.5 py-1.5">
                  <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                    {dict.advertise.paymentEasypaisa}
                  </p>
                  <p className="font-mono font-bold tracking-[0.08em]">
                    {formatMobile(PAYMENT.easypaisa)}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-[11px] font-semibold text-primary">
                  <QrCode className="h-3 w-3" />
                  {plan.name[locale]} · {formatPkr(plan.price)}
                </span>
                <Link
                  href={`/pricing?plan=${plan.id}#pay`}
                  className="text-[11px] font-semibold text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
                >
                  {dict.access.payNow}
                </Link>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-primary/30 bg-primary/5 p-3">
            {accountCode && (
              <div className="mb-3 rounded-xl border border-border/70 bg-background/60 p-2.5">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {dict.access.accountCodeLabel}
                </p>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-extrabold tracking-[0.18em] text-primary">
                    {accountCode}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={copyAccountCode}
                    className="h-7 gap-1 px-2 text-[11px]"
                  >
                    {codeCopied ? (
                      <Check className="h-3 w-3 text-primary" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {codeCopied ? dict.access.accountCodeCopied : dict.access.accountCodeCopy}
                  </Button>
                </div>
                <p className="mt-1 text-[10px] leading-relaxed text-muted-foreground">
                  {dict.access.accountCodeHint}
                </p>
              </div>
            )}
            <a
              href={whatsappLink(
                paymentWhatsappMessage({
                  planName: plan.name[locale],
                  amount: formatPkr(plan.price),
                  accountCode,
                }),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-black transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              {dict.access.whatsappCta}
            </a>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              {dict.access.whatsappHint}
            </p>
          </div>

          <form onSubmit={redeem} className="space-y-2 rounded-2xl border border-border/70 bg-background/40 p-3">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold">
                <Ticket className="h-4 w-4 text-primary" />
                {dict.access.redeemTitle}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">{dict.access.redeemSubtitle}</p>
            </div>
            <div className="flex gap-2">
              <Input
                value={code}
                onChange={(event) => {
                  setCode(event.target.value.toUpperCase());
                  if (message) setMessage(null);
                }}
                placeholder={dict.access.redeemPlaceholder}
                autoComplete="off"
                spellCheck={false}
                maxLength={40}
                className="h-11 font-mono tracking-wider"
                aria-label={dict.access.redeemTitle}
              />
              <Button type="submit" disabled={redeeming || !code.trim()} className="h-11 shrink-0 gap-1.5">
                {redeeming ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                {redeeming ? dict.access.redeeming : dict.access.redeem}
              </Button>
            </div>
            {message && (
              <p
                role="status"
                className={`text-xs ${message.tone === "ok" ? "text-primary" : "text-destructive"}`}
              >
                {message.text}
              </p>
            )}
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
