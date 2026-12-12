import type { Metadata } from "next";
import { Mail } from "lucide-react";
import { getLocale } from "@/lib/locale";
import { getDictionary } from "@/lib/i18n";
import { getSiteContent } from "@/lib/ads";
import { ContactForm } from "@/components/contact-form";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Contact Old Movie Box about advertising, partnerships or content removal.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const locale = await getLocale();
  const dict = getDictionary(locale);
  const content = await getSiteContent();

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{dict.contact.title}</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted-foreground">
        {dict.contact.subtitle}
      </p>

      <div className="mt-8 grid gap-6">
        <div className="rounded-3xl border border-border/70 bg-card/60 p-5 sm:p-7">
          <ContactForm dict={dict} />
        </div>
        <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card/40 p-4 text-sm">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
            <Mail className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs uppercase tracking-wider text-muted-foreground">Email</p>
            <a
              href={`mailto:${content.contact_email}`}
              className="font-medium text-foreground transition-colors hover:text-primary"
            >
              {content.contact_email}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
