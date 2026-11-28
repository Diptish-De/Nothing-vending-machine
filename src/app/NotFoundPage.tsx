import { Link } from "react-router";
import { CollectibleArt } from "../components/CollectibleArt";
import { getCollectible } from "../data/collectibles";

const duck = getCollectible("duck")!;

export function NotFoundPage() {
  return (
    <main className="not-found">
      <title>Nothing here · Nothing Vending</title>
      <div className="not-found-code" aria-label="404">
        <span aria-hidden="true">4</span>
        <CollectibleArt item={duck} decorative />
        <span aria-hidden="true">4</span>
      </div>
      <h1>YOU FOUND NOTHING.</h1>
      <p>This is usually the goal, but not like this. The duck has questions.</p>
      <Link className="btn btn-primary" to="/">
        RETURN TO THE MACHINE <span className="arrow">→</span>
      </Link>
    </main>
  );
}
