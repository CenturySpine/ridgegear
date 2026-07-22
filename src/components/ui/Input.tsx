import type { InputHTMLAttributes } from "react";

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "suffix"> {
  label?: string;
  hint?: string;
  suffix?: string;
}

export function Input({ label, id, hint, suffix, required, type, className = "", ...rest }: InputProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={id} className="text-sm font-medium text-[var(--text-primary)]">
          {label}
          {required && <span className="text-[var(--color-danger)]"> *</span>}
        </label>
      )}
      <div className="relative flex items-center">
        <input
          id={id}
          type={type}
          required={required}
          className={`w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2.25 text-base text-[var(--text-primary)] outline-none transition-[border-color,box-shadow] duration-[var(--duration-fast)] focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring)] ${
            type === "number" ? "font-mono" : ""
          } ${suffix ? "pr-10" : ""} ${className}`}
          {...rest}
        />
        {suffix && (
          <span className="absolute right-3 font-mono text-sm text-[var(--text-tertiary)]">{suffix}</span>
        )}
      </div>
      {hint && <span className="text-xs text-[var(--text-tertiary)]">{hint}</span>}
    </div>
  );
}
