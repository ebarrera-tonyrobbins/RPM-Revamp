"use client";

import { InlineText, SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { useToday } from "@/components/shared/use-now";
import { planAhead } from "@/lib/data/actions";
import { weekPlan } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import type { Block } from "@/lib/data/types";
import { addDays } from "@/lib/dates";

/** What the weekly plan said might get in the way, and the backup plan. Here it's at hand on the day itself, which is when it's needed. */
export function Ahead({ block }: { block: Block }) {
  const data = useData();
  const now = useToday();
  const week = [now, addDays(now, 7)].find((day) => weekPlan(data, day).ahead.some((one) => one.blockId === block.id));
  const ahead = week && weekPlan(data, week).ahead.find((one) => one.blockId === block.id);
  if (!week || !ahead || (!ahead.challenge && !ahead.backup) || block.achievedOn) return null;
  const write = (key: "challenge" | "backup") => (text: string) => update((draft) => planAhead(draft, week, block.id, { [key]: text }), { merge: `${key}-${block.id}` });
  return (
    <section>
      <SectionTitle>
        If something gets in the way <Tip id="ahead" />
      </SectionTitle>
      <div className="mt-1 text-body text-muted">
        <InlineText label="What might get in the way" placeholder="Anything likely to come up?" value={ahead.challenge} onChange={write("challenge")} />
      </div>
      <div className="mt-1 text-title">
        <InlineText label="Backup plan" placeholder="Then what will I do?" value={ahead.backup} onChange={write("backup")} />
      </div>
    </section>
  );
}
