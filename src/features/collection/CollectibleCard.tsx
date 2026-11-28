import { CollectibleArt } from "../../components/CollectibleArt";
import { RarityBadge } from "../../components/RarityBadge";
import { catalogNumber, RARITY_KEY, type Collectible } from "../../data/collectibles";
import { formatSerial } from "../../lib/format";
import type { CollectionEntry } from "../../state/collection";

interface CollectibleCardProps {
  item: Collectible;
  copies: CollectionEntry[];
  onOpen: () => void;
}

export function CollectibleCard({ item, copies, onOpen }: CollectibleCardProps) {
  const number = catalogNumber(item.id);

  if (copies.length === 0) {
    return (
      <div className="card is-locked" aria-label={`Number ${number}: not discovered yet`} role="img">
        <span className="card-art">
          <span className="card-number">#{number}</span>
          <CollectibleArt item={item} silhouette />
          <span className="card-lock">?</span>
        </span>
        <span className="card-body">
          <span className="badge badge-muted">UNDISCOVERED</span>
          <span className="card-name">???</span>
          <span className="card-serial">NV-?????</span>
        </span>
      </div>
    );
  }

  const latest = copies[copies.length - 1];
  return (
    <button
      type="button"
      className="card"
      data-rarity={RARITY_KEY[item.rarity]}
      onClick={onOpen}
      aria-label={`${item.name}, ${item.rarity.toLowerCase()}, ${copies.length} owned`}
    >
      <span className="card-art">
        <span className="card-number">#{number}</span>
        {copies.length > 1 && <span className="card-copies">×{copies.length}</span>}
        <CollectibleArt item={item} decorative />
      </span>
      <span className="card-body">
        <RarityBadge rarity={item.rarity} />
        <span className="card-name">{item.name}</span>
        <span className="card-serial">{formatSerial(latest.serial)}</span>
      </span>
    </button>
  );
}
