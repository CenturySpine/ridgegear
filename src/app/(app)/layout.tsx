"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { doc, getDoc } from "firebase/firestore";
import { useAuth } from "@/contexts/auth-context";
import { db } from "@/lib/firebase/client";
import { NavBar } from "@/components/ui/NavBar";

const NAV_ITEMS = [
  { href: "/home", label: "Accueil", icon: "tent" },
  { href: "/gear", label: "Matériel", icon: "backpack" },
  { href: "/projects", label: "Projets", icon: "map-trifold" },
];

const ADMIN_NAV_ITEM = { href: "/admin/oauth-clients", label: "Admin", icon: "shield-check" };

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logOut } = useAuth();
  const router = useRouter();
  const [isOwner, setIsOwner] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) {
      setIsOwner(false);
      return;
    }
    getDoc(doc(db, "users", user.uid)).then((snap) => {
      setIsOwner(snap.exists() && snap.data().isApplicationOwner === true);
    });
  }, [user]);

  const navItems = isOwner ? [...NAV_ITEMS, ADMIN_NAV_ITEM] : NAV_ITEMS;

  if (loading || !user) {
    return (
      <div className="flex flex-1 items-center justify-center text-sm text-[var(--text-tertiary)]">
        Chargement...
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <NavBar brand="Ridgegear" items={navItems} onLogout={() => logOut()} />
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
