"use client";

import { useLayoutEffect, useRef, useState, type FormEvent, type ReactNode, type Ref } from "react";
import { Star } from "@/components/rpm-block";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { ToggleGroup } from "@/components/ui/toggle-group";
import {
  LIFE_AREAS,
  NUDGES,
  SAMPLE_THOUGHTS,
  splitThoughts,
  suggestResult,
  type Action,
  type Block,
  type Category,
  type Chunk,
} from "@/lib/rpm";

const OTHER = "Something else";

function Heading({ children, hint, id }: { children: ReactNode; hint?: ReactNode; id?: string }) {
  return (
    <div className="mb-6">
      <h1 id={id} tabIndex={-1} className="text-result font-semibold tracking-tight text-balance outline-none">
        {children}
      </h1>
      {hint && <p className="mt-3 text-body text-pretty text-muted">{hint}</p>}
    </div>
  );
}

const Column = ({ children }: { children: ReactNode }) => <div className="mx-auto w-full max-w-xl">{children}</div>;

export function Welcome({ onStart, onSkip, ref }: { onStart: () => void; onSkip: () => void; ref: Ref<HTMLElement> }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <span className="text-label font-semibold">Rapid Planning Method</span>
        <Button variant="ghost" onClick={onSkip}>
          Look around first
        </Button>
      </header>
      <main ref={ref} className="flex flex-1 flex-col items-center justify-center px-4 pb-24 text-center sm:px-6">
        <h1 tabIndex={-1} className="text-display font-semibold tracking-tighter text-balance outline-none">
          What do you really want?
        </h1>
        <p className="mt-4 mb-8 max-w-md text-body text-balance text-muted">
          Bring everything on your mind. Leave with a plan for one thing that matters.
        </p>
        <Button size="lg" onClick={onStart}>
          Get started
        </Button>
      </main>
    </div>
  );
}

export function AreaStep({ value, onChange, onNext }: { value: string; onChange: (name: string) => void; onNext: () => void }) {
  const [custom, setCustom] = useState(() => value !== "" && !LIFE_AREAS.some((area) => area.name === value));
  return (
    <Column>
      <Heading id="area" hint="Pick one. The others will be waiting for you.">
        Which part of your life matters most right now?
      </Heading>
      <ToggleGroup
        type="single"
        variant="buttons"
        size="lg"
        aria-labelledby="area"
        items={[...LIFE_AREAS.map((area) => area.name), OTHER].map((name) => ({ value: name, label: name }))}
        value={custom ? OTHER : value || null}
        onChange={(name) => {
          setCustom(name === OTHER);
          onChange(name === OTHER ? "" : (name ?? ""));
        }}
      />
      {custom && (
        <div className="mt-6">
          <TextField
            size="lg"
            label="What do you call it?"
            placeholder="My music"
            maxLength={40}
            autoFocus
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
        </div>
      )}
      <div className="mt-8">
        <Button size="lg" disabled={!value.trim()} onClick={onNext}>
          Continue
        </Button>
      </div>
    </Column>
  );
}

function Ideas({ ideas, onPick }: { ideas: string[]; onPick: (idea: string) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {ideas.map((idea) => (
        <Button key={idea} size="sm" variant="secondary" onClick={() => onPick(idea)}>
          {idea}
        </Button>
      ))}
    </div>
  );
}

/** The second question on a screen. It appears once the first one has an answer. */
function WhyQuestion({ title, placeholder, value, onChange }: { title: string; placeholder: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="mt-12">
      <h2 id="why" className="mb-4 text-heading font-semibold tracking-tight text-balance">
        {title}
      </h2>
      <TextArea aria-labelledby="why" minRows={2} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

export function WantStep({ category, onChange, onNext }: { category: Category; onChange: (category: Category) => void; onNext: () => void }) {
  const area = LIFE_AREAS.find((a) => a.name === category.name);
  return (
    <Column>
      <Heading id="want">What do you want {area ? area.ask : `for ${category.name.trim()}`}?</Heading>
      <TextArea
        aria-labelledby="want"
        minRows={2}
        placeholder="Say it the way you'd tell a friend"
        value={category.want}
        onChange={(e) => onChange({ ...category, want: e.target.value })}
      />
      {area && !category.want && <Ideas ideas={area.ideas} onPick={(want) => onChange({ ...category, want })} />}
      {category.want.trim() && (
        <WhyQuestion
          title="Why does that matter to you?"
          placeholder="The first reason that comes to mind"
          value={category.why}
          onChange={(why) => onChange({ ...category, why })}
        />
      )}
      <div className="mt-8">
        <Button size="lg" disabled={!category.want.trim()} onClick={onNext}>
          Continue
        </Button>
      </div>
    </Column>
  );
}

export function CaptureStep({ value, onChange, onNext }: { value: string; onChange: (value: string) => void; onNext: () => void }) {
  const [nudge, setNudge] = useState(-1);
  const total = splitThoughts(value).length;
  return (
    <Column>
      <Heading id="capture" hint="Everything you have to do, in any order. We'll sort it next.">
        What&apos;s on your mind?
      </Heading>
      <TextArea
        aria-labelledby="capture"
        minRows={8}
        maxRows={14}
        placeholder={"Call Mom\nFinish the report\nGet to the gym"}
        hint={total < 2 ? "Put each thing on its own line. Two is enough to start." : `${total} things out of your head`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <div className="mt-6 flex flex-wrap items-center gap-2">
        <Button size="lg" disabled={total < 2} onClick={onNext}>
          Group these
        </Button>
        <Button size="lg" variant="ghost" onClick={() => setNudge((nudge + 1) % NUDGES.length)}>
          Need a nudge?
        </Button>
        {!value.trim() && (
          <Button size="lg" variant="ghost" onClick={() => onChange(SAMPLE_THOUGHTS)}>
            Use a sample list
          </Button>
        )}
      </div>
      <p aria-live="polite" className="mt-4 min-h-6 text-body text-muted">
        {nudge >= 0 && `${NUDGES[nudge]}?`}
      </p>
    </Column>
  );
}

const GLIDE = "cubic-bezier(0.22, 1, 0.36, 1)";

export function GroupStep({ chunks, onChange, onStart }: { chunks: Chunk[]; onChange: (chunks: Chunk[]) => void; onStart: (chunk: Chunk) => void }) {
  const total = chunks.reduce((sum, chunk) => sum + chunk.items.length, 0);
  const board = useRef<HTMLDivElement>(null);
  /** Where each thought was last drawn, so it can glide to its new place */
  const places = useRef(new Map<string, DOMRect>());

  // First visit: thoughts start as one pile in the middle, then glide into groups. Later: a moved thought glides over.
  useLayoutEffect(() => {
    const root = board.current;
    if (!root) return;
    const first = places.current.size === 0;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const middle = root.getBoundingClientRect();
    const next = new Map<string, DOMRect>();
    root.querySelectorAll<HTMLElement>("[data-thought]").forEach((el, i) => {
      const box = el.getBoundingClientRect();
      next.set(el.dataset.thought!, box);
      if (still) return;
      const from = first
        ? { left: middle.left + (middle.width - box.width) / 2, top: middle.top + i * 44 }
        : places.current.get(el.dataset.thought!);
      if (!from || (Math.abs(from.left - box.left) < 1 && Math.abs(from.top - box.top) < 1)) return;
      const start = `translate(${from.left - box.left}px, ${from.top - box.top}px)`;
      el.animate(
        first ? [{ transform: start }, { transform: start, offset: 0.4 }, { transform: "none" }] : [{ transform: start }, { transform: "none" }],
        { duration: first ? 1500 : 320, delay: first ? i * 60 : 0, easing: GLIDE, fill: "backwards" },
      );
    });
    if (first && !still) {
      root.querySelectorAll<HTMLElement>("[data-frame]").forEach((el) => {
        el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.6 }, { opacity: 1 }], { duration: 1500, fill: "backwards" });
      });
    }
    places.current = next;
  }, [chunks]);

  const move = (item: Action, to: string) =>
    onChange(
      chunks
        .map((chunk) => {
          const items = chunk.items.filter((other) => other.id !== item.id);
          return { ...chunk, items: chunk.id === to ? [...items, item] : items };
        })
        .filter((chunk) => chunk.items.length > 0),
    );

  return (
    <div className="mx-auto w-full max-w-5xl">
      <div className="mx-auto max-w-2xl text-center">
        <Heading hint="Which one do you want to start with? Move anything that's in the wrong place.">
          {chunks.length === total
            ? `${total} things on your mind, each its own.`
            : `${total} things on your mind are really ${chunks.length === 1 ? "one" : chunks.length}.`}
        </Heading>
      </div>
      <div ref={board} className="mt-8 flex flex-wrap justify-center gap-4">
        {chunks.map((chunk) => (
          <div key={chunk.id} className="relative flex w-full flex-col rounded-card p-6 sm:w-75">
            <div data-frame className="absolute inset-0 rounded-card border border-line bg-surface" />
            <h2 data-frame className="relative text-title font-semibold">
              {chunk.title}
            </h2>
            <ul className="relative my-4 flex flex-1 flex-col gap-1">
              {chunk.items.map((item) => (
                <li key={item.id} data-thought={item.id} className="z-10 flex min-h-10 items-center gap-2 rounded-small bg-subtle pl-3 text-label">
                  <span className="min-w-0 flex-1 py-2 wrap-anywhere">{item.text}</span>
                  {chunks.length > 1 && (
                    <DropdownMenu
                      align="end"
                      title="Move to"
                      items={chunks.filter((other) => other.id !== chunk.id).map((other) => ({ label: other.title, onSelect: () => move(item, other.id) }))}
                      trigger={({ triggerProps }) => (
                        <Button size="sm" variant="ghost" {...triggerProps} aria-label={`Move ${item.text}`}>
                          Move
                        </Button>
                      )}
                    />
                  )}
                </li>
              ))}
            </ul>
            <div data-frame className="relative">
              <Button onClick={() => onStart(chunk)} aria-label={`Start with ${chunk.title}`}>
                Start here
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ResultStep({ draft, onChange, onNext }: { draft: Block; onChange: (draft: Block) => void; onNext: () => void }) {
  const ready = draft.result.trim() && draft.purpose.trim();
  return (
    <Column>
      <p className="mb-4 text-label text-muted">
        <span className="font-semibold text-ink">{draft.title}</span>: {draft.actions.map((action) => action.text).join(", ")}
      </p>
      <Heading id="result">What do you really want from this?</Heading>
      <TextArea
        aria-labelledby="result"
        minRows={2}
        placeholder="Not what you have to do. What you want to happen."
        value={draft.result}
        onChange={(e) => onChange({ ...draft, result: e.target.value })}
      />
      {!draft.result && (
        <div className="mt-3">
          <Button size="sm" variant="secondary" onClick={() => onChange({ ...draft, result: suggestResult(draft.title) })}>
            Suggest one for me
          </Button>
        </div>
      )}
      {draft.result.trim() && (
        <WhyQuestion
          title="Why is it a must for you?"
          placeholder="Use words that move you"
          value={draft.purpose}
          onChange={(purpose) => onChange({ ...draft, purpose })}
        />
      )}
      <div className="mt-8">
        <Button size="lg" disabled={!ready} onClick={onNext}>
          Continue
        </Button>
      </div>
    </Column>
  );
}

export function MustStep({
  draft,
  onChange,
  makeAction,
  onNext,
}: {
  draft: Block;
  onChange: (draft: Block) => void;
  makeAction: (text: string) => Action;
  onNext: () => void;
}) {
  const [text, setText] = useState("");
  const musts = draft.actions.filter((action) => action.must).length;
  const add = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    onChange({ ...draft, actions: [...draft.actions, makeAction(text.trim())] });
    setText("");
  };
  const toggle = (id: string) =>
    onChange({ ...draft, actions: draft.actions.map((action) => (action.id === id ? { ...action, must: !action.must } : action)) });

  return (
    <Column>
      <p className="mb-4 text-label font-semibold wrap-anywhere">{draft.result}</p>
      <Heading hint="These are your musts. The rest is optional.">
        {draft.actions.length > 3 ? "Which two or three get you most of the way?" : "Which of these gets you most of the way?"}
      </Heading>
      <ul className="flex flex-col gap-2">
        {draft.actions.map((action) => (
          <li key={action.id}>
            <button
              type="button"
              aria-pressed={action.must}
              onClick={() => toggle(action.id)}
              className={`flex min-h-12 w-full cursor-pointer items-center gap-3 rounded-control border px-4 py-3 text-left text-body outline-offset-2 outline-ink transition-colors focus-visible:outline-2 ${
                action.must ? "border-ink bg-subtle font-semibold" : "border-line bg-surface hover:border-line-strong"
              }`}
            >
              <span className="min-w-0 flex-1 wrap-anywhere">{action.text}</span>
              <span className={`flex items-center gap-1 text-label ${action.must ? "" : "text-muted"}`}>
                <Star filled={action.must} /> Must
              </span>
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="mt-4 flex items-end gap-2">
        <TextField
          className="flex-1"
          size="lg"
          label="What else could get you there?"
          placeholder="Tell stories on the drive"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <Button type="submit" variant="secondary" disabled={!text.trim()}>
          Add
        </Button>
      </form>
      <p aria-live="polite" className="mt-4 min-h-6 text-body text-muted">
        {musts > 3 && "If everything is a must, nothing is. Try two or three."}
      </p>
      <div className="mt-4">
        <Button size="lg" disabled={musts === 0} onClick={onNext}>
          See my plan
        </Button>
      </div>
    </Column>
  );
}

export function WaitingGroup({ chunk, onStart }: { chunk: Chunk; onStart: () => void }) {
  return (
    <Card as="li">
      <CardHeader
        title={chunk.title}
        description={chunk.items.map((item) => item.text).join(", ")}
        action={
          <Button size="sm" variant="secondary" onClick={onStart} aria-label={`Plan ${chunk.title}`}>
            Plan this
          </Button>
        }
      />
    </Card>
  );
}
