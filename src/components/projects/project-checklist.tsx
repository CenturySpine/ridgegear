"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import {
  addProjectItem,
  listProjectItems,
  removeProjectItem,
  setProjectItemChecked,
  setProjectItemQuantity,
} from "@/lib/projects/repository";
import type { GearItem } from "@/types/gear";
import type { ProjectItem } from "@/types/project";

function formatWeight(grams: number): string {
  if (grams >= 1000) return `${(grams / 1000).toFixed(2)} kg`;
  return `${grams} g`;
}

export function ProjectChecklist({ projectId }: { projectId: string }) {
  const { user } = useAuth();
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [gearItems, setGearItems] = useState<GearItem[]>([]);
  const [selectedGearId, setSelectedGearId] = useState("");
  const [loading, setLoading] = useState(true);

  async function reload() {
    if (!user) return;
    const [projectItems, gear] = await Promise.all([
      listProjectItems(user.uid, projectId),
      listGearItems(user.uid),
    ]);
    setItems(projectItems);
    setGearItems(gear);
  }

  useEffect(() => {
    if (!user) return;
    reload().finally(() => setLoading(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, projectId]);

  const availableGearItems = useMemo(() => {
    const addedIds = new Set(items.map((i) => i.gearItemId));
    return gearItems.filter((g) => !addedIds.has(g.id));
  }, [items, gearItems]);

  const totalWeight = useMemo(
    () => items.reduce((sum, i) => sum + i.weightGramsSnapshot * i.quantity, 0),
    [items]
  );
  const packedWeight = useMemo(
    () =>
      items
        .filter((i) => i.checked)
        .reduce((sum, i) => sum + i.weightGramsSnapshot * i.quantity, 0),
    [items]
  );

  async function handleAdd() {
    if (!user || !selectedGearId) return;
    const gearItem = gearItems.find((g) => g.id === selectedGearId);
    if (!gearItem) return;
    await addProjectItem(user.uid, projectId, gearItem);
    setSelectedGearId("");
    await reload();
  }

  async function handleToggle(item: ProjectItem) {
    if (!user) return;
    await setProjectItemChecked(user.uid, projectId, item.id, !item.checked);
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, checked: !i.checked } : i))
    );
  }

  async function handleQuantityChange(item: ProjectItem, quantity: number) {
    if (!user || quantity < 1) return;
    await setProjectItemQuantity(user.uid, projectId, item.id, quantity);
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, quantity } : i)));
  }

  async function handleRemove(item: ProjectItem) {
    if (!user) return;
    await removeProjectItem(user.uid, projectId, item.id);
    await reload();
  }

  if (loading) return <p className="text-sm text-zinc-500">Chargement...</p>;

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-6 mb-4 border-b border-zinc-200 bg-white/90 px-6 py-3 backdrop-blur dark:border-zinc-800 dark:bg-black/90">
        <div className="flex items-baseline gap-6">
          <div>
            <span className="text-xs uppercase text-zinc-500">Poids du sac (coché)</span>
            <p className="text-2xl font-semibold">{formatWeight(packedWeight)}</p>
          </div>
          <div>
            <span className="text-xs uppercase text-zinc-500">Poids total prévu</span>
            <p className="text-lg text-zinc-600 dark:text-zinc-400">{formatWeight(totalWeight)}</p>
          </div>
        </div>
      </div>

      <div className="mb-6 flex gap-2">
        <select
          value={selectedGearId}
          onChange={(e) => setSelectedGearId(e.target.value)}
          className="flex-1 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-3 py-2 text-sm"
        >
          <option value="">Choisir un objet à ajouter...</option>
          {availableGearItems.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name} ({g.weightGrams} g)
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={handleAdd}
          disabled={!selectedGearId}
          className="rounded-md bg-zinc-900 dark:bg-zinc-100 px-4 py-2 text-sm font-medium text-white dark:text-zinc-900 disabled:opacity-50"
        >
          Ajouter
        </button>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-zinc-500">Aucun objet dans ce sac pour l&apos;instant.</p>
      ) : (
        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
          {items.map((item) => (
            <li key={item.id} className="flex items-center gap-3 py-3">
              <input
                type="checkbox"
                checked={item.checked}
                onChange={() => handleToggle(item)}
                className="h-5 w-5"
              />
              {item.coverPhotoUrlSnapshot && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.coverPhotoUrlSnapshot}
                  alt=""
                  className="h-10 w-10 rounded-md object-cover"
                />
              )}
              <div className="flex-1">
                <p className={`text-sm font-medium ${item.checked ? "line-through text-zinc-400" : ""}`}>
                  {item.nameSnapshot}
                </p>
                <p className="text-xs text-zinc-500">{formatWeight(item.weightGramsSnapshot)} / unité</p>
              </div>
              <input
                type="number"
                min={1}
                value={item.quantity}
                onChange={(e) => handleQuantityChange(item, Number(e.target.value))}
                className="w-16 rounded-md border border-zinc-300 dark:border-zinc-700 bg-transparent px-2 py-1 text-sm"
              />
              <span className="w-20 text-right text-sm text-zinc-500">
                {formatWeight(item.weightGramsSnapshot * item.quantity)}
              </span>
              <button
                type="button"
                onClick={() => handleRemove(item)}
                className="text-xs text-red-600 underline"
              >
                Retirer
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
