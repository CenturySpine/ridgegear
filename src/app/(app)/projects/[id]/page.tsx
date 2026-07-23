"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { getProject } from "@/lib/projects/repository";
import { ProjectForm } from "@/components/projects/project-form";
import { ProjectChecklist } from "@/components/projects/project-checklist";
import type { Project } from "@/types/project";
import { Button } from "@/components/ui/Button";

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

  function handleSaved() {
    if (!user) return;
    getProject(user.uid, params.id).then(setProject);
    setEditing(false);
  }

  if (loading) return <p className="text-sm text-[var(--text-tertiary)]">Chargement...</p>;
  if (!project) return <p className="text-sm text-[var(--text-tertiary)]">Projet introuvable.</p>;

  if (editing) {
    return (
      <div>
        <h1 className="mb-6 text-lg font-semibold text-[var(--text-primary)]">Modifier {project.name}</h1>
        <ProjectForm existingProject={project} onSaved={handleSaved} />
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-semibold text-[var(--text-primary)]">{project.name}</h1>
          <p className="text-sm text-[var(--text-tertiary)]">
            {project.date}
            {project.endDate && project.endDate !== project.date && ` – ${project.endDate}`} — {project.location}
            {project.backpackNameSnapshot && ` — ${project.backpackNameSnapshot}`}
          </p>
          {project.planerzTripId && (
            <a
              href={`https://planerz.centuryspine.org/trips/${project.planerzTripId}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-[var(--accent-primary)] underline underline-offset-2"
            >
              Voir le voyage sur Planerz
            </a>
          )}
        </div>
        <Button variant="secondary" onClick={() => setEditing(true)}>
          Modifier
        </Button>
      </div>

      <ProjectChecklist project={project} projectId={project.id} />
    </div>
  );
}
