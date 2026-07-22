"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listProjects } from "@/lib/projects/repository";
import type { Project } from "@/types/project";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { EmptyState } from "@/components/ui/EmptyState";

export default function ProjectsPage() {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listProjects(user.uid)
      .then(setProjects)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Mes projets</h1>
        <Link href="/projects/new">
          <Button icon={<Icon name="plus" size={16} />}>Nouveau projet</Button>
        </Link>
      </div>

      {loading && <p className="mt-6 text-sm text-[var(--text-tertiary)]">Chargement...</p>}

      {!loading && projects.length === 0 && (
        <EmptyState icon={<Icon name="tent" size={36} />} title="Aucun projet pour l'instant" />
      )}

      <ul className="mt-6 space-y-2">
        {projects.map((project) => (
          <li key={project.id}>
            <Link
              href={`/projects/${project.id}`}
              className="flex items-center justify-between rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-4 !text-inherit !no-underline transition-shadow duration-[var(--duration-base)] hover:!text-inherit hover:!no-underline hover:shadow-[var(--shadow-md)]"
            >
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">{project.name}</p>
                <p className="text-xs text-[var(--text-tertiary)]">
                  {project.date} — {project.location}
                </p>
              </div>
              {project.backpackNameSnapshot && (
                <span className="text-xs text-[var(--text-tertiary)]">{project.backpackNameSnapshot}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
