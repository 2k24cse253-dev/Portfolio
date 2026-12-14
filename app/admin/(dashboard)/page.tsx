import Link from "next/link";
import { getSiteData } from "@/lib/store";

export const metadata = { title: "Admin — Overview" };

export default function AdminOverviewPage() {
  const { projects, messages, profile } = getSiteData();
  const unread = messages.filter((m) => !m.read).length;
  const featured = projects.filter((p) => p.featured).length;

  const stats = [
    { label: "Projects", value: projects.length, href: "/admin/projects" },
    { label: "Featured", value: featured, href: "/admin/projects" },
    { label: "Messages", value: messages.length, href: "/admin/messages" },
    { label: "Unread", value: unread, href: "/admin/messages" },
  ];

  const actions = [
    { label: "Add project →", href: "/admin/projects/new" },
    { label: "Edit site content →", href: "/admin/content" },
    { label: "Open inbox →", href: "/admin/messages" },
  ];

  return (
    <div>
      <p className="text-[11px] font-semibold tracking-[0.24em] text-rose uppercase">
        Dashboard
      </p>
      <h1 className="display mt-2 text-3xl text-cream sm:text-4xl">
        Welcome back, <span className="text-gradient-rose">{profile.firstName}</span>
      </h1>
      <p className="mt-2 text-sm text-muted">
        Manage projects, content and messages. Changes go live on refresh — no rebuild
        needed.
      </p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="glass rounded-2xl border border-white/10 p-5 transition hover:border-rose/35"
          >
            <div className="display text-gradient-rose text-3xl leading-none">
              {String(s.value).padStart(2, "0")}
            </div>
            <div className="mt-3 text-[10px] font-semibold tracking-[0.18em] text-muted uppercase">
              {s.label}
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {actions.map((a) => (
          <Link
            key={a.href}
            href={a.href}
            className="rounded-2xl border border-white/10 bg-ink-2/70 px-6 py-5 text-sm font-semibold text-cream transition hover:border-rose/40 hover:bg-ink-3"
          >
            {a.label}
          </Link>
        ))}
      </div>

      <div className="glass mt-8 rounded-2xl border border-white/10 p-6">
        <h2 className="display text-sm tracking-[0.16em] text-cream">
          Persistence note
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">
          Content is stored in <code className="text-rose-soft">data/site.json</code>.
          On ephemeral hosts (Render/Vercel free), edits reset on redeploy — use{" "}
          <strong className="text-cream">Export</strong> on the Content page to download
          the JSON and commit it to git so edits survive.
        </p>
      </div>
    </div>
  );
}
