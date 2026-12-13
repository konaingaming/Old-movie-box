import { redirect } from "next/navigation";
import { count, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { paymentRequests } from "@/lib/schema";
import Link from "next/link";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { getAdminUser, getSession } from "@/lib/session";
import { Logo } from "@/components/logo";
import { AdminNav } from "@/components/admin/admin-nav";
import { SignOutButton } from "@/components/admin/sign-out-button";
import { PaymentAlerts } from "@/components/admin/payment-alerts";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin dashboard",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session?.user) redirect("/auth/sign-in?redirectTo=/admin");

  const admin = await getAdminUser();
  if (!admin) redirect("/auth/sign-in?error=forbidden");

  let pendingPayments = 0;
  try {
    const [row] = await db
      .select({ total: count() })
      .from(paymentRequests)
      .where(inArray(paymentRequests.status, ["pending", "approving"]));
    pendingPayments = Number(row?.total ?? 0);
  } catch {
    pendingPayments = 0;
  }

  return (
    <div className="min-h-screen bg-background lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      <PaymentAlerts />
      <aside className="sticky top-0 hidden h-screen flex-col border-e border-border/60 bg-card/40 lg:flex">
        <div className="p-4">
          <Logo compact />
        </div>
        <div className="mt-2 flex-1">
          <AdminNav pendingPayments={pendingPayments} />
        </div>
        <div className="space-y-3 border-t border-border/60 p-4">
          <div className="flex items-center gap-2 text-xs">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/15 text-primary">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="truncate font-semibold">{admin.name}</p>
              <p className="truncate text-muted-foreground">{admin.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <SignOutButton />
            <Link
              href="/"
              className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Site
            </Link>
          </div>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-col">
        <header className="sticky top-0 z-30 border-b border-border/60 bg-background/85 backdrop-blur-xl lg:hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <Logo compact />
            <SignOutButton compact />
          </div>
          <div className="px-2 pb-2">
            <AdminNav orientation="horizontal" pendingPayments={pendingPayments} />
          </div>
        </header>
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
