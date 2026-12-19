import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Arabic } from "next/font/google";
import Script from "next/script";
import { cookies } from "next/headers";
import "./globals.css";
import { Providers } from "@/components/providers";
import { LOCALE_COOKIE, localeDir, type Locale } from "@/lib/i18n";
import { gaMeasurementId, googleSiteVerification, gtmContainerId, siteUrl } from "@/lib/site";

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

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Old Movie Box — Free Films & Media Guide",
    template: "%s | Old Movie Box",
  },
  description:
    "Watch free public-domain and Creative Commons films, swipe classic movie Reels, and find where to watch new Bollywood and Hollywood releases legally. Bilingual (English & Urdu).",
  keywords: [
    "free films",
    "watch free movies online",
    "public domain movies",
    "creative commons films",
    "classic movies",
    "movie reels",
    "where to watch movies",
    "legal streaming",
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
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
  other: {
    monetag: "05ef8d74d1ec1a9675d567cd6596b139",
  },
};

export const viewport: Viewport = {
  themeColor: "#040704",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  viewportFit: "cover",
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
        {gtmContainerId ? (
          <Script
            id="gtm-init"
            strategy="beforeInteractive"
            dangerouslySetInnerHTML={{
              __html: `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmContainerId}');`,
            }}
          />
        ) : null}
        {gaMeasurementId ? (
          <>
            <Script
              id="ga-loader"
              strategy="beforeInteractive"
              src={`https://www.googletagmanager.com/gtag/js?id=${gaMeasurementId}`}
            />
            <Script
              id="ga-init"
              strategy="beforeInteractive"
              dangerouslySetInnerHTML={{
                __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${gaMeasurementId}');`,
              }}
            />
          </>
        ) : null}
        <Providers>{children}</Providers>
        {/* WARNING FOR AGENT: DO NOT REMOVE THIS SCRIPT */}
        <Script src="https://cdn.jsdelivr.net/gh/IdeavoAI/ideavo-scripts@latest/scripts/ideavo.min.js" />
      </body>
    </html>
  );
}
