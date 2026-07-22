import type { InputHTMLAttributes } from "react";

export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: string;
  strikethrough?: boolean;
}

export function Checkbox({ label, strikethrough = false, checked, className = "", ...rest }: CheckboxProps) {
  return (
    <label className={`inline-flex cursor-pointer items-center gap-2.5 ${className}`}>
      <input
        type="checkbox"
        checked={checked}
        className="h-5 w-5 shrink-0 cursor-pointer accent-[var(--accent-primary)]"
        {...rest}
      />
      {label && (
        <span
          className={`text-base ${
            checked && strikethrough ? "text-[var(--text-tertiary)] line-through" : "text-[var(--text-primary)]"
          }`}
        >
          {label}
        </span>
      )}
    </label>
  );
}
