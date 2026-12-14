import Link from "next/link";
import ProjectList from "@/components/admin/ProjectList";
import { getSiteData } from "@/lib/store";

export const metadata = { title: "Projects — Admin" };

export default function AdminProjectsPage() {
  const { projects } = getSiteData();

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.24em] text-rose uppercase">
            Manage
          </p>
          <h1 className="display mt-2 text-3xl text-cream">Projects</h1>
          <p className="mt-2 text-sm text-muted">
            {projects.length} total · drag-free ordering with ▲▼ · changes apply
            instantly
          </p>
        </div>
        <Link
          href="/admin/projects/new"
          className="display rounded-full bg-rose px-6 py-3 text-xs tracking-[0.16em] text-white transition hover:brightness-110"
        >
          + New project
        </Link>
      </div>

      <ProjectList projects={projects} />
    </div>
  );
}
