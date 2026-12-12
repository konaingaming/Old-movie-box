import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Old Movie Box handles data, analytics, local history and advertising.",
  alternates: { canonical: "/privacy" },
};

const sections = [
  {
    title: "What we collect",
    body: [
      "Old Movie Box collects the minimum needed to operate: anonymous page-view counts, the platform and outcome of links submitted for analysis, and aggregate download and advertisement statistics.",
      "We never require an account to analyze a link. The admin area uses a separate sign-in for site operators only.",
    ],
  },
  {
    title: "Privacy-friendly analytics",
    body: [
      "Visits are counted with a one-way hash derived from an approximate network identifier, browser user agent and a server secret. The hash cannot be reversed and is never linked to an advertising profile or sold.",
      "We do not use third-party tracking pixels for analytics.",
    ],
  },
  {
    title: "Accounts and passes",
    body: [
      "A download pass is tied to your account so it works on every device and survives clearing your browser. We store only the name and email address your sign-in provider shares with us, plus the pass status and expiry.",
      "If you sign in with Google, Google confirms your identity to us; we never receive or store your Google password. We do not access your Gmail, contacts, files or any other Google data.",
      "You can ask us to delete your account and its pass at any time through the Contact Us page, and we will remove the record.",
    ],
  },
  {
    title: "Your download history",
    body: [
      "Your download history is stored only in your browser's local storage. It never leaves your device, and you can clear it at any time from the History section on the homepage.",
    ],
  },
  {
    title: "Advertising",
    body: [
      "Advertisements are served from this site's own ad system and are always labelled as Sponsored or Advertisement. We record aggregate impressions and clicks for each placement so advertisers can see performance.",
      "Ad destinations are third-party websites. Their privacy practices are governed by their own policies.",
    ],
  },
  {
    title: "Cookies",
    body: [
      "We use a single preference cookie to remember your language choice. Theme preference is stored locally in your browser. No advertising cookies are set by this site.",
    ],
  },
  {
    title: "Content and takedowns",
    body: [
      "We do not host user videos. Metadata is read from public, authorized endpoints, and downloads are only offered where the platform and content owner permit them.",
      "If you believe content is being handled improperly, contact us and we will review the request promptly.",
    ],
  },
  {
    title: "Contact",
    body: [
      "Questions about this policy can be sent through the Contact Us page. We aim to respond within two business days.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Legal</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Privacy Policy</h1>
      <p className="mt-3 text-sm text-muted-foreground">Last updated: December 1, 2026</p>

      <div className="mt-10 space-y-8">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-lg font-bold">{section.title}</h2>
            <div className="mt-2 space-y-3 text-sm leading-relaxed text-muted-foreground">
              {section.body.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
