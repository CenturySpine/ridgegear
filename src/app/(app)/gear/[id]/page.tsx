"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { getGearItem } from "@/lib/gear/repository";
import { GearForm } from "@/components/gear/gear-form";
import type { GearItem } from "@/types/gear";

export default function EditGearPage() {
  const { user } = useAuth();
  const params = useParams<{ id: string }>();
  const [item, setItem] = useState<GearItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    getGearItem(user.uid, params.id)
      .then(setItem)
      .finally(() => setLoading(false));
  }, [user, params.id]);

  if (loading) return <p className="text-sm text-[var(--text-tertiary)]">Chargement...</p>;
  if (!item) return <p className="text-sm text-[var(--text-tertiary)]">Objet introuvable.</p>;

  return (
    <div>
      <h1 className="mb-6 text-lg font-semibold text-[var(--text-primary)]">Modifier {item.name}</h1>
      <GearForm existingItem={item} />
    </div>
  );
}
