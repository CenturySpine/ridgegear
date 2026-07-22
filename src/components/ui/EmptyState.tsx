import type { ReactNode } from "react";

export interface EmptyStateProps {
  icon?: ReactNode;
  title?: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-2 px-6 py-14 text-center text-[var(--text-tertiary)]">
      {icon && <div className="mb-1 text-[36px] text-[var(--ink-300)]">{icon}</div>}
      {title && <p className="text-base font-semibold text-[var(--text-secondary)]">{title}</p>}
      {description && <p className="max-w-[340px] text-sm">{description}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}
