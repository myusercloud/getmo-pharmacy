"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { createCategoryAction, createBrandAction, adjustStockAction } from "@/actions/admin/catalog";
import { createCouponAction } from "@/actions/admin/coupons";
import { saveBlogPostAction, updateSettingsAction } from "@/actions/admin/content";
import { inviteStaffAction } from "@/actions/admin/users";
import { updateOrderStatusAction, addOrderNoteAction } from "@/actions/admin/orders";
import { reviewPrescriptionAction } from "@/actions/admin/prescriptions";
import { recordRefundAction } from "@/actions/admin/payments";
import { ORDER_STATUSES } from "@/lib/status";

type State = { error?: string; success?: string } | null;
const input = "h-10 w-full rounded-lg border border-ink-200 px-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20";
const label = "mb-1.5 block text-xs font-medium text-ink-700";

function Msg({ state }: { state: State }) {
  if (!state?.error && !state?.success) return null;
  return (
    <p className={state.error ? "rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700" : "rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-700"}>
      {state.error ?? state.success}
    </p>
  );
}

function Submit({ pending, children }: { pending: boolean; children: string }) {
  return (
    <button type="submit" disabled={pending} className="inline-flex h-9 items-center gap-2 rounded-lg bg-brand-700 px-4 text-xs font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
      {pending && <Loader2 className="size-3.5 animate-spin" />}
      {children}
    </button>
  );
}

export function CategoryForm({
  categories,
}: {
  categories: { id: string; name: string }[];
}) {
  const [state, action, pending] = useActionState<State, FormData>(createCategoryAction, null);
  return (
    <form action={action} className="space-y-3">
      <Msg state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className={label}>Name</label><input name="name" required className={input} /></div>
        <div><label className={label}>Slug</label><input name="slug" required placeholder="vitamins-supplements" className={input} /></div>
        <div><label className={label}>Parent (optional)</label>
          <select name="parentId" className={input}><option value="">Top level</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select>
        </div>
        <div><label className={label}>Position</label><input name="position" type="number" min="0" defaultValue="0" className={input} /></div>
        <div className="sm:col-span-2"><label className={label}>Image URL</label><input name="image" className={input} placeholder="https://…" /></div>
        <div className="sm:col-span-2"><label className={label}>Description</label><textarea name="description" rows={2} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" /></div>
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isActive" defaultChecked className="size-4 accent-brand-700" /> Active</label>
      <Submit pending={pending}>Add category</Submit>
    </form>
  );
}

export function BrandForm() {
  const [state, action, pending] = useActionState<State, FormData>(createBrandAction, null);
  return (
    <form action={action} className="space-y-3">
      <Msg state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className={label}>Name</label><input name="name" required className={input} /></div>
        <div><label className={label}>Slug</label><input name="slug" required className={input} /></div>
        <div className="sm:col-span-2"><label className={label}>Logo URL</label><input name="logo" className={input} /></div>
        <div className="sm:col-span-2"><label className={label}>Description</label><textarea name="description" rows={2} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" /></div>
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isActive" defaultChecked className="size-4 accent-brand-700" /> Active</label>
      <Submit pending={pending}>Add brand</Submit>
    </form>
  );
}

export function StockAdjustForm({
  products,
}: {
  products: { id: string; name: string; stockQuantity: number }[];
}) {
  const [state, action, pending] = useActionState<State, FormData>(adjustStockAction, null);
  const [type, setType] = useState("IN");
  return (
    <form action={action} className="space-y-3">
      <Msg state={state} />
      <div>
        <label className={label}>Product</label>
        <select name="productId" required className={input}>
          {products.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.stockQuantity} in stock</option>)}
        </select>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={label}>Movement</label>
          <select name="type" value={type} onChange={(e) => setType(e.target.value)} className={input}>
            <option value="IN">Stock in</option>
            <option value="OUT">Stock out</option>
            <option value="ADJUSTMENT">Set exact quantity</option>
          </select>
        </div>
        <div>
          <label className={label}>{type === "ADJUSTMENT" ? "New quantity" : "Quantity"}</label>
          <input name="quantity" type="number" min="1" required className={input} />
        </div>
      </div>
      <div><label className={label}>Reason</label><input name="reason" placeholder="Delivery received, damage, stock count…" className={input} /></div>
      <Submit pending={pending}>Update stock</Submit>
    </form>
  );
}

export function CouponForm() {
  const [state, action, pending] = useActionState<State, FormData>(createCouponAction, null);
  return (
    <form action={action} className="space-y-3">
      <Msg state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className={label}>Code</label><input name="code" required placeholder="SAVE10" className={input} /></div>
        <div><label className={label}>Type</label><select name="type" className={input}><option value="PERCENT">Percentage</option><option value="FIXED">Fixed amount</option></select></div>
        <div><label className={label}>Value</label><input name="value" type="number" step="0.01" min="0" required className={input} /></div>
        <div><label className={label}>Minimum subtotal (KES)</label><input name="minSubtotal" type="number" step="0.01" min="0" className={input} /></div>
        <div><label className={label}>Max uses</label><input name="maxUses" type="number" min="1" className={input} /></div>
        <div><label className={label}>Expires at</label><input name="expiresAt" type="date" className={input} /></div>
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isActive" defaultChecked className="size-4 accent-brand-700" /> Active</label>
      <Submit pending={pending}>Create coupon</Submit>
    </form>
  );
}

export function BlogForm({
  initial,
}: {
  initial?: {
    id: string; title: string; slug: string; excerpt: string; content: string;
    coverImage: string | null; author: string; isPublished: boolean;
    seoTitle: string | null; seoDescription: string | null;
  };
}) {
  const [state, action, pending] = useActionState<State, FormData>(saveBlogPostAction, null);
  return (
    <form action={action} className="space-y-3">
      {initial && <input type="hidden" name="id" value={initial.id} />}
      <Msg state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className={label}>Title</label><input name="title" required defaultValue={initial?.title} className={input} /></div>
        <div><label className={label}>Slug</label><input name="slug" required defaultValue={initial?.slug} className={input} /></div>
        <div><label className={label}>Author</label><input name="author" required defaultValue={initial?.author ?? "Getmo Homecare"} className={input} /></div>
        <div className="sm:col-span-2"><label className={label}>Cover image URL</label><input name="coverImage" defaultValue={initial?.coverImage ?? ""} className={input} /></div>
        <div className="sm:col-span-2"><label className={label}>Excerpt</label><textarea name="excerpt" required rows={2} defaultValue={initial?.excerpt} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" /></div>
        <div className="sm:col-span-2"><label className={label}>Content (markdown)</label><textarea name="content" required rows={12} defaultValue={initial?.content} className="w-full rounded-lg border border-ink-200 px-3 py-2 font-mono text-xs" /></div>
        <div><label className={label}>SEO title</label><input name="seoTitle" defaultValue={initial?.seoTitle ?? ""} className={input} /></div>
        <div><label className={label}>SEO description</label><input name="seoDescription" defaultValue={initial?.seoDescription ?? ""} className={input} /></div>
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isPublished" defaultChecked={initial?.isPublished} className="size-4 accent-brand-700" /> Published</label>
      <Submit pending={pending}>{initial ? "Save article" : "Create article"}</Submit>
    </form>
  );
}

export function StaffForm() {
  const [state, action, pending] = useActionState<State, FormData>(inviteStaffAction, null);
  return (
    <form action={action} className="space-y-3">
      <Msg state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className={label}>Name</label><input name="name" required className={input} /></div>
        <div><label className={label}>Email</label><input name="email" type="email" required className={input} /></div>
        <div><label className={label}>Phone</label><input name="phone" className={input} /></div>
        <div>
          <label className={label}>Role</label>
          <select name="role" className={input}>
            <option value="ADMIN">Administrator</option>
            <option value="PHARMACIST">Pharmacist</option>
            <option value="ORDER_MANAGER">Order Manager</option>
            <option value="INVENTORY_MANAGER">Inventory Manager</option>
            <option value="SUPER_ADMIN">Super Admin</option>
          </select>
        </div>
        <div className="sm:col-span-2"><label className={label}>Initial password</label><input name="password" type="password" required minLength={8} className={input} /></div>
      </div>
      <label className="flex items-center gap-2 text-xs"><input type="checkbox" name="isActive" defaultChecked className="size-4 accent-brand-700" /> Active</label>
      <Submit pending={pending}>Create staff account</Submit>
    </form>
  );
}

export function SettingsForm({
  initial,
}: {
  initial: {
    announcement: string; whatsapp: string; supportPhone: string;
    supportEmail: string; deliveryFee: number; freeDeliveryThreshold: number;
  };
}) {
  const [state, action, pending] = useActionState<State, FormData>(updateSettingsAction, null);
  return (
    <form action={action} className="space-y-3">
      <Msg state={state} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className={label}>Announcement bar</label><input name="announcement" defaultValue={initial.announcement} className={input} /></div>
        <div><label className={label}>Support phone</label><input name="supportPhone" defaultValue={initial.supportPhone} className={input} /></div>
        <div><label className={label}>Support email</label><input name="supportEmail" type="email" defaultValue={initial.supportEmail} className={input} /></div>
        <div><label className={label}>WhatsApp number (international, no +)</label><input name="whatsapp" defaultValue={initial.whatsapp} className={input} /></div>
        <div><label className={label}>Delivery fee (KES)</label><input name="deliveryFee" type="number" min="0" defaultValue={initial.deliveryFee} className={input} /></div>
        <div><label className={label}>Free delivery threshold (KES)</label><input name="freeDeliveryThreshold" type="number" min="0" defaultValue={initial.freeDeliveryThreshold} className={input} /></div>
      </div>
      <Submit pending={pending}>Save settings</Submit>
    </form>
  );
}

export function OrderStatusForm({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: string;
}) {
  const [state, action, pending] = useActionState<State, FormData>(updateOrderStatusAction, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <Msg state={state} />
      <div>
        <label className={label}>New status</label>
        <select name="status" defaultValue={currentStatus} className={input}>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s.replaceAll("_", " ")}</option>
          ))}
        </select>
      </div>
      <div><label className={label}>Note (optional)</label><input name="note" className={input} /></div>
      <Submit pending={pending}>Update status</Submit>
    </form>
  );
}

export function OrderNoteForm({ orderId, note }: { orderId: string; note: string | null }) {
  const [state, action, pending] = useActionState<State, FormData>(addOrderNoteAction, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <Msg state={state} />
      <textarea name="note" rows={3} defaultValue={note ?? ""} placeholder="Internal notes — not visible to the customer." className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" />
      <Submit pending={pending}>Save note</Submit>
    </form>
  );
}

export function PrescriptionReviewForm({
  prescriptionId,
  currentStatus,
}: {
  prescriptionId: string;
  currentStatus: string;
}) {
  const [state, action, pending] = useActionState<State, FormData>(reviewPrescriptionAction, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="prescriptionId" value={prescriptionId} />
      <Msg state={state} />
      <div>
        <label className={label}>Decision</label>
        <select name="decision" defaultValue={currentStatus} className={input}>
          <option value="UNDER_REVIEW">Under review</option>
          <option value="ADDITIONAL_INFO_REQUIRED">Additional information required</option>
          <option value="APPROVED">Approve</option>
          <option value="REJECTED">Reject</option>
          <option value="EXPIRED">Mark expired</option>
        </select>
      </div>
      <div>
        <label className={label}>Notes to customer</label>
        <textarea name="notes" rows={3} className="w-full rounded-lg border border-ink-200 px-3 py-2 text-sm" />
      </div>
      <Submit pending={pending}>Record decision</Submit>
    </form>
  );
}

export function RefundForm({ orderId, max }: { orderId: string; max: number }) {
  const [state, action, pending] = useActionState<State, FormData>(recordRefundAction, null);
  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="orderId" value={orderId} />
      <Msg state={state} />
      <div><label className={label}>Refund amount (max {max.toLocaleString("en-KE")})</label><input name="amount" type="number" step="0.01" min="1" max={max} required className={input} /></div>
      <div><label className={label}>Reason</label><input name="reason" className={input} /></div>
      <Submit pending={pending}>Record refund request</Submit>
    </form>
  );
}
