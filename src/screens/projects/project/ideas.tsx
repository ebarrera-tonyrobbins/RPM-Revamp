"use client";

import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { AiInvite, Reading, useWait } from "@/components/shared/ai";
import { Icon } from "@/components/shared/icon";
import { intoPile, isStill } from "@/components/shared/motion";
import { SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { getData, say, update, useData } from "@/lib/data/store";
import type { Project } from "@/lib/data/types";
import { addGroup, moveIdeas, settleIdeas, ungroup } from "../data/changes";
import { makeGroups } from "../data/make-groups";
import { ENOUGH, partsOf } from "../data/read";
import { many } from "../words";
import { AddIdea } from "./add-idea";
import { Groups } from "./groups";

/* The same look as gathering on This Week, in screens/week/gather.tsx */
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

/** Everything a project could take, out of their head. It gathers into a few groups, and each one says what it's really after. */
export function Ideas({ project, shaping, onShaping, main, children }: { project: Project; shaping: string | null; onShaping: (id: string | null) => void; /** Right now this is what moves the project */ main: boolean; children?: ReactNode }) {
  const data = useData();
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [piling, setPiling] = useState(false);
  const { slow, during, skip } = useWait();
  /** Loose thoughts that were already looked at, so there's no point in offering it again */
  const [tried, setTried] = useState<string[]>([]);
  /** Each time thoughts are gathered, the groups start over. pile is where the thoughts come from while they settle. */
  const [round, setRound] = useState<{ n: number; pile: { x: number; y: number } | null }>({ n: 0, pile: null });
  const { ideas, groups } = partsOf(data, project, shaping);
  const total = ideas.length + groups.reduce((sum, group) => sum + group.actions.length, 0);

  /** again starts over with every thought. Otherwise only the loose ones find a group. */
  const gather = async (again = false) => {
    if (piling) return;
    const fresh = again || !groups.length;
    setPiling(fresh);
    if (fresh && section.current!.getBoundingClientRect().top > window.innerHeight * 0.3) section.current!.scrollIntoView({ behavior: isStill() ? "auto" : "smooth" });
    try {
      const now = partsOf(getData()!, project, shaping);
      const [made, pile] = await Promise.all([during((signal) => makeGroups(again ? [...now.ideas, ...now.groups.flatMap((group) => group.actions)] : now.ideas, again ? [] : now.groups, project, signal)), fresh ? intoPile(stage.current) : null]);
      const placed = new Set([...made.groups.flat(), ...made.joins.flatMap((one) => one.ids)]);
      if (!placed.size) say("Nothing here clearly belongs together. Start a group and move thoughts into it.");
      // In one go, so the groups start where the pile is
      flushSync(() => {
        if (placed.size || again)
          update(
            (draft) => {
              if (again) ungroup(draft, project.id);
              made.joins.forEach(({ to, ids }) => moveIdeas(draft, project.id, ids, to));
              settleIdeas(draft, project.id, made.groups);
            },
            again ? "Gathered again" : "Gathered",
          );
        setPiling(false);
        setTried(now.ideas.map((idea) => idea.id));
        if (fresh) setRound(({ n }) => ({ n: n + 1, pile }));
      });
      window.setTimeout(() => setRound(({ n }) => ({ n, pile: null })), 1400);
    } catch {
      say("That didn't work. Your thoughts are still here.");
    } finally {
      setPiling(false);
    }
  };

  return (
    <section ref={section} aria-label="What it could take" data-piling={piling || undefined} data-settling={round.pile ? true : undefined} className="gather scroll-mt-20">
      <style href="project-gather" precedence="default">
        {css}
      </style>
      <SectionTitle
        action={
          groups.length > 0 ? (
            <>
              {ideas.some((idea) => !tried.includes(idea.id)) && (
                <Button size="sm" variant="secondary" disabled={piling} onClick={() => gather()}>
                  {ideas.length === 1 ? "Put it with others" : "Gather these"}
                </Button>
              )}
              <DropdownMenu
                align="end"
                aria-label="More for the groups"
                items={[
                  { label: "Gather again", description: "Starts the groups over", onSelect: () => gather(true) },
                  { label: "Ungroup them all", description: "Back to one list", onSelect: () => update((draft) => ungroup(draft, project.id), "Back to one list") },
                ]}
                trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label="More for the groups" title="More" icon={<Icon name="more" />} />}
              />
            </>
          ) : ideas.length >= ENOUGH ? (
            <Button size={main ? undefined : "sm"} variant={main ? "primary" : "secondary"} disabled={piling} onClick={() => gather()}>
              Gather these
            </Button>
          ) : ideas.length > 0 ? (
            <Button size="sm" variant="ghost" onClick={() => update((draft) => void addGroup(draft, project.id), "A new group")}>
              New group
            </Button>
          ) : null
        }
      >
        {main ? "What could it take?" : "Anything else on your mind?"} <Tip id={groups.length ? "group" : "capture"} />
      </SectionTitle>
      {main && !total && <p className="text-label text-pretty text-muted">Empty your head. Every thought, in any order. They become a few Results in a moment.</p>}

      {ideas.length >= ENOUGH && !groups.length && <AiInvite className="pt-1" />}
      <AddIdea projectId={project.id} first={!total} />
      <div ref={stage}>
        {groups.length > 0 && <Count total={total} groups={groups.length} loose={ideas.length} />}
        <Groups key={round.n} box={stage} project={project} ideas={ideas} groups={groups} shaping={shaping} onShaping={onShaping} pile={round.pile} />
      </div>
      {children}
      {slow && <Reading onSkip={skip} />}
    </section>
  );
}

/** "14 thoughts, really 4 Results", in the person's own numbers and never prettier than it is */
function Count({ total, groups, loose }: { total: number; groups: number; loose: number }) {
  return (
    <div className="arriving pt-7 pb-3">
      <p className="text-heading tracking-tight text-pretty">
        {many(total, "thought")}, really {many(groups, "Result")}
        {loose > 0 && `, and ${loose} on ${loose === 1 ? "its" : "their"} own`}
      </p>
      <p className="text-label text-pretty text-muted">Say what you want from each, one at a time. Move anything that belongs elsewhere.</p>
    </div>
  );
}
