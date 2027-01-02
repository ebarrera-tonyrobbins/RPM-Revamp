"use client";

import { useEffect, useLayoutEffect, useRef, type ReactNode } from "react";
import { useKeyboardRoom } from "./use-keyboard-room";

/*
 * A wide dialog that scrolls inside, so the light can reach its top edge. On a phone it rises from the bottom.
 * It behaves like the Dialog in components/ui: Escape or a press beside it closes it, the focus stays inside and goes back after.
 */
const css = `
html:has(.wide-sheet[open]) { overflow: hidden; }
.wide-sheet { animation: settle 0.32s var(--rpm-ease) both; }
.wide-sheet::backdrop { background: rgb(0 0 0 / 0.28); animation: wide-sheet-dim 0.2s ease both; }
.dark .wide-sheet::backdrop { background: rgb(0 0 0 / 0.6); }
@keyframes wide-sheet-dim { from { opacity: 0; } }
@media (width < 48rem) { .wide-sheet { animation-name: sheet; } }
`;

export function Sheet({
  label,
  onClose,
  focus,
  className = "",
  footer,
  children,
}: {
  label: string;
  onClose: () => void;
  /** The id of the field to start in. Without it, nothing is being edited yet. */ focus?: string;
  className?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef(onClose);
  const pressed = useRef(false);
  const first = useRef(focus);
  const room = useKeyboardRoom();
  useEffect(() => {
    close.current = onClose;
  });

  useLayoutEffect(() => {
    const el = dialog.current!;
    const back = document.activeElement as HTMLElement | null;
    el.showModal();
    ((first.current && document.getElementById(first.current)) || el).focus({ preventScroll: true });

    // Escape in an open menu or calendar closes only that
    let inner = false;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      inner = Boolean((e.target as Element).closest('[aria-expanded="true"], :popover-open'));
      window.setTimeout(() => (inner = false));
    };
    const cancel = (e: Event) => {
      if (e.target !== el) return;
      e.preventDefault();
      if (!inner) close.current();
    };
    // The browser can close it by itself, after a second Escape
    const closed = (e: Event) => void (e.target === el && !el.open && close.current());
    el.addEventListener("keydown", key);
    el.addEventListener("cancel", cancel);
    el.addEventListener("close", closed);
    return () => {
      el.removeEventListener("keydown", key);
      el.removeEventListener("cancel", cancel);
      el.removeEventListener("close", closed);
      el.close();
      const home = () => void (back?.isConnected && back.focus({ preventScroll: true }));
      // Something else may have opened on top, like the celebration. Then the focus goes back after that.
      const above = document.querySelector("dialog:modal");
      if (above && !above.contains(back)) above.addEventListener("close", () => window.setTimeout(home), { once: true });
      else home();
    };
  }, []);

  return (
    <dialog
      ref={dialog}
      tabIndex={-1}
      aria-label={label}
      style={room && { height: `calc(${room.height} - 0.75rem)`, top: `calc(${room.top} + 0.75rem)`, bottom: "auto" }}
      onPointerDown={(e) => (pressed.current = e.target === e.currentTarget)}
      onClick={(e) => pressed.current && e.target === e.currentTarget && onClose()}
      className={`wide-sheet fixed inset-x-0 top-auto bottom-0 m-0 h-[calc(100dvh-1.75rem)] max-h-none w-full max-w-none overflow-hidden rounded-t-card border-0 bg-(--aui-surface) p-0 text-ink shadow-float outline-none md:top-0 md:m-auto md:h-fit md:max-h-[min(92dvh,60rem)] md:w-[min(53.75rem,calc(100%-3rem))] md:rounded-card ${className}`}
    >
      <style href="wide-sheet" precedence="default">
        {css}
      </style>
      <div className="flex h-full flex-col md:max-h-[min(92dvh,60rem)]">
        {children}
        {footer && (
          <div data-foot className="flex min-h-17 shrink-0 items-center justify-between gap-4 border-t border-line px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-10 md:py-3">{footer}</div>
        )}
      </div>
    </dialog>
  );
}
