"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listProjects } from "@/lib/projects/repository";
import type { Project } from "@/types/project";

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
        <h1 className="text-lg font-semibold">Mes projets</h1>
        <Link
          href="/projects/new"
          className="rounded-md bg-zinc-900 dark:bg-zinc-100 px-4 py-2 text-sm font-medium text-white dark:text-zinc-900"
        >
          Nouveau projet
        </Link>
      </div>

      {loading && <p className="mt-6 text-sm text-zinc-500">Chargement...</p>}

      {!loading && projects.length === 0 && (
        <p className="mt-6 text-sm text-zinc-500">Aucun projet pour l&apos;instant.</p>
      )}

      <ul className="mt-6 space-y-2">
        {projects.map((project) => (
          <li key={project.id}>
            <Link
              href={`/projects/${project.id}`}
              className="flex items-center justify-between rounded-lg border border-zinc-200 dark:border-zinc-800 p-4 hover:shadow-sm"
            >
              <div>
                <p className="text-sm font-medium">{project.name}</p>
                <p className="text-xs text-zinc-500">
                  {project.date} — {project.location}
                </p>
              </div>
              {project.backpackNameSnapshot && (
                <span className="text-xs text-zinc-500">{project.backpackNameSnapshot}</span>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
