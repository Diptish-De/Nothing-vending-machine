import { Link } from "react-router";
import { GridIcon, MoonIcon, SoundIcon, SunIcon } from "../../components/icons";
import { CATALOG_SIZE } from "../../data/collectibles";
import { useCollection } from "../../state/collection";
import type { TimeOfDay } from "./usePreferences";

interface MachineHudProps {
  onOpenManual: () => void;
  soundOn: boolean;
  onToggleSound: () => void;
  time: TimeOfDay;
  onToggleTime: () => void;
}

/** Floating controls over the street (the machine page has no site header). */
export function MachineHud({ onOpenManual, soundOn, onToggleSound, time, onToggleTime }: MachineHudProps) {
  const { discoveredCount } = useCollection();

  return (
    <>
      <nav className="hud" aria-label="Machine">
        <Link className="hud-pill" to="/collection" aria-label={`Collection: ${discoveredCount} of ${CATALOG_SIZE} discovered`}>
          <GridIcon />
          <span className="hud-pill-label">COLLECTION</span>
          <b>
            {discoveredCount}/{CATALOG_SIZE}
          </b>
        </Link>
        <button type="button" className="hud-round" onClick={onOpenManual} aria-label="Open machine manual">
          ?
        </button>
      </nav>
      <div className="hud-side" role="group" aria-label="Scene settings">
        <button type="button" className="hud-mini" onClick={onToggleSound} aria-pressed={soundOn} aria-label={soundOn ? "Mute sound" : "Turn sound on"}>
          <SoundIcon on={soundOn} />
        </button>
        <button
          type="button"
          className="hud-mini"
          onClick={onToggleTime}
          aria-label={time === "night" ? "Switch to daytime" : "Switch to night"}
          title={time === "night" ? "Daytime" : "Night"}
        >
          {time === "night" ? <SunIcon /> : <MoonIcon />}
        </button>
      </div>
    </>
  );
}
