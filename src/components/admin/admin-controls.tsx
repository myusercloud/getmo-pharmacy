"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2, X } from "lucide-react";
import { moderateReviewAction } from "@/actions/admin/content";
import { updateStaffAction } from "@/actions/admin/users";
import { toggleBlogPublishAction } from "@/actions/admin/content";

export function ReviewModeration({
  reviewId,
  approved,
}: {
  reviewId: string;
  approved: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex justify-end gap-2">
      {!approved && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await moderateReviewAction(reviewId, true);
              router.refresh();
            })
          }
          className="inline-flex items-center gap-1 rounded-md border border-emerald-200 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
        >
          {pending ? <Loader2 className="size-3 animate-spin" /> : <Check className="size-3" />} Approve
        </button>
      )}
      {approved && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await moderateReviewAction(reviewId, false);
              router.refresh();
            })
          }
          className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
        >
          {pending ? <Loader2 className="size-3 animate-spin" /> : <X className="size-3" />} Hide
        </button>
      )}
    </div>
  );
}

const ROLE_OPTIONS = [
  "SUPER_ADMIN",
  "ADMIN",
  "PHARMACIST",
  "ORDER_MANAGER",
  "INVENTORY_MANAGER",
] as const;

export function StaffControls({
  userId,
  role,
  isActive,
  isSelf,
}: {
  userId: string;
  role: string;
  isActive: boolean;
  isSelf: boolean;
}) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<string | null>(null);

  const update = (data: { role?: string; isActive?: boolean }) =>
    start(async () => {
      const res = await updateStaffAction(userId, data);
      setMsg(res.message);
      router.refresh();
      setTimeout(() => setMsg(null), 4000);
    });

  if (isSelf) {
    return <span className="text-[11px] text-ink-400">Current session</span>;
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-center gap-2">
        <select
          defaultValue={role}
          onChange={(e) => update({ role: e.target.value })}
          disabled={pending}
          className="h-8 rounded-md border border-ink-200 px-2 text-xs"
        >
          {ROLE_OPTIONS.map((r) => (
            <option key={r} value={r}>{r.replaceAll("_", " ")}</option>
          ))}
        </select>
        <button
          type="button"
          disabled={pending}
          onClick={() => update({ isActive: !isActive })}
          className={
            isActive
              ? "rounded-md border border-red-200 px-2 py-1 text-xs font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
              : "rounded-md border border-emerald-200 px-2 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-50 disabled:opacity-50"
          }
        >
          {pending ? "…" : isActive ? "Disable" : "Enable"}
        </button>
      </div>
      {msg && <span className="text-[10px] text-ink-500">{msg}</span>}
    </div>
  );
}

export function BlogPublishToggle({ id, isPublished }: { id: string; isPublished: boolean }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      onClick={() =>
        start(async () => {
          await toggleBlogPublishAction(id);
          router.refresh();
        })
      }
      className="rounded-md border border-ink-200 px-2.5 py-1 text-xs font-medium text-ink-600 hover:bg-cream-100 disabled:opacity-50"
    >
      {pending ? "…" : isPublished ? "Unpublish" : "Publish"}
    </button>
  );
}
