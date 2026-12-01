import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/session";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string; error?: string }>;
}) {
  const admin = await getAdminUser();
  if (admin) redirect("/admin");
  const params = await searchParams;

  return (
    <AuthForm
      mode="sign-in"
      redirectTo={params.redirectTo}
      initialError={params.error}
    />
  );
}
