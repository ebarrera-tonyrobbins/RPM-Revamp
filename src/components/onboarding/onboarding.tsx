"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Composer, Pill, QuietCard, QuietPlace, Said, Thoughts, useNudge } from "@/components/app/quiet";
import { Button } from "@/components/ui/button";
import {
  groupThoughts,
  LIFE_AREAS,
  newAction,
  newBlock,
  newId,
  NUDGES,
  SAMPLE_THOUGHTS,
  splitThoughts,
  suggestResult,
  type Action,
  type Block,
  type Chunk,
  type Focus,
} from "@/lib/rpm";
import { emptyData, type Data } from "@/lib/sample";
import { GroupStep, MustList } from "./steps";

type Step = "welcome" | "area" | "want" | "why" | "capture" | "groups" | "result" | "purpose" | "musts";

const ORDER: Step[] = ["area", "want", "why", "capture", "groups", "result", "purpose", "musts"];
const EMPTY: Focus = { name: "", want: "", why: "" };
const PRIVATE = "Only you can see this.";

/** First run: one question at a time, with your own words staying in view. It ends in the app, with the first Result. */
export function Onboarding({ onDone, onCancel }: { onDone: (data: Data) => void; onCancel: () => void }) {
  const [step, setStep] = useState<Step>("welcome");
  const [category, setCategory] = useState<Focus>(EMPTY);
  const [custom, setCustom] = useState(false);
  const [thoughts, setThoughts] = useState<Action[]>([]);
  const [chunks, setChunks] = useState<Chunk[]>([]);
  const [draft, setDraft] = useState<Block | null>(null);
  /** What's being written right now, before it's sent */
  const [text, setText] = useState("");
  const { nudge, next: nextNudge, clear } = useNudge(NUDGES);

  // Each screen starts at the top, with its question announced to screen readers
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef<Step>("welcome");
  useEffect(() => {
    if (shown.current === step) return;
    shown.current = step;
    window.scrollTo(0, 0);
    // With a real keyboard the writing field takes the focus instead
    if (!root.current?.querySelector("textarea:focus")) root.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [step]);

  /** Opens a question with the answer it already has */
  const go = (to: Step) => {
    const saved: Partial<Record<Step, string>> = { want: category.want, why: category.why, result: draft?.result, purpose: draft?.purpose };
    setText(saved[to] ?? "");
    setStep(to);
  };

  const pickArea = (name: string) => {
    if (name !== category.name) setCategory({ ...EMPTY, name });
    setText(name === category.name ? category.want : "");
    setStep("want");
  };

  const add = (more: string) => {
    setThoughts([...thoughts, ...splitThoughts(more).map((item) => newAction(item))]);
    setChunks([]);
    setDraft(null);
    setText("");
    clear();
  };

  const group = () => {
    const all = [...thoughts, ...splitThoughts(text).map((item) => newAction(item))];
    setThoughts(all);
    if (!chunks.length || text.trim()) {
      setChunks(groupThoughts(all));
      setDraft(null);
    }
    setText("");
    setStep("groups");
  };

  const start = (chunk: Chunk) => {
    const same = draft?.id === chunk.id;
    if (!same) setDraft(newBlock({ id: chunk.id, actions: chunk.items }));
    setText(same ? draft.result : "");
    setStep("result");
  };

  const area = LIFE_AREAS.find((other) => other.name === category.name);
  const color = area?.color ?? "coral";

  const finish = () => {
    const data = emptyData();
    // Words that weren't sent yet count too
    const now = text.trim();
    const want = step === "want" && now ? now : category.want;
    const why = step === "why" && now ? now : category.why;
    const plan = draft && { ...draft, result: step === "result" && now ? now : draft.result, purpose: step === "purpose" && now ? now : draft.purpose };
    if (category.name.trim()) {
      const work = category.name === "Career" || category.name === "Business";
      data.categories.push({
        id: newId(),
        name: category.name.trim(),
        color,
        area: work ? "Professional" : "Personal",
        vision: want.trim(),
        purpose: why.trim(),
        roles: "",
        oneYear: "",
        ninetyDays: "",
      });
    }
    const made = plan?.result.trim() ? plan : null;
    if (made) {
      const id = newId();
      data.blocks.push({ ...made, id, categoryId: data.categories[0]?.id ?? "" });
      data.thrive.push(id);
    }
    const left = chunks.length ? chunks.filter((chunk) => chunk.id !== made?.id).flatMap((chunk) => chunk.items) : thoughts;
    const last = step === "capture" ? splitThoughts(text) : [];
    data.thoughts = [...left.map((item) => item.text), ...last].map((item) => ({ id: newId(), text: item, day: null }));
    onDone(data);
  };

  const at = ORDER.indexOf(step);
  const skip = (
    <Button variant="ghost" onClick={finish}>
      Skip
    </Button>
  );

  if (step === "welcome") {
    return (
      <QuietPlace
        wide
        up={0.1}
        header={
          <>
            <Button variant="ghost" onClick={onCancel}>
              Back to the app
            </Button>
            {skip}
          </>
        }
        title="Take a breath. This space is yours."
        hint="A few honest questions about what you really want, and why. There are no wrong answers, and you can skip any of them."
      >
        <div className="quiet-in flex justify-center">
          <Button size="lg" onClick={() => setStep("area")}>
            I&apos;m ready
          </Button>
        </div>
      </QuietPlace>
    );
  }

  /** What you've said so far. Press any of it to go back and change it. */
  const said = (
    <ul className="flex flex-col gap-1">
      {category.name && (
        <Said tag="For" onEdit={() => go("area")}>
          {category.name}
        </Said>
      )}
      {at > 1 && category.want && (
        <Said tag="I want" onEdit={() => go("want")}>
          {category.want}
        </Said>
      )}
      {at > 2 && category.why && (
        <Said tag="Because" onEdit={() => go("why")}>
          {category.why}
        </Said>
      )}
    </ul>
  );
  const plan = draft && (
    <ul className="flex flex-col gap-1">
      <Said tag={draft.id} onEdit={() => go("groups")}>
        {draft.actions.map((action) => action.text).join(", ")}
      </Said>
      {at > 5 && draft.result && (
        <Said tag="Result" onEdit={() => go("result")}>
          {draft.result}
        </Said>
      )}
      {at > 6 && draft.purpose && (
        <Said tag="Purpose" onEdit={() => go("purpose")}>
          {draft.purpose}
        </Said>
      )}
    </ul>
  );

  let title = "";
  let hint: string | undefined;
  let card: ReactNode;

  if (step === "area") {
    title = "Which part of your life matters most right now?";
    hint = "Pick one. The others will be here when you're ready.";
    card = (
      <QuietCard
        label="My life"
        foot={custom && <Composer label="What do you call it?" placeholder="My music" value={text} onChange={setText} onSend={() => pickArea(text.trim().slice(0, 40))} />}
      >
        <div className="flex flex-wrap gap-2 pb-3">
          {LIFE_AREAS.map((other) => (
            <Pill key={other.name} color={other.color} onClick={() => pickArea(other.name)}>
              {other.name}
            </Pill>
          ))}
          <Pill onClick={() => setCustom(true)}>Something else</Pill>
        </div>
      </QuietCard>
    );
  } else if (step === "want") {
    title = `What do you want ${area ? area.ask : `for ${category.name}`}?`;
    hint = "Say it the way you'd tell a friend.";
    card = (
      <QuietCard
        label="In your own words"
        foot={
          <Composer
            label={title}
            placeholder="I want…"
            value={text}
            onChange={setText}
            onSend={() => {
              setCategory({ ...category, want: text.trim() });
              setText(category.why);
              setStep("why");
            }}
          >
            {!text && area?.ideas.map((idea) => (
              <Pill key={idea} onClick={() => setText(idea)}>
                {idea}
              </Pill>
            ))}
            <Pill
              onClick={() => {
                setCategory({ ...category, want: "", why: "" });
                go("capture");
              }}
            >
              I&apos;m not sure yet
            </Pill>
          </Composer>
        }
      >
        {said}
      </QuietCard>
    );
  } else if (step === "why") {
    title = "Why does that matter to you?";
    hint = "The first reason that comes to mind is often the true one.";
    const save = (why: string) => {
      setCategory({ ...category, why });
      setText("");
      setStep("capture");
    };
    card = (
      <QuietCard
        label="In your own words"
        foot={
          <Composer label={title} placeholder="Because…" value={text} onChange={setText} onSend={() => save(text.trim())}>
            <Pill onClick={() => save("")}>I&apos;ll come back to this</Pill>
          </Composer>
        }
      >
        {said}
      </QuietCard>
    );
  } else if (step === "capture") {
    const total = thoughts.length + splitThoughts(text).length;
    title = "What's on your mind?";
    hint = "Everything that's taking up space, in any order. Set it down here.";
    card = (
      <QuietCard
        label={thoughts.length ? `${thoughts.length} ${thoughts.length === 1 ? "thing" : "things"} out of your head` : "Out of your head"}
        aside={
          total > 1 && (
            <Button size="sm" onClick={group}>
              That&apos;s everything
            </Button>
          )
        }
        foot={
          <Composer label={title} placeholder={nudge || (thoughts.length ? "What else?" : "Call Mom")} value={text} onChange={setText} onSend={() => add(text)}>
            <Pill onClick={nextNudge}>Need a nudge?</Pill>
            {!thoughts.length && !text && <Pill onClick={() => add(SAMPLE_THOUGHTS)}>Use a sample list</Pill>}
          </Composer>
        }
      >
        <Thoughts
          items={thoughts}
          onRemove={(id) => {
            setThoughts(thoughts.filter((item) => item.id !== id));
            setChunks([]);
            setDraft(null);
          }}
          empty="Big or small, it all counts. Two is enough to start."
        />
      </QuietCard>
    );
  } else if (step === "groups") {
    const total = thoughts.length;
    title =
      chunks.length === total
        ? `Breathe. ${total} things on your mind, each its own.`
        : `Breathe. ${total} things on your mind are really ${chunks.length === 1 ? "one" : chunks.length}.`;
    hint = "Which one do you want to start with? Move anything that's in the wrong place.";
    card = (
      <GroupStep
        chunks={chunks}
        onChange={(next) => {
          setChunks(next);
          setDraft(null);
        }}
        onStart={start}
      />
    );
  } else if (draft && step === "result") {
    title = "What do you really want from this?";
    hint = "Not what you have to do. What you want to happen.";
    card = (
      <QuietCard
        label="My first Result"
        foot={
          <Composer
            label={title}
            placeholder="I want…"
            value={text}
            onChange={setText}
            onSend={() => {
              setDraft({ ...draft, result: text.trim() });
              setText(draft.purpose);
              setStep("purpose");
            }}
          >
            {!text && <Pill onClick={() => setText(suggestResult(draft.id))}>Suggest one for me</Pill>}
          </Composer>
        }
      >
        {plan}
      </QuietCard>
    );
  } else if (draft && step === "purpose") {
    title = "Why is it a must for you?";
    hint = "Use words that move you. This is what will carry you on a hard day.";
    const save = (purpose: string) => {
      setDraft({ ...draft, purpose });
      setText("");
      setStep("musts");
    };
    card = (
      <QuietCard
        label="My first Result"
        foot={
          <Composer label={title} placeholder="Because…" value={text} onChange={setText} onSend={() => save(text.trim())}>
            <Pill onClick={() => save("")}>I&apos;ll come back to this</Pill>
          </Composer>
        }
      >
        {plan}
      </QuietCard>
    );
  } else if (draft) {
    const musts = draft.actions.filter((action) => action.must).length;
    title = draft.actions.length > 3 ? "Which two or three get you most of the way?" : "Which of these gets you most of the way?";
    hint = musts > 3 ? "If everything is a must, nothing is. Try two or three." : "These are your musts. The rest is optional.";
    card = (
      <QuietCard
        label="My first Result"
        aside={
          <Button size="sm" disabled={!musts} onClick={finish}>
            See my plan
          </Button>
        }
        foot={
          <Composer
            label="What else could get you there?"
            placeholder="What else could get you there?"
            value={text}
            onChange={setText}
            onSend={() => {
              setDraft({ ...draft, actions: [...draft.actions, newAction(text.trim())] });
              setText("");
            }}
          />
        }
      >
        <div className="mb-4">{plan}</div>
        <MustList draft={draft} onChange={setDraft} />
      </QuietCard>
    );
  }

  const back = () => {
    // Without a "want" there was no "why" to answer
    if (step === "capture" && !category.want) go("want");
    else go(at === 0 ? "welcome" : ORDER[at - 1]);
  };

  return (
    <div ref={root}>
      <QuietPlace
        up={(at + 1) / ORDER.length}
        life={category.name ? color : "dusk"}
        wide={step === "groups"}
        header={
          <>
            <Button variant="ghost" onClick={back}>
              Back
            </Button>
            <div
              role="progressbar"
              aria-label="Your first plan"
              aria-valuemin={1}
              aria-valuemax={ORDER.length}
              aria-valuenow={at + 1}
              aria-valuetext={`Step ${at + 1} of ${ORDER.length}`}
              className="h-1 w-full max-w-40 overflow-hidden rounded-full bg-ink/15"
            >
              <span className="block h-full rounded-full bg-ink transition-[width] duration-700" style={{ width: `${((at + 1) / ORDER.length) * 100}%` }} />
            </div>
            {skip}
          </>
        }
        title={title}
        hint={hint}
        note={step === "groups" ? undefined : PRIVATE}
      >
        {card}
      </QuietPlace>
    </div>
  );
}
