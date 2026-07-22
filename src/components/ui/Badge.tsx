import type { GearCategory } from "@/types/gear";

const CATEGORY_STYLE: Record<GearCategory, string> = {
  abri: "bg-[var(--forest-100)] text-[var(--forest-700)]",
  couchage: "bg-[var(--clay-100)] text-[var(--clay-700)]",
  cuisine: "bg-[var(--color-warning-bg)] text-[var(--color-warning)]",
  vetement: "bg-[var(--color-info-bg)] text-[var(--color-info)]",
  sac: "bg-[var(--forest-200)] text-[var(--forest-800)]",
  electronique: "bg-[var(--ink-100)] text-[var(--ink-700)]",
  hygiene: "bg-[var(--color-success-bg)] text-[var(--color-success)]",
  alimentation: "bg-[var(--clay-200)] text-[var(--clay-700)]",
  hydratation: "bg-[var(--ink-200)] text-[var(--ink-800)]",
  divers: "bg-[var(--ink-100)] text-[var(--ink-600)]",
};

export interface BadgeProps {
  category: GearCategory;
  children: React.ReactNode;
  className?: string;
}

export function Badge({ category, children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-bold tracking-[var(--tracking-wide)] uppercase ${
        CATEGORY_STYLE[category] ?? CATEGORY_STYLE.divers
      } ${className}`}
    >
      {children}
    </span>
  );
}
