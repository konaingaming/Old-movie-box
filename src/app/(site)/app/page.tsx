import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { getLocale } from "@/lib/locale";
import { AppInstallPanel } from "@/components/app-install-panel";

export const metadata: Metadata = {
  title: "Download App",
  description:
    "Install Old Movie Box on your phone for one-tap access, full-screen viewing and quick loading.",
  alternates: { canonical: "/app" },
};

export default async function AppDownloadPage() {
  const locale = await getLocale();
  const apkAvailable = existsSync(join(process.cwd(), "public", "oldmoviebox.apk"));
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:py-16">
      <AppInstallPanel locale={locale} apkAvailable={apkAvailable} />
    </div>
  );
}
