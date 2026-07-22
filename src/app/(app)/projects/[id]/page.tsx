"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { getProject } from "@/lib/projects/repository";
import { ProjectForm } from "@/components/projects/project-form";
import { ProjectChecklist } from "@/components/projects/project-checklist";
import type { Project } from "@/types/project";

export default function ProjectDetailPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!user) return;
    getProject(user.uid, params.id)
      .then(setProject)
      .finally(() => setLoading(false));
  }, [user, params.id]);

  if (loading) return <p className="text-sm text-zinc-500">Chargement...</p>;
  if (!project) return <p className="text-sm text-zinc-500">Projet introuvable.</p>;

  if (editing) {
    return (
      <div>
        <h1 className="text-lg font-semibold mb-6">Modifier {project.name}</h1>
        <ProjectForm existingProject={project} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold">{project.name}</h1>
          <p className="text-sm text-zinc-500">
            {project.date} — {project.location}
            {project.backpackNameSnapshot && ` — ${project.backpackNameSnapshot}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing(true)}
          className="rounded-md border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-medium"
        >
          Modifier
        </button>
      </div>

      <ProjectChecklist projectId={project.id} />
    </div>
  );
}
