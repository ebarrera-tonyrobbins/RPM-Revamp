"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Icon } from "@/components/shared/icon";
import { getData, hush, undo, useStore } from "@/lib/data/store";
import { giveFile } from "@/lib/give-file";
import { today } from "@/lib/dates";

const online = (tell: () => void) => {
  window.addEventListener("online", tell);
  window.addEventListener("offline", tell);
  return () => {
    window.removeEventListener("online", tell);
    window.removeEventListener("offline", tell);
  };
};

/** Everything on this page as a file, while the browser isn't keeping it */
const saveCopy = () => giveFile({ name: `rpm-copy-${today()}.json`, text: JSON.stringify(getData()) });

/**
 * Says the message to a screen reader. It only hears words that arrive in a place that was already there,
 * so the place comes first, in the sheet on top or on the page, and the words a moment later.
 */
function Spoken({ text }: { text: string }) {
  const [said, setSaid] = useState("");
  useEffect(() => {
    const clear = window.setTimeout(() => setSaid(""));
    const fill = window.setTimeout(() => setSaid(text), 200);
    return () => {
      window.clearTimeout(clear);
      window.clearTimeout(fill);
    };
  }, [text]);
  return (
    <p role="status" aria-live="polite" className="sr-only">
      {said}
    </p>
  );
}

/** The short message with Undo. An open dialog makes the page behind it unreachable, so it moves into the top one. */
export function Notice() {
  const { notice, unsaved } = useStore();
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
  const foot = (notice || unsaved) && place?.querySelector<HTMLElement>("[data-foot]");
  const sheet = place as HTMLElement | null;
  const pill = "settle pointer-events-auto flex max-w-md min-w-0 items-center gap-1 rounded-full bg-ink py-1 pr-1 pl-4 text-label text-surface shadow-float";
  const press = "press min-h-11 shrink-0 cursor-pointer rounded-full bg-surface/15 px-4 font-medium outline-surface hover:bg-surface/25 md:min-h-9";
  // The line at the top of the page is out of reach behind a sheet, so a sheet says it too
  const warn = unsaved && place;
  const message = (
    <>
      <div style={foot && sheet ? { bottom: window.innerHeight - sheet.offsetTop - sheet.offsetHeight + foot.offsetHeight + 12 } : undefined} className="pointer-events-none fixed inset-x-4 bottom-[calc(5.75rem+env(safe-area-inset-bottom))] z-[60] flex flex-col items-center gap-2 md:bottom-8">
        {warn && (
          <div className={pill}>
            <span className="min-w-0 py-2 pr-3">This browser isn&apos;t saving right now.</span>
            <button type="button" onClick={saveCopy} className={press}>
              Download a copy
            </button>
          </div>
        )}
        {notice && (
          <div key={notice.text} className={pill}>
            <span className="min-w-0 py-2 pr-3">{notice.text}</span>
            {notice.undo && (
              <button type="button" onClick={undo} className={press}>
                Undo
              </button>
            )}
          </div>
        )}
      </div>
      <Spoken text={[warn && "This browser isn't saving right now.", notice?.text].filter(Boolean).join(" ")} />
    </>
  );
  return place ? createPortal(message, place) : message;
}

/** Calm lines at the top when saving or the connection has a problem */
export function Banners() {
  const { unsaved, blocked } = useStore();
  const connected = useSyncExternalStore(online, () => navigator.onLine, () => true);
  const text = blocked
    ? "This browser doesn't let RPM save. You can use everything, but it's gone once you close this page."
    : unsaved
      ? "This browser isn't saving right now. Keep this page open."
      : !connected
        ? "You're offline. Everything still saves on this device."
        : "";
  if (!text) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-2 bg-subtle px-4 pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 text-center text-caption">
      <p role="status" className="flex items-center gap-2 text-pretty">
        <Icon name="help" size={14} />
        {text}
      </p>
      {(blocked || unsaved) && (
        <button type="button" onClick={saveCopy} className="min-h-9 cursor-pointer px-1 font-medium underline underline-offset-2">
          Download a copy
        </button>
      )}
    </div>
  );
}
