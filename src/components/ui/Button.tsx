import type { ButtonHTMLAttributes, ReactNode } from "react";

const VARIANT_CLASSES: Record<string, string> = {
  primary:
    "bg-[var(--accent-primary)] text-white border-transparent hover:bg-[var(--accent-primary-hover)]",
  secondary:
    "bg-transparent text-[var(--text-primary)] border-[var(--border-strong)] hover:bg-[var(--cream-100)]",
  danger:
    "bg-transparent text-[var(--color-danger)] border-[var(--color-danger)] hover:bg-[var(--color-danger-bg)]",
  ghost:
    "bg-transparent text-[var(--text-secondary)] border-transparent hover:bg-[var(--cream-100)]",
};

const SIZE_CLASSES: Record<string, string> = {
  sm: "px-3 py-1.5 text-xs",
  md: "px-4 py-2.5 text-sm",
  lg: "px-5.5 py-3 text-base",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "danger" | "ghost";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  icon,
  children,
  className = "",
  type = "button",
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-md border font-semibold whitespace-nowrap transition-colors duration-[var(--duration-fast)] ease-[var(--ease-standard)] disabled:cursor-not-allowed disabled:opacity-50 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...rest}
    >
      {icon}
      {children}
    </button>
  );
}
