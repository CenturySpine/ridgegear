"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { NavBar } from "@/components/ui/NavBar";

const NAV_ITEMS = [
  { href: "/home", label: "Accueil", icon: "house" },
  { href: "/gear", label: "Matériel", icon: "backpack" },
  { href: "/projects", label: "Projets", icon: "map-trifold" },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logOut } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-[var(--text-tertiary)]">
        Chargement...
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <NavBar brand="Ridgegear" items={NAV_ITEMS} onLogout={() => logOut()} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
