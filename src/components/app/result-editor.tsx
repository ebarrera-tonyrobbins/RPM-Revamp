"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { TextField } from "@/components/ui/text-field";
import { addDays, clock, duration, nameOf, today, weekOf, format } from "@/lib/dates";
import { groupThoughts, minutesOf, newAction, newId, settled, suggestResult, type Action, type Block, type Slot, type Status } from "@/lib/rpm";
import { closeness, colorOf, freeTime, removeBlock, update, useData } from "@/lib/store";
import { Atmosphere } from "./atmosphere";
import { Choice, Icon, InlineText, Star } from "./bits";
import { useUi } from "./ui-context";

const MARKS: { status: Status; label: string; description: string }[] = [
  { status: "open", label: "Still open", description: "Not started" },
  { status: "progress", label: "In progress", description: "Started, not finished" },
  { status: "done", label: "Done", description: "Finished" },
  { status: "notNeeded", label: "Not needed", description: "I can get the Result without it" },
  { status: "carried", label: "Carried over", description: "Goes back to what I've captured" },
];
const HELPERS = ["John", "Ana", "Andre", "The kids"];
const LENGTHS = [5, 10, 15, 20, 30, 45, 60, 90, 120];

function tagOf(action: Action) {
  if (action.status === "leveraged") return `With ${action.who}`;
  return MARKS.find((mark) => mark.status === action.status && mark.status !== "open" && mark.status !== "done")?.label;
}

function ActionRow({ action, onChange, onMark, onRemove }: {
  action: Action;
  onChange: (change: Partial<Action>) => void;
  onMark: (status: Status) => void;
  onRemove: () => void;
}) {
  const tag = tagOf(action);
  const off = settled(action);
  const time = (
    <Choice
      label={`${duration(action.minutes)} for ${action.text}`}
      title="How long will it take?"
      items={LENGTHS.map((minutes) => ({ label: duration(minutes), checked: minutes === action.minutes, onSelect: () => onChange({ minutes }) }))}
    >
      {duration(action.minutes)}
    </Choice>
  );
  return (
    <li className="group flex items-start gap-1 border-b border-line py-1 last:border-0">
      <div className="pt-2 pr-1">
        <Checkbox aria-label={`Done: ${action.text}`} checked={action.status === "done"} onChange={() => onMark(action.status === "done" ? "open" : "done")} />
      </div>
      <div className="min-w-0 flex-1 pt-1.5">
        <InlineText
          label="Action"
          value={action.text}
          onChange={(text) => onChange({ text })}
          className={`text-label ${off ? "text-muted line-through" : action.must ? "font-semibold" : ""}`}
        />
        {tag && <div className="pb-1 text-caption text-muted max-md:hidden">{tag}</div>}
        <div className="-mt-1 -ml-3 flex items-center md:hidden">
          {time}
          {tag && <span className="text-caption text-muted">{tag}</span>}
        </div>
      </div>
      <div className="max-md:hidden">{time}</div>
      <IconButton size="sm" label={action.must ? "A must" : "Make it a must"} pressed={action.must} icon={<span className={action.must ? "text-must" : ""}><Star filled={action.must} /></span>} onClick={() => onChange({ must: !action.must })} />
      <DropdownMenu
        align="end"
        aria-label={`More for ${action.text}`}
        items={[
          ...MARKS.map((mark) => ({ label: mark.label, description: mark.description, checked: action.status === mark.status, onSelect: () => onMark(mark.status) })),
          {
            label: "Get help from",
            divider: true,
            submenu: HELPERS.map((who) => ({ label: who, checked: action.who === who, onSelect: () => onChange({ who, status: "leveraged" }) })),
          },
          { label: "Delete", danger: true, divider: true, onSelect: onRemove },
        ]}
        trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${action.text}`} icon={<Icon name="more" />} />}
      />
    </li>
  );
}

function TimeChip({ slot, onChange, onRemove }: { slot: Slot; onChange: (change: Partial<Slot>) => void; onRemove: () => void }) {
  const days = weekOf(slot.day < today() ? slot.day : today()).concat(Array.from({ length: 7 }, (_, i) => addDays(weekOf(today())[6], i + 1)));
  const starts = Array.from({ length: 32 }, (_, i) => 360 + i * 30);
  return (
    <DropdownMenu
      title="Block Time"
      items={[
        { label: `Day: ${nameOf(slot.day)}`, submenu: days.map((day) => ({ label: format(day, { weekday: "short", month: "short", day: "numeric" }), checked: day === slot.day, onSelect: () => onChange({ day }) })) },
        { label: `Starts: ${clock(slot.start)}`, submenu: starts.map((start) => ({ label: clock(start), checked: start === slot.start, onSelect: () => onChange({ start }) })) },
        { label: `Lasts: ${duration(slot.length)}`, submenu: [15, 30, 45, 60, 90, 120, 180].map((length) => ({ label: duration(length), checked: length === slot.length, onSelect: () => onChange({ length }) })) },
        { label: "Remove this time", danger: true, divider: true, onSelect: onRemove },
      ]}
      trigger={({ triggerProps }) => (
        <Button size="sm" variant="secondary" {...triggerProps}>
          {`${nameOf(slot.day)}, ${clock(slot.start)}, ${duration(slot.length)}`}
        </Button>
      )}
    />
  );
}

/** A Result opened up, in the order the method thinks: Result, then Purpose, then the plan. */
export function ResultEditor({ id, mustsOnly = false, when, onGone }: { id: string; mustsOnly?: boolean; when?: ReactNode; onGone?: () => void }) {
  const data = useData();
  const ui = useUi();
  const [text, setText] = useState("");
  const [torn, setTorn] = useState(false);
  const block = data.blocks.find((other) => other.id === id);
  if (!block) return null;

  const edit = (change: (block: Block) => void, message?: string) =>
    update((draft) => {
      const found = draft.blocks.find((other) => other.id === id);
      if (found) change(found);
    }, message);
  const editAction = (action: Action, change: Partial<Action>) =>
    edit((found) => {
      found.actions = found.actions.map((other) => (other.id === action.id ? { ...other, ...change } : other));
    });
  const mark = (action: Action, status: Status) =>
    update(
      (draft) => {
        const found = draft.blocks.find((other) => other.id === id)?.actions.find((other) => other.id === action.id);
        if (!found) return;
        if (status === "carried" && found.status !== "carried") draft.thoughts.unshift({ id: newId(), text: found.text, day: null });
        found.status = status;
        found.who = "";
      },
      status === "carried" ? "Carried over to what you've captured this week" : undefined,
    );
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    edit((found) => void found.actions.push(newAction(text.trim())));
    setText("");
  };
  const editSlot = (slot: Slot, change: Partial<Slot> | null) =>
    update((draft) => {
      draft.slots = change
        ? draft.slots.map((other) => (other.id === slot.id ? { ...other, ...change } : other))
        : draft.slots.filter((other) => other.id !== slot.id);
    });
  const giveTime = (day: string) =>
    update((draft) => {
      const from = day === today() ? Math.ceil((new Date().getHours() * 60 + new Date().getMinutes()) / 30) * 30 : 9 * 60;
      draft.slots.push({ id: newId(), blockId: id, title: "", day, start: freeTime(draft, day, 60, from), length: 60 });
    });
  const achieve = () => {
    update(
      (draft) => {
        const found = draft.blocks.find((other) => other.id === id);
        if (!found) return;
        found.achieved = !found.achieved;
        if (found.achieved) draft.wins.unshift({ id: newId(), day: today(), kind: "win", text: found.result, categoryId: found.categoryId });
      },
      block.achieved ? "Opened again" : undefined,
    );
    if (!block.achieved) ui.celebrate(id);
  };
  /** The stub tears off first, then the Result is kept */
  const keep = () => {
    if (block.achieved || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return achieve();
    setTorn(true);
    window.setTimeout(() => {
      achieve();
      setTorn(false);
    }, 520);
  };

  const category = data.categories.find((other) => other.id === block.categoryId);
  const top = data.thrive.includes(id);
  const musts = block.actions.filter((action) => action.must);
  const shown = [...(mustsOnly ? musts : block.actions)].sort((a, b) => Number(b.must) - Number(a.must));
  const times = data.slots.filter((slot) => slot.blockId === id && slot.day >= today()).sort((a, b) => a.day.localeCompare(b.day) || a.start - b.start);
  const nextDays = Array.from({ length: 7 }, (_, i) => addDays(today(), i));

  return (
    <article aria-label={block.result || "New Result"} className={colorOf(data, block.categoryId)}>
      <div className="field px-5 pt-3 pb-40 max-md:rounded-[28px] max-md:pb-32 sm:px-8 sm:pt-5 sm:pb-24">
      <Atmosphere up={closeness(block)} />
      <div className="-ml-3 flex flex-wrap items-center gap-1 max-md:flex-nowrap">
        <Choice
          label="Category"
          title="Which part of life is this for?"
          items={data.categories.map((other) => ({ label: other.name, checked: other.id === block.categoryId, onSelect: () => edit((found) => void (found.categoryId = other.id)) }))}
        >
          {category?.name ?? "Choose a category"}
        </Choice>
        <Button
          size="sm"
          variant="ghost"
          aria-pressed={top}
          icon={<span className={top ? "text-life-light" : ""}><Star filled={top} /></span>}
          onClick={() =>
            update((draft) => {
              draft.thrive = top ? draft.thrive.filter((other) => other !== id) : [...draft.thrive, id].slice(-3);
            })
          }
        >
          3 to Thrive
        </Button>
        <span className="flex-1" />
        <DropdownMenu
          align="end"
          aria-label="More for this Result"
          items={[
            {
              label: "Part of a project",
              submenu: [
                { label: "None", checked: !block.projectId, onSelect: () => edit((found) => void (found.projectId = null)) },
                ...data.projects.map((project) => ({ label: project.result, checked: project.id === block.projectId, onSelect: () => edit((found) => void (found.projectId = project.id)) })),
              ],
            },
            {
              label: "Delete this Result",
              danger: true,
              divider: true,
              onSelect: () => {
                update((draft) => removeBlock(draft, id), "Result deleted");
                onGone?.();
              },
            },
          ]}
          trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label="More for this Result" icon={<Icon name="more" />} />}
        />
      </div>

      <div className="mt-4 sm:max-w-[68%]">
        {when && <p className="mb-2 text-label font-semibold">{when}</p>}
        <InlineText
          label="Result"
          placeholder="What do I really want?"
          value={block.result}
          onChange={(result) => edit((found) => void (found.result = result))}
          className={`text-result font-semibold tracking-tight ${block.achieved ? "line-through decoration-2" : ""}`}
        />
        {!block.result && block.actions.length > 0 && (
          <Button size="sm" variant="ghost" onClick={() => edit((found) => void (found.result = suggestResult(groupThoughts(found.actions)[0].title)))}>
            Suggest one for me
          </Button>
        )}
        <h3 className="mt-6 text-label">Why it&apos;s a must</h3>
        <InlineText
          label="Purpose"
          placeholder="What will this give me? Who is it for?"
          value={block.purpose}
          onChange={(purpose) => edit((found) => void (found.purpose = purpose))}
          className="mt-1 text-heading font-medium tracking-tight"
        />
        <h3 className="mt-6 text-label">Who I&apos;m being</h3>
        <InlineText label="Role" placeholder="My role" value={block.role} onChange={(role) => edit((found) => void (found.role = role))} className="text-body font-semibold" />
      </div>
      </div>

      <div className="ticket relative mx-auto -mt-12 max-w-4xl px-2 pb-6 sm:px-8">
        <section className="px-4 py-4 sm:px-6">
          <div className="mb-1 flex items-baseline justify-between gap-2 text-caption text-muted">
            <h3 className="text-label font-semibold text-ink">How I get there</h3>
            <span>
              Musts {duration(minutesOf(musts))} of {duration(minutesOf(block.actions))}
            </span>
          </div>
          <ul>
            {shown.map((action) => (
              <ActionRow
                key={action.id}
                action={action}
                onChange={(change) => editAction(action, change)}
                onMark={(status) => mark(action, status)}
                onRemove={() => edit((found) => void (found.actions = found.actions.filter((other) => other.id !== action.id)), "Action deleted")}
              />
            ))}
          </ul>
          {shown.length === 0 && <p className="py-2 text-label text-muted">{mustsOnly ? "No musts yet. Star the actions that matter most." : "No actions yet."}</p>}
          {!mustsOnly && (
            <form onSubmit={add} className="mt-2 flex gap-2">
              <TextField className="flex-1" aria-label="New action" placeholder="What else could get me there?" value={text} onChange={(e) => setText(e.target.value)} />
              <Button type="submit" size="sm" variant="secondary" disabled={!text.trim()}>
                Add
              </Button>
            </form>
          )}
        </section>

      <footer className={`flex flex-wrap items-center gap-2 px-4 py-4 sm:px-6 ${torn ? "tear" : ""}`}>
        <span className="mr-1 text-label text-muted">Block Time</span>
        {times.map((slot) => (
          <TimeChip key={slot.id} slot={slot} onChange={(change) => editSlot(slot, change)} onRemove={() => editSlot(slot, null)} />
        ))}
        <Choice title="Give it an hour" items={nextDays.map((day) => ({ label: nameOf(day), onSelect: () => giveTime(day) }))}>
          Add time
        </Choice>
        <span className="flex-1" />
        <Button className="max-md:mt-2 max-md:h-13 max-md:w-full" variant={block.achieved ? "secondary" : "primary"} disabled={!block.result.trim()} onClick={keep}>
          {block.achieved ? "Open it again" : "I got this Result"}
        </Button>
      </footer>
      </div>
    </article>
  );
}
