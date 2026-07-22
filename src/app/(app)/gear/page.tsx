"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import type { GearItem } from "@/types/gear";

export default function GearPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<GearItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    listGearItems(user.uid)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [user]);

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold">Mon matériel</h1>
        <Link
          href="/gear/new"
          className="rounded-md bg-zinc-900 dark:bg-zinc-100 px-4 py-2 text-sm font-medium text-white dark:text-zinc-900"
        >
          Ajouter un objet
        </Link>
      </div>

      {loading && <p className="mt-6 text-sm text-zinc-500">Chargement...</p>}

      {!loading && items.length === 0 && (
        <p className="mt-6 text-sm text-zinc-500">
          Aucun objet pour l&apos;instant. Ajoute ton premier objet d&apos;équipement.
        </p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {items.map((item) => (
          <Link
            key={item.id}
            href={`/gear/${item.id}`}
            className="rounded-lg border border-zinc-200 dark:border-zinc-800 overflow-hidden hover:shadow-sm"
          >
            <div className="aspect-square bg-zinc-100 dark:bg-zinc-900">
              {item.coverPhotoUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.coverPhotoUrl}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
            <div className="p-3">
              <p className="text-sm font-medium truncate">{item.name}</p>
              <p className="text-xs text-zinc-500">{item.weightGrams} g</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
