"use client";

import type { ReactNode } from "react";
import { SectionTitle } from "@/components/shared/text";
import { Switch } from "@/components/ui/switch";
import type { Choices } from "@/lib/transfer";
import { Choice } from "./menu";
import { People } from "./people";
import type { Seen } from "./use-file";
import { count, few, listed, many, monthOf } from "./words";

const HISTORY: Record<Choices["history"], string> = { wins: "All of it", whole: "All of it, with its actions", year: "The last year", none: "Leave it out" };
const OLDER: Record<Choices["older"], string> = { all: "All of them", year: "From the last year", none: "Leave them out" };

/** Where everything goes, in the order they'll meet it. What stays behind is said too. */
export function Places({ seen }: { seen: Seen }) {
  const { sorted, next, choices, change } = seen;
  const { found, lists } = sorted;
  const { sum } = next;
  const { stays } = sum;
  const fresh = (one: { fate: string }) => one.fate === "new" || (one.fate === "away" && choices.back);
  const projects = lists.projects.filter((one) => fresh(one) && one.place === "open" && choices.projects[one.item.id] !== "out").map((one) => one.item.result);
  const ahead = lists.slots.filter((one) => fresh(one) && one.place === "ahead").length;
  const aside = sum.aside + sum.thoughtsAside;
  const finished = sum.history + stays.history;
  const people = lists.people.filter(fresh);
  const left = [
    stays.past > 0 && `${many(stays.past, "time")} on your calendar that ${stays.past === 1 ? "has" : "have"} gone by`,
    stays.done > 0 && `${many(stays.done, "captured item")} you already did`,
    stays.dropped > 0 && `${many(stays.dropped, "Result")} you canceled`,
    stays.projects > 0 && many(stays.projects, "archived project"),
    stays.left > 0 && `${many(stays.left, "other thing")} you left out`,
  ];
  const kept = listed(left);
  const rows = [
    (sum.open > 0 || sum.thoughts > 0) && (
      <Place key="week" title="This Week">
        {listed([sum.open > 0 && many(sum.open, "Result"), sum.thoughts > 0 && many(sum.thoughts, "captured thought")])} {sum.open + sum.thoughts === 1 ? "waits" : "wait"} for when you plan your week.
      </Place>
    ),
    (aside > 0 || stays.older > 0) && (
      <Place
        key="aside"
        title="Set aside"
        control={
          !found.own && (
            <Choice
              name={`Older Results: ${OLDER[choices.older]}`}
              label={OLDER[choices.older]}
              items={(Object.keys(OLDER) as Choices["older"][]).map((one) => ({ label: OLDER[one], checked: one === choices.older, onSelect: () => change((draft) => void (draft.older = one)) }))}
            />
          )
        }
      >
        {aside > 0 ? `${listed([sum.aside > 0 && many(sum.aside, "older Result"), sum.thoughtsAside > 0 && many(sum.thoughtsAside, "older thought")])} that ${aside === 1 ? "is" : "are"} still open. ${aside === 1 ? "It's" : "They're"} out of every plan, and you can bring ${aside === 1 ? "it" : "any of them"} back from This Week.` : ""}
        {stays.older > 0 && ` ${count(stays.older)} ${stays.older === 1 ? "stays" : "stay"} in your file.`}
      </Place>
    ),
    projects.length > 0 && (
      <Place key="projects" title="Projects">
        {few(projects)}.
      </Place>
    ),
    finished > 0 && (
      <Place
        key="journal"
        title="Journal"
        control={
          <Choice
            name={`What you finished: ${HISTORY[choices.history]}`}
            label={HISTORY[choices.history]}
            items={(Object.keys(HISTORY) as Choices["history"][])
              .filter((one) => one !== "whole" || !found.own)
              .map((one) => ({
                label: HISTORY[one],
                description: one === "wins" && !found.own ? "Each one in your words, on its day" : one === "whole" ? "Takes up much more room" : undefined,
                checked: one === choices.history,
                onSelect: () => change((draft) => void (draft.history = one)),
              }))}
          />
        }
      >
        {sum.history > 0 && `${many(sum.history, "thing")} you finished${sorted.first && choices.history !== "year" ? `, back to ${monthOf(sorted.first)}` : ""}. ${sum.history === 1 ? "It goes to its" : "Each one goes to its own"} day${found.own || choices.history === "whole" ? "" : " as a win"}.`}
        {stays.history > 0 && ` ${count(stays.history)} ${stays.history === 1 ? "stays" : "stay"} in your file.`}
      </Place>
    ),
    ahead > 0 && (
      <Place key="calendar" title="Calendar" control={<Switch aria-label="Put them on my calendar" checked={choices.times} onChange={(e) => change((draft) => void (draft.times = e.target.checked))} />}>
        {many(ahead, "time is", "times are")} still ahead. {choices.times ? `${ahead === 1 ? "It goes" : "They go"} on your calendar.` : `${ahead === 1 ? "It only goes" : "They only go"} on your calendar if you say so.`}
      </Place>
    ),
    people.length > 0 && (
      <Place key="people" title="With others">
        <People people={people} seen={seen} />
      </Place>
    ),
    kept && (
      <Place key="stays" title="Left in your file">
        {kept} {left.filter(Boolean).length === 1 && /^1 /.test(kept) ? "doesn't" : "don't"} come along.
      </Place>
    ),
    sum.stays.away + (choices.back ? 1 : 0) > 0 && (
      <Place key="away" title="Gone before" control={<Switch aria-label="Bring back what I took out" checked={choices.back} onChange={(e) => change((draft) => void (draft.back = e.target.checked))} />}>
        {choices.back ? "What you took out or used up here since last time comes back too." : `${many(stays.away, "thing")} came before, and you took ${stays.away === 1 ? "it" : "them"} out or used ${stays.away === 1 ? "it" : "them"} up since. ${stays.away === 1 ? "It stays" : "They stay"} away.`}
      </Place>
    ),
  ].filter(Boolean);
  if (!rows.length) return null;
  return (
    <section>
      <SectionTitle>{next.record.count > 0 || sum.updated > 0 ? "Where it all goes" : "Still in your file"}</SectionTitle>
      <div className="mt-1">{rows}</div>
    </section>
  );
}

function Place({ title, control, children }: { title: string; control?: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-0.5 border-b border-line py-4 md:grid-cols-[11rem_minmax(0,1fr)_auto] md:py-5">
      <h3 className="text-body font-medium">{title}</h3>
      <div className="text-body text-pretty wrap-anywhere text-muted max-md:col-span-2 max-md:row-start-2">{children}</div>
      {control && <div className="flex items-start justify-end max-md:col-start-2 max-md:row-start-1 max-md:-my-2.5 md:-my-1.5"><div className="flex min-h-11 items-center md:min-h-9">{control}</div></div>}
    </div>
  );
}
