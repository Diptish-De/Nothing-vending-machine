import type { CSSProperties } from "react";
import { Link } from "react-router";
import { Modal } from "../../components/Modal";
import { RARITIES } from "../../data/collectibles";

const STEPS = [
  "Press the large red button on the machine.",
  "Wait while the machine makes one carefully choreographed bad decision.",
  "Collect the useless thing from the tray.",
];

export function ManualModal({ onClose }: { onClose: () => void }) {
  return (
    <Modal onClose={onClose} labelledBy="manual-title" className="manual-modal" closeLabel="Close manual">
      <span className="eyebrow">NV-001 OWNER'S MANUAL</span>
      <h2 id="manual-title">
        HOW TO GET
        <br />
        ABSOLUTELY NOTHING.
      </h2>

      <ol className="manual-steps">
        {STEPS.map((step, i) => (
          <li key={step}>
            <b>{String(i + 1).padStart(2, "0")}</b>
            <p>{step}</p>
          </li>
        ))}
      </ol>

      <section className="manual-odds" aria-labelledby="odds-title">
        <h3 id="odds-title" className="label">
          Official odds of disappointment
        </h3>
        {RARITIES.map((r) => (
          <div key={r.id} className="odds-row" data-rarity={r.key}>
            <span className="dot" />
            <span>{r.id}</span>
            <span className="odds-bar">
              <span style={{ "--w": `${r.odds}%` } as CSSProperties} />
            </span>
            <b>{r.odds}%</b>
          </div>
        ))}
      </section>

      <div className="manual-footer">
        <p className="manual-note">
          Coins required: 0. Patience required: roughly two seconds.
          <span className="manual-kbd">
            Shortcut: <kbd>Space</kbd>
          </span>
        </p>
        <Link className="btn" to="/collection">
          OPEN YOUR COLLECTION <span className="arrow">→</span>
        </Link>
      </div>
    </Modal>
  );
}
