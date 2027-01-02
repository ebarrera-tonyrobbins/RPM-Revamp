"use client";

import { useMemo } from "react";
import { CategoryLabel, Dot } from "@/components/shared/category";
import { Lit } from "@/components/shared/lit";
import { Page } from "@/components/shared/page";
import { EmptyNote } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { colorOf, findCategory } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { bigText, MenuWord } from "../today/bits";
import { chaptersOf, dateOf, entriesOf, opener, spansOf, whoOf, type Chapter, type Entry } from "./entries";
import { InCommon } from "./in-common";
import { Press, Words } from "./words";

/** With this few, every one of them deserves large words */
const FEW = 8;

/**
 * A season or a year, to live through again. The course floods people with great memories: slowly at first, one at a time,
 * then faster, until they run together (Day 10, track 3). Each month here reads like that.
 */
export function LookBack({ span: spanId, part }: { span: string; part: string }) {
  const data = useData();
  const ui = useUi();
  const now = useToday();
  const all = useMemo(() => entriesOf(data), [data]);
  const spans = spansOf(all.map((entry) => entry.day), now);
  const span = spans.find((one) => one.id === spanId) ?? spans[0];
  const category = findCategory(data, part);
  const entries = all.filter((entry) => entry.day >= span.from && entry.day <= span.to && (!category || entry.categoryId === part));
  const first = opener(entries, now);
  const rest = entries.filter((entry) => entry !== first);
  const few = entries.length <= FEW;
  const who = category ? [] : whoOf(data, span);
  const parts = data.categories.filter((one) => one.id === part || all.some((entry) => entry.categoryId === one.id));

  const go = (to: string, of: string) => ui.go(`/journal?back=${to}${of ? `&part=${of}` : ""}`);
  const see = (entry: Entry) => (entry.from && "block" in entry.from ? ui.openResult(entry.from.block) : ui.go(`/journal?day=${entry.day}`));

  return (
    <Page
      title="Look back"
      back={{ label: "the Journal", path: "/journal" }}
      actions={
        <div className="flex min-w-0 flex-wrap items-center gap-x-6">
          <DropdownMenu
            title="Look back over"
            items={spans.map((one) => ({ label: one.name, checked: one.id === span.id, onSelect: () => go(one.id, part) }))}
            trigger={({ triggerProps }) => (
              <MenuWord {...triggerProps} aria-label={`Looking back over: ${span.name}. Change`}>
                {span.name}
              </MenuWord>
            )}
          />
          {parts.length > 0 && (
            <DropdownMenu
              align="end"
              title="One part of life, over time"
              items={[
                { label: "All of life", checked: !category, onSelect: () => go(span.id, "") },
                ...parts.map((one) => ({
                  label: one.name || "A category without a name",
                  icon: (
                    <span className={colorOf(data, one.id)}>
                      <Dot className="block size-2.5!" />
                    </span>
                  ),
                  checked: one.id === part,
                  onSelect: () => go(span.id, one.id),
                })),
              ]}
              trigger={({ triggerProps }) => (
                <MenuWord {...triggerProps} aria-label={`Part of life: ${category?.name ?? "all of it"}. Change`}>
                  {category?.name ?? "All of life"}
                </MenuWord>
              )}
            />
          )}
        </div>
      }
    >
      {!first ? (
        <EmptyNote action={<Button onClick={() => ui.go("/journal?write")}>Write one down</Button>}>
          Nothing is written down here yet. Something you remember from any day can still go in.
        </EmptyNote>
      ) : (
        <article>
          <Opening entry={first} when={dateOf(first.day, now, span.id === "all")} onSee={() => see(first)} />
          {category?.vision && (
            <section className={`${colorOf(data, part)} mt-14 md:mt-20`}>
              <h2 className="flex flex-wrap items-center gap-x-3 text-label text-muted">
                The life you want here <CategoryLabel id={part} />
              </h2>
              <p className="mt-1 max-w-prose text-heading text-pretty wrap-anywhere">{category.vision}</p>
            </section>
          )}
          {few ? (
            <ul className="mt-16 flex flex-col gap-16 md:mt-24 md:gap-24">
              {[...rest].reverse().map((entry, i) => (
                <Large key={entry.id} entry={entry} when={dateOf(entry.day, now, span.id === "all")} aside={i % 2 === 1} named={!category} onSee={() => see(entry)} />
              ))}
            </ul>
          ) : (
            chaptersOf(rest, span.id === "all").map((chapter) => <Month key={chapter.month} chapter={chapter} now={now} named={!category} onSee={see} />)
          )}
          {who.length > 0 && (
            <section className="mt-24 md:mt-32">
              <h2 className="text-label text-muted">Who you were</h2>
              <p className="mt-2 text-result font-medium tracking-tight text-pretty wrap-anywhere">{who.join(", ")}</p>
            </section>
          )}
          <InCommon key={`${span.id} ${part}`} entries={entries} onSee={see} />
          <footer className="mt-24 flex flex-col items-start gap-3 md:mt-32">
            <p className="text-heading font-medium tracking-tight">Did something else come back to you?</p>
            <Button size="lg" variant="secondary" onClick={() => ui.go("/journal?write")}>
              Write it down
            </Button>
          </footer>
        </article>
      )}
    </Page>
  );
}

const hrefOf = (entry: Entry) => `/journal?day=${entry.day}${entry.from && "block" in entry.from ? `&result=${entry.from.block}` : ""}`;

/** One memory on its own, before all the others */
function Opening({ entry, when, onSee }: { entry: Entry; when: string; onSee: () => void }) {
  const data = useData();
  return (
    <div className={colorOf(data, entry.categoryId)}>
      <Lit up={1} aria-label={entry.text} className="flex min-h-[30rem] flex-col justify-end gap-4 p-6 pt-36 md:min-h-[33rem] md:justify-center md:p-12">
        <h2 className={`md:max-w-[62%] ${entry.text.length <= 90 ? "text-display font-medium tracking-tight text-balance wrap-anywhere" : bigText(entry.text)}`}>
          <button type="button" onClick={onSee} className="line-clamp-10 cursor-pointer text-left">
            {entry.text}
          </button>
        </h2>
        {entry.why && <p className="text-title text-pretty wrap-anywhere md:max-w-[62%]">{entry.why}</p>}
        <p className="flex flex-wrap gap-x-3 text-label md:max-w-[62%]">
          <span className="font-medium">{when}</span>
          <span>{findCategory(data, entry.categoryId)?.name}</span>
        </p>
      </Lit>
    </div>
  );
}

function Month({ chapter, now, named, onSee }: { chapter: Chapter; now: string; named: boolean; onSee: (entry: Entry) => void }) {
  return (
    <section aria-label={chapter.name} className="mt-24 md:mt-32">
      <h2 className="text-label text-muted">{chapter.name}</h2>
      <ul className="mt-5 flex flex-col gap-12 md:gap-16">
        {chapter.big.map((entry, i) => (
          <Large key={entry.id} entry={entry} when={dateOf(entry.day, now, false)} aside={i % 2 === 1} named={named} onSee={() => onSee(entry)} />
        ))}
      </ul>
      {chapter.rest.length > 0 && <Flood entries={chapter.rest} named={named} onSee={onSee} />}
    </section>
  );
}

/** A memory with room around it */
function Large({ entry, when, aside, named, onSee }: { entry: Entry; when: string; aside: boolean; /** Says which part of life, unless the whole page is about one */ named: boolean; onSee: () => void }) {
  const data = useData();
  const size = entry.text.length > 200 ? "text-heading" : entry.kind === "moment" ? "text-display max-md:text-[32px] max-md:leading-[38px]" : "text-result";
  return (
    <li className={`${colorOf(data, entry.categoryId)} max-w-[34rem] ${aside ? "md:ml-auto md:w-[72%]" : "md:w-[82%]"}`}>
      <Press onPress={onSee} label={`Open: ${entry.text}`}>
        <Words text={entry.text} className={`${size} font-medium tracking-tight ${entry.kind === "moment" ? "text-life-ink" : ""}`} />
      </Press>
      {entry.why && <p className="mt-2 text-title text-pretty wrap-anywhere text-muted">{entry.why}</p>}
      <p className="mt-3 flex flex-wrap items-center gap-x-3 text-caption text-muted">
        <span>{when}</span>
        {named && <CategoryLabel id={entry.categoryId} />}
      </p>
    </li>
  );
}

/** Everything else from a month, running together, one part of life after another */
function Flood({ entries, named, onSee }: { entries: Entry[]; named: boolean; onSee: (entry: Entry) => void }) {
  const data = useData();
  const parts = [...new Set(entries.map((entry) => entry.categoryId))];
  return (
    <div className="mt-14 text-heading leading-[1.7] text-pretty md:mt-20">
      {parts.map((part, at) => (
        <ul key={part} className={`${colorOf(data, part)} inline`}>
          {entries
            .filter((entry) => entry.categoryId === part)
            .map((entry, i, { length }) => (
              <li key={entry.id} className="inline">
                {named && i === 0 && <CategoryLabel id={part} className="mr-2 align-middle text-caption" />}
                {/* A link, because a button can't run on to the next line */}
                <a
                  href={hrefOf(entry)}
                  onClick={(e) => {
                    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
                    e.preventDefault();
                    onSee(entry);
                  }}
                  className="wrap-anywhere text-life-ink decoration-1 underline-offset-4 hover:underline"
                >
                  {entry.text}
                </a>
                {(i < length - 1 || at < parts.length - 1) && (
                  <span aria-hidden="true" className="text-muted">
                    {" · "}
                  </span>
                )}
              </li>
            ))}
        </ul>
      ))}
    </div>
  );
}
