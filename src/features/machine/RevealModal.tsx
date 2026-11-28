import { useRef, useState, type CSSProperties } from "react";
import { flushSync } from "react-dom";
import { CollectibleArt } from "../../components/CollectibleArt";
import { ArrowLeftIcon } from "../../components/icons";
import { Modal } from "../../components/Modal";
import { RarityBadge } from "../../components/RarityBadge";
import { useToast } from "../../components/Toast";
import { RARITY_KEY, type Collectible } from "../../data/collectibles";
import { formatSerial } from "../../lib/format";
import { buildShareText, canNativeShare, copyToClipboard, nativeShare } from "../../lib/share";
import { useCollection } from "../../state/collection";

const CONFETTI_COLORS = ["var(--red)", "var(--yellow)", "var(--mint)", "var(--lavender)", "var(--cream)"];

/** Deterministic burst: pieces evenly spread around a circle with varied reach and spin. */
const CONFETTI = Array.from({ length: 18 }, (_, i) => {
  const angle = (i / 18) * Math.PI * 2;
  const reach = 130 + (i % 3) * 28;
  return {
    "--x": `${Math.round(Math.cos(angle) * reach)}px`,
    "--y": `${Math.round(Math.sin(angle) * reach * 0.8)}px`,
    "--r": `${(i % 2 ? 1 : -1) * (180 + i * 23)}deg`,
    "--d": `${(i % 4) * 40}ms`,
    "--c": CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  } as CSSProperties;
});

interface RevealModalProps {
  item: Collectible;
  serial: string;
  onClose: () => void;
  onVendAgain: () => void;
}

export function RevealModal({ item, serial, onClose, onVendAgain }: RevealModalProps) {
  const { addItem, hasSerial, copiesById } = useCollection();
  const notify = useToast();
  const [view, setView] = useState<"reveal" | "share">("reveal");
  const shareButtonRef = useRef<HTMLButtonElement>(null);
  // Snapshot on open, so the tag doesn't flip to "owned" the moment it's added.
  const [isNew] = useState(() => !(copiesById.get(item.id) ?? []).some((e) => e.serial !== serial));
  const added = hasSerial(serial);
  const rarity = RARITY_KEY[item.rarity];
  const celebrate = rarity === "rare" || rarity === "absurd";

  const add = () => {
    addItem(item, serial);
    notify(isNew ? `${item.name} joined your collection` : "Another copy, filed away");
  };

  return (
    <Modal onClose={onClose} labelledBy="reveal-title" className={`reveal-modal is-${view}`} rarity={rarity}>
      {view === "reveal" ? (
        <>
          <header className="reveal-band">
            <span className="label">Congratulations! You received:</span>
            <span className={`reveal-tag${isNew ? " is-new" : ""}`}>{isNew ? "NEW!" : "DUPLICATE"}</span>
          </header>

          <div className="reveal-body">
            <div className="reveal-stage">
              <div className="reveal-rays" aria-hidden="true" />
              {celebrate && (
                <div className="confetti" aria-hidden="true">
                  {CONFETTI.map((style, i) => (
                    <i key={i} style={style} />
                  ))}
                </div>
              )}
              <CollectibleArt item={item} className="reveal-art" />
            </div>

            <RarityBadge rarity={item.rarity} />
            <h2 id="reveal-title" className="reveal-name">
              {item.name}
            </h2>
            <p className="reveal-quote">“{item.description}”</p>
            <p className="ticket">
              <span>Collectible ID</span>
              <b>{formatSerial(serial)}</b>
            </p>

            <div className="reveal-actions">
              <button type="button" className={`btn ${added ? "btn-done" : "btn-accent"}`} onClick={add} disabled={added} data-autofocus>
                {added ? "IN YOUR COLLECTION ✓" : "ADD TO COLLECTION"}
              </button>
              <button type="button" className="btn" onClick={() => setView("share")} ref={shareButtonRef}>
                SHARE THIS NONSENSE
              </button>
              <button type="button" className="btn btn-ghost" onClick={onVendAgain}>
                GET ANOTHER <span className="arrow">→</span>
              </button>
            </div>
          </div>
        </>
      ) : (
        <ShareView
          item={item}
          serial={serial}
          onBack={() => {
            // Render the reveal view synchronously so focus can return to the button that opened sharing.
            flushSync(() => setView("reveal"));
            shareButtonRef.current?.focus();
          }}
        />
      )}
    </Modal>
  );
}

function ShareView({ item, serial, onBack }: { item: Collectible; serial: string; onBack: () => void }) {
  const notify = useToast();
  const text = buildShareText(item, serial);
  const nativeAvailable = canNativeShare();

  const copy = async () => notify((await copyToClipboard(text)) ? "Share text copied" : "Couldn't reach your clipboard");
  const share = async () => {
    const outcome = await nativeShare(text);
    if (outcome === "failed") await copy();
  };

  return (
    <div className="share-view">
      <button type="button" className="btn btn-ghost share-back" onClick={onBack} autoFocus>
        <ArrowLeftIcon /> BACK
      </button>

      <h2 id="reveal-title" className="sr-only">
        Share {item.name}
      </h2>

      <figure className="share-card" data-rarity={RARITY_KEY[item.rarity]}>
        <div className="share-card-top">
          <span className="share-brand">
            NOTHING
            <b>VENDING™</b>
          </span>
          <span className="share-kicker">I SPENT NOTHING AND GOT THIS.</span>
        </div>
        <div className="share-card-art">
          <CollectibleArt item={item} decorative />
        </div>
        <RarityBadge rarity={item.rarity} />
        <figcaption>
          <strong>{item.name}</strong>
          <span>“{item.description}”</span>
        </figcaption>
        <div className="share-card-foot">
          <span>{formatSerial(serial)}</span>
          <b>DISPENSED BY AMIGOS.</b>
        </div>
      </figure>

      <div className="share-actions">
        {nativeAvailable && (
          <button type="button" className="btn btn-primary" onClick={share}>
            SHARE
          </button>
        )}
        <button type="button" className={`btn ${nativeAvailable ? "" : "btn-primary"}`} onClick={copy}>
          COPY SHARE TEXT
        </button>
      </div>
    </div>
  );
}
