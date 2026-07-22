import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: ReactNode;
  label: string;
  size?: number;
  active?: boolean;
}

export function IconButton({ icon, label, size = 36, active = false, className = "", ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      className={`inline-flex items-center justify-center rounded-md border border-transparent transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] ${
        active
          ? "bg-[var(--forest-100)] text-[var(--accent-primary)]"
          : "text-[var(--text-secondary)] hover:bg-[var(--bg-surface-sunken)]"
      } ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.5) }}
      {...rest}
    >
      {icon}
    </button>
  );
}
