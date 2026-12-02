import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUser, getCurrentUser } from "@/lib/session";
import { AuthForm } from "@/components/auth-form";
import { googleEnabled } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string }>;
}) {
  const params = await searchParams;
  const admin = await getAdminUser();
  if (admin) redirect("/admin");
  const user = await getCurrentUser();
  if (user && !params.redirectTo) redirect("/pricing");

  return (
    <AuthForm
      mode="sign-in"
      redirectTo={params.redirectTo}
      initialError={params.error}
      googleEnabled={googleEnabled}
    />
  );
}
