import { Badge } from "./Badge";
import { Icon } from "./Icon";
import type { GearCategory } from "@/types/gear";

export interface GearCardProps {
  name: string;
  weightGrams: number;
  category?: GearCategory;
  photoUrl?: string | null;
}

export function GearCard({ name, weightGrams, category, photoUrl }: GearCardProps) {
  return (
    <div className="overflow-hidden rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-none transition-shadow duration-[var(--duration-base)] ease-[var(--ease-standard)] hover:shadow-[var(--shadow-md)]">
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
          <span className="font-mono text-xs text-[var(--text-secondary)]">{weightGrams} g</span>
          {category && <Badge category={category}>{category}</Badge>}
        </div>
      </div>
    </div>
  );
}
