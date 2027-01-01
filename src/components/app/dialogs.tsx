"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog } from "@/components/ui/dialog";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { addDays, clock, duration, nameOf, today } from "@/lib/dates";
import { newId, settled, splitThoughts, type Slot } from "@/lib/rpm";
import { blocksOn, colorOf, freeTime, update, useData } from "@/lib/store";
import { Atmosphere } from "./atmosphere";
import { Choice } from "./bits";

type Props = { onClose: () => void };
const shut = (onClose: () => void) => (open: boolean) => void (open || onClose());

export function CaptureDialog({ onClose }: Props) {
  const [text, setText] = useState("");
  const [when, setWhen] = useState<"week" | "today" | "tomorrow">("week");
  const found = splitThoughts(text);
  const save = () => {
    if (!found.length) return;
    const day = when === "week" ? null : when === "today" ? today() : addDays(today(), 1);
    update((draft) => void draft.thoughts.unshift(...found.map((item) => ({ id: newId(), text: item, day }))), `${found.length} ${found.length === 1 ? "thing" : "things"} out of your head`);
    onClose();
  };
  return (
    <Dialog
      open
      onOpenChange={shut(onClose)}
      title="What's on your mind?"
      footer={
        <Button disabled={!found.length} onClick={save}>
          {found.length > 1 ? `Capture ${found.length} things` : "Capture"}
        </Button>
      }
    >
      <TextArea aria-label="What's on your mind?" minRows={5} placeholder={"Call Mom\nFinish the report"} hint="One per line. No need to sort it now." value={text} onChange={(e) => setText(e.target.value)} onSubmitShortcut={save} />
      <div className="mt-4">
        <SegmentedControl
          fullWidth
          aria-label="When"
          value={when}
          onChange={setWhen}
          options={[
            { value: "week", label: "This week" },
            { value: "today", label: "Today" },
            { value: "tomorrow", label: "Tomorrow" },
          ]}
        />
      </div>
    </Dialog>
  );
}

const STARTS = Array.from({ length: 64 }, (_, i) => 360 + i * 15);

export function TimeDialog({ at, onClose }: Props & { at: { day: string; start: number; slot?: Slot } }) {
  const data = useData();
  const [title, setTitle] = useState(at.slot?.title ?? "");
  const [start, setStart] = useState(at.start);
  const [length, setLength] = useState(at.slot?.length ?? 60);
  const fit = Math.min(length, 22 * 60 - start);
  const save = (blockId: string | null) => {
    update((draft) => {
      draft.slots = draft.slots.filter((slot) => slot.id !== at.slot?.id);
      draft.slots.push({ id: at.slot?.id ?? newId(), blockId, title: blockId ? "" : title.trim(), day: at.day, start, length: fit });
    });
    onClose();
  };
  const open = data.blocks.filter((block) => !block.achieved);
  return (
    <Dialog open onOpenChange={shut(onClose)} title={at.slot ? "Appointment" : "What is this time for?"}>
      <div className="flex flex-wrap items-center gap-2 text-label">
        {nameOf(at.day)} at
        <Choice label={`Starts at ${clock(start)}`} variant="secondary" items={STARTS.map((minutes) => ({ label: clock(minutes), checked: minutes === start, onSelect: () => setStart(minutes) }))}>
          {clock(start)}
        </Choice>
        for
        <Choice label={`Lasts ${duration(fit)}`} variant="secondary" items={[15, 30, 45, 60, 90, 120, 180].map((minutes) => ({ label: duration(minutes), checked: minutes === length, onSelect: () => setLength(minutes) }))}>
          {duration(fit)}
        </Choice>
      </div>
      {!at.slot && open.length > 0 && (
        <section className="mt-6">
          <h3 className="mb-1 text-label font-semibold">A Result</h3>
          <ul className="border-t border-line">
            {open.map((block) => (
              <li key={block.id} className={`${colorOf(data, block.categoryId)} border-b border-line`}>
                <button type="button" onClick={() => save(block.id)} className="min-h-11 w-full font-semibold text-life cursor-pointer py-2.5 text-left text-label -outline-offset-2 outline-ink hover:bg-subtle focus-visible:outline-2">
                  {block.result || "Untitled Result"}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
      <form
        className="mt-6 flex items-end gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim()) save(null);
        }}
      >
        <TextField className="flex-1" label={at.slot ? "What is it?" : "Or an appointment"} placeholder="Dentist" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Button type="submit" size="sm" variant="secondary" disabled={!title.trim()}>
          Save
        </Button>
      </form>
      {at.slot && (
        <div className="mt-4">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              update((draft) => void (draft.slots = draft.slots.filter((slot) => slot.id !== at.slot?.id)), "Appointment deleted");
              onClose();
            }}
          >
            Delete appointment
          </Button>
        </div>
      )}
    </Dialog>
  );
}

export function CloseDayDialog({ onClose }: Props) {
  const data = useData();
  const now = today();
  const tomorrow = addDays(now, 1);
  const blocks = blocksOn(data, now);
  const [got, setGot] = useState<string[]>(blocks.filter((block) => block.achieved).map((block) => block.id));
  const [next, setNext] = useState<Record<string, "tomorrow" | "week">>({});
  const [win, setWin] = useState("");
  const [moment, setMoment] = useState("");
  /** Who they were today, from the Results they moved */
  const roles = [...new Set(blocks.filter((block) => block.role && (block.achieved || got.includes(block.id) || block.actions.some(settled))).map((block) => block.role))];
  const loose = data.thoughts.filter((thought) => thought.day === now);

  const finish = () => {
    update((draft) => {
      for (const { id } of blocks) {
        const block = draft.blocks.find((other) => other.id === id)!;
        if (got.includes(id) && !block.achieved) draft.wins.unshift({ id: newId(), day: now, kind: "win", text: block.result, categoryId: block.categoryId });
        block.achieved = got.includes(id);
        const planned = draft.slots.some((slot) => slot.blockId === id && slot.day === tomorrow);
        if (!block.achieved && !planned && next[id] === "tomorrow")
          draft.slots.push({ id: newId(), blockId: id, title: "", day: tomorrow, start: freeTime(draft, tomorrow, 60), length: 60 });
      }
      draft.thoughts.forEach((thought) => thought.day === now && (thought.day = null));
      if (win.trim()) draft.wins.unshift({ id: newId(), day: now, kind: "win", text: win.trim() });
      if (moment.trim()) draft.wins.unshift({ id: newId(), day: now, kind: "moment", text: moment.trim() });
    }, "Day closed. Well done.");
    onClose();
  };

  return (
    <Dialog open onOpenChange={shut(onClose)} size="lg" title="Close the day" footer={<Button onClick={finish}>Close the day</Button>}>
      <div className="life-dusk mb-6">
        <div className="field rounded-card px-5 pt-5 pb-32">
          <Atmosphere up={0.35} />
          <p className="max-w-md text-heading font-semibold tracking-tight text-balance">
            {roles.length ? `Today you showed up as ${new Intl.ListFormat("en").format(roles)}.` : "You made it through today."}
          </p>
          <p className="mt-2 text-body">Take a breath. What was this day really about?</p>
        </div>
      </div>
      <section>
        <h3 className="mb-1 text-label font-semibold">Did you get the Result?</h3>
        <ul className="border-t border-line">
          {blocks.map((block) => {
            const has = got.includes(block.id);
            const planned = data.slots.some((slot) => slot.blockId === block.id && slot.day === tomorrow);
            return (
              <li key={block.id} className={`${colorOf(data, block.categoryId)} flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-line py-3`}>
                <div className="min-w-60 flex-1">
                  <Checkbox
                    label={block.result || "Untitled Result"}
                    description={block.purpose || undefined}
                    checked={has}
                    onChange={() => setGot(has ? got.filter((id) => id !== block.id) : [...got, block.id])}
                  />
                </div>
                {!has &&
                  (planned ? (
                    <span className="text-caption text-muted">Already has time tomorrow</span>
                  ) : (
                    <SegmentedControl
                      size="sm"
                      aria-label={`What's next for ${block.result}`}
                      value={next[block.id] ?? "week"}
                      onChange={(value) => setNext({ ...next, [block.id]: value })}
                      options={[
                        { value: "tomorrow", label: "Tomorrow" },
                        { value: "week", label: "Later" },
                      ]}
                    />
                  ))}
              </li>
            );
          })}
        </ul>
        {!blocks.length && <p className="py-3 text-label text-muted">No Results had time today.</p>}
        {loose.length > 0 && (
          <p className="mt-3 text-caption text-muted">
            {loose.length === 1 ? "1 loose thing goes" : `${loose.length} loose things go`} back to this week.
          </p>
        )}
      </section>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <TextArea label="What are you proud of?" optional minRows={2} placeholder="A win, big or small" value={win} onChange={(e) => setWin(e.target.value)} />
        <TextArea label="A magic moment" optional minRows={2} placeholder="Something worth remembering" value={moment} onChange={(e) => setMoment(e.target.value)} />
      </div>
    </Dialog>
  );
}

export function LearnDialog({ onClose }: Props) {
  const steps = [
    ["Capture", "Get everything out of your head."],
    ["Group", "See which things belong together. Thirty to-dos are often five Results."],
    ["Result", "Ask what you really want from each group."],
    ["Purpose", "Ask why it's a must. Use words that move you."],
    ["Massive Action Plan", "List what could get you there. Star the few that matter most."],
    ["Block Time", "Give the Result time on your calendar, not the single actions."],
  ];
  return (
    <Dialog open onOpenChange={shut(onClose)} title="How RPM works" description="You don't need to do everything on your list. You need to get what you're after.">
      <dl className="border-t border-line">
        {steps.map(([name, text]) => (
          <div key={name} className="border-b border-line py-3">
            <dt className="text-label font-semibold">{name}</dt>
            <dd className="text-label text-muted">{text}</dd>
          </div>
        ))}
      </dl>
    </Dialog>
  );
}

/** The moment a Result is reached. It belongs to the why, so that is what it shows. */
export function Celebration({ id, onClose }: Props & { id: string }) {
  const data = useData();
  const box = useRef<HTMLDialogElement>(null);
  const [moment, setMoment] = useState("");
  const block = data.blocks.find((other) => other.id === id);
  useEffect(() => box.current?.showModal(), []);
  if (!block) return null;
  const finish = () => {
    if (moment.trim()) update((draft) => void draft.wins.unshift({ id: newId(), day: today(), kind: "moment", text: moment.trim(), categoryId: block.categoryId }), "Saved to your Journal");
    onClose();
  };
  return (
    <dialog ref={box} aria-label="You got it" onClose={onClose} className={`${colorOf(data, block.categoryId)} m-0 h-dvh max-h-none w-screen max-w-none bg-transparent`}>
      <div className="field burst flex h-full flex-col items-center overflow-auto px-4 py-10">
        <Atmosphere up={1} full />
        <div className="ticket rise my-auto w-full max-w-sm">
          <div className="p-6">
            <h2 className="text-display font-semibold tracking-tighter">You got it.</h2>
            <p className="mt-10 text-title font-semibold tracking-tight text-balance">{block.result}</p>
          </div>
          {block.purpose && (
            <div className="p-6">
              <p className="text-label text-muted">Because</p>
              <p className="mt-1 text-title text-balance">{block.purpose}</p>
            </div>
          )}
          <form
            className="p-6"
            onSubmit={(e) => {
              e.preventDefault();
              finish();
            }}
          >
            <TextField size="lg" label="What do you want to remember?" placeholder="The moment, in a few words" value={moment} onChange={(e) => setMoment(e.target.value)} />
            <div className="mt-4">
              <Button type="submit">{moment.trim() ? "Keep this moment" : "Keep it in my Journal"}</Button>
            </div>
          </form>
        </div>
      </div>
    </dialog>
  );
}
