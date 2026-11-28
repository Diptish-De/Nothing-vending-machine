import { useCallback, useEffect, useRef, useState } from "react";
import { pickRandomCollectible, type Collectible } from "../../data/collectibles";
import { newSerial } from "../../lib/format";

export type Phase = "ready" | "selecting" | "dispensing" | "dropped";

export interface VendResult {
  item: Collectible;
  serial: string;
}

/** One stocked slot. `uid` changes on restock so the new item animates in. */
export interface Slot {
  uid: number;
  item: Collectible;
}

/** The window is four shelves of three slots, like a real snack machine. */
export const ROWS = 4;
export const COLUMNS = 3;
export const SLOT_COUNT = ROWS * COLUMNS;

/**
 * Choreography in ms from the button press; matched to the CSS in machine.css.
 * selecting → the selector scans the slots; dispensing → the chosen item tips off its
 * ledge and falls; dropped → it lands in the tray. The emptied slot restocks a bit later.
 */
const TIMING = { dispense: 720, drop: 1370, reveal: 1880, restock: 3400 } as const;

let nextUid = 0;
// Each slot is an independent weighted draw, so picking a slot uniformly keeps the advertised odds.
const stockSlot = (): Slot => ({ uid: ++nextUid, item: pickRandomCollectible() });

export function useVendingMachine() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [stock, setStockState] = useState<(Slot | null)[]>(() => Array.from({ length: SLOT_COUNT }, stockSlot));
  const stockRef = useRef(stock);
  const [chosen, setChosen] = useState<number | null>(null);
  const [result, setResult] = useState<VendResult | null>(null);
  const [revealOpen, setRevealOpen] = useState(false);
  const timers = useRef<number[]>([]);
  const busy = useRef(false);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  const setStock = useCallback((update: (prev: (Slot | null)[]) => (Slot | null)[]) => {
    stockRef.current = update(stockRef.current);
    setStockState(stockRef.current);
  }, []);

  /** Starts a vend. Returns false if the machine is busy and the press was ignored. */
  const vend = useCallback((): boolean => {
    // A ref (not state) guards re-entry so two presses in the same tick can't both start a vend.
    if (busy.current) return false;
    busy.current = true;
    timers.current.forEach(clearTimeout);
    timers.current = [];

    // Refill anything still empty (e.g. pressed again before the restock timer ran).
    setStock((prev) => prev.map((s) => s ?? stockSlot()));
    const slot = Math.floor(Math.random() * SLOT_COUNT);
    const item = stockRef.current[slot]!.item;
    const serial = newSerial();

    setRevealOpen(false);
    setResult(null);
    setChosen(slot);
    setPhase("selecting");

    const at = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));
    at(TIMING.dispense, () => setPhase("dispensing"));
    at(TIMING.drop, () => {
      setStock((prev) => prev.map((s, i) => (i === slot ? null : s)));
      setChosen(null);
      setResult({ item, serial });
      setPhase("dropped");
      busy.current = false;
    });
    at(TIMING.reveal, () => setRevealOpen(true));
    at(TIMING.restock, () => setStock((prev) => prev.map((s) => s ?? stockSlot())));
    return true;
  }, [setStock]);

  const openReveal = useCallback(() => setRevealOpen(true), []);
  const closeReveal = useCallback(() => setRevealOpen(false), []);

  return { phase, stock, chosen, result, revealOpen, vend, openReveal, closeReveal };
}
