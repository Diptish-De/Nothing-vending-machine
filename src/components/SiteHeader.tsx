import { useEffect, useState } from "react";
import { Link, NavLink } from "react-router";
import { useCollection } from "../state/collection";

export function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { discoveredCount } = useCollection();
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="Nothing Vending home" onClick={closeMenu}>
        <span>NOTHING</span> VENDING<sup>™</sup>
      </Link>
      <button
        type="button"
        className="menu-button"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-expanded={menuOpen}
        aria-controls="site-nav"
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
      >
        <span />
        <span />
        <span />
      </button>
      <nav id="site-nav" className={`site-nav${menuOpen ? " open" : ""}`} aria-label="Main">
        <NavLink to="/" end onClick={closeMenu}>
          THE MACHINE
        </NavLink>
        <NavLink to="/collection" onClick={closeMenu}>
          COLLECTION <b className="nav-count">{discoveredCount}</b>
        </NavLink>
      </nav>
    </header>
  );
}
