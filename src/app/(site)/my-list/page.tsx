import type { Metadata } from "next";
import { getLocale } from "@/lib/locale";
import { MyList } from "@/components/my-list";

export const metadata: Metadata = {
  title: "My List — Saved Films",
  description:
    "The films you saved on Old Movie Box. Your list is stored privately in your browser, no account needed.",
  alternates: { canonical: "/my-list" },
  robots: { index: false, follow: true },
};

export default async function MyListPage() {
  const locale = await getLocale();
  return <MyList locale={locale} />;
}
