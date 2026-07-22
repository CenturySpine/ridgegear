import { ProjectForm } from "@/components/projects/project-form";

export default function NewProjectPage() {
  return (
    <div>
      <h1 className="mb-6 text-lg font-semibold text-[var(--text-primary)]">Nouveau projet</h1>
      <ProjectForm />
    </div>
  );
}
