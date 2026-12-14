import { notFound } from "next/navigation";
import ProjectForm from "@/components/admin/ProjectForm";
import { getSiteData } from "@/lib/store";

type Props = { params: Promise<{ id: string }> };

export default async function EditProjectPage({ params }: Props) {
  const { id } = await params;
  const { projects } = getSiteData();
  const project = projects.find((p) => p.id === id);
  if (!project) notFound();

  const allProjects = projects.map((p) => ({ id: p.id, title: p.title }));

  return <ProjectForm mode="edit" initial={project} allProjects={allProjects} />;
}
