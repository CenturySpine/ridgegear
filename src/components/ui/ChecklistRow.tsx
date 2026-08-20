import { useEffect, useState } from "react";
import type { ProjectItem } from "@/types/project";
import { formatWeight } from "@/lib/format";
import { MlStepper } from "@/components/ui/MlStepper";

export interface ChecklistRowProps {
  item: ProjectItem;
  weightGrams: number;
  unitWeightGrams: number; // live weight of one unit — falls back to weightGramsSnapshot when the gear item was deleted
  coverPhotoUrl?: string | null;
  kcal?: number;
  capacityMl?: number; // per-unit capacity — falls back to the gear item's contenance when the snapshot predates this feature
  filledMl?: number;
  days?: { value: string; label: string; title: string }[];
  selectedDays?: string[];
  onToggleDay?: (day: string) => void;
  onQuantityChange: (quantity: number) => void;
  onFilledMlChange?: (filledMl: number) => void;
  onToggleOutOfBag: () => void;
  onRemove: () => void;
}

export function ChecklistRow({
  item,
  weightGrams,
  unitWeightGrams,
  coverPhotoUrl,
  kcal,
  capacityMl,
  filledMl,
  days,
  selectedDays = [],
  onToggleDay,
  onQuantityChange,
  onFilledMlChange,
  onToggleOutOfBag,
  onRemove,
}: ChecklistRowProps) {
  const isHydration = capacityMl !== undefined;
  const [quantityInput, setQuantityInput] = useState(String(item.quantity));
  const photoUrl = coverPhotoUrl !== undefined ? coverPhotoUrl : item.coverPhotoUrlSnapshot;
  const weightPerKcal = kcal && kcal > 0 ? unitWeightGrams / kcal : null;
  const capacityTotalMl = isHydration ? capacityMl! * item.quantity : 0;

  useEffect(() => {
    setQuantityInput(String(item.quantity));
  }, [item.quantity]);

  return (
    <div className="flex flex-col gap-2 border-b border-[var(--border-default)] py-3">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-[var(--text-primary)]">{item.nameSnapshot}</p>
        <p className="shrink-0 font-mono text-xs text-[var(--text-tertiary)]">
          {unitWeightGrams} g / unité
          {weightPerKcal !== null && ` · ${weightPerKcal.toFixed(2)} g/kcal`}
        </p>
      </div>
      <div className="flex items-center gap-3">
        {photoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={photoUrl}
            alt=""
            className="h-10 w-10 shrink-0 rounded-md object-cover"
          />
        ) : (
          <div className="h-10 w-10 shrink-0 rounded-md bg-[var(--cream-100)]" />
        )}
        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <div className="flex items-stretch overflow-hidden rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)]">
            <button
              type="button"
              aria-label="Diminuer la quantité"
              disabled={item.quantity <= 1}
              onClick={() => onQuantityChange(Math.max(1, item.quantity - 1))}
              className="w-[26px] border-r border-[var(--border-strong)] bg-[var(--cream-100)] font-mono text-sm text-[var(--text-secondary)] disabled:cursor-default disabled:opacity-40"
            >
              –
            </button>
            <input
              type="number"
              min={1}
              value={quantityInput}
              onChange={(e) => {
                const raw = e.target.value;
                setQuantityInput(raw);
                const parsed = Number(raw);
                if (raw !== "" && Number.isFinite(parsed) && parsed >= 1) {
                  onQuantityChange(parsed);
                }
              }}
              onBlur={() => {
                const parsed = Number(quantityInput);
                if (quantityInput === "" || !Number.isFinite(parsed) || parsed < 1) {
                  setQuantityInput(String(item.quantity));
                }
              }}
              className="w-10 border-none bg-transparent px-1 py-1.5 text-center font-mono text-sm"
            />
            <button
              type="button"
              aria-label="Augmenter la quantité"
              onClick={() => onQuantityChange(item.quantity + 1)}
              className="w-[26px] border-l border-[var(--border-strong)] bg-[var(--cream-100)] font-mono text-sm text-[var(--text-secondary)]"
            >
              +
            </button>
          </div>
          <span
            className={`w-[64px] text-right font-mono text-sm ${
              item.outOfBag ? "text-[var(--text-tertiary)] line-through" : "text-[var(--text-secondary)]"
            }`}
          >
            {formatWeight(weightGrams)}
          </span>
          <button
            type="button"
            onClick={onToggleOutOfBag}
            className={`rounded-full px-2 py-1 text-xs font-semibold whitespace-nowrap ${
              item.outOfBag
                ? "bg-[var(--color-success)] text-white"
                : "border border-[var(--border-strong)] text-[var(--text-secondary)]"
            }`}
          >
            Hors sac
          </button>
          <button
            type="button"
            onClick={onRemove}
            className="text-xs text-[var(--color-danger)] underline"
          >
            Retirer
          </button>
        </div>
      </div>
      {days && days.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-0.5 text-xs text-[var(--text-tertiary)]">Jour de conso.</span>
          {days.map((d) => {
            const active = selectedDays.includes(d.value);
            const atCapacity = !active && selectedDays.length >= item.quantity;
            return (
              <button
                key={d.value}
                type="button"
                title={d.title}
                aria-pressed={active}
                disabled={atCapacity}
                onClick={() => onToggleDay?.(d.value)}
                className={`rounded-sm border px-2 py-1.5 font-mono text-xs leading-none ${
                  active
                    ? "cursor-pointer border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                    : atCapacity
                      ? "cursor-not-allowed border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)] opacity-40"
                      : "cursor-pointer border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                {d.label}
              </button>
            );
          })}
        </div>
      )}
      {isHydration && (
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs text-[var(--text-tertiary)]">Capacité {capacityTotalMl} ml</span>
          <span className="text-xs text-[var(--text-tertiary)]">Rempli</span>
          <div className="max-w-[180px] flex-1">
            <MlStepper
              value={filledMl ?? 0}
              onChange={(ml) => onFilledMlChange?.(ml)}
              min={0}
              max={capacityTotalMl}
            />
          </div>
        </div>
      )}
    </div>
  );
}
