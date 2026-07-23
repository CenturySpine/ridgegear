"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { getProject } from "@/lib/projects/repository";
import { PackingChecklist } from "@/components/projects/packing-checklist";
import type { Project } from "@/types/project";

export default function ProjectPackingPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<Project | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getProject(user.uid, params.id)
      .then(setProject)
      .finally(() => setLoading(false));
  }, [user, params.id]);

  if (loading) return <p className="text-sm text-[var(--text-tertiary)]">Chargement...</p>;
  if (!project) return <p className="text-sm text-[var(--text-tertiary)]">Projet introuvable.</p>;

  return <PackingChecklist key={project.id} project={project} projectId={project.id} />;
}
