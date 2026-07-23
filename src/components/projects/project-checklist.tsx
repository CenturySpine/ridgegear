"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import {
  addProjectItem,
  listProjectItems,
  removeProjectItem,
  setProjectItemDays,
  setProjectItemOutOfBag,
  setProjectItemQuantity,
} from "@/lib/projects/repository";
import { GEAR_CATEGORIES, type GearCategory, type GearItem } from "@/types/gear";
import type { Project, ProjectItem } from "@/types/project";
import { WeightStat } from "@/components/ui/WeightStat";
import { ChecklistRow } from "@/components/ui/ChecklistRow";
import { CategoryGroupHeader } from "@/components/ui/CategoryGroupHeader";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { Icon } from "@/components/ui/Icon";

export function ProjectChecklist({
  project,
  projectId,
  onItemCountChange,
}: {
  project: Project;
  projectId: string;
  onItemCountChange?: (count: number) => void;
}) {
  const { user } = useAuth();
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [gearItems, setGearItems] = useState<GearItem[]>([]);
  const [selectedGearId, setSelectedGearId] = useState("");
  const [loading, setLoading] = useState(true);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<GearCategory>>(new Set());
  const [viewDay, setViewDay] = useState<string | null>(null);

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

  useEffect(() => {
    onItemCountChange?.(items.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length]);

  const availableGearItems = useMemo(() => {
    const addedIds = new Set(items.map((i) => i.gearItemId));
    return gearItems.filter((g) => !addedIds.has(g.id));
  }, [items, gearItems]);

  const gearItemsById = useMemo(
    () => new Map(gearItems.map((g) => [g.id, g])),
    [gearItems]
  );

  const dayList = useMemo(() => {
    if (!project.date) return [];
    const start = new Date(project.date + "T00:00:00");
    const end = project.endDate ? new Date(project.endDate + "T00:00:00") : start;
    if (isNaN(+start) || isNaN(+end) || end < start) return [];
    const out: { value: string; label: string; title: string }[] = [];
    for (let d = new Date(start), i = 1; d <= end && i <= 60; d.setDate(d.getDate() + 1), i++) {
      const iso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
      out.push({
        value: iso,
        label: `J${i}`,
        title: `Jour ${i} — ${d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "short" })}`,
      });
    }
    return out;
  }, [project.date, project.endDate]);

  const activeDay = viewDay ?? dayList[0]?.value ?? null;

  const carried = (i: ProjectItem) => {
    if (i.outOfBag) return 0;
    const gearItem = gearItemsById.get(i.gearItemId);
    if (activeDay && gearItem?.category === "alimentation" && i.days.length > 0) {
      const consumedUnits = Math.min(
        i.quantity,
        i.days.filter((d) => d < activeDay).length
      );
      const remainingUnits = i.quantity - consumedUnits;
      const packagingWeight = Math.max(0, i.weightGramsSnapshot - (gearItem.netWeightGrams ?? 0));
      return consumedUnits * packagingWeight + remainingUnits * i.weightGramsSnapshot;
    }
    return i.weightGramsSnapshot * i.quantity;
  };

  const totalWeight = useMemo(
    () => items.reduce((sum, i) => sum + carried(i), 0),
    [items, activeDay, gearItemsById]
  );

  const groups = useMemo(() => {
    const byCategory = new Map<GearCategory, ProjectItem[]>();
    for (const item of items) {
      const category = gearItemsById.get(item.gearItemId)?.category ?? "divers";
      const list = byCategory.get(category) ?? [];
      list.push(item);
      byCategory.set(category, list);
    }
    return GEAR_CATEGORIES.map((c) => ({
      category: c.value,
      items: byCategory.get(c.value) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [items, gearItemsById]);

  function toggleCategory(category: GearCategory) {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return next;
    });
  }

  async function handleAdd() {
    if (!user || !selectedGearId) return;
    const gearItem = gearItems.find((g) => g.id === selectedGearId);
    if (!gearItem) return;
    await addProjectItem(user.uid, projectId, gearItem);
    setSelectedGearId("");
    await reload();
  }

  async function handleQuantityChange(item: ProjectItem, quantity: number) {
    if (!user || quantity < 1) return;
    await setProjectItemQuantity(user.uid, projectId, item.id, quantity);
    if (item.days.length > quantity) {
      const days = item.days.slice(0, quantity);
      await setProjectItemDays(user.uid, projectId, item.id, days);
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, quantity, days } : i)));
    } else {
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, quantity } : i)));
    }
  }

  async function handleToggleOutOfBag(item: ProjectItem) {
    if (!user) return;
    const outOfBag = !item.outOfBag;
    await setProjectItemOutOfBag(user.uid, projectId, item.id, outOfBag);
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, outOfBag } : i)));
  }

  async function handleRemove(item: ProjectItem) {
    if (!user) return;
    await removeProjectItem(user.uid, projectId, item.id);
    await reload();
  }

  async function handleDayToggle(item: ProjectItem, day: string) {
    if (!user) return;
    const has = item.days.includes(day);
    if (!has && item.days.length >= item.quantity) return;
    const days = has ? item.days.filter((d) => d !== day) : [...item.days, day];
    await setProjectItemDays(user.uid, projectId, item.id, days);
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, days } : i)));
  }

  if (loading) return <p className="text-sm text-[var(--text-tertiary)]">Chargement...</p>;

  return (
    <div>
      <div className="sticky top-0 z-10 -mx-6 mb-4 flex flex-col gap-3 border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-3">
        <div className="flex items-baseline gap-8">
          <WeightStat
            label={
              activeDay
                ? `Poids total prévu — ${dayList.find((d) => d.value === activeDay)?.label ?? ""}`
                : "Poids total prévu"
            }
            grams={totalWeight}
            size="lg"
          />
        </div>
        {dayList.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-0.5 text-xs text-[var(--text-tertiary)]">Jour affiché</span>
            {dayList.map((d) => {
              const active = activeDay === d.value;
              return (
                <button
                  key={d.value}
                  type="button"
                  title={d.title}
                  onClick={() => setViewDay(d.value)}
                  className={`cursor-pointer rounded-sm border px-2 py-1.5 font-mono text-xs leading-none ${
                    active
                      ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                      : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                  }`}
                >
                  {d.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div className="mb-6 flex gap-2">
        <div className="flex-1">
          <Select
            value={selectedGearId}
            onChange={(e) => setSelectedGearId(e.target.value)}
            placeholder="Choisir un objet à ajouter..."
            options={availableGearItems.map((g) => ({
              value: g.id,
              label:
                g.category === "alimentation" && g.kcal
                  ? `${g.name} (${g.weightGrams} g · ${(g.weightGrams / g.kcal).toFixed(2)} g/kcal)`
                  : `${g.name} (${g.weightGrams} g)`,
            }))}
          />
        </div>
        <Button type="button" onClick={handleAdd} disabled={!selectedGearId}>
          Ajouter
        </Button>
      </div>

      {items.length === 0 ? (
        <EmptyState icon={<Icon name="backpack" size={36} />} title="Aucun objet dans ce sac pour l'instant" />
      ) : (
        <div className="flex flex-col gap-3">
          {groups.map(({ category, items: groupItems }) => {
            const collapsed = collapsedCategories.has(category);
            const totalWeight = groupItems.reduce(
              (sum, i) => sum + (i.outOfBag ? 0 : i.weightGramsSnapshot * i.quantity),
              0
            );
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
                  <div>
                    {groupItems.map((item) => (
                      <ChecklistRow
                        key={item.id}
                        item={item}
                        coverPhotoUrl={gearItemsById.get(item.gearItemId)?.coverPhotoUrl ?? item.coverPhotoUrlSnapshot}
                        kcal={gearItemsById.get(item.gearItemId)?.kcal}
                        days={category === "alimentation" ? dayList : undefined}
                        selectedDays={item.days}
                        onToggleDay={(day) => handleDayToggle(item, day)}
                        onQuantityChange={(quantity) => handleQuantityChange(item, quantity)}
                        onToggleOutOfBag={() => handleToggleOutOfBag(item)}
                        onRemove={() => handleRemove(item)}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
