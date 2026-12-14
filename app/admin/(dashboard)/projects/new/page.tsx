import ProjectForm from "@/components/admin/ProjectForm";
import { getSiteData } from "@/lib/store";

export const metadata = { title: "New project — Admin" };

export default function NewProjectPage() {
  const { projects } = getSiteData();
  const allProjects = projects.map((p) => ({ id: p.id, title: p.title }));

  return <ProjectForm mode="create" allProjects={allProjects} />;
}
