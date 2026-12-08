import { redirect } from "next/navigation";
import { getAdminUser } from "@/lib/session";
import { ACCESS_PLANS } from "@/lib/plans";
import { UsersManager } from "@/components/admin/users-manager";
import { loadAdminUsers } from "@/lib/admin-users";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await getAdminUser();
  if (!admin) redirect("/auth/sign-in?error=forbidden");

  const users = await loadAdminUsers();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight">Users &amp; accounts</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Every signed-up account with its unique account code, pass status and payments. Paste the
          code the buyer sent on WhatsApp to find their account, then grant or revoke a pass or change
          the account role.
        </p>
      </div>
      <UsersManager initial={users} plans={ACCESS_PLANS} currentUserId={admin.id} />
    </div>
  );
}
