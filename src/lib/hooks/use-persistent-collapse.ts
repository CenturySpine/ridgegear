"use client";

import { useEffect, useState } from "react";

function readCollapsedMap(storageKey: string): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(storageKey);
    return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

/**
 * Persists collapsed/expanded category section state to localStorage (never the DB),
 * keyed by `storageKey`. A category absent from the map is expanded by default.
 *
 * If `storageKey` can change across the lifetime of the calling component (e.g. it
 * embeds a project id), mount that component with `key={storageKey}` so it remounts
 * instead of resyncing state in an effect.
 */
export function usePersistentCollapse(storageKey: string) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>(() => readCollapsedMap(storageKey));

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(collapsed));
    } catch {
      // storage unavailable (private browsing, quota) — collapse state just won't persist
    }
  }, [storageKey, collapsed]);

  function toggle(key: string) {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function isCollapsed(key: string) {
    return !!collapsed[key];
  }

  return { isCollapsed, toggle };
}
