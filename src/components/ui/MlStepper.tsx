"use client";

import { useEffect, useState } from "react";

export interface MlStepperProps {
  label?: string;
  hint?: string;
  required?: boolean;
  value: number;
  onChange: (value: number) => void;
  step?: number;
  min?: number;
  max?: number;
}

export function MlStepper({
  label,
  hint,
  required,
  value,
  onChange,
  step = 250,
  min = 0,
  max,
}: MlStepperProps) {
  const [input, setInput] = useState(String(value));

  useEffect(() => {
    setInput(String(value));
  }, [value]);

  function clamp(v: number) {
    const capped = max !== undefined ? Math.min(v, max) : v;
    return Math.max(min, capped);
  }

  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-sm font-medium text-[var(--text-primary)]">
          {label}
          {required && <span className="text-[var(--color-danger)]"> *</span>}
        </label>
      )}
      <div className="flex items-stretch overflow-hidden rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)]">
        <button
          type="button"
          aria-label={`Diminuer de ${step} ml`}
          onClick={() => onChange(clamp(value - step))}
          className="w-9 border-r border-[var(--border-default)] bg-[var(--cream-100)] font-mono text-sm text-[var(--text-secondary)]"
        >
          –
        </button>
        <input
          type="number"
          min={min}
          max={max}
          value={input}
          onChange={(e) => {
            const raw = e.target.value;
            setInput(raw);
            const parsed = Number(raw);
            if (raw !== "" && Number.isFinite(parsed)) onChange(clamp(parsed));
          }}
          onBlur={() => {
            const parsed = Number(input);
            if (input === "" || !Number.isFinite(parsed)) setInput(String(value));
          }}
          className="w-full border-none bg-transparent px-3 py-2 text-center font-mono text-base text-[var(--text-primary)] outline-none"
        />
        <span className="flex items-center px-2 font-mono text-sm text-[var(--text-tertiary)]">ml</span>
        <button
          type="button"
          aria-label={`Augmenter de ${step} ml`}
          onClick={() => onChange(clamp(value + step))}
          className="w-9 border-l border-[var(--border-default)] bg-[var(--cream-100)] font-mono text-sm text-[var(--text-secondary)]"
        >
          +
        </button>
      </div>
      {hint && <span className="text-xs text-[var(--text-tertiary)]">{hint}</span>}
    </div>
  );
}
