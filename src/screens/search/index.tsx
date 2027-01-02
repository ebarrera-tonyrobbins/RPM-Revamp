"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/shared/icon";
import { Sheet } from "@/components/shared/sheet";
import { useToday } from "@/components/shared/use-now";
import { useData } from "@/lib/data/store";
import { atHand, captureThing, find, makeFinder, type Part, type Thing } from "./find";
import { lately, remember } from "./lately";
import { Option } from "./option";
import { useAct } from "./use-act";

export type SearchDialogProps = { onClose: () => void };

/** What someone typed before they closed it without choosing. It's there next time, ready to be typed over. */
let left = "";

/** One line to find anything, and go there */
export function SearchDialog({ onClose }: SearchDialogProps) {
  const data = useData();
  const now = useToday();
  const act = useAct();
  const list = useRef<HTMLDivElement>(null);
  const [dark] = useState(() => document.documentElement.classList.contains("dark"));
  const [recent] = useState(lately);
  const [text, setText] = useState(left);
  const [at, setAt] = useState(0);
  const finder = useMemo(() => makeFinder(data, now, dark), [data, now, dark]);

  const typed = text.trim();
  const found = useMemo(() => (typed ? find(finder, typed) : []), [finder, typed]);
  const nothing = typed !== "" && !found.length;
  const parts = useMemo<Part[]>(
    () => (typed ? [{ label: "", mixed: true, things: found.some((thing) => thing.id === "keep") ? found : [...found, captureThing(typed)] }] : atHand(finder, recent)),
    [finder, typed, found, recent],
  );
  const things = parts.flatMap((part) => part.things);
  const active = Math.min(at, things.length - 1);

  useEffect(() => {
    (document.getElementById("search") as HTMLInputElement | null)?.select();
  }, []);

  const choose = (thing: Thing) => {
    left = "";
    if (finder.index.entries.includes(thing)) remember(thing.id);
    onClose();
    act(thing.act);
  };
  const close = () => {
    left = typed;
    onClose();
  };
  const move = (to: number) => {
    setAt(to);
    list.current?.querySelectorAll('[role="option"]')[to]?.scrollIntoView({ block: "nearest" });
    if (to === 0) list.current?.scrollTo({ top: 0 });
  };
  const key = (e: KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    const last = things.length - 1;
    if (e.key === "ArrowDown" || (e.key === "n" && e.ctrlKey)) move(active === last ? 0 : active + 1);
    else if (e.key === "ArrowUp" || (e.key === "p" && e.ctrlKey)) move(active === 0 ? last : active - 1);
    else if (e.key === "PageDown") move(Math.min(last, active + 6));
    else if (e.key === "PageUp") move(Math.max(0, active - 6));
    else if (e.key === "Enter") {
      if (things[active]) choose(things[active]);
    } else if (e.key === "Escape") close();
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  let n = -1;
  return (
    <Sheet label="Search" onClose={close} focus="search" className="md:!mt-[12dvh] md:!mb-auto md:!w-[min(42rem,calc(100%-3rem))]">
      <div className="flex shrink-0 items-center gap-3 border-b border-line pr-2 pl-5 md:pl-6">
        <Icon name="search" size={18} className="text-muted" />
        <input
          dir="auto"
          id="search"
          role="combobox"
          aria-label="Search your plans, or ask how something works"
          aria-expanded="true"
          aria-controls="search-list"
          aria-activedescendant={things.length ? `find-${active}` : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          enterKeyHint="go"
          placeholder="Find anything"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setAt(0);
            list.current?.scrollTo({ top: 0 });
          }}
          onKeyDown={key}
          className="h-16 min-w-0 flex-1 bg-transparent text-title outline-none placeholder:text-(--aui-placeholder)"
        />
        <button type="button" aria-label="Close" title="Close" onClick={close} className="press flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted hover:bg-subtle hover:text-ink">
          <Icon name="close" />
        </button>
      </div>

      <div ref={list} className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pt-2 pb-[calc(1rem+env(safe-area-inset-bottom))] md:max-h-[min(62dvh,34rem)] md:px-3 md:pb-3">
        {nothing && (
          <p className="px-3 pt-5 pb-4 text-label text-pretty text-muted">Nothing with those words yet. Try fewer of them, or keep them as a thought.</p>
        )}
        <div role="listbox" id="search-list" aria-label={typed ? "Found" : "Close at hand"}>
          {parts.map((part) => (
            <div key={part.label} role="group" aria-label={part.label || "Found"}>
              {part.label && (
                <p aria-hidden="true" className="px-3 pt-4 pb-1.5 text-caption text-muted">
                  {part.label}
                </p>
              )}
              {part.things.map((thing) => {
                n++;
                const mine = n;
                return <Option key={thing.id} id={`find-${mine}`} thing={thing} says={part.mixed ?? false} active={mine === active} onChoose={() => choose(thing)} onPoint={() => mine !== active && setAt(mine)} />;
              })}
            </div>
          ))}
        </div>
      </div>
      <p role="status" className="sr-only">
        {typed ? (nothing ? "Nothing with those words yet" : `${found.length} found`) : ""}
      </p>
    </Sheet>
  );
}
