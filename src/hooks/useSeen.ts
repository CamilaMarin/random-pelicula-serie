import { useEffect, useState } from "react";
import type { SeenEntry } from "../lib/types";

const STORAGE_KEY = "random-pelicula-vistas";

function keyOf(entry: SeenEntry) {
  return `${entry.mediaType}-${entry.id}`;
}

export function useSeen() {
  const [seen, setSeen] = useState<SeenEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SeenEntry[]) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seen));
  }, [seen]);

  function isSeen(entry: SeenEntry) {
    return seen.some((s) => keyOf(s) === keyOf(entry));
  }

  function markSeen(entry: SeenEntry) {
    setSeen((prev) => (isSeen(entry) ? prev : [...prev, entry]));
  }

  function unmarkSeen(entry: SeenEntry) {
    setSeen((prev) => prev.filter((s) => keyOf(s) !== keyOf(entry)));
  }

  return { seen, isSeen, markSeen, unmarkSeen };
}
