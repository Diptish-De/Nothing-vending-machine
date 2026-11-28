import { useEffect, useRef, useState, type CSSProperties } from "react";
import { CollectibleArt } from "../../components/CollectibleArt";
import type { Collectible } from "../../data/collectibles";
import { COLUMNS, ROWS, type Phase, type Slot } from "./useVendingMachine";

const slotNumber = (i: number) => String(i + 1).padStart(2, "0");

function status(phase: Phase, chosen: number | null): string {
  switch (phase) {
    case "selecting":
      return "CHOOSING SOMETHING USELESS...";
    case "dispensing":
      return `DISPENSING SLOT ${chosen === null ? "--" : slotNumber(chosen)}. STAND BACK.`;
    case "dropped":
      return "DISPENSE COMPLETE. CHECK THE TRAY.";
    default:
      return "PRESS THE RED BUTTON.";
  }
}

/** What the little LCD on the control panel shows: [label, value]. */
function lcd(phase: Phase, chosen: number | null): [string, string] {
  if (phase === "selecting") return ["SLOT", "··"];
  if (phase === "dispensing") return ["SLOT", chosen === null ? "--" : slotNumber(chosen)];
  if (phase === "dropped") return ["ENJOY", "0.00"];
  return ["PRICE", "0.00"];
}

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "OK"];

/** The keypad is decorative. The display makes sure you know. */
const KEYPAD_QUIPS = [
  "KEYPAD IS DECORATIVE.",
  "THE MACHINE CHOOSES. NOT YOU.",
  "NICE TRY.",
  "PLEASE PRESS THE RED ONE.",
  "ERROR 404: CHOICE NOT FOUND.",
  "THAT DID NOTHING. VERY ON BRAND.",
];

/** The wire spiral each item sits in: the top half passes behind the item, the bottom half in front. */
function Coil({ part }: { part: "back" | "front" }) {
  const d = part === "back" ? "M5 27A25 21 0 0 1 55 27" : "M5 27A25 21 0 0 0 55 27";
  return (
    <svg className={`coil coil-${part}`} viewBox="0 0 60 50" aria-hidden="true">
      <path d={d} className="coil-outline" />
      <path d={d} className="coil-wire" />
    </svg>
  );
}

interface VendingMachineProps {
  phase: Phase;
  stock: (Slot | null)[];
  /** Slot being dispensed (during selecting/dispensing). */
  chosen: number | null;
  /** The item sitting in the tray (shown once it has dropped). */
  trayItem: Collectible | null;
  onVend: () => void;
  onOpenTray: () => void;
  /** Called on every keypad press (for the beep). */
  onKey?: () => void;
}

export function VendingMachine({ phase, stock, chosen, trayItem, onVend, onOpenTray, onKey }: VendingMachineProps) {
  const busy = phase === "selecting" || phase === "dispensing";
  const [quip, setQuip] = useState<string | null>(null);
  const quipIndex = useRef(0);
  const quipTimer = useRef<number | undefined>(undefined);
  const [lcdLabel, lcdValue] = lcd(phase, chosen);

  useEffect(() => () => window.clearTimeout(quipTimer.current), []);

  const pressKey = (key: string) => {
    onKey?.();
    if (busy) return;
    const text =
      key === "OK" ? "OK. NOTHING HAPPENED." : key === "C" ? "CLEARED. IT WAS ALREADY EMPTY." : KEYPAD_QUIPS[quipIndex.current++ % KEYPAD_QUIPS.length];
    setQuip(text);
    window.clearTimeout(quipTimer.current);
    quipTimer.current = window.setTimeout(() => setQuip(null), 1800);
  };

  const rows = Array.from({ length: ROWS }, (_, r) => stock.slice(r * COLUMNS, r * COLUMNS + COLUMNS));

  return (
    <div className="machine-frame">
      <div className="machine-wrap" data-phase={phase}>
        {/* On the pavement: sun shadow (day), light spill (night), contact shadow under the feet. */}
        <div className="machine-ground" aria-hidden="true">
          <span className="machine-cast" />
          <span className="machine-spill" />
          <span className="machine-contact" />
        </div>

        <div className="machine-feet" aria-hidden="true">
          <i />
          <i />
        </div>

        <div className="machine">
          <header className="machine-header" aria-hidden="true">
            <span className="header-logo">
              <b>NOTHING</b> VENDING
            </span>
            <span className="header-meta">
              <i className="status-light" />
              NV-001
            </span>
          </header>

          <div className="machine-body">
            <div className="machine-glass" aria-hidden="true">
              {rows.map((row, r) => (
                <div key={r} className="shelf">
                  {row.map((slot, c) => {
                    const i = r * COLUMNS + c;
                    return (
                      <div
                        key={i}
                        className={`slot${chosen === i ? " is-chosen" : ""}${slot ? "" : " is-empty"}`}
                        style={{ "--i": i, "--row": r } as CSSProperties}
                      >
                        <Coil part="back" />
                        {slot && <CollectibleArt key={slot.uid} item={slot.item} decorative />}
                        <Coil part="front" />
                        <span className="slot-label">{slotNumber(i)}</span>
                      </div>
                    );
                  })}
                </div>
              ))}
              <div className="glass-shine" />
              <div className="glass-shine is-thin" />
              <span className="sticker sticker-useful">
                0%
                <br />
                USEFUL
              </span>
            </div>

            <div className="control-panel">
              <div className="panel-lcd" aria-hidden="true">
                <span>{lcdLabel}</span>
                <b>{lcdValue}</b>
              </div>
              <div className="panel-coin" aria-hidden="true">
                <span className="coin-slot" />
                <small>
                  INSERT
                  <br />
                  IMAGINATION
                </small>
              </div>
              <div className="keypad" role="group" aria-label="Keypad (decorative)">
                {KEYS.map((k) => (
                  <button key={k} type="button" tabIndex={-1} onClick={() => pressKey(k)}>
                    {k}
                  </button>
                ))}
              </div>
              <button type="button" className="machine-button" onClick={onVend} disabled={busy} aria-label="Dispense a collectible">
                <span>PRESS</span>
              </button>
              <div className="coin-return" aria-hidden="true">
                <span />
                COIN RETURN
              </div>
            </div>
          </div>

          <div className={`machine-display${quip ? " is-quip" : ""}`} role="status" aria-live="polite">
            <span>{quip ?? status(phase, chosen)}</span>
          </div>

          <div className="tray">
            <span className="tray-label">PUSH</span>
            {trayItem && phase === "dropped" ? (
              <button type="button" className="tray-hole" onClick={onOpenTray} aria-label={`Look at your ${trayItem.name} again`}>
                <CollectibleArt item={trayItem} className="tray-item" decorative />
                <span className="tray-flap" />
              </button>
            ) : (
              <div className="tray-hole">
                <span className="tray-flap" />
              </div>
            )}
          </div>

          <div className="kick-plate" aria-hidden="true">
            <span className="vents" />
            <small>STOCK: QUESTIONABLE · NO REFUNDS (IT WAS FREE)</small>
          </div>

          <span className="sticker sticker-free" aria-hidden="true">
            FREE
            <br />
            FOREVER!
          </span>
        </div>
      </div>
    </div>
  );
}
