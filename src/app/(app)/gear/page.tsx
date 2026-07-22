"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import { GEAR_CATEGORIES, type GearCategory, type GearItem } from "@/types/gear";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { GearCard } from "@/components/ui/GearCard";
import { EmptyState } from "@/components/ui/EmptyState";
import { CategoryGroupHeader } from "@/components/ui/CategoryGroupHeader";

export default function GearPage() {
  const { user } = useAuth();
  const [items, setItems] = useState<GearItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<GearCategory>>(new Set());

  useEffect(() => {
    if (!user) return;
    listGearItems(user.uid)
      .then(setItems)
      .finally(() => setLoading(false));
  }, [user]);

  const groups = useMemo(() => {
    const byCategory = new Map<GearCategory, GearItem[]>();
    for (const item of items) {
      const list = byCategory.get(item.category) ?? [];
      list.push(item);
      byCategory.set(item.category, list);
    }
    return GEAR_CATEGORIES.map((c) => ({
      category: c.value,
      items: byCategory.get(c.value) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [items]);

  function toggleCategory(category: GearCategory) {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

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

      <div className="mt-6 flex flex-col gap-3">
        {groups.map(({ category, items: groupItems }) => {
          const collapsed = collapsedCategories.has(category);
          const totalWeight = groupItems.reduce((sum, i) => sum + i.weightGrams, 0);
          return (
            <div key={category}>
              <CategoryGroupHeader
                category={category}
                count={groupItems.length}
                totalWeightGrams={totalWeight}
                collapsed={collapsed}
                onToggle={() => toggleCategory(category)}
              />
              {!collapsed && (
                <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
                  {groupItems.map((item) => (
                    <Link key={item.id} href={`/gear/${item.id}`} className="!text-inherit !no-underline hover:!text-inherit hover:!no-underline">
                      <GearCard
                        name={item.name}
                        weightGrams={item.weightGrams}
                        category={item.category}
                        kcal={item.kcal}
                        photoUrl={item.coverPhotoUrl}
                      />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
