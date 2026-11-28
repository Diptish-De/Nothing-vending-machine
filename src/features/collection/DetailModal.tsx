import { CollectibleArt } from "../../components/CollectibleArt";
import { Modal } from "../../components/Modal";
import { RarityBadge } from "../../components/RarityBadge";
import { catalogNumber, RARITY_KEY, type Collectible } from "../../data/collectibles";
import { formatDate, formatSerial } from "../../lib/format";
import type { CollectionEntry } from "../../state/collection";

interface DetailModalProps {
  item: Collectible;
  copies: CollectionEntry[];
  onClose: () => void;
}

export function DetailModal({ item, copies, onClose }: DetailModalProps) {
  const first = copies[0];
  const latest = copies[copies.length - 1];

  return (
    <Modal onClose={onClose} labelledBy="detail-title" className="detail-modal" rarity={RARITY_KEY[item.rarity]}>
      <div className="detail-art">
        <span className="card-number">#{catalogNumber(item.id)}</span>
        <CollectibleArt item={item} />
      </div>

      <div className="detail-copy">
        <RarityBadge rarity={item.rarity} />
        <h2 id="detail-title">{item.name}</h2>
        <p className="detail-quote">“{item.description}”</p>
        <p className="detail-lore">{item.lore}</p>

        {first && latest && (
          <dl className="detail-meta">
            <div>
              <dt>Copies owned</dt>
              <dd>{copies.length}</dd>
            </div>
            <div>
              <dt>First found</dt>
              <dd>{formatDate(first.acquired)}</dd>
            </div>
            <div>
              <dt>Latest ID</dt>
              <dd>{formatSerial(latest.serial)}</dd>
            </div>
          </dl>
        )}

        <button type="button" className="btn" onClick={onClose} data-autofocus>
          BACK TO THE NONSENSE
        </button>
      </div>
    </Modal>
  );
}
