import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/session";
import { AuthForm } from "@/components/auth-form";
import { googleEnabled } from "@/lib/auth";

export const metadata: Metadata = { title: "Sign up" };

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const admin = await getAdminUser();
  if (admin) redirect("/admin");
  const params = await searchParams;

  return (
    <AuthForm
      mode="sign-up"
      redirectTo={params.redirectTo}
      googleEnabled={googleEnabled}
    />
  );
}
