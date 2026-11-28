import { useState } from "react";
import { Link } from "react-router";
import { CATALOG_SIZE, COLLECTIBLES, getCollectible, RARITIES, type Rarity } from "../../data/collectibles";
import { useCollection } from "../../state/collection";
import { CollectibleCard } from "./CollectibleCard";
import { DetailModal } from "./DetailModal";

type Filter = "ALL" | Rarity;

function progressQuip(found: number): string {
  if (found === 0) return "Emptier than your bank account after a food delivery order.";
  if (found === CATALOG_SIZE) return "You have collected everything. Please go outside.";
  const ratio = found / CATALOG_SIZE;
  if (ratio < 0.25) return "A modest pile of nothing. A promising start.";
  if (ratio < 0.5) return "Questionable dedication detected.";
  if (ratio < 0.75) return "Concerning levels of commitment.";
  return "So close to owning all of nothing.";
}

export function CollectionPage() {
  const { entries, copiesById, discoveredCount } = useCollection();
  const [filter, setFilter] = useState<Filter>("ALL");
  const [openId, setOpenId] = useState<string | null>(null);

  const visible = filter === "ALL" ? COLLECTIBLES : COLLECTIBLES.filter((c) => c.rarity === filter);
  const tierStats = RARITIES.map((r) => {
    const items = COLLECTIBLES.filter((c) => c.rarity === r.id);
    return { ...r, total: items.length, found: items.filter((c) => copiesById.has(c.id)).length };
  });
  const percent = Math.round((discoveredCount / CATALOG_SIZE) * 100);
  const openItem = openId ? getCollectible(openId) : undefined;

  return (
    <main className="collection-page">
      <title>The Collection · Nothing Vending</title>

      <section className="collection-hero">
        <div className="collection-hero-copy">
          <span className="eyebrow">YOUR PERSONAL MUSEUM OF WHY</span>
          <h1>
            THE
            <br />
            COLLECTION<em>.</em>
          </h1>
          <p>Every useless thing you have pried out of the machine, catalogued with unnecessary care.</p>
        </div>

        <aside className="stats-card" aria-label="Collection progress">
          <div className="stats-top">
            <strong>{discoveredCount}</strong>
            <span>/{CATALOG_SIZE}</span>
            <span className="label stats-percent">{percent}%</span>
          </div>
          <span className="label">Useless things discovered</span>
          <div
            className="progress"
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={CATALOG_SIZE}
            aria-valuenow={discoveredCount}
            aria-label="Discovered"
          >
            <span style={{ width: `${percent}%` }} />
          </div>
          <p className="stats-quip">{progressQuip(discoveredCount)}</p>
          <ul className="stats-tiers">
            {tierStats.map((t) => (
              <li key={t.id} data-rarity={t.key}>
                <span className="dot" />
                {t.id}
                <b>
                  {t.found}/{t.total}
                </b>
              </li>
            ))}
          </ul>
          <span className="label stats-dispensed">
            {entries.length} {entries.length === 1 ? "copy" : "copies"} kept in total
          </span>
        </aside>
      </section>

      <div className="collection-toolbar">
        <div className="filter-chips" role="group" aria-label="Filter by rarity">
          <button type="button" className="chip" aria-pressed={filter === "ALL"} onClick={() => setFilter("ALL")}>
            ALL <span className="chip-count">{discoveredCount}/{CATALOG_SIZE}</span>
          </button>
          {tierStats.map((t) => (
            <button key={t.id} type="button" className="chip" data-rarity={t.key} aria-pressed={filter === t.id} onClick={() => setFilter(t.id)}>
              <span className="dot" />
              {t.id} <span className="chip-count">{t.found}/{t.total}</span>
            </button>
          ))}
        </div>
      </div>

      {entries.length === 0 && (
        <div className="empty-state">
          <span className="empty-badge" aria-hidden="true">
            0
          </span>
          <div>
            <h2>YOUR SHELVES ARE EMBARRASSINGLY EMPTY.</h2>
            <p>The machine is standing by. It has nothing for you, and it's free.</p>
          </div>
          <Link className="btn btn-primary" to="/">
            GO PRESS THE BUTTON <span className="arrow">→</span>
          </Link>
        </div>
      )}

      <ul className="collection-grid">
        {visible.map((item) => (
          <li key={item.id}>
            <CollectibleCard item={item} copies={copiesById.get(item.id) ?? []} onOpen={() => setOpenId(item.id)} />
          </li>
        ))}
      </ul>

      {openItem && <DetailModal item={openItem} copies={copiesById.get(openItem.id) ?? []} onClose={() => setOpenId(null)} />}
    </main>
  );
}
