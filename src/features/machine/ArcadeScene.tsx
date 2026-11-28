import type { ReactNode } from "react";
import type { TimeOfDay } from "./usePreferences";
import { StreetScene } from "./StreetScene";

/** Full-screen street. Children (HUD, machine, hints) are layered on top of the illustration. */
export function ArcadeScene({ time, children }: { time: TimeOfDay; children: ReactNode }) {
  return (
    <main className="arcade-scene" data-time={time}>
      <StreetScene night={time === "night"} />
      {children}
    </main>
  );
}
