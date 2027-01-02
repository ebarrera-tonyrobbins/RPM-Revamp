"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/shared/icon";
import { ResultRow } from "@/components/shared/result-row";
import { isStill } from "@/components/shared/motion";
import { SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useToday } from "@/components/shared/use-now";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { getData, say, update, useData } from "@/lib/data/store";
import type { Day, Thought } from "@/lib/data/types";
import { LOOSE } from "@/lib/grouping";
import { AddThought } from "./gather/add-thought";
import { backToThoughts, byGroup, settleInto, startResult, unfinished, ungroup, type Before } from "./gather/changes";
import { Groups, type From } from "./gather/groups";
import { makeGroups } from "./gather/make-groups";
import { MakeResult } from "./gather/make-result";
import { intoPile } from "@/components/shared/motion";
import { ThoughtRow } from "./gather/thought-row";

/** From how many thoughts on it helps to gather them */
const ENOUGH = 3;
const SHOWN = 12;
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? "" : "s"}`;

/*
 * While they move, thoughts look like something you can pick up, and their lines and menus are gone.
 * useSettle gives each one its plain look back as it lands.
 */
const css = `
[data-piling] .slip { background: var(--aui-surface); box-shadow: var(--aui-shadow-card); transition: background-color 0.2s, box-shadow 0.2s; }
.gather :is(.row, .extra) { transition: border-color 0.3s, opacity 0.3s; }
.gather:is([data-piling], [data-settling]) { margin-inline: -12px; padding-inline: 12px; overflow-x: clip; }
.gather:is([data-piling], [data-settling]) .row { border-color: transparent; }
.gather:is([data-piling], [data-settling]) .extra { opacity: 0; }
[data-piling] .arriving { opacity: 0; transition: opacity 0.2s; }
[data-settling] .arriving { animation: arriving 0.5s 0.75s var(--rpm-ease) backwards; }
@keyframes arriving { from { opacity: 0; } }
`;

/** Everything captured for the week, gathering into groups, and turning a group into a Result. Used on This Week and inside the weekly plan. */
export function Gather({ week }: { /** Any day in the week, usually its Monday */ week: Day }) {
  const data = useData();
  const now = useToday();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [all, setAll] = useState(false);
  const [piling, setPiling] = useState(false);
  /** Each time everything is gathered, the groups start over. pile is where their thoughts come from, while they settle. */
  const [round, setRound] = useState<{ n: number; pile: { x: number; y: number } | null }>({ n: 0, pile: null });
  const [making, setMaking] = useState<{ id: string; before?: Before } | null>(null);
  const { all: thoughts, loose, groups } = byGroup(data, now);
  const open = unfinished(data).filter((block) => block.id !== making?.id);
  const grouped = groups.length > 0;

  /** again starts over with every thought. Otherwise only the loose ones find a group. */
  const gather = async (again = false) => {
    if (piling) return;
    const fresh = again || !grouped;
    setPiling(fresh);
    if (fresh && section.current!.getBoundingClientRect().top > window.innerHeight * 0.3) section.current!.scrollIntoView({ behavior: isStill() ? "auto" : "smooth" });
    try {
      const [made, pile] = await Promise.all([makeGroups(getData()!, again ? thoughts : loose), fresh ? intoPile(stage.current) : null]);
      // In one go, so the groups start where the pile is
      flushSync(() => {
        update((draft) => {
          if (again) ungroup(draft);
          settleInto(draft, made);
        }, again ? "Gathered again" : "Gathered");
        setPiling(false);
        if (!fresh) return;
        setRound(({ n }) => ({ n: n + 1, pile }));
      });
      window.setTimeout(() => setRound(({ n }) => ({ n, pile: null })), 1400);
    } catch {
      say("That didn't work. Your thoughts are still here.");
    } finally {
      setPiling(false);
    }
  };
  const turn = (from: From) => {
    let made: { id: string; before: Before } | null = null;
    update((draft) => void (made = startResult(draft, from)));
    setMaking(made);
  };
  const shown = all || thoughts.length <= SHOWN + 2 ? thoughts : thoughts.slice(0, SHOWN);

  return (
    <section ref={section} aria-label="On your mind" data-piling={piling || undefined} data-settling={round.pile ? true : undefined} className="gather scroll-mt-20">
      <style href="week-gather" precedence="default">
        {css}
      </style>
      <SectionTitle
        action={
          grouped ? (
            <>
              {loose.length > 0 && (
                <Button size="sm" variant="secondary" disabled={piling} onClick={() => gather()}>
                  {loose.length === 1 ? "Find it a group" : "Gather these too"}
                </Button>
              )}
              <DropdownMenu
                align="end"
                aria-label="More for the groups"
                items={[
                  { label: "Gather again", description: "Starts the groups over", onSelect: () => gather(true) },
                  { label: "Ungroup them all", description: "Back to one list", onSelect: () => update((draft) => ungroup(draft), "Back to one list") },
                ]}
                trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label="More for the groups" title="More" icon={<Icon name="more" />} />}
              />
            </>
          ) : thoughts.length >= ENOUGH ? (
            <Button size="sm" variant="secondary" disabled={piling} onClick={() => gather()}>
              Gather these
            </Button>
          ) : null
        }
      >
        On your mind <Tip id={grouped ? "group" : "capture"} />
      </SectionTitle>

      {open.length > 0 && (
        <ul aria-label="Still need their why" className="mt-4 flex flex-col gap-5 pb-4">
          {open.map((block) => (
            <li key={block.id}>
              <ResultRow
                block={block}
                onOpen={() => setMaking({ id: block.id })}
                aside={
                  <IconButton
                    size="sm"
                    label="Turn it back into thoughts"
                    title="Turn it back into thoughts"
                    icon={<Icon name="undo" />}
                    onClick={() => update((draft) => backToThoughts(draft, block.id), "Back with your thoughts")}
                  />
                }
              />
            </li>
          ))}
        </ul>
      )}

      <AddThought first={!thoughts.length} />
      <div ref={stage}>
        {grouped ? (
          <>
            <Count groups={groups} loose={loose.length} />
            <Groups key={round.n} box={stage} groups={groups} loose={loose} week={week} pile={round.pile} onResult={turn} />
          </>
        ) : (
          <ul aria-label="Captured">
            {shown.map((thought) => (
              <ThoughtRow key={thought.id} thought={thought} week={week} onResult={() => turn({ thoughtId: thought.id })} />
            ))}
          </ul>
        )}
      </div>
      {!grouped && shown.length < thoughts.length && (
        <button type="button" onClick={() => setAll(true)} className="arriving press -mx-2 flex min-h-12 cursor-pointer items-center rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
          Show all {thoughts.length}
        </button>
      )}
      {!thoughts.length && !open.length && <p className="pt-3 text-label text-pretty text-muted">Anything you capture waits here for your weekly plan.</p>}
      {making && <MakeResult key={making.id} id={making.id} before={making.before} week={week} onClose={() => setMaking(null)} />}
    </section>
  );
}

/** "14 thoughts, really 4 things", in the person's own numbers and never prettier than it is */
function Count({ groups, loose }: { groups: { group: { name: string }; thoughts: Thought[] }[]; loose: number }) {
  const full = groups.filter((one) => one.thoughts.length);
  const things = full.filter((one) => one.group.name !== LOOSE).length;
  const own = full.filter((one) => one.group.name === LOOSE).reduce((sum, one) => sum + one.thoughts.length, loose);
  const total = full.reduce((sum, one) => sum + one.thoughts.length, loose);
  if (!things) return null;
  return (
    <div className="arriving pt-7 pb-3">
      <p className="text-heading tracking-tight text-pretty">
        {many(total, "thought")}, really {many(things, "thing")}
        {own > 0 && `, and ${own} on ${own === 1 ? "its" : "their"} own`}
      </p>
      <p className="text-label text-pretty text-muted">Simple rules sorted them. Move anything that belongs elsewhere.</p>
    </div>
  );
}
