import { useEffect, useState } from "react";
import { Checkbox } from "./Checkbox";
import type { ProjectItem } from "@/types/project";

function formatWeight(grams: number): string {
  return grams >= 1000 ? `${(grams / 1000).toFixed(2)} kg` : `${grams} g`;
}

export interface ChecklistRowProps {
  item: ProjectItem;
  onToggle: () => void;
  onQuantityChange: (quantity: number) => void;
  onRemove: () => void;
}

export function ChecklistRow({ item, onToggle, onQuantityChange, onRemove }: ChecklistRowProps) {
  const weight = item.weightGramsSnapshot * item.quantity;
  const [quantityInput, setQuantityInput] = useState(String(item.quantity));

  useEffect(() => {
    setQuantityInput(String(item.quantity));
  }, [item.quantity]);

  return (
    <div className="flex items-center gap-3 border-b border-[var(--border-default)] py-3">
      <Checkbox checked={item.checked} onChange={onToggle} />
      {item.coverPhotoUrlSnapshot ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={item.coverPhotoUrlSnapshot}
          alt=""
          className="h-10 w-10 rounded-md object-cover"
        />
      ) : (
        <div className="h-10 w-10 rounded-md bg-[var(--cream-100)]" />
      )}
      <div className="flex-1">
        <p
          className={`text-sm font-semibold ${
            item.checked ? "text-[var(--text-tertiary)] line-through" : "text-[var(--text-primary)]"
          }`}
        >
          {item.nameSnapshot}
        </p>
        <p className="font-mono text-xs text-[var(--text-tertiary)]">{item.weightGramsSnapshot} g / unité</p>
      </div>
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
        className="w-13 rounded-sm border border-[var(--border-strong)] bg-[var(--bg-surface)] px-2 py-1.5 font-mono text-sm"
      />
      <span className="w-[70px] text-right font-mono text-sm text-[var(--text-secondary)]">
        {formatWeight(weight)}
      </span>
      <button
        type="button"
        onClick={onRemove}
        className="text-xs text-[var(--color-danger)] underline"
      >
        Retirer
      </button>
    </div>
  );
}
