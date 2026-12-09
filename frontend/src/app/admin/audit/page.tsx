import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { PageHeader, TableShell, Th, Td } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export default async function AuditPage() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 150,
    include: { actor: { select: { name: true, role: true } } },
  });

  return (
    <div>
      <PageHeader title="Audit log" description="A record of important administrative actions." />
      <TableShell>
        <thead className="border-b border-ink-100 bg-cream-50">
          <tr><Th>When</Th><Th>Actor</Th><Th>Action</Th><Th>Entity</Th><Th>Details</Th></tr>
        </thead>
        <tbody className="divide-y divide-ink-100">
          {logs.map((l) => (
            <tr key={l.id}>
              <Td className="whitespace-nowrap text-xs text-ink-400">{formatDateTime(l.createdAt)}</Td>
              <Td className="text-xs">{l.actor ? `${l.actor.name} (${l.actor.role})` : "System"}</Td>
              <Td className="font-mono text-xs text-ink-800">{l.action}</Td>
              <Td className="text-xs">{l.entity}{l.entityId ? ` · ${l.entityId.slice(0, 8)}` : ""}</Td>
              <Td className="max-w-72"><span className="line-clamp-1 text-[11px] text-ink-500">{l.metadata ? JSON.stringify(l.metadata) : "—"}</span></Td>
            </tr>
          ))}
          {logs.length === 0 && <tr><Td className="py-10 text-center text-ink-500">No audit entries yet.</Td></tr>}
        </tbody>
      </TableShell>
    </div>
  );
}
