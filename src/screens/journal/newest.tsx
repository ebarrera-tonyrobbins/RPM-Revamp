"use client";

import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { colorOf, findCategory } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { bigText, Face } from "../today/bits";
import type { Editing } from "./day";
import { EditEntry } from "./edit";
import { dateOf, type JournalDay } from "./entries";
import { Press, Words } from "./words";

/** What the light tells: the last day with a magic moment, a Result or a win, however long ago. Otherwise the last thing they learned. Who they were never stands there alone. */
export const lightOf = (days: JournalDay[]) => days.find((day) => day.entries.length) ?? days.find((day) => day.learned);
export const toldFirst = (day: JournalDay) => day.entries[0]?.id ?? "learned";

const size = (text: string) => (text.length <= 64 ? "text-display font-medium tracking-tight text-pretty wrap-anywhere" : bigText(text));

/** That day on the light, in the person's own words */
export function Newest({ day, now, editing, onWrite }: { day: JournalDay; now: string; editing: Editing; onWrite: () => void }) {
  const data = useData();
  const ui = useUi();
  const entry = day.entries[0];
  const text = entry?.text ?? day.learned;
  const look = size(text);
  const changing = entry && !entry.from && editing.id === entry.id;
  const open = () => (!entry ? undefined : entry.from ? ("block" in entry.from ? ui.openResult(entry.from.block) : ui.go(`/projects/${entry.from.project}`)) : editing.set(entry.id));
  return (
    <div id={`day-${day.day}`} className={`scroll-mt-24 ${colorOf(data, entry?.categoryId)}`}>
      <Face
        label={text}
        up={entry?.kind === "moment" ? 0.9 : 0.6}
        className="min-h-[24rem]!"
        small={
          !changing && (
          <>
            <span className="font-medium">{dateOf(day.day, now)}</span>
            <span>{entry ? findCategory(data, entry.categoryId)?.name : "What you learned"}</span>
          </>
          )
        }
        actions={
          !changing && (
            <>
              <Button id="journal-add" size="lg" onClick={onWrite}>
                Add to today
              </Button>
              <Button size="lg" variant="ghost" onClick={() => ui.go("/journal?back=season")}>
                Look back
              </Button>
            </>
          )
        }
      >
        {changing ? (
          <EditEntry entry={entry} className={look} onDone={() => editing.set(null)} />
        ) : (
          <>
            <h2 className={look}>
              {entry ? (
                <Press id={`entry-${entry.id}`} onPress={open} label={`${entry.from ? "Open" : "Change"}: ${text}`}>
                  <Words text={text} />
                </Press>
              ) : (
                <Words text={text} />
              )}
            </h2>
            {entry?.why && <p dir="auto" className="text-body text-pretty wrap-anywhere md:text-title">{entry.why}</p>}
          </>
        )}
      </Face>
    </div>
  );
}
