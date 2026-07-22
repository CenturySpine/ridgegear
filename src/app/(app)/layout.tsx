"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";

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
      <div className="flex flex-1 items-center justify-center text-sm text-zinc-500">
        Chargement...
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <header className="flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800 px-6 py-3">
        <div className="flex items-center gap-6">
          <span className="font-semibold">Ridgegear</span>
          <nav className="flex gap-4 text-sm text-zinc-500">
            <a href="/gear" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              Matériel
            </a>
            <a href="/projects" className="hover:text-zinc-900 dark:hover:text-zinc-100">
              Projets
            </a>
          </nav>
        </div>
        <button
          onClick={() => logOut()}
          className="text-sm text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Déconnexion
        </button>
      </header>
      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
