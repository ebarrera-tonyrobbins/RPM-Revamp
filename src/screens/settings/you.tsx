"use client";

import type { ReactNode } from "react";
import { Lit } from "@/components/shared/lit";
import { InlineText } from "@/components/shared/text";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { useData } from "@/lib/data/store";
import { clock } from "@/lib/dates";
import { change } from "./change";
import { Face } from "./face";
import { DAYS, WHY_EVENING, WHY_MORNING, whyThisDay } from "./words";

const H = 60;
/** Every half hour between two times, and the chosen one if it falls in between */
const times = (from: number, to: number, chosen: number) => [...new Set([...Array.from({ length: (to - from) / 30 + 1 }, (_, i) => from + i * 30), chosen])].sort((a, b) => a - b);

/** Who they are and the rhythm they keep, as one sentence about themselves. The underlined words are what you can change. */
export function You() {
  const { settings } = useData();
  const { planningDay, planningTime, morningTime, eveningTime } = settings;
  return (
    <section aria-labelledby="you">
      <h2 id="you" className="sr-only">
        You and your rhythm
      </h2>
      <Lit up={0.55} as="div" className="flex min-h-[24rem] flex-col justify-end gap-3 p-6 md:min-h-[22rem] md:p-9">
        <div className="mb-auto md:mb-10">
          <Face />
        </div>
        <div className="text-title font-medium md:max-w-[62%]">
          <InlineText label="Your name" placeholder="Your name" value={settings.name} onChange={(name) => change({ name }, { merge: "name" })} />
        </div>
        {/* Not a paragraph, because the menus open inside it */}
        <div className="text-result leading-[1.35] font-medium tracking-tight text-pretty md:max-w-[64%]">
          I plan my week on{" "}
          <Word name="Planning day" now={DAYS[planningDay]} options={[1, 2, 3, 4, 5, 6, 0].map((day) => ({ label: DAYS[day], on: day === planningDay, pick: () => change({ planningDay: day }) }))} /> at{"\u00a0"}
          <Time name="Planning time" now={planningTime} from={5 * H} to={23 * H} onPick={(planningTime) => change({ planningTime })} />. My mornings start at{"\u00a0"}
          <Time name="Mornings start" now={morningTime} from={4 * H} to={12 * H} onPick={(morningTime) => change({ morningTime })} /> and my evenings at{"\u00a0"}
          <Time name="Evenings start" now={eveningTime} from={15 * H} to={23 * H + 30} onPick={(eveningTime) => change({ eveningTime })} />.
        </div>
      </Lit>
      <dl className="mt-6 grid gap-x-8 gap-y-5 md:mt-7 md:grid-cols-[1.35fr_1fr_1.15fr]">
        <Why word={`${DAYS[planningDay]} at ${clock(planningTime)}`}>{whyThisDay(planningDay)}</Why>
        <Why word={clock(morningTime)}>{WHY_MORNING}</Why>
        <Why word={clock(eveningTime)}>{WHY_EVENING}</Why>
      </dl>
    </section>
  );
}

const Why = ({ word, children }: { word: string; children: ReactNode }) => (
  <div>
    <dt className="text-label font-medium">{word}</dt>
    <dd className="mt-0.5 text-label text-pretty text-muted">{children}</dd>
  </div>
);

function Time({ name, now, from, to, onPick }: { name: string; now: number; from: number; to: number; onPick: (time: number) => void }) {
  return <Word name={name} now={clock(now)} options={times(from, to, now).map((time) => ({ label: clock(time), on: time === now, pick: () => onPick(time) }))} />;
}

/** A word in the sentence that opens its other choices */
function Word({ name, now, options }: { name: string; now: string; options: { label: string; on: boolean; pick: () => void }[] }) {
  // A long list opens where the chosen one is
  const show = (open: boolean) => open && requestAnimationFrame(() => document.querySelector('.rhythm-menu [aria-checked="true"]')?.scrollIntoView({ block: "center" }));
  return (
    <DropdownMenu
      title={name}
      menuClassName="rhythm-menu max-h-80! overflow-y-auto! overscroll-contain"
      onOpenChange={show}
      items={options.map(({ label, on, pick }) => ({ label, checked: on, onSelect: pick }))}
      trigger={({ triggerProps }) => (
        <button
          type="button"
          {...triggerProps}
          aria-label={`${name}: ${now}. Change`}
          className="relative cursor-pointer rounded-small whitespace-nowrap underline decoration-white/50 decoration-[0.05em] underline-offset-[0.2em] transition-colors duration-150 after:absolute after:-inset-x-1 after:-inset-y-1 hover:decoration-white"
        >
          {now}
        </button>
      )}
    />
  );
}
