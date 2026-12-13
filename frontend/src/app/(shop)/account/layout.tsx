import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AccountNav } from "@/components/account/account-nav";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  return (
    <div className="container-page py-8">
      <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-[240px_1fr]">
        <aside className="min-w-0">
          <AccountNav name={user.name} email={user.email} />
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}
