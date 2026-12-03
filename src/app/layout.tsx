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
    default: "ULTRA DOWNLOAD PRO — All-in-One Video Downloader",
    template: "%s | ULTRA DOWNLOAD PRO",
  },
  description:
    "Analyze video links from YouTube, Facebook, Instagram, TikTok, X, Pinterest, Reddit, Vimeo and Dailymotion. Download authorized content in available qualities, with a privacy-first ad system.",
  keywords: [
    "video downloader",
    "all in one video downloader",
    "reddit video downloader",
    "vimeo downloader",
    "authorized video download",
    "ULTRA DOWNLOAD PRO",
  ],
  applicationName: "ULTRA DOWNLOAD PRO",
  authors: [{ name: "ULTRA DOWNLOAD PRO" }],
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "ULTRA DOWNLOAD",
  },
  icons: {
    icon: "/pwa-icon/192",
    apple: "/pwa-icon/192",
  },
  openGraph: {
    type: "website",
    url: siteUrl,
    siteName: "ULTRA DOWNLOAD PRO",
    title: "ULTRA DOWNLOAD PRO — All-in-One Video Downloader",
    description:
      "Paste a link, inspect public metadata and download only content the platform and creator allow.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ULTRA DOWNLOAD PRO",
    description: "All-in-one authorized video downloader with a premium interface.",
  },
  robots: { index: true, follow: true },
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
