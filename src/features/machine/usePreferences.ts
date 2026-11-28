import { useCallback, useState } from "react";
import { isSoundEnabled, setSoundEnabled } from "../../lib/sfx";

export type TimeOfDay = "day" | "night";

/** Night between 19:00 and 06:00 on the viewer's own clock. */
function currentTimeOfDay(): TimeOfDay {
  const hour = new Date().getHours();
  return hour >= 19 || hour < 6 ? "night" : "day";
}

/** The street follows the local time until the viewer flips it. */
export function useTimeOfDay() {
  const [time, setTime] = useState<TimeOfDay>(currentTimeOfDay);
  const toggle = useCallback(() => setTime((t) => (t === "day" ? "night" : "day")), []);
  return { time, toggle };
}

export function useSound() {
  const [on, setOn] = useState(isSoundEnabled);
  const toggle = useCallback(() => {
    setOn((prev) => {
      setSoundEnabled(!prev);
      return !prev;
    });
  }, []);
  return { on, toggle };
}
