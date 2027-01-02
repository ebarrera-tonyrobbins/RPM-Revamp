"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CategoryPicker } from "@/components/shared/category";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { dayIn } from "@/lib/data/actions";
import { update } from "@/lib/data/store";
import type { Day, Win } from "@/lib/data/types";
import { MenuWord } from "../today/bits";
import { onDate, type Entry } from "./entries";
import { PastDay } from "./past-day";

const KINDS: { kind: Win["kind"]; label: string; about: string }[] = [
  { kind: "moment", label: "A magic moment", about: "Something you want to remember" },
  { kind: "win", label: "A win", about: "Something you achieved" },
];

/** Words being changed in place. Everything saves as it's typed, and words that end up blank go back to what they were. */
function useWords(before: string, save: (text: string) => void) {
  const [text, setText] = useState(before);
  const last = useRef({ text, before, save });
  useEffect(() => {
    last.current = { ...last.current, text, save };
  });
  useEffect(
    () => () => {
      const { text, before, save } = last.current;
      if (!text.trim()) save(before);
    },
    [],
  );
  const write = (next: string) => {
    setText(next);
    if (next.trim()) save(next);
  };
  return [text, write] as const;
}

/** Escape, or a press anywhere else, is also done */
function useLeave(onDone: () => void) {
  const box = useRef<HTMLDivElement>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const press = (e: MouseEvent) => {
      const at = e.target as Element;
      // A menu or calendar that belongs to it can sit anywhere on the page
      if (box.current && !box.current.contains(at) && !at.closest("[popover], [role=menu], [role=dialog], [role=status]")) done.current();
    };
    // Before whatever was pressed gets it, so a press on another entry opens that one
    document.addEventListener("click", press, true);
    return () => document.removeEventListener("click", press, true);
  }, []);
  return box;
}

/** Changing a win or a magic moment: its words, what it was, its part of life and its day */
export function EditEntry({ entry, className, onDone }: { entry: Entry; className: string; onDone: () => void }) {
  const now = useToday();
  const field = useId();
  const box = useLeave(onDone);
  const change = (next: Partial<Win>, options?: Parameters<typeof update>[1]) =>
    update((draft) => {
      const found = draft.wins.find((one) => one.id === entry.id);
      if (found) Object.assign(found, next);
    }, options);
  const [text, write] = useWords(entry.text, (text) => change({ text }, { merge: `win-${entry.id}` }));
  useEffect(() => {
    const at = document.getElementById(field) as HTMLTextAreaElement | null;
    at?.focus();
    at?.setSelectionRange(at.value.length, at.value.length);
  }, [field]);
  const kind = KINDS.find((one) => one.kind === entry.kind)!;
  return (
    <div ref={box} role="group" aria-label={`Change “${entry.text}”`} onKeyDown={(e) => e.key === "Escape" && (e.target as HTMLElement).id === field && onDone()}>
      <InlineText id={field} label={kind.label.slice(2)} placeholder="What do you want to remember?" value={text} onChange={write} onDone={onDone} className={className} />
      <div className="mt-1 flex flex-wrap items-center gap-x-5 text-ink in-[.lit]:text-white">
        <DropdownMenu
          title="What was it?"
          items={KINDS.map((one) => ({ label: one.label, description: one.about, checked: one.kind === entry.kind, onSelect: () => change({ kind: one.kind }) }))}
          trigger={({ triggerProps }) => (
            <MenuWord {...triggerProps} aria-label={`${kind.label}. Change what it was`}>
              {kind.label}
            </MenuWord>
          )}
        />
        <CategoryPicker value={entry.categoryId} allowNone onChange={(categoryId) => change({ categoryId })} />
        <PastDay
          day={entry.day}
          onChange={(day) => {
            if (day === entry.day) return;
            change({ day }, `Now ${onDate(day, now)}`);
            onDone();
          }}
        />
        <span className="ml-auto flex items-center gap-1">
          <IconButton
            size="sm"
            variant="ghost"
            label={`Delete ${entry.text}`}
            title="Delete"
            icon={<Icon name="trash" />}
            onClick={() => {
              update((draft) => void (draft.wins = draft.wins.filter((one) => one.id !== entry.id)), "Deleted");
              onDone();
            }}
          />
          <Button size="sm" variant="secondary" onClick={onDone}>
            Done
          </Button>
        </span>
      </div>
    </div>
  );
}

/** What was learned, or who someone was, on a day */
export function EditDay({ day, about, value, label, className, onDone }: { day: Day; about: "learned" | "who"; value: string; label: string; className: string; onDone: () => void }) {
  const box = useLeave(onDone);
  const save = (next: string, options: Parameters<typeof update>[1]) => update((draft) => void (dayIn(draft, day)[about] = next), options);
  const [text, write] = useWords(value, (next) => save(next, { merge: `${about}-${day}` }));
  return (
    <div ref={box} className="flex items-start gap-2" onKeyDown={(e) => e.key === "Escape" && onDone()}>
      <div className="min-w-0 flex-1">
        <InlineText autoFocus label={label} placeholder={label} value={text} onChange={write} onDone={onDone} className={className} />
      </div>
      <IconButton
        size="sm"
        variant="ghost"
        label={`Delete: ${label}`}
        title="Delete"
        icon={<Icon name="trash" />}
        onClick={() => {
          onDone();
          save("", "Deleted");
        }}
      />
    </div>
  );
}
