import { Icon } from "./Icon";
import { formatWeight } from "@/lib/format";
import { GEAR_CATEGORIES, type GearCategory } from "@/types/gear";
import { CATEGORY_COLOR, CATEGORY_ICON } from "@/lib/gear/category-style";

const CATEGORY_LABEL: Record<GearCategory, string> = Object.fromEntries(
  GEAR_CATEGORIES.map((c) => [c.value, c.label])
) as Record<GearCategory, string>;

export interface CategoryGroupHeaderProps {
  category: GearCategory;
  count: number;
  totalWeightGrams?: number;
  collapsed: boolean;
  onToggle: () => void;
}

export function CategoryGroupHeader({
  category,
  count,
  totalWeightGrams,
  collapsed,
  onToggle,
}: CategoryGroupHeaderProps) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={!collapsed}
      className="flex w-full items-center justify-between rounded-md px-3 py-2"
      style={{ background: CATEGORY_COLOR[category] ?? CATEGORY_COLOR.divers }}
    >
      <span className="flex items-center gap-2">
        <Icon name={CATEGORY_ICON[category] ?? "dots-three"} size={16} color="var(--ink-700)" />
        <span className="text-xs font-bold tracking-[var(--tracking-wide)] text-[var(--ink-800)] uppercase">
          {CATEGORY_LABEL[category] ?? category}
        </span>
        <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-white/60 px-1.5 text-xs font-semibold text-[var(--ink-700)]">
          {count}
        </span>
      </span>
      <span className="flex items-center gap-2">
        {totalWeightGrams !== undefined && (
          <span className="font-mono text-sm text-[var(--ink-700)]">{formatWeight(totalWeightGrams)}</span>
        )}
        <Icon name={collapsed ? "caret-down" : "caret-up"} size={16} color="var(--ink-700)" />
      </span>
    </button>
  );
}
