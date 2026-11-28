import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { getCollectible, type Collectible } from "../data/collectibles";

/** Kept identical to the original Figma Make build so existing collections survive. */
const STORAGE_KEY = "nothing-vending-collection";

export interface CollectionEntry {
  itemId: string;
  serial: string;
  acquired: number;
}

interface CollectionContextValue {
  /** Every dispensed copy the user kept, oldest first. */
  entries: CollectionEntry[];
  /** Copies grouped by item id (only catalog items). */
  copiesById: Map<string, CollectionEntry[]>;
  /** Number of distinct catalog items owned. */
  discoveredCount: number;
  addItem: (item: Collectible, serial: string) => void;
  hasSerial: (serial: string) => boolean;
}

const CollectionContext = createContext<CollectionContextValue | null>(null);

function isEntry(value: unknown): value is CollectionEntry {
  if (typeof value !== "object" || value === null) return false;
  const v = value as Record<string, unknown>;
  return typeof v.itemId === "string" && typeof v.serial === "string" && typeof v.acquired === "number";
}

function loadEntries(): CollectionEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(parsed) ? parsed.filter(isEntry) : [];
  } catch {
    return [];
  }
}

export function CollectionProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<CollectionEntry[]>(loadEntries);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Storage can be full or disabled (private mode); the session still works in memory.
    }
  }, [entries]);

  const addItem = useCallback((item: Collectible, serial: string) => {
    setEntries((prev) =>
      prev.some((e) => e.serial === serial) ? prev : [...prev, { itemId: item.id, serial, acquired: Date.now() }],
    );
  }, []);

  const value = useMemo<CollectionContextValue>(() => {
    const copiesById = new Map<string, CollectionEntry[]>();
    for (const entry of entries) {
      if (!getCollectible(entry.itemId)) continue;
      const list = copiesById.get(entry.itemId);
      if (list) list.push(entry);
      else copiesById.set(entry.itemId, [entry]);
    }
    const serials = new Set(entries.map((e) => e.serial));
    return {
      entries,
      copiesById,
      discoveredCount: copiesById.size,
      addItem,
      hasSerial: (serial) => serials.has(serial),
    };
  }, [entries, addItem]);

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection(): CollectionContextValue {
  const ctx = useContext(CollectionContext);
  if (!ctx) throw new Error("useCollection must be used inside <CollectionProvider>");
  return ctx;
}
