"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/shared/icon";
import { ResultRow } from "@/components/shared/result-row";
import { SectionTitle } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { blocksOn, colorOf, dayPlan, nameOfBlock } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block, Day } from "@/lib/data/types";
import { addDays, clock, inSentence, today } from "@/lib/dates";
import { bigText, Face } from "./bits";
import { capital, dayResults, endRough, nextUp, openAgain } from "./day";

/* The calm states of a day. Each says one thing and offers one next step. */

const Big = ({ children }: { children: string }) => <h2 className={bigText(children)}>{children}</h2>;

/** A day with nothing on it */
export function OpenDay({ onPlan }: { onPlan: () => void }) {
  return (
    <Face label="Today is open" small="Nothing planned, and nothing missing." up={0.5} actions={<Button size="lg" onClick={onPlan}>Choose a Result</Button>}>
      <Big>Today is open.</Big>
    </Face>
  );
}

/** Every Result is reached */
export function AllReached({ day, onPlan }: { day: Day; onPlan: () => void }) {
  const data = useData();
  const ui = useUi();
  const reached = blocksOn(data, day).filter((block) => block.achievedOn);
  return (
    <Face
      label="Every Result is reached"
      small="You got everything you wanted from today."
      up={1}
      actions={
        <>
          <Button size="lg" onClick={() => ui.openCloseDay(day)}>
            Close the day
          </Button>
          <Button variant="ghost" onClick={onPlan}>
            Add another Result
          </Button>
        </>
      }
    >
      <h2 className="sr-only">Every Result is reached</h2>
      <ul className="flex flex-col gap-2.5">
        {reached.map((block) => (
          <li key={block.id} className="flex gap-3 text-pretty wrap-anywhere">
            <Icon name="check" size={18} className={reached.length > 3 ? "mt-1" : "mt-1.5"} />
            <div>
              <p dir="auto" className={`${reached.length > 3 ? "text-title" : "text-heading"} font-medium tracking-tight`}>{nameOfBlock(block)}</p>
              <p dir="auto" className="text-label">{block.purpose}</p>
            </div>
          </li>
        ))}
      </ul>
    </Face>
  );
}

/** A rough day whose musts are done */
export function MustsDone({ day }: { day: Day }) {
  const ui = useUi();
  return (
    <Face
      label="Your musts are done"
      small="Everything else can wait."
      up={0.85}
      actions={
        <>
          <Button size="lg" onClick={() => ui.openCloseDay(day)}>
            Close the day
          </Button>
          <Button variant="ghost" onClick={() => update((draft) => endRough(draft, day), "The full day is back")}>
            Bring back the full day
          </Button>
        </>
      }
    >
      <Big>Your musts are done.</Big>
    </Face>
  );
}

/** The evening: celebrate, and let the day go. What's still open stays within reach. */
export function Evening({ day, left, onPick, next }: { day: Day; left: Block[]; onPick: (id: string) => void; /** Offers planning this day too */ next?: Day }) {
  const data = useData();
  const ui = useUi();
  const first = data.wins.filter((win) => win.day === day).slice(0, 3);
  return (
    <>
      <Face label="What was great today?" small={data.settings.name ? `Good evening, ${data.settings.name}.` : "Good evening."} up={0.6}
        actions={
          <>
            <Button size="lg" onClick={() => ui.openCloseDay(day)}>
              Close the day
            </Button>
            {next && (
              <Button variant="ghost" onClick={() => ui.go(`/today?day=${next}`)}>
                Plan tomorrow
              </Button>
            )}
          </>
        }
      >
        <Big>What was great today?</Big>
        {first.map((win) => (
          <p dir="auto" key={win.id} className="text-body text-pretty wrap-anywhere md:text-title">
            {win.text}
          </p>
        ))}
      </Face>
      {left.length > 0 && (
        <section aria-labelledby="open" className="mt-5">
          <SectionTitle as="h3" id="open">
            Still open
          </SectionTitle>
          <ul className="mt-2 flex flex-col gap-4">
            {left.map((block) => (
              <li key={block.id}>
                <ResultRow block={block} onOpen={() => onPick(block.id)} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** A closed day, today or before */
export function Closed({ day }: { day: Day }) {
  const data = useData();
  const ui = useUi();
  const now = day === today();
  const wins = data.wins.filter((win) => win.day === day);
  const next = addDays(day, 1);
  const name = data.settings.name;
  const again = (
    <Button variant="ghost" onClick={() => update((draft) => openAgain(draft, day), `${capital(inSentence(day))} is open again`)}>
      Open the day again
    </Button>
  );
  return (
    <>
      <Face
        label={`${capital(inSentence(day))} is closed`}
        small={now ? `Today is closed. Rest well${name ? `, ${name}` : ""}.` : `${capital(inSentence(day))} is closed.`}
        up={0.75}
        actions={
          <>
            {now && (
              <Button size="lg" onClick={() => ui.go(`/today?day=${next}`)}>
                {dayPlan(data, next).plannedOn ? "See tomorrow" : "Plan tomorrow"}
              </Button>
            )}
            {again}
          </>
        }
      >
        <Big>{wins[0]?.text || "Nothing left to carry."}</Big>
      </Face>
      <Remembered day={day} skip={wins[0]?.id} />
    </>
  );
}

/** What was written down about a day */
export function Remembered({ day, skip }: { day: Day; skip?: string }) {
  const data = useData();
  const plan = dayPlan(data, day);
  const wins = data.wins.filter((win) => win.day === day && win.id !== skip);
  if (!wins.length && !plan.who && !plan.learned) return null;
  return (
    <div className="mt-6 flex flex-col gap-7">
      {wins.length > 0 && (
        <Said title={skip ? "Also great" : "What was great"}>
          <ul className="flex flex-col gap-2">
            {wins.map((win) => (
              <li key={win.id} className={`${colorOf(data, win.categoryId)} flex gap-3`}>
                <Icon name={win.kind === "win" ? "check" : "spark"} className="mt-1.5 text-life-ink" />
                {win.text}
              </li>
            ))}
          </ul>
        </Said>
      )}
      {plan.who && <Said title="Who you were">{plan.who}</Said>}
      {plan.learned && <Said title="What you learned">{plan.learned}</Said>}
    </div>
  );
}

function Said({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h3 dir="auto" className="text-label text-muted">{title}</h3>
      <div className="mt-1 text-title text-pretty wrap-anywhere">{children}</div>
    </section>
  );
}

/** A day that has gone by */
export function Past({ day }: { day: Day }) {
  const data = useData();
  const ui = useUi();
  const name = inSentence(day);
  const results = blocksOn(data, day);
  if (dayPlan(data, day).closedOn) return <Closed day={day} />;
  return (
    <>
      <Face
        label={capital(name)}
        small={results.length ? `${capital(name)} is still open. There's no rush.` : `${capital(name)} wasn't planned, and that's fine.`}
        up={0.4}
        actions={
          <>
            <Button size="lg" onClick={() => ui.openCloseDay(day)}>
              {results.length ? "Close the day" : "Write it down"}
            </Button>
          </>
        }
      >
        <Big>{`What was great ${name === "yesterday" ? "yesterday" : "that day"}?`}</Big>
      </Face>
      <Remembered day={day} />
      {results.length > 0 && (
        <section aria-labelledby="results" className="mt-6">
          <SectionTitle as="h3" id="results">
            What you were after
          </SectionTitle>
          <ul className="mt-2 flex flex-col gap-4">
            {results.map((block) => (
              <li key={block.id}>
                <ResultRow block={block}>{block.achievedOn && "Got it"}</ResultRow>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

/** A day ahead that's already planned */
export function Ready({ day, onPlan }: { day: Day; onPlan: () => void }) {
  const data = useData();
  const name = capital(inSentence(day));
  const first = nextUp(data, day, -1);
  const many = dayResults(data, day).length;
  const change = (
    <Button variant="secondary" onClick={onPlan}>
      {first ? "Change the plan" : "Choose a Result"}
    </Button>
  );
  if (!first)
    return (
      <Face label={`${name} is open`} small="Nothing planned yet, and that's fine." up={0.4} actions={change}>
        <Big>{`${name} is open.`}</Big>
      </Face>
    );
  return (
    <div className={colorOf(data, first.block.categoryId)}>
      <Face label={`${name} is ready`} small={`${name} is ready. ${many === 1 ? "You want" : "It starts with"}${first.slot?.start ? ` this, at ${clock(first.slot.start)}` : " this"}.`} up={0.5} actions={change}>
        <Big>{nameOfBlock(first.block)}</Big>
        <p dir="auto" className="text-body text-pretty wrap-anywhere md:text-title">{first.block.purpose}</p>
      </Face>
    </div>
  );
}
