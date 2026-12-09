import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { Badge } from "@/components/ui/badge";
import { AddressForm, AddressActions } from "@/components/account/account-forms";

export const metadata: Metadata = {
  title: "My addresses",
  robots: { index: false, follow: false },
};

export default async function AddressesPage() {
  const user = await requireUser();
  const addresses = await prisma.address.findMany({
    where: { userId: user.id },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });

  return (
    <div>
      <h1 className="display text-3xl font-semibold text-ink-900">Addresses</h1>
      <p className="mt-1.5 text-sm text-ink-500">Manage your delivery addresses.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="space-y-3">
          {addresses.length === 0 ? (
            <div className="rounded-xl border border-dashed border-ink-200 bg-white p-6 text-sm text-ink-500">
              No saved addresses yet. Add one using the form.
            </div>
          ) : (
            addresses.map((a) => (
              <div key={a.id} className="rounded-xl border border-ink-100 bg-white p-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <MapPin className="size-4 text-brand-600" />
                    <p className="text-sm font-semibold text-ink-900">{a.label}</p>
                    {a.isDefault && <Badge variant="brand">Default</Badge>}
                  </div>
                </div>
                <div className="mt-2 text-sm text-ink-600">
                  <p className="font-medium text-ink-800">{a.recipient} · {a.phone}</p>
                  <p>{a.address}</p>
                  <p>{a.town}, {a.county}</p>
                  {a.instructions && <p className="mt-1 text-xs text-ink-500">Note: {a.instructions}</p>}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <AddressActions addressId={a.id} />
                </div>
              </div>
            ))
          )}
        </div>

        <div className="rounded-xl border border-ink-100 bg-white p-5">
          <h2 className="mb-4 text-sm font-semibold text-ink-900">Add a new address</h2>
          <AddressForm />
        </div>
      </div>
    </div>
  );
}
