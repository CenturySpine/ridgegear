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

export function GearForm({ existingItem }: { existingItem?: GearItem }) {
  const { user } = useAuth();
  const router = useRouter();

  const [name, setName] = useState(existingItem?.name ?? "");
  const [category, setCategory] = useState<GearCategory>(existingItem?.category ?? "divers");
  const [weightGrams, setWeightGrams] = useState(existingItem?.weightGrams?.toString() ?? "");
  const [brand, setBrand] = useState(existingItem?.brand ?? "");
  const [notes, setNotes] = useState(existingItem?.notes ?? "");

  const [existingPhotos, setExistingPhotos] = useState(existingItem?.photos ?? []);
  const [coverPhotoUrl, setCoverPhotoUrl] = useState(existingItem?.coverPhotoUrl ?? null);
  const [newFiles, setNewFiles] = useState<File[]>([]);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    if (!confirm(`Supprimer "${existingItem.name}" ?`)) return;
    await Promise.all(existingItem.photos.map((p) => deleteGearPhoto(p.storagePath)));
    await deleteGearItem(user.uid, existingItem.id);
    router.replace("/gear");
    router.refresh();
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-lg space-y-4">
      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="name">Nom</label>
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
          <label className="text-sm font-medium" htmlFor="category">Catégorie</label>
          <select
            id="category"
            value={category}
            onChange={(e) => setCategory(e.target.value as GearCategory)}
            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
          >
            {GEAR_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium" htmlFor="weight">Poids (g)</label>
          <input
            id="weight"
            type="number"
            min={0}
            required
            value={weightGrams}
            onChange={(e) => setWeightGrams(e.target.value)}
            className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
          />
        </div>
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="brand">Marque</label>
        <input
          id="brand"
          value={brand}
          onChange={(e) => setBrand(e.target.value)}
          className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
        />
      </div>

      <div className="space-y-1">
        <label className="text-sm font-medium" htmlFor="notes">Notes</label>
        <textarea
          id="notes"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
          className="w-full rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
        />
      </div>

      {existingPhotos.length > 0 && (
        <div className="space-y-1">
          <span className="text-sm font-medium">Photos existantes</span>
          <div className="flex flex-wrap gap-3">
            {existingPhotos.map((photo) => (
              // eslint-disable-next-line @next/next/no-img-element
              <div key={photo.storagePath} className="relative">
                <img
                  src={photo.url}
                  alt=""
                  className={`h-20 w-20 rounded-md object-cover border-2 ${
                    photo.url === coverPhotoUrl ? "border-zinc-900 dark:border-zinc-100" : "border-transparent"
                  }`}
                />
                <div className="mt-1 flex gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setCoverPhotoUrl(photo.url)}
                    className="underline"
                  >
                    Couverture
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemoveExistingPhoto(photo.storagePath)}
                    className="text-red-600 underline"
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
        <label className="text-sm font-medium" htmlFor="photos">Ajouter des photos</label>
        <input
          id="photos"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => setNewFiles(Array.from(e.target.files ?? []))}
          className="w-full text-sm"
        />
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-md bg-zinc-900 dark:bg-zinc-100 px-4 py-2 text-sm font-medium text-white dark:text-zinc-900 disabled:opacity-50"
        >
          {existingItem ? "Enregistrer" : "Ajouter à l'inventaire"}
        </button>
        {existingItem && (
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-md border border-red-300 px-4 py-2 text-sm font-medium text-red-600"
          >
            Supprimer
          </button>
        )}
      </div>
    </form>
  );
}
