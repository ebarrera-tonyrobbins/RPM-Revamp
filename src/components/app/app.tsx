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
import { Celebration, CaptureDialog, CloseDayDialog, LearnDialog, TimeDialog } from "./dialogs";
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

type Open = { kind: "capture" | "close" | "learn" } | { kind: "block" | "won"; id: string } | { kind: "time"; at: { day: string; start: number; slot?: Slot } };

export function App() {
  const data = useStoredData();
  const notice = useNotice();
  const [page, id] = useRoute();
  const [open, setOpen] = useState<Open | null>(null);
  const [fresh, setFresh] = useState(false);
  const ready = Boolean(data) && !fresh;

  const ui = useMemo<Ui>(
    () => ({
      openBlock: (block) => setOpen({ kind: "block", id: block }),
      openTime: (at) => setOpen({ kind: "time", at }),
      openCapture: () => setOpen({ kind: "capture" }),
      openCloseDay: () => setOpen({ kind: "close" }),
      celebrate: (block) => setOpen({ kind: "won", id: block }),
    }),
    [],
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
        <header className="flex shrink-0 items-center gap-6 border-b border-line bg-surface px-4 py-2 sm:px-6">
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
          <DropdownMenu
            align="end"
            title={data.name}
            items={[
              { label: "How RPM works", onSelect: () => setOpen({ kind: "learn" }) },
              { label: "Start as a new user", description: "See the first-time experience", divider: true, onSelect: () => setFresh(true) },
              { label: "Reset the sample data", onSelect: () => replaceData(sampleData()) },
            ]}
            trigger={({ triggerProps }) => (
              <button type="button" {...triggerProps} aria-label="Your profile" className="flex size-9 cursor-pointer items-center justify-center rounded-full bg-ink text-label font-semibold text-surface outline-offset-2 outline-ink focus-visible:outline-2">
                {data.name.slice(0, 1)}
              </button>
            )}
          />
        </header>

        {page === "today" && <Today />}
        {page === "week" && <Week />}
        {page === "projects" && <Projects id={id} />}
        {page === "life" && <Life id={id} />}
        {page === "journal" && <Journal />}

        <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center px-4 md:top-auto md:bottom-6">
          {notice && (
            <div className="pointer-events-auto flex items-center gap-2 rounded-control border border-line-strong bg-surface py-1 pr-1 pl-4 text-label shadow-lg">
              {notice}
              <Button size="sm" variant="ghost" onClick={undo}>
                Undo
              </Button>
            </div>
          )}
        </div>

        <nav aria-label="Main" className="grid shrink-0 grid-cols-6 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
          {tabs.map(([key, label]) => (
            <a
              key={key}
              href={`#${key}`}
              aria-current={key === page ? "page" : undefined}
              className={`flex h-16 flex-col items-center justify-center gap-1 text-caption -outline-offset-2 outline-ink focus-visible:outline-2 ${key === page ? "font-semibold" : "text-muted"}`}
            >
              <Icon name={key} size={20} />
              {key === "week" ? "Week" : key === "life" ? "Life" : label}
            </a>
          ))}
          <button
            type="button"
            onClick={ui.openCapture}
            aria-label="Capture"
            className="flex h-16 cursor-pointer items-center justify-center -outline-offset-2 outline-ink focus-visible:outline-2"
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-ink text-surface">
              <Icon name="plus" size={20} />
            </span>
          </button>
        </nav>
      </div>

      {open?.kind === "capture" && <CaptureDialog onClose={close} />}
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
