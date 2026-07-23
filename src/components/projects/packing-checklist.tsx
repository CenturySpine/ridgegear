"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import { CATEGORY_ICON } from "@/lib/gear/category-style";
import { listProjectItems, setProjectItemChecked } from "@/lib/projects/repository";
import { GEAR_CATEGORIES, type GearCategory, type GearItem } from "@/types/gear";
import type { Project, ProjectItem } from "@/types/project";
import { CategoryGroupHeader } from "@/components/ui/CategoryGroupHeader";
import { Icon } from "@/components/ui/Icon";
import { usePersistentCollapse } from "@/lib/hooks/use-persistent-collapse";

const COMPACT_BREAKPOINT = 560;

function useCompact(breakpoint = COMPACT_BREAKPOINT) {
  const [compact, setCompact] = useState(
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );

  useEffect(() => {
    const onResize = () => setCompact(window.innerWidth < breakpoint);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);

  return compact;
}

type StatusFilter = "all" | "todo" | "done";

const STATUS_OPTIONS: { value: StatusFilter; label: string }[] = [
  { value: "all", label: "Tous" },
  { value: "todo", label: "À packeter" },
  { value: "done", label: "Packetés" },
];

const BAGS = [
  { key: "main", label: "Sac principal", icon: "backpack", outOfBag: false },
  { key: "out", label: "Hors sac", icon: "hand-grabbing", outOfBag: true },
] as const;

function formatProjectDate(iso: string) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function PackingChecklist({ project, projectId }: { project: Project; projectId: string }) {
  const { user } = useAuth();
  const compact = useCompact();
  const [items, setItems] = useState<ProjectItem[]>([]);
  const [gearItems, setGearItems] = useState<GearItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [cats, setCats] = useState<Set<GearCategory>>(() => new Set());
  const { isCollapsed, toggle: toggleCollapse } = usePersistentCollapse(`ridgegear:collapsed:packing:${projectId}`);

  useEffect(() => {
    if (!user) return;
    Promise.all([listProjectItems(user.uid, projectId), listGearItems(user.uid)])
      .then(([projectItems, gear]) => {
        setItems(projectItems);
        setGearItems(gear);
      })
      .finally(() => setLoading(false));
  }, [user, projectId]);

  const gearItemsById = useMemo(() => new Map(gearItems.map((g) => [g.id, g])), [gearItems]);
  const catOf = (item: ProjectItem): GearCategory => gearItemsById.get(item.gearItemId)?.category ?? "divers";

  const done = items.filter((i) => i.checked).length;
  const total = items.length;

  const presentCats = useMemo(
    () => GEAR_CATEGORIES.filter((c) => items.some((i) => catOf(i) === c.value)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, gearItemsById]
  );

  function toggleCatFilter(value: GearCategory) {
    setCats((prev) => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  }

  async function handleToggle(item: ProjectItem) {
    if (!user) return;
    const checked = !item.checked;
    await setProjectItemChecked(user.uid, projectId, item.id, checked);
    setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, checked } : i)));
  }

  const passStatus = (item: ProjectItem) =>
    status === "all" || (status === "done" ? item.checked : !item.checked);
  const passCat = (item: ProjectItem) => cats.size === 0 || cats.has(catOf(item));

  if (loading) return <p className="text-sm text-[var(--text-tertiary)]">Chargement...</p>;

  return (
    <div>
      <Link
        href={`/projects/${projectId}`}
        className="mb-4 flex w-fit items-center gap-1.5 text-sm text-[var(--text-secondary)] !no-underline hover:!no-underline"
      >
        <Icon name="arrow-left" size={16} />
        Retour au sac
      </Link>

      <span className="mb-1.5 flex w-fit items-center gap-1.5 text-xs font-bold tracking-[var(--tracking-wide)] text-[var(--accent-secondary)] uppercase">
        <Icon name="check-square" weight="fill" size={15} />
        Mode packing
      </span>
      <h1 className="text-xl font-semibold text-[var(--text-primary)]">{project.name}</h1>
      <p className="mt-1 mb-5 text-sm text-[var(--text-tertiary)]">
        {formatProjectDate(project.date)} — {project.location}
        {project.backpackNameSnapshot && ` — ${project.backpackNameSnapshot}`}
      </p>

      <div className="sticky top-0 z-10 -mx-6 mb-5 flex flex-col gap-3.5 border-t border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-4">
        <div className="flex items-baseline gap-2.5">
          <span className="text-2xl font-extrabold text-[var(--text-primary)]">
            {done}
            <span className="text-xl font-semibold text-[var(--text-tertiary)]"> / {total}</span>
          </span>
          <span className="text-sm text-[var(--text-secondary)]">objets packetés</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--border-default)]">
          <div
            className="h-full rounded-full bg-[var(--accent-primary)] transition-[width] duration-200 ease-out"
            style={{ width: total ? `${(done / total) * 100}%` : "0%" }}
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex gap-1 rounded-full bg-[var(--cream-100)] p-[3px]">
            {STATUS_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatus(opt.value)}
                className={`rounded-full px-3 py-1.5 text-sm font-semibold ${
                  status === opt.value
                    ? "bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-[var(--shadow-sm)]"
                    : "text-[var(--text-tertiary)]"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        {presentCats.length > 1 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <CategoryChip
              active={cats.size === 0}
              label="Toutes catégories"
              icon="list-bullets"
              compact={compact}
              onClick={() => setCats(new Set())}
            />
            {presentCats.map((c) => (
              <CategoryChip
                key={c.value}
                active={cats.has(c.value)}
                label={c.label}
                icon={CATEGORY_ICON[c.value]}
                compact={compact}
                onClick={() => toggleCatFilter(c.value)}
              />
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-7">
        {BAGS.map((bag) => {
          const bagItems = items.filter((i) => i.outOfBag === bag.outOfBag);
          if (bagItems.length === 0) return null;
          const filteredItems = bagItems.filter((i) => passStatus(i) && passCat(i));
          const grouped = GEAR_CATEGORIES.map((c) => ({
            cat: c,
            rows: filteredItems.filter((i) => catOf(i) === c.value),
          })).filter((g) => g.rows.length > 0);

          return (
            <div key={bag.key}>
              <div className="mb-3 flex items-center gap-2.5">
                <Icon name={bag.icon} size={20} color="var(--forest-700)" />
                <h2 className="text-lg font-bold text-[var(--text-primary)]">{bag.label}</h2>
                <span className="rounded-full bg-[var(--cream-100)] px-2.5 py-0.5 font-mono text-xs text-[var(--text-tertiary)]">
                  {filteredItems.length}
                </span>
              </div>
              {grouped.length === 0 ? (
                <p className="pl-[30px] text-sm text-[var(--text-tertiary)]">
                  Aucun objet à afficher avec ces filtres.
                </p>
              ) : (
                grouped.map(({ cat, rows }) => {
                  const key = `${bag.key}:${cat.value}`;
                  return (
                    <div key={cat.value} className="mb-3">
                      <CategoryGroupHeader
                        category={cat.value}
                        count={rows.length}
                        collapsed={isCollapsed(key)}
                        onToggle={() => toggleCollapse(key)}
                      />
                      {!isCollapsed(key) && (
                        <div>
                          {rows.map((item) => (
                            <PackingRow key={item.id} item={item} onToggle={() => handleToggle(item)} />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function PackingRow({ item, onToggle }: { item: ProjectItem; onToggle: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-3 border-b border-[var(--border-default)] px-2 py-2.5">
      <input
        type="checkbox"
        checked={item.checked}
        onChange={onToggle}
        className="h-5 w-5 shrink-0 accent-[var(--accent-primary)]"
      />
      <span
        className={`flex-1 text-base ${
          item.checked ? "text-[var(--text-tertiary)] line-through" : "text-[var(--text-primary)]"
        }`}
      >
        {item.nameSnapshot}
      </span>
      {item.quantity > 1 && (
        <span className="font-mono text-xs text-[var(--text-tertiary)]">×{item.quantity}</span>
      )}
    </label>
  );
}

function CategoryChip({
  active,
  label,
  icon,
  compact,
  onClick,
}: {
  active: boolean;
  label: string;
  icon: string;
  compact: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={compact ? label : undefined}
      aria-label={label}
      className={`inline-flex items-center gap-1.5 rounded-full border text-sm font-semibold ${
        compact ? "px-2.5 py-1.5" : "px-3 py-1.5"
      } ${
        active
          ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
          : "border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
      }`}
    >
      <Icon name={icon} size={16} />
      {!compact && <span>{label}</span>}
    </button>
  );
}
