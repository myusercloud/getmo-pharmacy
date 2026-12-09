"use client";

import { useActionState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star, Trash2 } from "lucide-react";
import {
  updateProfileAction,
  changePasswordAction,
  addAddressAction,
  deleteAddressAction,
  setDefaultAddressAction,
  markNotificationsReadAction,
  type AccountState,
} from "@/actions/account";
import { KENYA_COUNTIES } from "@/lib/site";
import { removeWishlistItemAction } from "@/actions/wishlist";

const input =
  "h-10 w-full rounded-lg border border-ink-200 px-3 text-sm focus:border-brand-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20";
const label = "mb-1.5 block text-xs font-medium text-ink-700";

function Message({ state }: { state: AccountState }) {
  if (!state?.error && !state?.success) return null;
  return (
    <p className={state.error ? "text-xs text-red-600" : "text-xs text-emerald-600"}>
      {state.error ?? state.success}
    </p>
  );
}

export function ProfileForm({
  name,
  phone,
}: {
  name: string;
  phone: string | null;
}) {
  const [state, action, pending] = useActionState<AccountState, FormData>(
    updateProfileAction,
    null,
  );
  return (
    <form action={action} className="space-y-4">
      <Message state={state} />
      <div>
        <label htmlFor="profile-name" className={label}>Full name</label>
        <input id="profile-name" name="name" defaultValue={name} required className={input} />
      </div>
      <div>
        <label htmlFor="profile-phone" className={label}>Phone number</label>
        <input id="profile-phone" name="phone" defaultValue={phone ?? ""} inputMode="tel" className={input} />
      </div>
      <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />} Save changes
      </button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<AccountState, FormData>(
    changePasswordAction,
    null,
  );
  return (
    <form action={action} className="space-y-4">
      <Message state={state} />
      <div>
        <label htmlFor="currentPassword" className={label}>Current password</label>
        <input id="currentPassword" name="currentPassword" type="password" required className={input} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="newPassword" className={label}>New password</label>
          <input id="newPassword" name="newPassword" type="password" required className={input} />
        </div>
        <div>
          <label htmlFor="confirmPassword" className={label}>Confirm new password</label>
          <input id="confirmPassword" name="confirmPassword" type="password" required className={input} />
        </div>
      </div>
      <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />} Update password
      </button>
    </form>
  );
}

export function AddressForm() {
  const [state, action, pending] = useActionState<AccountState, FormData>(
    addAddressAction,
    null,
  );
  return (
    <form action={action} className="space-y-4">
      <Message state={state} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="label" className={label}>Label</label>
          <input id="label" name="label" defaultValue="Home" className={input} />
        </div>
        <div>
          <label htmlFor="recipient" className={label}>Recipient name</label>
          <input id="recipient" name="recipient" required className={input} />
        </div>
        <div>
          <label htmlFor="addr-phone" className={label}>Phone</label>
          <input id="addr-phone" name="phone" required inputMode="tel" className={input} />
        </div>
        <div>
          <label htmlFor="county" className={label}>County</label>
          <select id="county" name="county" required className={input} defaultValue="Nairobi">
            {KENYA_COUNTIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="town" className={label}>Town / estate</label>
          <input id="town" name="town" required className={input} />
        </div>
        <div>
          <label htmlFor="address" className={label}>Street address</label>
          <input id="address" name="address" required className={input} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="instructions" className={label}>Delivery instructions</label>
          <input id="instructions" name="instructions" className={input} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-xs text-ink-600">
        <input type="checkbox" name="isDefault" className="size-4 rounded accent-brand-700" />
        Set as my default delivery address
      </label>
      <button type="submit" disabled={pending} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-700 px-4 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60">
        {pending && <Loader2 className="size-4 animate-spin" />} Save address
      </button>
    </form>
  );
}

export function AddressActions({ addressId }: { addressId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <div className="flex gap-2">
      <button
        type="button"
        onClick={() => start(async () => { await setDefaultAddressAction(addressId); router.refresh(); })}
        disabled={pending}
        className="inline-flex items-center gap-1 rounded-md border border-ink-200 px-2 py-1 text-[11px] font-medium text-ink-600 hover:bg-cream-100"
      >
        <Star className="size-3" /> Set default
      </button>
      <button
        type="button"
        onClick={() => start(async () => { await deleteAddressAction(addressId); router.refresh(); })}
        disabled={pending}
        className="inline-flex items-center gap-1 rounded-md border border-ink-200 px-2 py-1 text-[11px] font-medium text-red-600 hover:bg-red-50"
      >
        <Trash2 className="size-3" /> Delete
      </button>
    </div>
  );
}

export function MarkReadButton() {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() => start(async () => { await markNotificationsReadAction(); router.refresh(); })}
      disabled={pending}
      className="text-xs font-semibold text-brand-700 hover:underline"
    >
      {pending ? "Updating…" : "Mark all as read"}
    </button>
  );
}

export function WishlistRemoveButton({ productId }: { productId: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      onClick={() =>
        start(async () => {
          await removeWishlistItemAction(productId);
          router.refresh();
        })
      }
      disabled={pending}
      className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-ink-500 hover:text-red-600"
    >
      <Trash2 className="size-3.5" /> {pending ? "Removing…" : "Remove"}
    </button>
  );
}
