"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import {
  addProjectItem,
  listProjectItems,
  removeProjectItem,
  setProjectItemDays,
  setProjectItemFilledMl,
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
import { usePersistentCollapse } from "@/lib/hooks/use-persistent-collapse";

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
  const { isCollapsed, toggle: toggleCategory } = usePersistentCollapse(`ridgegear:collapsed:project:${projectId}`);
  const [viewDay, setViewDay] = useState<string | null>(null);
  const [includeWater, setIncludeWater] = useState(true);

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

  // Collapses stray double spaces / leading-trailing whitespace in gear names so sorting
  // isn't thrown off by inconsistent data entry (display name itself is left untouched).
  function normalizedName(name: string): string {
    return name.replace(/\s+/g, " ").trim();
  }

  // Grouped by category (GEAR_CATEGORIES is already alphabetical) with items sorted
  // alphabetically within each group, for the "add an item" picker.
  const groupedAvailableGearItems = useMemo(() => {
    return GEAR_CATEGORIES.map((c) => ({
      category: c,
      items: availableGearItems
        .filter((g) => g.category === c.value)
        .sort((a, b) => normalizedName(a.name).localeCompare(normalizedName(b.name), "fr")),
    })).filter((g) => g.items.length > 0);
  }, [availableGearItems]);

  function gearOptionLabel(g: GearItem): string {
    return g.category === "alimentation" && g.kcal
      ? `${g.name} (${g.weightGrams} g · ${(g.weightGrams / g.kcal).toFixed(2)} g/kcal)`
      : g.category === "hydratation" && g.capacityMl
        ? `${g.name} (${g.weightGrams} g vide · ${g.capacityMl} ml)`
        : `${g.name} (${g.weightGrams} g)`;
  }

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

  // Guards against stale day assignments left over from before the project's dates were
  // last edited: such days no longer appear in dayList, but are still lexicographically
  // "before" activeDay, which would otherwise make carried() treat them as already eaten.
  const validDayValues = useMemo(() => new Set(dayList.map((d) => d.value)), [dayList]);

  // Falls back to the gear item's contenance for project items added before this feature existed
  // (their capacityMlSnapshot was never persisted).
  function capacityMlFor(i: ProjectItem): number | undefined {
    if (i.capacityMlSnapshot !== undefined) return i.capacityMlSnapshot;
    const gearItem = gearItemsById.get(i.gearItemId);
    return gearItem?.category === "hydratation" ? gearItem.capacityMl : undefined;
  }

  // Defaults to "full" when filledMl was never persisted, matching the default for newly added items.
  function filledMlFor(i: ProjectItem, capacityMl: number | undefined): number {
    if (i.filledMl !== undefined) return i.filledMl;
    return capacityMl !== undefined ? capacityMl * i.quantity : 0;
  }

  // Uses the gear item's current weight so edits made in Matériel (e.g. correcting a wrong
  // empty weight) are reflected here, falling back to the frozen snapshot only when the gear
  // item was deleted from the inventory.
  function weightGramsFor(i: ProjectItem): number {
    const gearItem = gearItemsById.get(i.gearItemId);
    return gearItem?.weightGrams ?? i.weightGramsSnapshot;
  }

  const carried = (i: ProjectItem) => {
    if (i.outOfBag) return 0;
    const gearItem = gearItemsById.get(i.gearItemId);
    const capacityMl = capacityMlFor(i);
    const waterGrams = includeWater && capacityMl !== undefined ? filledMlFor(i, capacityMl) : 0;
    const unitWeight = weightGramsFor(i);
    if (activeDay && gearItem?.category === "alimentation" && i.days.length > 0) {
      const consumedUnits = Math.min(
        i.quantity,
        i.days.filter((d) => validDayValues.has(d) && d < activeDay).length
      );
      const remainingUnits = i.quantity - consumedUnits;
      const packagingWeight = Math.max(0, unitWeight - (gearItem.netWeightGrams ?? 0));
      return consumedUnits * packagingWeight + remainingUnits * unitWeight;
    }
    return unitWeight * i.quantity + waterGrams;
  };

  const hasWaterItems = useMemo(
    () => items.some((i) => capacityMlFor(i) !== undefined),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, gearItemsById]
  );

  const totalWeight = useMemo(
    () => items.reduce((sum, i) => sum + carried(i), 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, activeDay, gearItemsById, includeWater]
  );

  const { grossWeight: alimentationGrossWeight, netWeight: alimentationNetWeight } = useMemo(() => {
    if (!activeDay) return { grossWeight: 0, netWeight: 0 };
    let grossWeight = 0;
    let netWeight = 0;
    for (const i of items) {
      const gearItem = gearItemsById.get(i.gearItemId);
      if (gearItem?.category !== "alimentation") continue;
      const unitsForDay = i.days.filter((d) => d === activeDay).length;
      if (unitsForDay === 0) continue;
      const unitWeight = weightGramsFor(i);
      grossWeight += unitsForDay * unitWeight;
      netWeight += unitsForDay * (gearItem.netWeightGrams ?? unitWeight);
    }
    return { grossWeight, netWeight };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, activeDay, gearItemsById]);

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

    let filledMl = item.filledMl;
    const capacityMl = capacityMlFor(item);
    if (capacityMl !== undefined) {
      const max = capacityMl * quantity;
      const current = filledMlFor(item, capacityMl);
      if (current > max) {
        filledMl = max;
        await setProjectItemFilledMl(user.uid, projectId, item.id, max, capacityMl);
      }
    }

    const days = item.days.length > quantity ? item.days.slice(0, quantity) : item.days;
    if (days !== item.days) await setProjectItemDays(user.uid, projectId, item.id, days);

    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, quantity, days, filledMl } : i)));
  }

  async function handleFilledMlChange(item: ProjectItem, filledMl: number) {
    if (!user) return;
    const capacityMl = capacityMlFor(item);
    await setProjectItemFilledMl(user.uid, projectId, item.id, filledMl, item.capacityMlSnapshot === undefined ? capacityMl : undefined);
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, filledMl, capacityMlSnapshot: capacityMl } : i))
    );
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
        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-2">
          <WeightStat
            label={
              activeDay
                ? `Poids total prévu — ${dayList.find((d) => d.value === activeDay)?.label ?? ""}`
                : "Poids total prévu"
            }
            grams={totalWeight}
            size="lg"
          />
          {activeDay && alimentationGrossWeight > 0 && (
            <>
              <WeightStat label="Alim. du jour — brut" grams={alimentationGrossWeight} size="md" />
              <WeightStat label="Alim. du jour — net" grams={alimentationNetWeight} size="md" />
            </>
          )}
          {hasWaterItems && (
            <button
              type="button"
              aria-pressed={includeWater}
              onClick={() => setIncludeWater((v) => !v)}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold whitespace-nowrap ${
                includeWater
                  ? "bg-[var(--accent-primary)] text-white"
                  : "border border-[var(--border-strong)] text-[var(--text-secondary)]"
              }`}
            >
              <Icon name="drop" size={14} />
              Eau incluse
            </button>
          )}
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
          >
            {groupedAvailableGearItems.map(({ category, items: categoryItems }) => (
              <optgroup key={category.value} label={category.label}>
                {categoryItems.map((g) => (
                  <option key={g.id} value={g.id}>
                    {gearOptionLabel(g)}
                  </option>
                ))}
              </optgroup>
            ))}
          </Select>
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
            const collapsed = isCollapsed(category);
            const totalWeight = groupItems.reduce((sum, i) => sum + carried(i), 0);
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
                    {groupItems.map((item) => {
                      const capacityMl = capacityMlFor(item);
                      return (
                        <ChecklistRow
                          key={item.id}
                          item={item}
                          weightGrams={carried(item)}
                          unitWeightGrams={weightGramsFor(item)}
                          coverPhotoUrl={gearItemsById.get(item.gearItemId)?.coverPhotoUrl ?? item.coverPhotoUrlSnapshot}
                          kcal={gearItemsById.get(item.gearItemId)?.kcal}
                          capacityMl={capacityMl}
                          filledMl={capacityMl !== undefined ? filledMlFor(item, capacityMl) : undefined}
                          days={category === "alimentation" ? dayList : undefined}
                          selectedDays={item.days}
                          onToggleDay={(day) => handleDayToggle(item, day)}
                          onQuantityChange={(quantity) => handleQuantityChange(item, quantity)}
                          onFilledMlChange={(filledMl) => handleFilledMlChange(item, filledMl)}
                          onToggleOutOfBag={() => handleToggleOutOfBag(item)}
                          onRemove={() => handleRemove(item)}
                        />
                      );
                    })}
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
