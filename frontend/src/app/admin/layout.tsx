import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser, isStaff } from "@/lib/auth";
import { permissionsForRole } from "@/lib/rbac";
import { AdminShell } from "@/components/admin/admin-shell";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/admin");
  if (!isStaff(user.role)) redirect("/");

  const permissions = permissionsForRole(user.role);

  return (
    <AdminShell
      user={{ name: user.name, email: user.email, role: user.role }}
      permissions={permissions}
    >
      {children}
    </AdminShell>
  );
}
