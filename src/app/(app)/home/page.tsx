"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/contexts/auth-context";
import { listGearItems } from "@/lib/gear/repository";
import { listProjects } from "@/lib/projects/repository";
import { Icon } from "@/components/ui/Icon";

export default function HomePage() {
  const { user } = useAuth();
  const [gearCount, setGearCount] = useState(0);
  const [projectCount, setProjectCount] = useState(0);

  useEffect(() => {
    if (!user) return;
    listGearItems(user.uid).then((items) => setGearCount(items.length));
    listProjects(user.uid).then((projects) => setProjectCount(projects.length));
  }, [user]);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-7 flex flex-col gap-3 rounded-lg bg-[var(--forest-800)] px-9 py-10 text-white">
        <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[var(--tracking-wide)] text-[var(--clay-200)] uppercase">
          <Icon name="mountains" weight="fill" size={16} color="var(--clay-300)" />
          Ridgegear
        </span>
        <h1 className="text-3xl leading-tight font-extrabold tracking-[var(--tracking-tight)]">
          Pense ton sac avant de le porter.
          <br />
          Liste. Optimisé. Planifie.
        </h1>
        <p className="max-w-md text-base leading-relaxed text-[var(--cream-100)]">
          Ton matériel d&apos;un côté, tes sorties de l&apos;autre. Compose le sac idéal pour chaque
          aventure et surveille son poids en temps réel.
        </p>
      </div>

      <div className="flex flex-wrap gap-4">
        <HomeCard
          icon="backpack"
          kicker="Mon inventaire"
          title="Matériel"
          description="Tout ton équipement, groupé par catégorie avec son poids."
          cta="Voir mon matériel"
          count={`${gearCount} objets`}
          href="/gear"
          accent="var(--forest-600)"
        />
        <HomeCard
          icon="map-trifold"
          kicker="Mes sorties"
          title="Projets"
          description="Construis la liste à emporter de chaque projet, coche au fur et à mesure."
          cta="Voir mes projets"
          count={`${projectCount} projets`}
          href="/projects"
          accent="var(--clay-600)"
        />
      </div>

      <a
        href="https://planerz.centuryspine.org/about"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-6 block text-center text-sm text-[var(--text-tertiary)] underline"
      >
        À propos
      </a>
    </div>
  );
}

interface HomeCardProps {
  icon: string;
  kicker: string;
  title: string;
  description: string;
  cta: string;
  count: string;
  href: string;
  accent: string;
}

function HomeCard({ icon, kicker, title, description, cta, count, href, accent }: HomeCardProps): ReactNode {
  return (
    <Link
      href={href}
      className="flex min-w-60 flex-1 flex-col gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 !text-inherit !no-underline transition-shadow duration-[var(--duration-base)] hover:!text-inherit hover:!no-underline hover:shadow-[var(--shadow-md)]"
    >
      <span
        className="flex h-11 w-11 items-center justify-center rounded-md"
        style={{ background: accent }}
      >
        <Icon name={icon} size={24} color="#fff" />
      </span>
      <span className="text-xs font-bold tracking-[var(--tracking-wide)] text-[var(--text-tertiary)] uppercase">
        {kicker}
      </span>
      <span className="text-xl font-semibold text-[var(--text-primary)]">{title}</span>
      <span className="text-sm leading-relaxed text-[var(--text-secondary)]">{description}</span>
      <span className="mt-auto flex items-center gap-2 pt-2 text-sm font-semibold text-[var(--text-link)]">
        {cta}
        <Icon name="arrow-right" size={15} />
        <span className="ml-auto font-mono text-xs font-medium text-[var(--text-tertiary)]">
          {count}
        </span>
      </span>
    </Link>
  );
}
