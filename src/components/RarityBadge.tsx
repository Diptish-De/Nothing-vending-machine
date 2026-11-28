import { RARITY_KEY, type Rarity } from "../data/collectibles";

export function RarityBadge({ rarity }: { rarity: Rarity }) {
  return (
    <span className="badge" data-rarity={RARITY_KEY[rarity]}>
      {rarity}
    </span>
  );
}
