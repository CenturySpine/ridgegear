import { Icon } from "./Icon";
import type { GearCategory } from "@/types/gear";

export interface GearCardProps {
  name: string;
  weightGrams: number;
  category?: GearCategory;
  photoUrl?: string | null;
  onClick?: () => void;
}

const CATEGORY_STYLE: Record<GearCategory, string> = {
  abri: "#dde3d3",
  couchage: "#f2e8d5",
  cuisine: "#f2e8d5",
  vetement: "#e3ecee",
  sac: "#b7c2ab",
  electronique: "#e3e0d4",
  hygiene: "#e6ede2",
  alimentation: "#ecd4b8",
  hydratation: "#ded8cd",
  divers: "#e3e0d4",
};

const CATEGORY_ICON: Record<GearCategory, string> = {
  abri: "tent",
  couchage: "moon-stars",
  cuisine: "cooking-pot",
  vetement: "t-shirt",
  sac: "backpack",
  electronique: "battery-charging",
  hygiene: "sparkle",
  alimentation: "hamburger",
  hydratation: "drop",
  divers: "dots-three",
};

function CategoryIcon({ category }: { category: GearCategory }) {
  return (
    <span
      title={category}
      className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full"
      style={{ background: CATEGORY_STYLE[category] ?? CATEGORY_STYLE.divers }}
    >
      <Icon name={CATEGORY_ICON[category] ?? "dots-three"} size={11} color="var(--ink-700)" />
    </span>
  );
}

export function GearCard({ name, weightGrams, category, photoUrl, onClick }: GearCardProps) {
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
          <span className="font-mono text-xs text-[var(--text-secondary)]">{weightGrams} g</span>
          {category && <CategoryIcon category={category} />}
        </div>
      </div>
    </div>
  );
}
