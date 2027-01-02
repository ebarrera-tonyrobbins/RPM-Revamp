"use client";

import { useState, type ReactNode } from "react";
import { Fold } from "@/components/shared/fold";
import { Icon } from "@/components/shared/icon";
import { Page } from "@/components/shared/page";
import { EmptyNote } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { useTitle } from "@/components/shared/use-title";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { findCategory } from "@/lib/data/select";
import { quietly, update, useData } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";
import { bringBack, twinKey, twinOf } from "./changes";
import { hasPlay, InPlay, Wins } from "./here";
import { VisionLight } from "./light";
import { Lines, type ListPart } from "./lines";
import { NameField } from "./name-field";
import { betterNames } from "./names";
import { Words } from "./naming";
import { Outcomes } from "./outcomes";
import { edit, nameOfPart } from "./parts";
import { Row } from "./row";
import { PartSettings } from "./settings";
import { Twin } from "./twin";

/** In the order of the course's Magnificent 7 */
const LISTS: ListPart[] = ["roles", "thrive", "resources", "oneYear", "ninetyDays"];

const ASKS = {
  vision: { question: "What do I ultimately want this to look like?", start: "I am" },
  purpose: { question: "Why does that matter? What will it give me?", start: "Because" },
};

/** One part of life in full. It reads like a page first, and every word on it can be changed. */
export function CategoryScreen({ id }: { id: string }) {
  const data = useData();
  const ui = useUi();
  const category = findCategory(data, id);
  if (!category)
    return (
      <Page title="My Life">
        <EmptyNote action={<Button onClick={() => ui.go("/life")}>See the parts of my life</Button>}>This part of life isn&apos;t here any more.</EmptyNote>
      </Page>
    );
  return <Open key={id} category={category} />;
}

function Open({ category }: { category: Category }) {
  const data = useData();
  const ui = useUi();
  const { id } = category;
  useTitle(nameOfPart(category));
  const set = (change: Partial<Category>, merge: string) => update((draft) => edit(draft, id, change), { merge: `${merge}-${id}` });
  // A vision and a purpose are the very minimum (Day 4, track 15). Until both are there, they're all that's asked.
  const both = Boolean(category.vision.trim() && category.purpose.trim());
  const [begun, setBegun] = useState(both);
  const [filled] = useState(() => LISTS.filter((part) => category[part].length));

  const rows: Record<ListPart, ReactNode> = {
    roles: (
      <Row key="roles" title="Roles" tip="roles">
        <Lines category={category} part="roles" one="Role" question="Who would I ideally like to be?" add="Add a role" flow className="text-heading font-medium tracking-tight text-life-ink" />
      </Row>
    ),
    thrive: (
      <Row key="thrive" title="3 to Thrive" tip="categoryThrive">
        <Lines category={category} part="thrive" one="Focus" question="Which three things would have the biggest impact?" add="Add a focus" most={3} numbered className="text-heading tracking-tight" />
        {category.thrive.length > 3 && <p className="mt-2 text-label text-pretty text-muted">More than three now. Which three would have the biggest impact?</p>}
      </Row>
    ),
    resources: (
      <Row key="resources" title="Resources" tip="resources">
        <Lines category={category} part="resources" one="Resource" question="Who or what do I have that can help me?" add="Add a resource" className="text-body" />
      </Row>
    ),
    oneYear: (
      <Row key="oneYear" title="In a year" tip="outcomes">
        <Outcomes category={category} part="oneYear" question="What am I committed to achieving a year from now?" />
      </Row>
    ),
    ninetyDays: (
      <Row key="ninetyDays" title="In 90 days">
        <Outcomes category={category} part="ninetyDays" question="What has to be true in the next 90 days?" />
      </Row>
    ),
  };
  const play = (
    <Row key="play" title="What I'm after now">
      <InPlay category={category} />
    </Row>
  );
  const first = !begun || hasPlay(data, id);

  return (
    <main id="main" className={`life-${category.color} phone-end mx-auto w-full max-w-[52rem] px-4 pb-20 md:px-8`}>
      <div className="flex items-center justify-between pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 md:pt-7 md:pb-3">
        <button type="button" onClick={() => ui.go("/life")} aria-label="Back to My Life" className="press -ml-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-2 pr-3.5 text-label text-muted hover:bg-subtle hover:text-ink">
          <Icon name="left" />
          My Life
        </button>
        <div className="flex items-center gap-1 md:hidden">{ui.corner}</div>
      </div>

      {/* The rest waits until they're done writing, so nothing moves under their words */}
      <div onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setBegun(both)}>
        <VisionLight
          id={id}
          of={category.area}
          label={nameOfPart(category)}
          above={
            <>
              <div className="absolute top-4 right-4 z-10 md:top-5 md:right-5">
                <PartSettings category={category} />
              </div>
              <h1 className="mt-24 mb-3 text-heading font-medium tracking-tight md:mt-0 md:mb-4 md:max-w-[64%]">
                <NameField category={category} />
              </h1>
            </>
          }
          vision={category.vision}
          purpose={category.purpose}
          asks={ASKS}
          onChange={(part, text) => set({ [part]: text }, part)}
        />
      </div>
      <Beside category={category} named={!begun} />

      <div className="mt-3 flex flex-col md:mt-5">
        {first && play}
        {begun ? LISTS.map((part) => rows[part]) : filled.map((part) => rows[part])}
        {!first && play}
        <Wins category={category} />
      </div>
      {!begun && filled.length < LISTS.length && (
        <div className="border-t border-line pt-4">
          <Fold label={filled.length ? "More you can add here, whenever you like" : "Roles, resources and outcomes, whenever you like"}>
            <div className="flex flex-col">{LISTS.filter((part) => !filled.includes(part)).map((part) => rows[part])}</div>
          </Fold>
        </div>
      )}
    </main>
  );
}

/** One quiet line under the light: it's put away, or its name could have more life in it */
function Beside({ category, named }: { category: Category; /** Something else comes first */ named: boolean }) {
  const data = useData();
  const { seen } = data;
  const key = `name-${category.id}`;
  const better = betterNames(category.name);
  if (category.archived)
    return (
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-label text-muted">Put away. Nothing in it is lost.</p>
        <Button size="sm" variant="secondary" onClick={() => update((draft) => bringBack(draft, category.id), `${nameOfPart(category)} is back`)}>
          Bring it back
        </Button>
      </div>
    );
  if (twinOf(data, category) && !seen.includes(twinKey(category))) return <Twin page category={category} className="mt-5" />;
  if (named || !better.length || seen.includes(key)) return null;
  return (
    <div className="mt-5">
      <Words label="A name that makes you want to open it?" words={better.map((text) => ({ text }))} onPick={({ text }) => update((draft) => edit(draft, category.id, { name: text }), `Now called ${text}`)}>
        <IconButton size="sm" label="Keep the name as it is" icon={<Icon name="close" size={14} />} onClick={() => quietly((draft) => void draft.seen.push(key))} />
      </Words>
    </div>
  );
}
