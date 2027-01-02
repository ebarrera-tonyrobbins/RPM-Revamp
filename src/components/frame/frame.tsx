"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Celebration } from "@/components/shared/celebration";
import { UiContext, type Ui } from "@/components/shared/ui-context";
import { findBlock } from "@/lib/data/select";
import { emptyData } from "@/lib/data/make";
import { quietly, replaceAll, say, undo, useData } from "@/lib/data/store";
import type { Day, Slot } from "@/lib/data/types";
import { daysBetween, today } from "@/lib/dates";
import { CHOICES } from "@/lib/product-choices";
import { BackAgain } from "@/screens/back-again";
import { TimeDialog } from "@/screens/calendar/time-dialog";
import { CaptureSheet } from "@/screens/capture";
import { Tour } from "@/screens/learn/tour";
import { HandoffSheet } from "@/screens/leverage/handoff-sheet";
import { ResultSheet } from "@/screens/result";
import { SearchDialog } from "@/screens/search";
import { CloseDay } from "@/screens/today/close-day";
import { useKeepPlace } from "./use-keep-place";
import { Gate } from "./gate";
import { Corner, PhoneBar, TopBar } from "./nav";
import { Banners, Notice } from "./notice";
import { useOffline } from "./use-offline";

type Over =
  | { kind: "capture"; day?: Day }
  | { kind: "close"; day?: Day }
  | { kind: "search" }
  | { kind: "celebrate"; blockId: string };
/** These can open on top of another one, and lead back to it */
type Above = { kind: "time"; day: Day; start: number | null; slot?: Slot } | { kind: "handoff"; blockId: string; actionId?: string | null; handoffId?: string };

/** Takes the opened Result out of the address and keeps the rest, like the day */
const dropResult = () => {
  const now = new URLSearchParams(window.location.search);
  now.delete("result");
  window.history.replaceState(null, "", now.size ? `?${now}` : window.location.pathname);
};

/** The website's own frame: navigation, and the things that open over any page. Tony AI can bring a different one. */
export function Frame({ children }: { children: ReactNode }) {
  return (
    <Gate>
      <Inside>{children}</Inside>
    </Gate>
  );
}

function Inside({ children }: { children: ReactNode }) {
  const data = useData();
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [over, setOver] = useState<Over | null>(null);
  const [above, setAbove] = useState<Above | null>(null);
  const [lastPath, setLastPath] = useState(path);
  if (path !== lastPath) {
    setLastPath(path);
    setOver(null);
    setAbove(null);
  }

  // An opened Result lives in the address, so Back closes it and a link can lead to it
  const shown = params.get("result");
  /** Back closes what's on top first. Until the address is back too, the Result underneath stays. */
  const [held, setHeld] = useState<string | null>(null);
  const [lastShown, setLastShown] = useState(shown);
  if (shown !== lastShown) {
    setLastShown(shown);
    const under = lastShown && !shown && above && path === lastPath;
    setHeld(under ? lastShown : null);
    if (under) setAbove(null);
  }
  const openId = shown ?? held;
  const block = openId ? findBlock(data, openId) : undefined;
  const openedHere = useRef(0);
  const leaving = useRef(false);
  const closeResult = useCallback(() => {
    if (openedHere.current > 0) {
      openedHere.current--;
      leaving.current = true;
      window.history.back();
    } else dropResult();
  }, []);
  useEffect(() => {
    openedHere.current = 0;
  }, [path]);
  const before = useRef(shown);
  useEffect(() => {
    if (held) window.history.forward();
    else if (before.current && !shown) {
      // Back closed it, and not its own button
      if (!leaving.current) openedHere.current = Math.max(0, openedHere.current - 1);
      leaving.current = false;
    }
    before.current = shown;
  }, [shown, held]);
  useEffect(() => {
    if (openId && !block) dropResult();
  }, [openId, block]);

  // The first visit has no navigation yet. Someone who already uses RPM can bring in their plans from there.
  useKeepPlace();
  useOffline();
  const welcomed = data.welcomed;
  const first = path === "/welcome";
  const allowed = welcomed || first || path === "/import";
  useEffect(() => {
    if (!allowed) router.replace("/welcome");
  }, [allowed, router]);

  // Someone back after a long time starts clear, not under a pile
  const [away, setAway] = useState(() => {
    const unfinished = data.blocks.some((one) => !one.achievedOn && !one.resting) || data.thoughts.some((one) => !one.resting);
    return welcomed && !data.sample && unfinished && daysBetween(data.lastSeen, today()) >= CHOICES.freshStartAfterDays;
  });
  useEffect(() => {
    if (!away && data.lastSeen !== today()) quietly((draft) => void (draft.lastSeen = today()));
  }, [away, data.lastSeen]);

  const ui = useMemo<Ui>(
    () => ({
      go: (to) => router.push(to),
      openResult: (id) => {
        const now = new URLSearchParams(window.location.search);
        if (now.get("result") === id) {
          setOver(null);
          setAbove(null);
          return;
        }
        const already = now.has("result");
        now.set("result", id);
        setOver(null);
        setAbove(null);
        if (already) window.history.replaceState(null, "", `?${now}`);
        else {
          openedHere.current++;
          window.history.pushState(null, "", `?${now}`);
        }
      },
      openCapture: (day) => setOver({ kind: "capture", day }),
      openTime: (at) => setAbove({ kind: "time", ...at }),
      openCloseDay: (day) => setOver({ kind: "close", day }),
      openHandoff: (what) => setAbove({ kind: "handoff", ...what }),
      openSearch: () => setOver({ kind: "search" }),
      celebrate: (blockId) => setOver({ kind: "celebrate", blockId }),
      corner: <Corner />,
    }),
    [router],
  );

  useEffect(() => {
    const press = (e: KeyboardEvent) => {
      const at = e.target as HTMLElement;
      const typing = at.closest("input, textarea, select, [contenteditable=true]");
      const command = e.metaKey || e.ctrlKey;
      if (command && e.key.toLowerCase() === "z" && !e.shiftKey && !typing) {
        e.preventDefault();
        undo();
      } else if (command && e.key.toLowerCase() === "k") {
        e.preventDefault();
        ui.openSearch();
      } else if (!typing && !command && !e.altKey && !document.querySelector("dialog[open]")) {
        if (e.key === "c") {
          e.preventDefault();
          ui.openCapture();
        } else if (e.key === "/") {
          e.preventDefault();
          ui.openSearch();
        }
      }
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [ui]);

  if (!allowed) return null;
  const nav = welcomed && !first;
  const close = () => setOver(null);
  return (
    <UiContext.Provider value={ui}>
      <a href="#main" className="sr-only z-50 rounded-control bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:top-3 focus:left-3">
        Skip to the page
      </a>
      <Banners />
      {nav && data.sample && <SampleNote />}
      {nav && <TopBar />}
      {away && !first ? <BackAgain onDone={() => setAway(false)} /> : children}
      {nav && <PhoneBar />}

      {block && <ResultSheet key={block.id} id={block.id} onClose={closeResult} />}
      {over?.kind === "capture" && <CaptureSheet day={over.day} onClose={close} />}
      {over?.kind === "close" && <CloseDay day={over.day ?? today()} onClose={close} />}
      {over?.kind === "search" && <SearchDialog onClose={close} />}
      {above?.kind === "time" && <TimeDialog day={above.day} start={above.start} slot={above.slot} onClose={() => setAbove(null)} />}
      {above?.kind === "handoff" && <HandoffSheet blockId={above.blockId} actionId={above.actionId ?? null} handoffId={above.handoffId} onClose={() => setAbove(null)} />}
      {over?.kind === "celebrate" && (
        <Celebration
          blockId={over.blockId}
          onClose={() => {
            close();
            say("Kept in your Journal", true);
          }}
        />
      )}
      {nav && <Tour />}
      <Notice />
    </UiContext.Provider>
  );
}

function SampleNote() {
  const router = useRouter();
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-2 bg-subtle px-4 pt-[env(safe-area-inset-top)] text-center text-caption text-muted">
      These plans are invented.
      <button
        type="button"
        className="min-h-9 thumb:min-h-11 cursor-pointer px-1 font-medium text-ink underline underline-offset-2"
        onClick={() => {
          replaceAll(emptyData());
          router.push("/welcome");
        }}
      >
        Start my own
      </button>
    </p>
  );
}
