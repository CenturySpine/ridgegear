"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icon } from "./Icon";

export interface NavItem {
  href: string;
  label: string;
  icon?: string;
}

export interface NavBarProps {
  brand: string;
  items: NavItem[];
  onLogout: () => void;
}

const NARROW_BREAKPOINT = 720;

function useIsNarrow(breakpoint = NARROW_BREAKPOINT) {
  const [narrow, setNarrow] = useState(
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );

  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < breakpoint);
    onResize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [breakpoint]);

  return narrow;
}

function Brand({ brand }: { brand: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-extrabold text-[var(--forest-800)]">
      <Icon name="mountains" weight="fill" color="var(--clay-600)" />
      {brand}
    </span>
  );
}

export function NavBar({ brand, items, onLogout }: NavBarProps) {
  const pathname = usePathname();
  const narrow = useIsNarrow();
  const [open, setOpen] = useState(false);

  if (narrow) {
    return (
      <header className="relative flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-3.5">
        <Brand brand={brand} />
        <button
          type="button"
          aria-label="Menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className="inline-flex cursor-pointer border-none bg-transparent p-1 text-[var(--text-primary)]"
        >
          <Icon name={open ? "x" : "list"} size={24} />
        </button>
        {open && (
          <div className="absolute top-full right-0 left-0 z-20 flex flex-col gap-1 border-b border-[var(--border-default)] bg-[var(--bg-surface)] p-2 shadow-[var(--shadow-md)]">
            {items.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`flex w-full items-center gap-3 rounded-md px-3.5 py-3 !text-sm !no-underline hover:!no-underline ${
                    active
                      ? "bg-[var(--cream-100)] font-semibold text-[var(--text-primary)]"
                      : "font-medium text-[var(--text-secondary)]"
                  }`}
                >
                  {item.icon && <Icon name={item.icon} size={20} />}
                  {item.label}
                </Link>
              );
            })}
            <button
              type="button"
              onClick={onLogout}
              className="flex w-full cursor-pointer items-center gap-3 rounded-md border-none bg-transparent px-3.5 py-3 text-left text-sm font-medium text-[var(--color-danger)]"
            >
              <Icon name="sign-out" size={20} />
              Déconnexion
            </button>
          </div>
        )}
      </header>
    );
  }

  return (
    <header className="flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-3.5">
      <div className="flex items-center gap-8">
        <Brand brand={brand} />
        <nav className="flex items-center gap-5">
          {items.map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`inline-flex items-center gap-1.5 !no-underline py-0.5 text-sm font-medium hover:!no-underline ${
                  active
                    ? "shadow-[inset_0_-2px_0_var(--accent-secondary)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                {item.icon && <Icon name={item.icon} size={16} />}
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="inline-flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <Icon name="sign-out" size={16} />
        Déconnexion
      </button>
    </header>
  );
}
