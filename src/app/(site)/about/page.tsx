import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Film, Globe, Heart, Search, ShieldCheck, Smartphone } from "lucide-react";
import { getLocale } from "@/lib/locale";

export const metadata: Metadata = {
  title: "About Old Movie Box — Free Classic Films & Where to Watch Guide",
  description:
    "What Old Movie Box is, how our free public-domain film library works, why we never host copyrighted movies, and how we help you find where to watch new releases legally.",
  alternates: { canonical: "/about" },
};

const COPY = {
  en: {
    badge: "About us",
    title: "A free film library,",
    title2: "built honestly.",
    intro:
      "Old Movie Box is a small, independent website for people who love old cinema. We stream classic films that are genuinely free to watch — public-domain and Creative Commons titles — and we help you find where to watch everything else legally.",
    whyTitle: "Why this site exists",
    whyBody: [
      "Most movie sites promise thousands of films and then fill the page with pop-ups, fake players and broken links. We wanted something simpler: a clean place to watch the classics that belong to everyone, without an account and without tricks.",
      "Every film in our library is either in the public domain or published under a Creative Commons licence. That means the film's rights holders have already given permission for it to be shared and watched freely. We stream it from the Internet Archive, the non-profit digital library that preserves these works.",
      "We do not host, upload or re-stream copyrighted films. When you search for a new Bollywood or Hollywood release, we show you the official platforms where it is available — JustWatch, Prime Video, Disney+ Hotstar, BookMyShow and others — and link you straight there.",
    ],
    whatTitle: "What you can do here",
    items: [
      {
        icon: Film,
        title: "Watch free classics",
        body: "Silent-era masterpieces, film noir, horror, comedy and family films — all legal to stream, with a free daily allowance.",
      },
      {
        icon: Search,
        title: "Find where to watch anything",
        body: "Search any film name. If it is not free, we show the official streaming and ticket links instead of a dead end.",
      },
      {
        icon: Smartphone,
        title: "Install the app",
        body: "Add Old Movie Box to your phone home screen, or install the Android APK for a full-screen, app-like experience.",
      },
      {
        icon: BookOpen,
        title: "Keep a personal list",
        body: "Save films to My List as you browse. It stays in your browser, private to you, with no sign-up required.",
      },
    ],
    rulesTitle: "Our rules",
    rules: [
      "We only stream films that are free to watch legally.",
      "We never bypass DRM, logins or platform protections.",
      "We link to official platforms for copyrighted films.",
      "We do not show adult content.",
      "We remove any film on a valid rights-holder request.",
    ],
    urduTitle: "Urdu support",
    urduBody:
      "The whole site works in English and Urdu, including the film catalogue, pricing and payment instructions. Switch language any time from the header.",
    contactTitle: "Questions or takedown requests",
    contactBody:
      "If you own rights to a film listed here and believe it should not be free to stream, contact us and we will remove it. We answer every message.",
    ctaFilms: "Browse free films",
    ctaTrending: "See what is trending",
    ctaContact: "Contact us",
  },
  ur: {
    badge: "ہمارے بارے میں",
    title: "مفت فلموں کی لائبریری،",
    title2: "ایمانداری کے ساتھ۔",
    intro:
      "Old Movie Box ایک چھوٹی، خودمختار ویب سائٹ ہے اُن لوگوں کے لیے جو پرانی سنیما سے محبت کرتے ہیں۔ ہم وہ کلاسک فلمیں دکھاتے ہیں جو واقعی مفت ہیں — پبلک ڈومین اور کریئیٹو کامنز — اور باقی سب فلموں کے لیے ہم آپ کو قانونی جگہ بتاتے ہیں۔",
    whyTitle: "یہ ویب سائٹ کیوں ہے",
    whyBody: [
      "زیادہ تر مووی سائٹس ہزاروں فلموں کا وعدہ کرتی ہیں اور پھر پاپ اپ، جعلی پلیئر اور ٹوٹے لنکس سے بھر دیتی ہیں۔ ہم کچھ سادہ چاہتے تھے: وہ کلاسک فلمیں دیکھنے کی صاف جگہ جو سب کی ہیں، بغیر اکاؤنٹ اور بغیر چالاکی۔",
      "ہماری لائبریری کی ہر فلم یا پبلک ڈومین میں ہے یا کریئیٹو کامنز لائسنس کے تحت۔ یعنی فلم کے حقوق رکھنے والوں نے پہلے ہی اجازت دی ہے کہ اسے آزادانہ شیئر اور دیکھا جا سکے۔ ہم اسے انٹرنیٹ آرکائیو سے اسٹریم کرتے ہیں۔",
      "ہم کاپی رائٹ فلمیں ہوسٹ یا اپ لوڈ نہیں کرتے۔ جب آپ کوئی نئی بالی ووڈ یا ہالی ووڈ فلم تلاش کرتے ہیں تو ہم آپ کو سرکاری پلیٹ فارم دکھاتے ہیں — JustWatch، Prime Video، Disney+ Hotstar، BookMyShow — اور سیدھا وہاں بھیجتے ہیں۔",
    ],
    whatTitle: "یہاں آپ کیا کر سکتے ہیں",
    items: [
      {
        icon: Film,
        title: "مفت کلاسک فلمیں دیکھیں",
        body: "خاموش دور کی شاہکار فلمیں، فلم نوئر، ہارر، کامیڈی اور فیملی فلمیں — سب قانونی، روزانہ مفت اجازت کے ساتھ۔",
      },
      {
        icon: Search,
        title: "کوئی بھی فلم کہاں دیکھیں",
        body: "کوئی بھی فلم کا نام تلاش کریں۔ اگر مفت نہیں تو ہم سرکاری اسٹریمنگ اور ٹکٹ لنکس دکھاتے ہیں۔",
      },
      {
        icon: Smartphone,
        title: "ایپ انسٹال کریں",
        body: "Old Movie Box کو اپنے فون کی ہوم اسکرین پر شامل کریں، یا Android APK انسٹال کریں۔",
      },
      {
        icon: BookOpen,
        title: "اپنی فہرست بنائیں",
        body: "براؤز کرتے ہوئے فلمیں محفوظ کریں۔ فہرست آپ کے براؤزر میں رہتی ہے، صرف آپ کی۔",
      },
    ],
    rulesTitle: "ہمارے اصول",
    rules: [
      "ہم صرف وہ فلمیں دکھاتے ہیں جو قانونی طور پر مفت ہیں۔",
      "ہم DRM، لاگ ان یا پلیٹ فارم تحفظ کو کبھی نہیں توڑتے۔",
      "کاپی رائٹ فلموں کے لیے ہم سرکاری پلیٹ فارم کا لنک دیتے ہیں۔",
      "ہم بالغ (فحش) مواد نہیں دکھاتے۔",
      "حقوق رکھنے والے کی درست درخواست پر فلم ہٹا دیتے ہیں۔",
    ],
    urduTitle: "اردو سپورٹ",
    urduBody:
      "پوری ویب سائٹ انگریزی اور اردو دونوں میں کام کرتی ہے — فلم کیٹلاگ، قیمتیں اور ادائیگی کی ہدایات سمیت۔ زبان کبھی بھی ہیڈر سے بدلیں۔",
    contactTitle: "سوالات یا فلم ہٹانے کی درخواست",
    contactBody:
      "اگر آپ کسی فلم کے حقوق رکھتے ہیں اور سمجھتے ہیں کہ یہ مفت نہیں ہونی چاہیے تو ہمیں بتائیں، ہم اسے ہٹا دیں گے۔ ہم ہر پیغام کا جواب دیتے ہیں۔",
    ctaFilms: "مفت فلمیں دیکھیں",
    ctaTrending: "ٹرینڈنگ دیکھیں",
    ctaContact: "ہم سے رابطہ",
  },
};

export default async function AboutPage() {
  const locale = await getLocale();
  const t = COPY[locale];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    name: "About Old Movie Box",
    description:
      "Old Movie Box streams free public-domain and Creative Commons films and shows where to watch new movies legally.",
    publisher: { "@type": "Organization", name: "Old Movie Box" },
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-primary">
        <Heart className="h-3.5 w-3.5" />
        {t.badge}
      </span>

      <h1 className="mt-4 text-balance text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
        {t.title} <span className="neon-text">{t.title2}</span>
      </h1>
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-base">{t.intro}</p>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{t.whyTitle}</h2>
        <div className="mt-3 space-y-3">
          {t.whyBody.map((paragraph) => (
            <p key={paragraph.slice(0, 30)} className="text-sm leading-relaxed text-muted-foreground">
              {paragraph}
            </p>
          ))}
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{t.whatTitle}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {t.items.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-border/70 bg-card/50 p-4"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-primary/30 bg-primary/10 text-primary">
                <item.icon className="h-4 w-4" />
              </span>
              <h3 className="mt-3 text-sm font-bold">{item.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-10 rounded-2xl border border-primary/25 bg-primary/[0.04] p-5">
        <h2 className="flex items-center gap-2 text-base font-bold">
          <ShieldCheck className="h-4 w-4 text-primary" />
          {t.rulesTitle}
        </h2>
        <ul className="mt-3 space-y-2">
          {t.rules.map((rule) => (
            <li key={rule} className="flex gap-2 text-sm leading-relaxed text-muted-foreground">
              <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" aria-hidden />
              {rule}
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-10">
        <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight sm:text-2xl">
          <Globe className="h-5 w-5 text-primary" />
          {t.urduTitle}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.urduBody}</p>
      </section>

      <section className="mt-10">
        <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">{t.contactTitle}</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.contactBody}</p>
      </section>

      <div className="mt-10 flex flex-wrap gap-2">
        <Link
          href="/films"
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.02]"
        >
          <Film className="h-4 w-4" />
          {t.ctaFilms}
        </Link>
        <Link
          href="/trending"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-card/60 px-5 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary"
        >
          {t.ctaTrending}
        </Link>
        <Link
          href="/contact"
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-border/70 bg-card/60 px-5 text-sm font-semibold transition-colors hover:border-primary/40 hover:text-primary"
        >
          {t.ctaContact}
        </Link>
      </div>
    </div>
  );
}
