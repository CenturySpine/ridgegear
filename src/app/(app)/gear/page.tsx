"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import type { GearItem } from "@/types/gear";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { GearCard } from "@/components/ui/GearCard";
import { EmptyState } from "@/components/ui/EmptyState";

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
        <h1 className="text-lg font-semibold text-[var(--text-primary)]">Mon matériel</h1>
        <Link href="/gear/new">
          <Button icon={<Icon name="plus" size={16} />}>Ajouter un objet</Button>
        </Link>
      </div>

      {loading && <p className="mt-6 text-sm text-[var(--text-tertiary)]">Chargement...</p>}

      {!loading && items.length === 0 && (
        <EmptyState
          icon={<Icon name="backpack" size={36} />}
          title="Aucun objet pour l'instant"
          description="Ajoute ton premier objet d'équipement."
        />
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {items.map((item) => (
          <Link key={item.id} href={`/gear/${item.id}`} className="!text-inherit !no-underline hover:!text-inherit hover:!no-underline">
            <GearCard name={item.name} weightGrams={item.weightGrams} category={item.category} photoUrl={item.coverPhotoUrl} />
          </Link>
        ))}
      </div>
    </div>
  );
}
