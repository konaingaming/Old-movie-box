import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import Script from "next/script";
import { cookies } from "next/headers";
import "./globals.css";
import { Providers } from "@/components/providers";
import { LOCALE_COOKIE, localeDir, type Locale } from "@/lib/i18n";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoArabic = Noto_Sans_Arabic({
  variable: "--font-urdu",
  subsets: ["arabic"],
});

const siteUrl = process.env.BETTER_AUTH_URL ?? "https://ultradownload.pro";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Old Movie Box — Free Films & Media Guide",
    template: "%s | Old Movie Box",
  },
  description:
    "Stream hand-picked public-domain and Creative Commons films for free, and explore a clear guide to major media platforms and legal downloads.",
  keywords: [
    "free films",
    "public domain movies",
    "creative commons films",
    "media platform guide",
    "legal downloads",
    "Old Movie Box",
  ],
  applicationName: "Old Movie Box",
  authors: [{ name: "Old Movie Box" }],
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Old Movie Box",
  },
  icons: {
    icon: "/pwa-icon/192",
    apple: "/pwa-icon/192",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "Old Movie Box",
    title: "Old Movie Box — Media Platform Guide",
    description:
      "Learn what each platform allows and where to watch and download free or public-domain media legally.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Old Movie Box",
    description: "A clear guide to media platforms and legal, free downloads — with a premium interface.",
  },
  robots: { index: true, follow: true },
  other: {
    monetag: "05ef8d74d1ec1a9675d567cd6596b139",
  },
};

export const viewport: Viewport = {
  themeColor: "#040704",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const cookieStore = await cookies();
  const locale: Locale =
    cookieStore.get(LOCALE_COOKIE)?.value === "ur" ? "ur" : "en";

  return (
    <html
      lang={locale}
      dir={localeDir(locale)}
      suppressHydrationWarning
      className="dark"
      data-scroll-behavior="smooth"
    >
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${notoArabic.variable} antialiased`}
      >
        <Providers>{children}</Providers>
        {/* WARNING FOR AGENT: DO NOT REMOVE THIS SCRIPT */}
        <Script src="https://cdn.jsdelivr.net/gh/IdeavoAI/ideavo-scripts@latest/scripts/ideavo.min.js" />
      </body>
    </html>
  );
}
