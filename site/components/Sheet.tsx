"use client";

import { useEffect, useRef } from "react";

// Accessible panel built on the native <dialog>: focus is trapped while open,
// Escape closes it, and focus returns to whatever opened it.
// side="right" is a right-hand panel on desktop and a bottom sheet on phones.

export function Sheet({
  open,
  onClose,
  label,
  side = "right",
  tone = "ivory",
  children,
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  side?: "right" | "left" | "center";
  tone?: "ivory" | "green";
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && d.open) {
      d.close();
    }
    if (!open) document.documentElement.style.overflow = "";
  }, [open]);

  useEffect(() => () => {
    document.documentElement.style.overflow = "";
  }, []);

  return (
    <dialog
      ref={ref}
      className={`sheet sheet-${side} sheet-${tone}`}
      aria-label={label}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="sheet-inner" tabIndex={-1} autoFocus>
        <button className="sheet-close" onClick={onClose} aria-label={`Close ${label}`}>
          <Icon name="close" />
        </button>
        {children}
      </div>
    </dialog>
  );
}

export function Icon({ name, size = 20 }: { name: "close" | "bag" | "search" | "user" | "map" | "menu" | "arrow" | "plus" | "minus"; size?: number }) {
  const common = { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.4, "aria-hidden": true } as const;
  switch (name) {
    case "close":
      return <svg {...common}><path d="M5 5l14 14M19 5L5 19" /></svg>;
    case "bag":
      return <svg {...common}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6a3 3 0 016 0v2" /></svg>;
    case "search":
      return <svg {...common}><circle cx="11" cy="11" r="6" /><path d="M16 16l4 4" /></svg>;
    case "user":
      return <svg {...common}><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1.5-4 4-5.5 7-5.5s5.5 1.5 7 5.5" /></svg>;
    case "map":
      return <svg {...common}><path d="M3 5h18v14H3z" /><path d="M10 5v6H3M14 19v-8h7M10 11h4" /></svg>;
    case "menu":
      return <svg {...common}><path d="M4 8h16M4 16h16" /></svg>;
    case "arrow":
      return <svg {...common}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
    case "plus":
      return <svg {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "minus":
      return <svg {...common}><path d="M5 12h14" /></svg>;
  }
}
