import type { Metadata } from "next";
import { Bell } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDateTime } from "@/lib/utils";
import { EmptyState } from "@/components/ui/states";
import { MarkReadButton } from "@/components/account/account-forms";

export const metadata: Metadata = {
  title: "Notifications",
  robots: { index: false, follow: false },
};

export default async function NotificationsPage() {
  const user = await requireUser();
  const notifications = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
  const unread = notifications.filter((n) => !n.isRead).length;

  return (
    <div>
      <div className="flex items-center justify-between">
        <div>
          <h1 className="display text-3xl font-semibold text-ink-900">Notifications</h1>
          <p className="mt-1.5 text-sm text-ink-500">{unread} unread</p>
        </div>
        {unread > 0 && <MarkReadButton />}
      </div>

      <div className="mt-6">
        {notifications.length === 0 ? (
          <EmptyState
            icon={<Bell className="size-6" />}
            title="No notifications"
            description="Order and prescription updates will appear here."
          />
        ) : (
          <ul className="space-y-2">
            {notifications.map((n) => (
              <li
                key={n.id}
                className={
                  n.isRead
                    ? "rounded-xl border border-ink-100 bg-white p-4"
                    : "rounded-xl border border-brand-200 bg-brand-50/40 p-4"
                }
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-ink-900">{n.title}</p>
                    <p className="mt-1 text-sm text-ink-600">{n.body}</p>
                  </div>
                  {!n.isRead && <span className="mt-1 size-2 shrink-0 rounded-full bg-brand-600" />}
                </div>
                <p className="mt-2 text-[11px] text-ink-400">{formatDateTime(n.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
