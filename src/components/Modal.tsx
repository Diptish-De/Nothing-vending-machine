import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";
import type { RarityKey } from "../data/collectibles";
import { CloseIcon } from "./icons";

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/** Number of open modals, so nested/overlapping ones don't unlock scrolling early. */
let openModals = 0;

interface ModalProps {
  onClose: () => void;
  /** id of the element that titles the dialog. */
  labelledBy: string;
  className?: string;
  rarity?: RarityKey;
  closeLabel?: string;
  children: ReactNode;
}

/**
 * Accessible dialog: portalled to <body>, closes on Escape or backdrop click,
 * traps Tab focus, locks page scroll, and restores focus to the opener on close.
 * Put `data-autofocus` on the element that should receive focus first.
 */
export function Modal({ onClose, labelledBy, className = "", rarity, closeLabel = "Close", children }: ModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement as HTMLElement | null;
    (dialog.querySelector<HTMLElement>("[data-autofocus]") ?? dialog).focus({ preventScroll: true });

    const root = document.documentElement;
    if (openModals++ === 0) {
      root.style.setProperty("--scrollbar-comp", `${window.innerWidth - root.clientWidth}px`);
      root.classList.add("modal-open");
    }
    return () => {
      if (--openModals === 0) root.classList.remove("modal-open");
      opener?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "Tab") {
        const nodes = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.offsetParent !== null);
        if (nodes.length === 0) return event.preventDefault();
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        const active = document.activeElement;
        if (event.shiftKey && (active === first || active === dialog)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return createPortal(
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div
        ref={dialogRef}
        className={`modal ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        data-rarity={rarity}
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label={closeLabel}>
          <CloseIcon />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}
