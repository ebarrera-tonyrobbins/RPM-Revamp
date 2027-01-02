"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useDictation } from "@/components/shared/use-dictation";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { splitByMeaning } from "@/lib/ai/split";
import { capture } from "@/lib/data/actions";
import { item } from "@/lib/data/make";
import { quietly, update, useData } from "@/lib/data/store";
import type { Item } from "@/lib/data/types";
import { inSentence } from "@/lib/dates";
import { DayChoice } from "./day-choice";
import { pieces, readDraft, writeDraft } from "./draft";
import { useKeyboardRoom } from "@/components/shared/use-keyboard-room";

export type CaptureSheetProps = { day?: string; onClose: () => void };

/** One quiet line under the writing, with at most one thing to do about it */
type Note = { text: string; label?: string; run?: () => void };
const SEEN = "dictation";
/** All of them are still there, with the same words */
const untouched = (now: Item[], rows: Item[]) => rows.every((row) => now.some((one) => one.id === row.id && one.text === row.text));
const count = (n: number) => `${n} ${n === 1 ? "thought" : "thoughts"}`;

/** Empties a full head. Each line becomes a thought above the cursor, and the cursor is always ready for the next one. */
export function CaptureSheet({ day: opened, onClose }: CaptureSheetProps) {
  const data = useData();
  const room = useKeyboardRoom();
  const [start] = useState(readDraft);
  const [rows, setRows] = useState(start.rows);
  const [text, setText] = useState(start.text);
  const [day, setDay] = useState(opened ?? start.day);
  const [note, setNote] = useState<Note | null>(start.rows.length || start.text ? { text: "Still here from before." } : null);
  const field = useRef<HTMLTextAreaElement>(null);
  const pasted = useRef(false);

  const voice = useDictation((said) => settle(said));
  const writing = [text, voice.saying].filter(Boolean).join(" ");
  const waiting = pieces(writing).length;
  const total = rows.filter((row) => row.text.trim()).length + waiting;

  // Coming back to a draft: the cursor goes after what's there
  useEffect(() => {
    const el = field.current;
    el?.setSelectionRange(el.value.length, el.value.length);
  }, []);
  useEffect(() => writeDraft({ rows, text, day }), [rows, text, day]);
  useEffect(() => {
    field.current?.scrollIntoView({ block: "nearest" });
  }, [rows.length, writing, room?.height]);

  const latest = useRef(rows);
  useEffect(() => void (latest.current = rows), [rows]);
  const gone = useRef<AbortController | null>(null);
  useEffect(() => {
    const here = (gone.current = new AbortController());
    return () => here.abort();
  }, []);
  /** Other rows in the same place, unless they were changed in the meantime */
  const swap = (from: Item[], to: Item[]) => setRows((now) => (untouched(now, from) ? now.flatMap((row) => (row.id === from[0].id ? to : from.some((one) => one.id === row.id) ? [] : [row])) : now));

  /** What's written becomes rows, and the cursor is free again */
  function settle(whole: string) {
    const made = pieces(whole).map(item);
    if (!made.length) return;
    setRows((before) => [...before, ...made]);
    const split = made.length > 1 && !whole.trim().includes("\n");
    setNote(
      split
        ? {
            text: `That became ${count(made.length)}.`,
            label: "Keep it as one",
            run: () => swap(made, [item(whole.trim())]),
          }
        : null,
    );
    // The simple split is there right away. If Claude reads it differently, that's only used while nobody has touched these.
    splitByMeaning(whole, gone.current?.signal).then((thoughts) => {
      if (!thoughts || thoughts.join("\n") === made.map((row) => row.text).join("\n")) return;
      const better = thoughts.map(item);
      if (!untouched(latest.current, made)) return;
      swap(made, better);
      setNote({ text: `Claude read that as ${count(better.length)}.`, label: "Put it back", run: () => swap(better, made) });
    });
  }
  const type = (value: string) => {
    const done = value.includes("\n") || (pasted.current && !text && pieces(value).length > 1);
    pasted.current = false;
    if (done) {
      settle(value);
      setText("");
    } else {
      setText(value);
      setNote(null);
    }
  };
  const change = (id: string, next: string) => setRows(rows.map((row) => (row.id === id ? { ...row, text: next } : row)));
  const remove = (row: Item, at: number) => {
    setRows(rows.filter((one) => one.id !== row.id));
    field.current?.focus();
    if (row.text.trim()) setNote({ text: "Taken out.", label: "Put it back", run: () => setRows((now) => now.toSpliced(at, 0, row)) });
  };
  /** Backspace at the start of a row joins it to the one above, like in any text */
  const join = (e: KeyboardEvent<HTMLElement>, at: number) => {
    const { selectionStart, selectionEnd } = e.target as HTMLTextAreaElement;
    if (e.key !== "Backspace" || selectionStart !== 0 || selectionEnd !== 0) return;
    if (at === 0 && rows[0].text) return;
    e.preventDefault();
    const above = e.currentTarget.previousElementSibling?.querySelector("textarea") ?? field.current;
    const length = above?.value.length ?? 0;
    setRows(rows.flatMap((row, i) => (i === at ? [] : i === at - 1 ? [{ ...row, text: [row.text, rows[at].text].filter(Boolean).join(" ") }] : [row])));
    requestAnimationFrame(() => {
      above?.focus();
      above?.setSelectionRange(length, length);
    });
  };

  const keep = () => {
    if (!total) return;
    const all = [...rows.map((row) => row.text.trim()).filter(Boolean), ...pieces(writing)];
    update((draft) => capture(draft, all, day), `${count(all.length)} kept for ${day ? inSentence(day) : "this week"}`);
    writeDraft(null);
    onClose();
  };
  const close = () => {
    if (voice.saying) writeDraft({ rows, text: writing, day });
    onClose();
  };

  const talk = () => {
    if (voice.on) return voice.stop();
    if (!voice.can) return setNote({ text: "This browser can't turn speech into text. The microphone on your keyboard may work here." });
    const begin = () => {
      settle(text);
      setText("");
      setNote(null);
      voice.start();
      field.current?.focus();
    };
    if (data.seen.includes(SEEN)) return begin();
    setNote({
      text: "Some browsers send the sound to their own service to turn it into words.",
      label: "Start talking",
      run: () => {
        quietly((draft) => void draft.seen.push(SEEN));
        begin();
      },
    });
  };

  const line: Note | null = voice.problem
    ? { text: voice.problem }
    : (note ??
      (voice.on
        ? { text: "Listening. Pause between thoughts." }
        : waiting > 1
          ? { text: `This will become ${count(waiting)}.` }
          : text && !rows.length
            ? { text: "Enter starts the next one." }
            : null));

  return (
    <Dialog
      open
      title={
        <span className="flex items-center gap-1">
          Capture <Tip id="capture" />
        </span>
      }
      width={640}
      style={room}
      initialFocus={field}
      onOpenChange={(open) => !open && close()}
      onKeyDown={(e) => {
        if (e.key !== "Enter" || !(e.metaKey || e.ctrlKey)) return;
        e.preventDefault();
        keep();
      }}
      footer={
        <div className="flex w-full items-center gap-1.5">
          <DayChoice day={day} onChange={setDay} onDone={() => field.current?.focus()} />
          <span className="mr-auto">
            <IconButton
              variant={voice.on ? "primary" : "ghost"}
              label={voice.on ? "Stop listening" : "Talk instead of typing"}
              aria-pressed={voice.on}
              icon={<Icon name={voice.on ? "stop" : "mic"} size={18} />}
              onClick={talk}
            />
          </span>
          <Button disabled={!total} aria-label={total ? `Keep ${count(total)}` : undefined} title="Command or Control and Enter" onClick={keep}>
            <span>
              Keep {total > 0 && total}
              {total > 0 && <span className="max-[360px]:hidden"> {total === 1 ? "thought" : "thoughts"}</span>}
            </span>
          </Button>
        </div>
      }
    >
      <div className="flex min-h-60 cursor-text flex-col max-md:min-h-[30dvh]" onClick={(e) => e.target === e.currentTarget && field.current?.focus()}>
        {rows.length > 0 && (
          <ul aria-label="Captured so far" className="mb-3">
            {rows.map((row, i) => (
              <li key={row.id} className="settle flex cursor-auto items-start gap-1 border-b border-line py-1" onKeyDown={(e) => join(e, i)}>
                <div className="min-w-0 flex-1 py-1">
                  <InlineText
                    label={`Thought ${i + 1}`}
                    placeholder="Nothing here"
                    value={row.text}
                    onChange={(next) => change(row.id, next)}
                    onDone={() => field.current?.focus()}
                    className="text-body"
                  />
                </div>
                <IconButton size="sm" label={`Take out: ${row.text}`} title="Take out" icon={<Icon name="close" size={14} />} onClick={() => remove(row, i)} />
              </li>
            ))}
          </ul>
        )}
        <textarea
          dir="auto"
          ref={field}
          rows={2}
          aria-label="What's on your mind?"
          placeholder={voice.on ? "I'm listening" : rows.length ? "What else?" : "What's on your mind?"}
          value={voice.on ? writing : text}
          readOnly={voice.on}
          onPaste={() => void (pasted.current = true)}
          onChange={(e) => type(e.target.value)}
          className={`field-sizing-content min-h-11 w-full shrink-0 scroll-mb-12 resize-none bg-transparent ${rows.length ? "text-heading" : "text-result"} tracking-tight text-pretty wrap-anywhere outline-none placeholder:text-(--aui-placeholder) ${voice.saying ? "text-muted" : ""}`}
        />
        <p role="status" className="mt-auto flex min-h-9 flex-wrap items-center gap-x-2 pt-3 text-label text-muted">
          {line?.text}
          {line?.run && (
            <button
              type="button"
              className="min-h-9 cursor-pointer font-medium text-ink underline underline-offset-4"
              onClick={() => {
                setNote(null);
                line.run?.();
              }}
            >
              {line.label}
            </button>
          )}
        </p>
      </div>
    </Dialog>
  );
}
