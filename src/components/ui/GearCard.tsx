import { Icon } from "./Icon";
import type { GearCategory } from "@/types/gear";
import { CATEGORY_COLOR, CATEGORY_ICON } from "@/lib/gear/category-style";

export interface GearCardProps {
  name: string;
  weightGrams: number;
  category?: GearCategory;
  kcal?: number;
  capacityMl?: number;
  photoUrl?: string | null;
  onClick?: () => void;
}

function CategoryIcon({ category }: { category: GearCategory }) {
  return (
    <span
      title={category}
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
      style={{ background: CATEGORY_COLOR[category] ?? CATEGORY_COLOR.divers }}
    >
      <Icon name={CATEGORY_ICON[category] ?? "dots-three"} size={11} color="var(--ink-700)" />
    </span>
  );
}

export function GearCard({ name, weightGrams, category, kcal, capacityMl, photoUrl, onClick }: GearCardProps) {
  const weightPerKcal = category === "alimentation" && kcal ? weightGrams / kcal : null;
  return (
    <div
      onClick={onClick}
      className="overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-none transition-shadow duration-[var(--duration-base)] ease-[var(--ease-standard)] hover:shadow-[var(--shadow-md)]"
    >
      <div className="flex aspect-square items-center justify-center bg-[var(--cream-100)]">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photoUrl} alt={name} className="h-full w-full object-cover" />
        ) : (
          <Icon name="image" size={32} color="var(--ink-300)" />
        )}
      </div>
      <div className="flex flex-col gap-1.5 p-3">
        <p className="truncate text-sm font-semibold text-[var(--text-primary)]">{name}</p>
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs text-[var(--text-secondary)]">
            {weightGrams} g
            {weightPerKcal !== null && ` · ${weightPerKcal.toFixed(2)} g/kcal`}
            {category === "hydratation" && capacityMl && ` · ${capacityMl} ml`}
          </span>
          {category && <CategoryIcon category={category} />}
        </div>
      </div>
    </div>
  );
}
