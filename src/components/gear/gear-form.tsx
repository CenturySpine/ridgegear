"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import {
  createGearItem,
  deleteGearItem,
  updateGearItem,
  updateGearItemPhotos,
} from "@/lib/gear/repository";
import { deleteGearPhoto, uploadGearPhoto } from "@/lib/gear/storage";
import { GEAR_CATEGORIES, type GearCategory, type GearItem } from "@/types/gear";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { MlStepper } from "@/components/ui/MlStepper";

export function GearForm({ existingItem }: { existingItem?: GearItem }) {
  const { user } = useAuth();
  const router = useRouter();

  const [name, setName] = useState(existingItem?.name ?? "");
  const [category, setCategory] = useState<GearCategory>(existingItem?.category ?? "divers");
  const [weightGrams, setWeightGrams] = useState(existingItem?.weightGrams?.toString() ?? "");
  const [kcal, setKcal] = useState(existingItem?.kcal?.toString() ?? "");
  const [netWeightGrams, setNetWeightGrams] = useState(existingItem?.netWeightGrams?.toString() ?? "");
  const [capacityMl, setCapacityMl] = useState(existingItem?.capacityMl ?? 1000);
  const [brand, setBrand] = useState(existingItem?.brand ?? "");
  const [notes, setNotes] = useState(existingItem?.notes ?? "");

  const [existingPhotos, setExistingPhotos] = useState(existingItem?.photos ?? []);
  const [coverPhotoUrl, setCoverPhotoUrl] = useState(existingItem?.coverPhotoUrl ?? null);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  if (!user) return null;

  async function handleRemoveExistingPhoto(storagePath: string) {
    if (!existingItem || !user) return;
    await deleteGearPhoto(storagePath);
    const updated = existingPhotos.filter((p) => p.storagePath !== storagePath);
    const removedWasCover = existingPhotos.find((p) => p.storagePath === storagePath)?.url === coverPhotoUrl;
    const nextCover = removedWasCover ? updated[0]?.url ?? null : coverPhotoUrl;
    setExistingPhotos(updated);
    setCoverPhotoUrl(nextCover);
    await updateGearItemPhotos(user.uid, existingItem.id, updated, nextCover);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setError(null);
    setSubmitting(true);
    try {
      const input = {
        name,
        category,
        weightGrams: Number(weightGrams) || 0,
        brand,
        notes,
        ...(category === "alimentation"
          ? { kcal: Number(kcal) || 0, netWeightGrams: Number(netWeightGrams) || 0 }
          : {}),
        ...(category === "hydratation" ? { capacityMl: Number(capacityMl) || 0 } : {}),
      };

      const itemId = existingItem ? existingItem.id : await createGearItem(user.uid, input);
      if (existingItem) {
        await updateGearItem(user.uid, itemId, input);
      }

      if (newFiles.length > 0) {
        const uploaded = await Promise.all(
          newFiles.map((file) => uploadGearPhoto(user.uid, itemId, file))
        );
        const allPhotos = [...existingPhotos, ...uploaded];
        const cover = coverPhotoUrl ?? allPhotos[0]?.url ?? null;
        await updateGearItemPhotos(user.uid, itemId, allPhotos, cover);
      }

      router.replace("/gear");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Une erreur est survenue");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!existingItem || !user) return;
    await Promise.all(existingItem.photos.map((p) => deleteGearPhoto(p.storagePath)));
    await deleteGearItem(user.uid, existingItem.id);
    router.replace("/gear");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <Input id="name" label="Nom" required value={name} onChange={(e) => setName(e.target.value)} />

      <div className="grid grid-cols-2 gap-4">
        <Select
          id="category"
          label="Catégorie"
          value={category}
          onChange={(e) => setCategory(e.target.value as GearCategory)}
          options={GEAR_CATEGORIES}
        />
        <Input
          id="weight"
          label="Poids"
          type="number"
          min={0}
          required
          suffix="g"
          hint={category === "hydratation" ? "Poids de l'objet vide, sans eau." : undefined}
          value={weightGrams}
          onChange={(e) => setWeightGrams(e.target.value)}
        />
      </div>

      {category === "hydratation" && (
        <MlStepper
          label="Contenance"
          required
          hint="Volume maximal que l'objet peut contenir."
          value={capacityMl}
          onChange={setCapacityMl}
          min={0}
        />
      )}

      {category === "alimentation" && (
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <Input
              id="netWeightGrams"
              label="Poids net"
              type="number"
              min={0}
              suffix="g"
              hint="Contenu hors emballage."
              value={netWeightGrams}
              onChange={(e) => setNetWeightGrams(e.target.value)}
            />
          </div>
          <div className="space-y-1">
            <Input
              id="kcal"
              label="Apport calorique"
              type="number"
              min={0}
              suffix="kcal"
              value={kcal}
              onChange={(e) => setKcal(e.target.value)}
            />
            {Number(weightGrams) > 0 && Number(kcal) > 0 && (
              <p className="text-xs text-[var(--text-tertiary)]">
                Rapport poids/calorie : {(Number(weightGrams) / Number(kcal)).toFixed(2)} g/kcal
              </p>
            )}
          </div>
        </div>
      )}

      <Input id="brand" label="Marque" value={brand} onChange={(e) => setBrand(e.target.value)} />

      <Textarea id="notes" label="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} />

      {existingPhotos.length > 0 && (
        <div className="space-y-1">
          <span className="text-sm font-medium text-[var(--text-primary)]">Photos existantes</span>
          <div className="flex flex-wrap gap-3">
            {existingPhotos.map((photo) => (
              // eslint-disable-next-line @next/next/no-img-element
              <div key={photo.storagePath} className="relative">
                <img
                  src={photo.url}
                  alt=""
                  className={`h-20 w-20 rounded-md border-2 object-cover ${
                    photo.url === coverPhotoUrl ? "border-[var(--accent-primary)]" : "border-transparent"
                  }`}
                />
                <div className="mt-1 flex gap-2 text-xs">
                  <button type="button" onClick={() => setCoverPhotoUrl(photo.url)} className="text-[var(--text-secondary)] underline">
                    Couverture
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveExistingPhoto(photo.storagePath)}
                    className="text-[var(--color-danger)] underline"
                  >
                    Suppr.
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-1">
        <label className="text-sm font-medium text-[var(--text-primary)]" htmlFor="photos">
          Ajouter des photos
        </label>
        <input
          id="photos"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setNewFiles(Array.from(e.target.files ?? []))}
          className="w-full text-sm text-[var(--text-secondary)]"
        />
      </div>

      {error && <p className="text-sm text-[var(--color-danger)]">{error}</p>}

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {existingItem ? "Enregistrer" : "Ajouter à l'inventaire"}
        </Button>
        {existingItem && (
          <Button type="button" variant="danger" onClick={() => setConfirmDeleteOpen(true)}>
            Supprimer
          </Button>
        )}
      </div>

      {existingItem && (
        <ConfirmDialog
          open={confirmDeleteOpen}
          title={`Supprimer "${existingItem.name}" ?`}
          onConfirm={handleDelete}
          onCancel={() => setConfirmDeleteOpen(false)}
        />
      )}
    </form>
  );
}
