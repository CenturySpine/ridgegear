"use client";

import { useEffect, useRef, useState } from "react";
import type { GearCategory, GearItem } from "@/types/gear";
import { Icon } from "@/components/ui/Icon";

export interface GearPickerGroup {
  category: { value: GearCategory; label: string };
  items: GearItem[];
}

export interface GearPickerProps {
  groups: GearPickerGroup[];
  value: string;
  onChange: (gearId: string) => void;
  placeholder: string;
  optionLabel: (item: GearItem) => string;
}

function Thumbnail({ item }: { item: GearItem }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center overflow-hidden rounded-sm bg-[var(--cream-100)]">
      {item.coverPhotoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={item.coverPhotoUrl} alt="" className="h-full w-full object-cover" />
      ) : (
        <Icon name="image" size={12} color="var(--ink-300)" />
      )}
    </span>
  );
}

export function GearPicker({ groups, value, onChange, placeholder, optionLabel }: GearPickerProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const selectedItem = groups.flatMap((g) => g.items).find((g) => g.id === value);

  useEffect(() => {
    if (!open) return;
    function handlePointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 py-2.25 text-left text-base text-[var(--text-primary)] outline-none transition-[border-color,box-shadow] duration-[var(--duration-fast)] focus:border-[var(--accent-primary)] focus:shadow-[var(--focus-ring)]"
      >
        {selectedItem && <Thumbnail item={selectedItem} />}
        <span className={`flex-1 truncate ${selectedItem ? "" : "text-[var(--text-tertiary)]"}`}>
          {selectedItem ? optionLabel(selectedItem) : placeholder}
        </span>
        <Icon name="caret-down" size={16} color="var(--text-tertiary)" />
      </button>
      {open && (
        <div
          role="listbox"
          className="absolute z-20 mt-1 max-h-80 w-full overflow-y-auto rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] py-1 shadow-[var(--shadow-md)]"
        >
          {groups.length === 0 && (
            <p className="px-3 py-2 text-sm text-[var(--text-tertiary)]">Aucun objet disponible</p>
          )}
          {groups.map(({ category, items }) => (
            <div key={category.value}>
              <p className="px-3 pt-2 pb-1 text-xs font-semibold tracking-wide text-[var(--text-tertiary)]">
                {category.label}
              </p>
              {items.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={item.id === value}
                  onClick={() => {
                    onChange(item.id);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm hover:bg-[var(--cream-100)] ${
                    item.id === value ? "bg-[var(--cream-100)]" : ""
                  }`}
                >
                  <Thumbnail item={item} />
                  <span className="truncate text-[var(--text-primary)]">{optionLabel(item)}</span>
                </button>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
