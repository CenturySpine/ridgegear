export interface WeightStatProps {
  label?: string;
  grams: number;
  size?: "sm" | "md" | "lg";
}

const FONT_SIZE: Record<string, number> = { lg: 34, md: 22, sm: 16 };

export function WeightStat({ label, grams, size = "lg" }: WeightStatProps) {
  const kg = grams >= 1000;
  const value = kg ? (grams / 1000).toFixed(2) : grams;
  const unit = kg ? "kg" : "g";
  const fontSize = FONT_SIZE[size];

  return (
    <div>
      <div className="font-mono leading-none font-bold text-[var(--text-primary)]" style={{ fontSize }}>
        {value} <span className="font-semibold text-[var(--text-tertiary)]" style={{ fontSize: fontSize * 0.45 }}>{unit}</span>
      </div>
      {label && (
        <div className="mt-1.5 text-[11px] tracking-[var(--tracking-wide)] text-[var(--text-tertiary)] uppercase">
          {label}
        </div>
      )}
    </div>
  );
}
