import Link from "next/link";
import { redirect } from "next/navigation";
import AdminNav from "@/components/admin/AdminNav";
import LogoutButton from "@/components/admin/LogoutButton";
import { isAdmin } from "@/lib/auth";
import { getSiteData } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!(await isAdmin())) redirect("/admin/login");

  const { messages } = getSiteData();
  const unread = messages.filter((m) => !m.read).length;

  return (
    <div className="grain min-h-screen bg-ink text-cream">
      <div className="mx-auto flex min-h-screen max-w-[1400px] flex-col lg:flex-row">
        <aside className="border-b border-white/10 bg-ink-2/60 px-6 py-5 lg:w-64 lg:shrink-0 lg:border-r lg:border-b-0 lg:px-5 lg:py-8">
          <div className="flex items-center justify-between gap-4 lg:block">
            <div>
              <Link href="/admin" className="display text-xl text-cream">
                Admin<span className="text-gradient-rose">.</span>
              </Link>
              <p className="mt-1 hidden text-[10px] font-semibold tracking-[0.2em] text-muted uppercase lg:block">
                Portfolio dashboard
              </p>
            </div>
            <div className="lg:mt-8">
              <AdminNav unread={unread} />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5 lg:mt-8 lg:block lg:space-y-3 lg:border-0 lg:pt-0">
            <Link
              href="/"
              target="_blank"
              className="inline-block text-sm text-muted transition hover:text-cream"
            >
              View site ↗
            </Link>
            <div className="lg:pt-2">
              <LogoutButton />
            </div>
          </div>
        </aside>

        <main className="flex-1 px-6 py-8 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
