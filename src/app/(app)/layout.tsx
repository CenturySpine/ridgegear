"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { NavBar } from "@/components/ui/NavBar";

const NAV_ITEMS = [
  { href: "/gear", label: "Matériel" },
  { href: "/projects", label: "Projets" },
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
