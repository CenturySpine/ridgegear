"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import { createProject, deleteProject, updateProject } from "@/lib/projects/repository";
import type { GearItem } from "@/types/gear";
import type { Project } from "@/types/project";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function ProjectForm({
  existingProject,
  onSaved,
}: {
  existingProject?: Project;
  onSaved?: () => void;
}) {
  const { user } = useAuth();
  const router = useRouter();

  const [name, setName] = useState(existingProject?.name ?? "");
  const [date, setDate] = useState(existingProject?.date ?? "");
  const [endDate, setEndDate] = useState(existingProject?.endDate ?? "");
  const [location, setLocation] = useState(existingProject?.location ?? "");
  const [backpackItemId, setBackpackItemId] = useState(existingProject?.backpackItemId ?? "");
  const [planerzTripId, setPlanerzTripId] = useState(existingProject?.planerzTripId ?? "");
  const [backpacks, setBackpacks] = useState<GearItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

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
    if (endDate < date) {
      setError("La date de fin doit être postérieure ou égale à la date de début.");
      return;
    }
    setSubmitting(true);
    try {
      const backpack = backpacks.find((b) => b.id === backpackItemId) ?? null;
      const input = {
        name,
        date,
        endDate,
        location,
        backpackItemId: backpack?.id ?? null,
        backpackNameSnapshot: backpack?.name ?? null,
        planerzTripId: planerzTripId.trim() || null,
      };

      if (existingProject) {
        await updateProject(user.uid, existingProject.id, input);
        router.refresh();
        onSaved?.();
      } else {
        const id = await createProject(user.uid, input);
        router.replace(`/projects/${id}`);
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!existingProject || !user) return;
    await deleteProject(user.uid, existingProject.id);
    router.replace("/projects");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <Input id="name" label="Nom du projet" required value={name} onChange={(e) => setName(e.target.value)} />

      <div className="grid grid-cols-2 gap-4">
        <Input id="date" label="Date de début" type="date" required value={date} onChange={(e) => setDate(e.target.value)} />
        <Input id="endDate" label="Date de fin" type="date" required value={endDate} onChange={(e) => setEndDate(e.target.value)} />
      </div>

      <Input id="location" label="Lieu" required value={location} onChange={(e) => setLocation(e.target.value)} />

      <div className="space-y-1">
        <Select
          id="backpack"
          label="Sac à dos"
          value={backpackItemId}
          onChange={(e) => setBackpackItemId(e.target.value)}
          placeholder="Aucun"
          options={backpacks.map((b) => ({ value: b.id, label: `${b.name} (${b.weightGrams} g)` }))}
        />
        {backpacks.length === 0 && (
          <p className="text-xs text-[var(--text-tertiary)]">
            Aucun objet de catégorie &quot;Sac&quot; dans ton inventaire pour l&apos;instant.
          </p>
        )}
      </div>

      <Input
        id="planerzTripId"
        label="Voyage Planerz"
        hint="https://planerz.centuryspine.org/trips/<identifiant>"
        placeholder="Nol49U2ZN9c994o6A24p"
        value={planerzTripId}
        onChange={(e) => setPlanerzTripId(e.target.value)}
      />

      {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {existingProject ? "Enregistrer" : "Créer le projet"}
        </Button>
        {existingProject && (
          <Button type="button" variant="danger" onClick={() => setConfirmDeleteOpen(true)}>
            Supprimer le projet
          </Button>
        )}
      </div>

      {existingProject && (
        <ConfirmDialog
          open={confirmDeleteOpen}
          title={`Supprimer le projet "${existingProject.name}" ?`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDeleteOpen(false)}
        />
      )}
    </form>
  );
}
