import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatDate } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";
import { StaffForm } from "@/components/admin/admin-forms";
import { StaffControls } from "@/components/admin/admin-controls";
import { roleCan, ROLE_LABELS } from "@/lib/rbac";

export const dynamic = "force-dynamic";

export default async function StaffPage() {
  const current = await getCurrentUser();
  if (!current || !roleCan(current.role, "users:manage")) redirect("/admin");
  const staff = await prisma.user.findMany({
    where: { role: { not: "CUSTOMER" }, deletedAt: null },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div>
      <PageHeader title="Staff & roles" description="Manage staff accounts and granular access." />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <TableShell>
            <thead className="border-b border-ink-100 bg-cream-50">
              <tr><Th>Staff member</Th><Th>Role</Th><Th>Status</Th><Th>Joined</Th><Th className="text-right">Access</Th></tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {staff.map((s) => (
                <tr key={s.id}>
                  <Td>
                    <span className="block font-medium text-ink-900">{s.name}</span>
                    <span className="text-[11px] text-ink-400">{s.email}</span>
                  </Td>
                  <Td className="text-xs">{ROLE_LABELS[s.role]}</Td>
                  <Td>{s.isActive ? <Badge variant="success">Active</Badge> : <Badge variant="danger">Disabled</Badge>}</Td>
                  <Td className="text-xs text-ink-400">{formatDate(s.createdAt)}</Td>
                  <Td><StaffControls userId={s.id} role={s.role} isActive={s.isActive} isSelf={s.id === current?.id} /></Td>
                </tr>
              ))}
            </tbody>
          </TableShell>
          <p className="mt-2 text-[11px] text-ink-400">
            There are two staff roles: Super Admin and Pharmacist. Pharmacists have near-full operational access; managing staff accounts is reserved for the Super Admin. Customers can never access the admin portal.
          </p>
        </div>

        <section className="rounded-xl border border-ink-100 bg-white p-5">
          <h2 className="mb-3 text-sm font-semibold text-ink-900">Add staff account</h2>
          <StaffForm />
        </section>
      </div>
    </div>
  );
}
