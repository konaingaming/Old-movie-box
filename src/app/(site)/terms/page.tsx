import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for using Old Movie Box and its authorized download features.",
  alternates: { canonical: "/terms" },
};

const sections = [
  {
    title: "Acceptable use",
    body: [
      "Old Movie Box helps you inspect public video metadata and download content when the platform and content owner allow it. You agree to use the service only for content you own, content licensed to you, or content the platform explicitly permits you to download.",
      "You must not use the service to infringe copyright, bypass paywalls, access private content, or circumvent DRM or any platform protection.",
    ],
  },
  {
    title: "Platform policies",
    body: [
      "Some platforms prohibit third-party downloads. For those platforms we show public metadata and explain the restriction instead of offering a download. Respect each platform's terms and use their official offline or save features where available.",
    ],
  },
  {
    title: "No hosting",
    body: [
      "We do not host, store or re-upload videos. Files are streamed from the original source server to your browser. Availability depends on the source and may change at any time.",
    ],
  },
  {
    title: "Advertising",
    body: [
      "The service is supported by advertisements that are clearly labelled. Advertisers are responsible for their own content and landing pages. We may remove any advertisement that violates these terms.",
    ],
  },
  {
    title: "Availability",
    body: [
      "The service is provided on an as-is basis without warranties. We may change, suspend or discontinue features, including support for a platform, at any time.",
    ],
  },
  {
    title: "Limitation of liability",
    body: [
      "To the maximum extent permitted by law, Old Movie Box is not liable for any loss arising from your use of the service or from content downloaded through it. You are solely responsible for how you use downloaded material.",
    ],
  },
  {
    title: "Changes",
    body: [
      "We may update these terms as the service evolves. Continued use after an update means you accept the revised terms.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">Legal</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Terms of Service</h1>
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
