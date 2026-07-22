"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import { createProject, deleteProject, updateProject } from "@/lib/projects/repository";
import type { GearItem } from "@/types/gear";
import type { Project } from "@/types/project";

export function ProjectForm({ existingProject }: { existingProject?: Project }) {
  const { user } = useAuth();
  const router = useRouter();

  const [name, setName] = useState(existingProject?.name ?? "");
  const [date, setDate] = useState(existingProject?.date ?? "");
  const [location, setLocation] = useState(existingProject?.location ?? "");
  const [backpackItemId, setBackpackItemId] = useState(existingProject?.backpackItemId ?? "");
  const [backpacks, setBackpacks] = useState<GearItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    listGearItems(user.uid).then((items) =>
      setBackpacks(items.filter((i) => i.category === "sac"))
    );
  }, [user]);

  if (!user) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSubmitting(true);
    try {
      const backpack = backpacks.find((b) => b.id === backpackItemId) ?? null;
      const input = {
        name,
        date,
        location,
        backpackItemId: backpack?.id ?? null,
        backpackNameSnapshot: backpack?.name ?? null,
      };

      if (existingProject) {
        await updateProject(user.uid, existingProject.id, input);
        router.replace(`/projects/${existingProject.id}`);
      } else {
        const id = await createProject(user.uid, input);
        router.replace(`/projects/${id}`);
      }
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!existingProject || !user) return;
    if (!confirm(`Supprimer le projet "${existingProject.name}" ?`)) return;
    await deleteProject(user.uid, existingProject.id);
    router.replace("/projects");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="name">Nom du projet</label>
        <input
          id="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
          />
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="location">Lieu</label>
          <input
            id="location"
            required
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="backpack">Sac à dos</label>
        <select
          id="backpack"
          value={backpackItemId}
          onChange={(e) => setBackpackItemId(e.target.value)}
          className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">Aucun</option>
          {backpacks.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name} ({b.weightGrams} g)
            </option>
          ))}
        </select>
        {backpacks.length === 0 && (
          <p className="text-xs text-zinc-500">
            Aucun objet de catégorie &quot;Sac&quot; dans ton inventaire pour l&apos;instant.
          </p>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-zinc-900 dark:bg-zinc-100 px-4 py-2 text-sm font-medium text-white dark:text-zinc-900 disabled:opacity-50"
        >
          {existingProject ? "Enregistrer" : "Créer le projet"}
        </button>
        {existingProject && (
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600"
          >
            Supprimer le projet
          </button>
        )}
      </div>
    </form>
  );
}
