"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "./Icon";

export interface NavItem {
  href: string;
  label: string;
}

export interface NavBarProps {
  brand: string;
  items: NavItem[];
  onLogout: () => void;
}

export function NavBar({ brand, items, onLogout }: NavBarProps) {
  const pathname = usePathname();

  return (
    <header className="flex items-center justify-between border-b border-[var(--border-default)] bg-[var(--bg-surface)] px-6 py-3.5">
      <div className="flex items-center gap-8">
        <span className="flex items-center gap-2 text-lg font-extrabold text-[var(--forest-800)]">
          <Icon name="mountains" weight="fill" color="var(--clay-600)" />
          {brand}
        </span>
        <nav className="flex items-center gap-5">
          {items.map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`!no-underline py-0.5 text-sm font-medium hover:!no-underline ${
                  active
                    ? "shadow-[inset_0_-2px_0_var(--accent-secondary)] text-[var(--text-primary)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>
      <button
        type="button"
        onClick={onLogout}
        className="text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        Déconnexion
      </button>
    </header>
  );
}
