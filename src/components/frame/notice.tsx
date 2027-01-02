"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/shared/icon";
import { hush, undo, useStore } from "@/lib/data/store";

const online = (tell: () => void) => {
  window.addEventListener("online", tell);
  window.addEventListener("offline", tell);
  return () => {
    window.removeEventListener("online", tell);
    window.removeEventListener("offline", tell);
  };
};

/** The short message with Undo. An open dialog makes the page behind it unreachable, so it moves into the top one. */
export function Notice() {
  const { notice } = useStore();
  const [place, setPlace] = useState<Element | null>(null);
  const since = useRef({ at: 0, open: 0 });
  useEffect(() => void (since.current.at = Date.now()), [notice]);
  useEffect(() => {
    const find = () => {
      const open = [...document.querySelectorAll("dialog[open]")];
      // A message from before has nothing to say about what opens now
      if (open.length > since.current.open && Date.now() - since.current.at > 600) hush();
      since.current.open = open.length;
      setPlace(open.at(-1) ?? null);
    };
    find();
    const watch = new MutationObserver(find);
    watch.observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
    return () => watch.disconnect();
  }, []);

  // In a sheet it stays above the buttons at the bottom
  // Sizes, not where things are on the screen, since a sheet may still be sliding in
  const foot = notice && place?.querySelector<HTMLElement>("[data-foot]");
  const sheet = place as HTMLElement | null;
  const message = (
    <div role="status" aria-live="polite" style={foot && sheet ? { bottom: window.innerHeight - sheet.offsetTop - sheet.offsetHeight + foot.offsetHeight + 12 } : undefined} className="pointer-events-none fixed inset-x-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[60] flex justify-center md:bottom-8">
      {notice && (
        <div key={notice.text} className="settle pointer-events-auto flex max-w-md min-w-0 items-center gap-1 rounded-full bg-ink py-1 pr-1 pl-4 text-label text-surface shadow-float">
          <span className="min-w-0 py-2 pr-3">{notice.text}</span>
          {notice.undo && (
            <button type="button" onClick={undo} className="press min-h-11 shrink-0 cursor-pointer rounded-full bg-surface/15 px-4 font-medium outline-surface hover:bg-surface/25 md:min-h-9">
              Undo
            </button>
          )}
        </div>
      )}
    </div>
  );
  return place ? createPortal(message, place) : message;
}

/** Calm lines at the top when saving or the connection has a problem */
export function Banners() {
  const { unsaved } = useStore();
  const connected = useSyncExternalStore(online, () => navigator.onLine, () => true);
  const text = unsaved
    ? "This browser isn't saving right now. Keep this page open, and download a copy from Settings to be safe."
    : !connected
      ? "You're offline. Everything still saves on this device."
      : "";
  if (!text) return null;
  return (
    <p role="status" className="flex items-center justify-center gap-2 bg-subtle px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 text-center text-caption">
      <Icon name="help" size={14} />
      {text}
    </p>
  );
}
