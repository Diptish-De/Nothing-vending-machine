import { useCallback, useEffect, useState } from "react";
import { sfx } from "../../lib/sfx";
import { ArcadeScene } from "./ArcadeScene";
import { MachineHud } from "./MachineHud";
import { ManualModal } from "./ManualModal";
import { RevealModal } from "./RevealModal";
import { useSound, useTimeOfDay } from "./usePreferences";
import { useVendingMachine } from "./useVendingMachine";
import { VendingMachine } from "./VendingMachine";

export function MachinePage() {
  const { phase, stock, chosen, result, revealOpen, vend, openReveal, closeReveal } = useVendingMachine();
  const [manualOpen, setManualOpen] = useState(false);
  const sound = useSound();
  const { time, toggle: toggleTime } = useTimeOfDay();

  const press = useCallback(() => {
    if (vend()) sfx.press();
  }, [vend]);

  // Machine noises follow the choreography.
  useEffect(() => {
    if (phase === "selecting") sfx.select();
    else if (phase === "dispensing") sfx.dispense();
    else if (phase === "dropped") sfx.thunk();
  }, [phase]);

  useEffect(() => {
    if (revealOpen && result) sfx.reveal(result.item.rarity);
  }, [revealOpen, result]);

  // Space bar presses the button, unless a dialog is open or a control has focus
  // (a focused button already handles Space natively).
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.code !== "Space" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
      if (document.documentElement.classList.contains("modal-open")) return;
      if ((event.target as HTMLElement).closest("button, a, input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      press();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [press]);

  return (
    <>
      <title>Nothing Vending: the free machine for useless things</title>
      <ArcadeScene time={time}>
        <MachineHud
          onOpenManual={() => setManualOpen(true)}
          soundOn={sound.on}
          onToggleSound={sound.toggle}
          time={time}
          onToggleTime={toggleTime}
        />
        <div className="scene-stage">
          <h1 className="sr-only">Nothing Vending machine</h1>
          <VendingMachine
            phase={phase}
            stock={stock}
            chosen={chosen}
            trayItem={result?.item ?? null}
            onVend={press}
            onOpenTray={openReveal}
            onKey={sfx.beep}
          />
        </div>
        <p className="kbd-hint">
          PRESS <kbd>SPACE</kbd> TO VEND
        </p>
      </ArcadeScene>

      {manualOpen && <ManualModal onClose={() => setManualOpen(false)} />}
      {revealOpen && result && (
        <RevealModal key={result.serial} item={result.item} serial={result.serial} onClose={closeReveal} onVendAgain={press} />
      )}
    </>
  );
}
