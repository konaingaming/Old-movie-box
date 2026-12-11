"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AD_PLANS } from "@/lib/ad-plans";
import type { Dictionary, Locale } from "@/lib/i18n";

export function AdvertiseForm({
  dict,
  locale,
  defaultPlan,
}: {
  dict: Dictionary;
  locale: Locale;
  defaultPlan?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [website, setWebsite] = useState("");
  const [plan, setPlan] = useState(defaultPlan ?? "");
  const [budget, setBudget] = useState("");
  const [txn, setTxn] = useState("");
  const [message, setMessage] = useState("");
  const [html, setHtml] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !company.trim() || !message.trim()) {
      setError(dict.advertise.required);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/advertise", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, company, website, plan, budget, txn, message, html }),
      });
      if (!res.ok) {
        setError(dict.advertise.error);
        return;
      }
      setSent(true);
      setName("");
      setEmail("");
      setCompany("");
      setWebsite("");
      setPlan("");
      setBudget("");
      setTxn("");
      setMessage("");
      setHtml("");
    } catch {
      setError(dict.advertise.error);
    } finally {
      setLoading(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-2xl border border-primary/30 bg-primary/5 p-8 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" />
        <p className="mt-4 text-sm font-medium">{dict.advertise.sent}</p>
        <Button variant="outline" className="mt-5" onClick={() => setSent(false)}>
          {dict.advertise.send}
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="ad-name">{dict.contact.name}</Label>
          <Input
            id="ad-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            maxLength={120}
            required
            className="h-11"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ad-email">{dict.contact.email}</Label>
          <Input
            id="ad-email"
            type="email"
            inputMode="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            maxLength={200}
            required
            className="h-11"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ad-company">{dict.advertise.company}</Label>
          <Input
            id="ad-company"
            value={company}
            onChange={(e) => setCompany(e.target.value)}
            maxLength={160}
            required
            className="h-11"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ad-website">{dict.advertise.website}</Label>
          <Input
            id="ad-website"
            type="url"
            inputMode="url"
            placeholder="https://"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            maxLength={300}
            className="h-11"
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ad-plan">{dict.advertise.plan}</Label>
          <Select value={plan} onValueChange={setPlan}>
            <SelectTrigger id="ad-plan" className="h-11 w-full">
              <SelectValue placeholder={dict.advertise.planPlaceholder} />
            </SelectTrigger>
            <SelectContent>
              {AD_PLANS.map((item) => (
                <SelectItem key={item.id} value={item.id}>
                  {item.name[locale]} — ${item.price}
                  {dict.advertise.perMonth}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="ad-budget">{dict.advertise.budget}</Label>
          <Input
            id="ad-budget"
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            maxLength={60}
            className="h-11"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="ad-txn">{dict.advertise.txn}</Label>
          <Input
            id="ad-txn"
            value={txn}
            onChange={(e) => setTxn(e.target.value)}
            placeholder="e.g. 1234567890123"
            maxLength={80}
            className="h-11 font-mono"
          />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ad-message">{dict.advertise.message}</Label>
        <Textarea
          id="ad-message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder={dict.advertise.messagePlaceholder}
          rows={5}
          maxLength={3000}
          required
        />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="ad-html">{dict.advertise.adCode}</Label>
        <Textarea
          id="ad-html"
          value={html}
          onChange={(e) => setHtml(e.target.value)}
          placeholder={dict.advertise.adCodePlaceholder}
          rows={4}
          maxLength={20000}
          className="font-mono text-xs"
        />
        <p className="text-[11px] text-muted-foreground">{dict.advertise.adCodeHint}</p>
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" disabled={loading} size="lg" className="gap-2 font-bold">
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
        {loading ? dict.advertise.sending : dict.advertise.send}
      </Button>
    </form>
  );
}
