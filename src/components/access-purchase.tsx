"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, CheckCircle2, Copy, ImagePlus, Loader2, Lock, LogOut, MessageCircle, QrCode, RefreshCw, Send, ShieldCheck, Ticket, UploadCloud } from "lucide-react";
import { paymentWhatsappMessage, whatsappLink } from "@/lib/whatsapp";
import { GoogleSignInButton } from "@/components/google-sign-in";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ACCESS_PLANS, formatPkr, type AccessPlan } from "@/lib/plans";
import type { AccessStatus } from "@/lib/access";
import type { Dictionary, Locale } from "@/lib/i18n";
import { PAYMENT, formatMobile } from "@/lib/payment";

export function AccessPurchase({
  dict,
  locale,
  initialPlan,
  initialStatus,
  user,
  googleEnabled,
}: {
  dict: Dictionary;
  locale: Locale;
  initialPlan?: string;
  initialStatus: AccessStatus;
  user: { name: string; email: string } | null;
  googleEnabled: boolean;
}) {
  const [plan, setPlan] = useState<AccessPlan>(
    ACCESS_PLANS.find((item) => item.id === initialPlan) ??
      ACCESS_PLANS.find((item) => item.popular) ??
      ACCESS_PLANS[0],
  );
  const [status, setStatus] = useState<AccessStatus>(initialStatus);

  return (
    <div className="space-y-12">
      <StatusBanner dict={dict} locale={locale} status={status} />

      <section className="rounded-3xl border border-border/70 bg-card/50 p-5 sm:p-6">
        {user ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-primary">
                <ShieldCheck className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {dict.access.signedInAs}
                </p>
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5"
              onClick={async () => {
                await authClient.signOut();
                window.location.reload();
              }}
            >
              <LogOut className="h-3.5 w-3.5" />
              {dict.access.signOut}
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <h2 className="text-sm font-bold">{dict.access.signInTitle}</h2>
              <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground">
                {dict.access.signInDesc}
              </p>
            </div>
            {googleEnabled ? (
              <GoogleSignInButton
                label={dict.access.signInGoogle}
                redirectTo={`/pricing?plan=${plan.id}#pay`}
                className="w-full sm:w-56"
              />
            ) : (
              <div className="text-xs text-muted-foreground">
                <p>{dict.access.googleMissing}</p>
                <Link
                  href="/auth/sign-in?redirectTo=/pricing"
                  className="mt-1 inline-block font-semibold text-primary hover:underline"
                >
                  {dict.nav.signIn}
                </Link>
              </div>
            )}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {dict.access.choosePlan}
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          {ACCESS_PLANS.map((item) => {
            const active = item.id === plan.id;
            return (
              <div
                key={item.id}
                className={`relative flex flex-col rounded-3xl border p-5 transition-colors ${
                  active
                    ? "border-primary/60 bg-primary/5 shadow-[0_0_40px_-18px_var(--primary)]"
                    : "border-border/70 bg-card/50"
                }`}
              >
                {item.popular && (
                  <span className="absolute -top-2.5 start-5 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-primary-foreground">
                    {dict.access.popular}
                  </span>
                )}
                <h3 className="text-sm font-bold">{item.name[locale]}</h3>
                <p className="mt-1 min-h-9 text-xs leading-relaxed text-muted-foreground">
                  {item.tagline[locale]}
                </p>
                <p className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-3xl font-extrabold tracking-tight tabular-nums">
                    {formatPkr(item.price)}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    / {item.durationDays} {item.durationDays === 1 ? dict.access.day : dict.access.days}
                  </span>
                </p>
                <ul className="mt-4 flex-1 space-y-2">
                  {item.features[locale].map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-xs text-muted-foreground">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  type="button"
                  onClick={() => setPlan(item)}
                  variant={active ? "default" : "outline"}
                  className="mt-5 w-full"
                >
                  {active ? dict.access.selected : dict.access.choosePlan}
                </Button>
              </div>
            );
          })}
        </div>
      </section>

      <section id="pay" className="scroll-mt-24">
        <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{dict.access.payTitle}</h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">{dict.access.paySubtitle}</p>
        <div className="mt-5 grid gap-6 rounded-3xl border border-primary/30 bg-gradient-to-br from-primary/10 via-card/60 to-card/40 p-5 sm:p-7 md:grid-cols-[auto_1fr]">
          <PaymentQr dict={dict} />
          <div className="flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                <QrCode className="h-3.5 w-3.5" />
                {plan.name[locale]}
              </span>
              <span className="rounded-full bg-background/70 px-3 py-1 text-xs font-semibold tabular-nums">
                {formatPkr(plan.price)}
              </span>
            </div>
            <ol className="mt-4 space-y-2 text-sm text-muted-foreground">
              {[dict.advertise.paymentStep1, dict.advertise.paymentStep2, dict.access.step3].map(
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
            <p className="mt-3 rounded-xl border border-dashed border-border/80 bg-background/50 p-3 text-xs leading-relaxed text-muted-foreground">
              {dict.advertise.paymentNote}
            </p>
            {status.accountCode && (
              <div className="mt-3 rounded-xl border border-border/70 bg-background/60 p-3">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {dict.access.accountCodeLabel}
                </p>
                <p className="mt-1 font-mono text-lg font-extrabold tracking-[0.18em] text-primary">
                  {status.accountCode}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                  {dict.access.accountCodeHint}
                </p>
              </div>
            )}
            <a
              href={whatsappLink(
                paymentWhatsappMessage({
                  planName: plan.name[locale],
                  amount: formatPkr(plan.price),
                  accountCode: status.accountCode,
                }),
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-3 text-sm font-bold text-black transition-opacity hover:opacity-90"
            >
              <MessageCircle className="h-4 w-4" />
              {dict.access.whatsappCta}
            </a>
            <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
              {dict.access.whatsappHint}
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          {user ? (
            <PaymentRequestForm
              dict={dict}
              plan={plan}
              locale={locale}
              onStatusChange={(next) => setStatus(next)}
            />
          ) : (
            <div className="rounded-3xl border border-border/70 bg-card/60 p-5 sm:p-6">
              <h3 className="text-sm font-bold">{dict.access.requestTitle}</h3>
              <p className="mt-1 text-xs text-muted-foreground">{dict.access.needAccount}</p>
              {googleEnabled ? (
                <GoogleSignInButton
                  label={dict.access.signInGoogle}
                  redirectTo={`/pricing?plan=${plan.id}#pay`}
                  className="mt-4"
                />
              ) : (
                <Link
                  href="/auth/sign-in?redirectTo=/pricing"
                  className="mt-4 inline-flex h-11 items-center rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground"
                >
                  {dict.nav.signIn}
                </Link>
              )}
            </div>
          )}
          <RedeemForm
            dict={dict}
            onUnlocked={(next) => setStatus(next)}
          />
        </div>
      </section>
    </div>
  );
}

function CodeRow({ dict, code }: { dict: Dictionary; code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mt-3 flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/70 px-3 py-2">
      <div className="min-w-0">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {dict.access.codeLabel}
        </p>
        <p className="font-mono text-base font-extrabold tracking-widest">{code}</p>
      </div>
      <Button type="button" variant="outline" size="sm" onClick={copy} className="h-8 shrink-0 gap-1.5">
        {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
        {copied ? dict.access.codeCopied : dict.access.codeCopy}
      </Button>
    </div>
  );
}

function StatusBanner({
  dict,
  locale,
  status,
}: {
  dict: Dictionary;
  locale: Locale;
  status: AccessStatus;
}) {
  if (status.unlocked) {
    return (
      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-5 w-5 shrink-0 text-primary" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-primary">{dict.access.unlimited}</p>
            {status.expiresAt && (
              <p className="text-xs text-muted-foreground">
                {dict.access.expires}{" "}
                {new Date(status.expiresAt).toLocaleDateString(locale === "ur" ? "ur-PK" : "en-PK", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
          {status.planName && (
            <span className="shrink-0 rounded-full bg-primary/15 px-2.5 py-1 text-[11px] font-bold text-primary">
              {status.planName}
            </span>
          )}
        </div>
        {status.code && <CodeRow dict={dict} code={status.code} />}
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-primary/30 bg-primary/5 p-4">
      <div className="flex items-start gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
          <Lock className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-bold">{dict.access.downloadsLockedTitle}</p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            {dict.access.downloadsLockedDesc}
          </p>
        </div>
      </div>
    </div>
  );
}

function PaymentQr({ dict }: { dict: Dictionary }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(PAYMENT.tillId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[260px]">
      <div className="overflow-hidden rounded-2xl border border-border/70 bg-white p-2 shadow-lg">
        <Image
          src={PAYMENT.qr}
          alt={`JazzCash and Raast payment QR for ${PAYMENT.shopName}`}
          width={460}
          height={618}
          className="h-auto w-full rounded-xl object-contain"
        />
      </div>
      <div className="mt-3 rounded-xl border border-border/70 bg-background/70 p-2.5">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
          {dict.advertise.paymentTill} · {dict.advertise.paymentShop}
        </p>
        <div className="mt-1 flex items-center justify-between gap-2">
          <span className="font-mono text-base font-bold tracking-[0.15em]">{PAYMENT.tillId}</span>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={copy}
            className="h-7 gap-1 px-2 text-[11px]"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? dict.advertise.paymentCopied : dict.advertise.paymentCopy}
          </Button>
        </div>
      </div>
      <div className="mt-2 grid gap-2">
        <CopyNumber label={dict.advertise.paymentJazzcash} value={PAYMENT.jazzcash} dict={dict} />
        <CopyNumber label={dict.advertise.paymentEasypaisa} value={PAYMENT.easypaisa} dict={dict} />
      </div>
    </div>
  );
}

function CopyNumber({
  label,
  value,
  dict,
}: {
  label: string;
  value: string;
  dict: Dictionary;
}) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/70 px-2.5 py-2">
      <div>
        <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="font-mono text-sm font-bold tracking-[0.12em]">{formatMobile(value)}</p>
      </div>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={copy}
        className="h-7 gap-1 px-2 text-[11px]"
        aria-label={`${dict.advertise.paymentCopy}: ${label}`}
      >
        {copied ? <Check className="h-3.5 w-3.5 text-primary" /> : <Copy className="h-3.5 w-3.5" />}
      </Button>
    </div>
  );
}

const PENDING_KEY = "udp_payment_request";

interface PendingRequest {
  id: number;
  token: string;
  planId: string;
}

function readPending(): PendingRequest | null {
  try {
    const raw = window.localStorage.getItem(PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as PendingRequest;
    if (!parsed?.id || !parsed?.token) return null;
    return parsed;
  } catch {
    return null;
  }
}

function PaymentRequestForm({
  dict,
  plan,
  locale,
  onStatusChange,
}: {
  dict: Dictionary;
  plan: AccessPlan;
  locale: Locale;
  onStatusChange: (status: AccessStatus) => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [txn, setTxn] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<PendingRequest | null>(null);
  const [rejected, setRejected] = useState(false);
  const [checking, setChecking] = useState(false);
  const [proofId, setProofId] = useState<string | null>(null);
  const [proofPreview, setProofPreview] = useState<string | null>(null);
  const [proofName, setProofName] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [proofError, setProofError] = useState<string | null>(null);

  async function handleProofFile(file: File | null) {
    if (!file) return;
    setProofError(null);
    if (!/^image\/(png|jpe?g|webp|gif|heic|heif)$/i.test(file.type)) {
      setProofError(dict.access.proofType);
      return;
    }
    if (file.size > 5_000_000) {
      setProofError(dict.access.proofTooLarge);
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/access/proof", { method: "POST", body: form });
      const data = (await res.json()) as { ok?: boolean; proofId?: string; error?: string };
      if (!res.ok || !data.proofId) {
        setProofError(dict.access.proofUploadFailed);
        return;
      }
      setProofId(data.proofId);
      setProofName(file.name);
      setProofPreview(URL.createObjectURL(file));
    } catch {
      setProofError(dict.access.proofUploadFailed);
    } finally {
      setUploading(false);
    }
  }

  const poll = useCallback(
    async (request: PendingRequest) => {
      setChecking(true);
      try {
        const res = await fetch(
          `/api/access/status?id=${request.id}&t=${encodeURIComponent(request.token)}`,
          { cache: "no-store" },
        );
        if (res.status === 404) {
          window.localStorage.removeItem(PENDING_KEY);
          setPending(null);
          return;
        }
        const data = (await res.json()) as {
          status?: string;
          access?: AccessStatus;
        };
        if (data.status === "approved" && data.access) {
          window.localStorage.removeItem(PENDING_KEY);
          setPending(null);
          setRejected(false);
          onStatusChange(data.access);
          toast.success(dict.access.approved);
          return;
        }
        if (data.status === "rejected") {
          window.localStorage.removeItem(PENDING_KEY);
          setPending(null);
          setRejected(true);
        }
      } catch {
        // keep polling; a transient network error is not a failure
      } finally {
        setChecking(false);
      }
    },
    [dict.access.approved, onStatusChange],
  );

  useEffect(() => {
    const stored = readPending();
    if (stored) setPending(stored);
  }, []);

  useEffect(() => {
    if (!pending) return;
    void poll(pending);
    const timer = window.setInterval(() => void poll(pending), 6000);
    return () => window.clearInterval(timer);
  }, [pending, poll]);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !txn.trim()) {
      setError(dict.access.required);
      return;
    }
    if (!proofId) {
      setError(dict.access.proofRequired);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/access/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, plan: plan.id, txn, message: note, proofId }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        requestId?: number;
        claimToken?: string;
        error?: string;
      };

      if (res.status === 409 || data.error === "duplicate") {
        setError(dict.access.requestDuplicate);
        return;
      }
      if (data.error === "proof_required" || data.error === "proof_invalid") {
        setError(dict.access.proofRequired);
        return;
      }
      if (!res.ok || !data.ok || !data.requestId || !data.claimToken) {
        setError(dict.access.error);
        return;
      }

      const request: PendingRequest = {
        id: data.requestId,
        token: data.claimToken,
        planId: plan.id,
      };
      try {
        window.localStorage.setItem(PENDING_KEY, JSON.stringify(request));
      } catch {
        // polling still works for this session
      }
      setPending(request);
      setRejected(false);
      setName("");
      setEmail("");
      setTxn("");
      setNote("");
      setProofId(null);
      setProofPreview(null);
      setProofName(null);
    } catch {
      setError(dict.access.error);
    } finally {
      setLoading(false);
    }
  }

  if (pending) {
    return (
      <div className="rounded-3xl border border-primary/30 bg-primary/5 p-6">
        <div className="flex items-center gap-3">
          <Loader2 className="h-5 w-5 shrink-0 animate-spin text-primary" />
          <div>
            <p className="text-sm font-bold">{dict.access.requestPending}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{dict.access.autoUnlock}</p>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-between gap-2 rounded-xl border border-border/70 bg-background/60 px-3 py-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            {checking && <Loader2 className="h-3 w-3 animate-spin" />}
            {checking ? dict.access.checking : dict.access.requestPending}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 gap-1 px-2 text-[11px]"
            onClick={() => void poll(pending)}
            disabled={checking}
          >
            <RefreshCw className="h-3 w-3" />
            {dict.common.refresh}
          </Button>
        </div>
      </div>
    );
  }

  if (rejected) {
    return (
      <div className="rounded-3xl border border-destructive/40 bg-destructive/10 p-6">
        <p className="text-sm font-bold text-destructive">{dict.access.requestRejected}</p>
        <Button
          variant="outline"
          size="sm"
          className="mt-4"
          onClick={() => setRejected(false)}
        >
          {dict.common.retry}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-border/70 bg-card/60 p-5 sm:p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold">
        <Send className="h-4 w-4 text-primary" />
        {dict.access.requestTitle}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">{dict.access.requestSubtitle}</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="pay-name">{dict.contact.name}</Label>
          <Input
            id="pay-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            maxLength={120}
            className="h-11"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="pay-email">{dict.contact.email}</Label>
          <Input
            id="pay-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="email"
            maxLength={200}
            className="h-11"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="pay-txn">{dict.access.txn}</Label>
          <Input
            id="pay-txn"
            value={txn}
            onChange={(event) => setTxn(event.target.value)}
            placeholder="e.g. 1234567890123"
            maxLength={80}
            className="h-11 font-mono"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="pay-proof">{dict.access.proofTitle}</Label>
          <p className="text-[11px] leading-relaxed text-muted-foreground">{dict.access.proofHint}</p>
          <label
            htmlFor="pay-proof"
            className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed p-3 transition-colors ${
              proofId
                ? "border-primary/50 bg-primary/5"
                : "border-border/80 bg-background/50 hover:border-primary/40"
            }`}
          >
            {proofPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={proofPreview}
                alt={dict.access.proofTitle}
                className="h-16 w-16 shrink-0 rounded-lg border border-border/70 object-cover"
              />
            ) : (
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg border border-border/70 bg-muted text-muted-foreground">
                {uploading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <ImagePlus className="h-5 w-5" />
                )}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <UploadCloud className="h-4 w-4 text-primary" />
                {uploading
                  ? dict.access.proofUploading
                  : proofId
                    ? dict.access.proofReady
                    : dict.access.proofChoose}
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-muted-foreground">
                {proofName ?? (proofId ? "" : dict.access.proofHint)}
              </span>
              {proofId && (
                <span className="mt-0.5 block text-[11px] font-semibold text-primary">
                  {dict.access.proofChange}
                </span>
              )}
            </span>
            <input
              id="pay-proof"
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/heic,image/heif"
              className="sr-only"
              onChange={(event) => {
                void handleProofFile(event.target.files?.[0] ?? null);
                event.target.value = "";
              }}
            />
          </label>
          {proofError && (
            <p role="alert" className="text-xs text-destructive">
              {proofError}
            </p>
          )}
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="pay-note">{dict.access.note}</Label>
          <Textarea
            id="pay-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            rows={3}
            maxLength={1000}
          />
        </div>
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
      <div className="mt-3 flex items-center justify-between gap-3">
        <p className="text-[11px] text-muted-foreground">
          {plan.name[locale]} · {formatPkr(plan.price)}
        </p>
        <Button type="submit" disabled={loading || uploading} className="gap-2 font-bold">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {loading ? dict.access.sending : dict.access.send}
        </Button>
      </div>
    </form>
  );
}

function RedeemForm({
  dict,
  onUnlocked,
}: {
  dict: Dictionary;
  onUnlocked: (status: AccessStatus) => void;
}) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!code.trim()) return;
    setLoading(true);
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
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="rounded-3xl border border-border/70 bg-card/60 p-5 sm:p-6">
      <h3 className="flex items-center gap-2 text-sm font-bold">
        <Ticket className="h-4 w-4 text-primary" />
        {dict.access.redeemTitle}
      </h3>
      <p className="mt-1 text-xs text-muted-foreground">{dict.access.redeemSubtitle}</p>
      <div className="mt-4 flex gap-2">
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
          aria-label={dict.access.redeemTitle}
          className="h-11 font-mono tracking-wider"
        />
        <Button type="submit" disabled={loading || !code.trim()} className="h-11 shrink-0 gap-1.5">
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
          {loading ? dict.access.redeeming : dict.access.redeem}
        </Button>
      </div>
      {message && (
        <p
          role="status"
          className={`mt-2 text-sm ${message.tone === "ok" ? "text-primary" : "text-destructive"}`}
        >
          {message.text}
        </p>
      )}
    </form>
  );
}
