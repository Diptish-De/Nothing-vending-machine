import { Link } from "react-router";

export function SiteFooter() {
  return (
    <footer className="site-footer" id="amigos">
      <div className="footer-brand">
        <strong>AMIGOS.</strong>
        <span>WRITE. TEST. FIX.</span>
      </div>
      <p>
        Seven friends building apps nobody asked for.
        <small>No useful objects were created in the making of this website.</small>
      </p>
      <Link className="btn btn-outline-light" to="/">
        PRESS SOMETHING <span className="arrow">→</span>
      </Link>
    </footer>
  );
}
