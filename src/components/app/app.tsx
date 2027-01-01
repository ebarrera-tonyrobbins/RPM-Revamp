"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { Onboarding } from "@/components/onboarding/onboarding";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { sampleData } from "@/lib/sample";
import { removeBlock, replaceData, undo, update, useNotice, useStoredData } from "@/lib/store";
import type { Slot } from "@/lib/rpm";
import { Icon } from "./bits";
import { Capture } from "./capture";
import { Celebration, CloseDayDialog, LearnDialog, TimeDialog } from "./dialogs";
import { Journal, Life, Projects } from "./library";
import { ResultEditor } from "./result-editor";
import { Today } from "./today";
import { PAGES, UiContext, type Page, type Ui } from "./ui-context";
import { Week } from "./week";

const onHash = (tell: () => void) => {
  window.addEventListener("hashchange", tell);
  return () => window.removeEventListener("hashchange", tell);
};
/** "#life-family" is the page "life" with "family" open */
function useRoute(): [Page, string] {
  const hash = useSyncExternalStore(
    onHash,
    () => location.hash.slice(1),
    () => "",
  );
  const [page, ...rest] = hash.split("-");
  return page in PAGES ? [page as Page, rest.join("-")] : ["today", ""];
}

function goTo(hash: string) {
  location.hash = hash;
}

type Open = { kind: "capture" | "close" | "learn" } | { kind: "block" | "won"; id: string } | { kind: "time"; at: { day: string; start: number; slot?: Slot } };

export function App() {
  const data = useStoredData();
  const notice = useNotice();
  const [page, id] = useRoute();
  const [open, setOpen] = useState<Open | null>(null);
  const [fresh, setFresh] = useState(false);
  const ready = Boolean(data) && !fresh;

  const initial = data?.name.slice(0, 1) ?? "";
  const name = data?.name;
  const ui = useMemo<Ui>(
    () => ({
      openBlock: (block) => setOpen({ kind: "block", id: block }),
      openTime: (at) => setOpen({ kind: "time", at }),
      openCapture: () => setOpen({ kind: "capture" }),
      openCloseDay: () => setOpen({ kind: "close" }),
      celebrate: (block) => setOpen({ kind: "won", id: block }),
      profile: (
          <DropdownMenu
            align="end"
            title={name}
            items={[
              { label: "How RPM works", onSelect: () => setOpen({ kind: "learn" }) },
              { label: "Start as a new user", description: "See the first-time experience", divider: true, onSelect: () => setFresh(true) },
              { label: "Reset the sample data", onSelect: () => replaceData(sampleData()) },
            ]}
            trigger={({ triggerProps }) => (
              <button type="button" {...triggerProps} aria-label="Your profile" className="flex size-11 md:size-9 cursor-pointer items-center justify-center rounded-full bg-ink text-label font-semibold text-surface outline-offset-2 outline-ink focus-visible:outline-2">
                {initial}
              </button>
            )}
          />
      ),
    }),
    [name, initial],
  );

  // "c" captures from anywhere
  useEffect(() => {
    if (!ready) return;
    const press = (e: KeyboardEvent) => {
      const typing = (e.target as HTMLElement).closest?.("input, textarea, [contenteditable], dialog, [role=menu]");
      if (e.key !== "c" || e.metaKey || e.ctrlKey || e.altKey || typing || document.querySelector("dialog[open]")) return;
      e.preventDefault();
      setOpen({ kind: "capture" });
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [ready]);

  if (!data) return <div className="h-dvh" aria-busy="true" />;
  if (fresh) {
    return (
      <Onboarding
        onCancel={() => setFresh(false)}
        onDone={(next) => {
          replaceData(next);
          location.hash = "today";
          setFresh(false);
        }}
      />
    );
  }

  const close = () => {
    // A new Result closed without a word in it was never started
    if (open?.kind === "block") {
      const block = data.blocks.find((other) => other.id === open.id);
      if (block && !block.result.trim() && !block.purpose.trim() && !block.actions.length) update((draft) => removeBlock(draft, block.id));
    }
    setOpen(null);
  };
  const tabs = Object.entries(PAGES) as [Page, string][];

  return (
    <UiContext value={ui}>
      <div className="flex h-dvh flex-col">
        <header className="hidden shrink-0 items-center gap-6 border-b border-line bg-surface px-4 py-2 sm:px-6 md:flex">
          <a href="#today" className="rounded-small text-title font-semibold tracking-tight outline-offset-2 outline-ink focus-visible:outline-2">
            RPM
          </a>
          <nav aria-label="Main" className="hidden gap-1 md:flex">
            {tabs.map(([key, label]) => (
              <a
                key={key}
                href={`#${key}`}
                aria-current={key === page ? "page" : undefined}
                className={`rounded-control px-3 py-2 text-label outline-ink focus-visible:outline-2 ${key === page ? "bg-subtle font-semibold" : "text-muted hover:text-ink"}`}
              >
                {label}
              </a>
            ))}
          </nav>
          <span className="flex-1" />
          <div className="hidden md:block">
            <Button size="sm" icon={<Icon name="plus" />} onClick={ui.openCapture} title="Press C">
              Capture
            </Button>
          </div>
          {ui.profile}
        </header>

        {page === "today" && <Today />}
        {page === "week" && <Week key={id} start={id === "captured" ? "captured" : "plan"} />}
        {page === "projects" && <Projects id={id} />}
        {page === "life" && <Life id={id} />}
        {page === "journal" && <Journal />}

        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-[calc(0.5rem+env(safe-area-inset-top))] z-30 flex justify-center px-4 md:top-auto md:bottom-6">
          {notice && (
            <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-line bg-surface py-1 md:rounded-control pr-1 pl-4 text-label shadow-lg">
              {notice}
              <Button size="sm" variant="ghost" onClick={undo}>
                Undo
              </Button>
            </div>
          )}
        </div>

        <div className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 px-3 pt-10 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:hidden">
          <nav aria-label="Main" className="float pointer-events-auto grid h-16 min-w-0 flex-1 grid-cols-5 rounded-full p-1">
            {tabs.map(([key, label]) => (
              <a
                key={key}
                href={`#${key}`}
                aria-current={key === page ? "page" : undefined}
                className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-full text-[11px] leading-4 outline-ink focus-visible:outline-2 ${key === page ? "bg-subtle font-semibold text-ink" : "text-muted"}`}
              >
                <Icon name={key} size={20} />
                {key === "week" ? "Week" : key === "life" ? "Life" : label}
              </a>
            ))}
          </nav>
          <button
            type="button"
            onClick={ui.openCapture}
            aria-label="Capture"
            className="pointer-events-auto flex size-16 shrink-0 cursor-pointer items-center justify-center rounded-full bg-ink text-surface shadow-lg outline-offset-2 outline-ink focus-visible:outline-2"
          >
            <Icon name="plus" size={24} />
          </button>
        </div>
      </div>

      {open?.kind === "capture" && (
        <Capture
          onClose={close}
          onGroup={() => {
            close();
            goTo("week-captured");
          }}
        />
      )}
      {open?.kind === "close" && <CloseDayDialog onClose={close} />}
      {open?.kind === "learn" && <LearnDialog onClose={close} />}
      {open?.kind === "time" && <TimeDialog at={open.at} onClose={close} />}
      {open?.kind === "won" && <Celebration id={open.id} onClose={close} />}
      {open?.kind === "block" && (
        <Dialog open onOpenChange={(on) => void (on || close())} width={960} title="Result">
          <div className="overflow-hidden rounded-card bg-page">
            <ResultEditor id={open.id} onGone={close} />
          </div>
        </Dialog>
      )}
    </UiContext>
  );
}
