"use client";

import { Icon } from "@/components/shared/icon";
import { Page } from "@/components/shared/page";
import { EmptyNote, InlineText } from "@/components/shared/text";
import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { findCategory } from "@/lib/data/select";
import { quietly, update, useData } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";
import { InPlay, Wins } from "./here";
import { VisionLight } from "./light";
import { Lines } from "./lines";
import { betterNames } from "./names";
import { Words } from "./naming";
import { Outcomes } from "./outcomes";
import { edit, nameOfPart } from "./parts";
import { Row } from "./row";
import { PartSettings } from "./settings";

const ASKS = {
  vision: { question: "What do I ultimately want this to look like?", start: "I am" },
  purpose: { question: "Why does that matter? What will it give me?", start: "Because" },
};

/** One part of life in full, in the order of the course's Magnificent 7. It reads like a page first, and every word on it can be changed. */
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
  const set = (change: Partial<Category>, merge: string) => update((draft) => edit(draft, id, change), { merge: `${merge}-${id}` });

  return (
    <main id="main" className={`life-${category.color} phone-end mx-auto w-full max-w-[52rem] px-4 pb-20 md:px-8`}>
      <div className="flex items-center justify-between pt-[calc(0.5rem+env(safe-area-inset-top))] pb-2 md:pt-7 md:pb-3">
        <button type="button" onClick={() => ui.go("/life")} aria-label="Back to My Life" className="press -ml-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full px-2 pr-3.5 text-label text-muted hover:bg-subtle hover:text-ink">
          <Icon name="left" />
          My Life
        </button>
        <div className="flex items-center gap-1 md:hidden">{ui.corner}</div>
      </div>

      <VisionLight
        label={nameOfPart(category)}
        above={
          <>
            <div className="absolute top-4 right-4 z-10 md:top-5 md:right-5">
              <PartSettings category={category} />
            </div>
            <h1 className="mt-24 mb-3 text-heading font-medium tracking-tight md:mt-0 md:mb-4 md:max-w-[64%]">
              <InlineText label="Name of this part of life" placeholder="Name this part of life" value={category.name} onChange={(name) => set({ name }, "name")} />
            </h1>
          </>
        }
        vision={category.vision}
        purpose={category.purpose}
        asks={ASKS}
        onChange={(part, text) => set({ [part]: text }, part)}
      />
      <Beside category={category} />

      <div className="mt-3 flex flex-col md:mt-5">
        <Row title="Roles" tip="roles">
          <Lines category={category} part="roles" one="Role" question="Who would I ideally like to be?" add="Add a role" flow className="text-heading font-medium tracking-tight text-life-ink" />
        </Row>
        <Row title="3 to Thrive" tip="categoryThrive">
          <Lines category={category} part="thrive" one="Focus" question="Which three things would have the biggest impact?" add="Add a focus" most={3} numbered className="text-heading tracking-tight" />
        </Row>
        <Row title="Resources">
          <Lines category={category} part="resources" one="Resource" question="Who or what do I have that can help me?" add="Add a resource" className="text-body" />
        </Row>
        <Row title="In a year" tip="outcomes">
          <Outcomes category={category} part="oneYear" question="What am I committed to achieving a year from now?" />
        </Row>
        <Row title="In 90 days">
          <Outcomes category={category} part="ninetyDays" question="What has to be true in the next 90 days?" />
        </Row>
        <Row title="In play">
          <InPlay category={category} />
        </Row>
        <Wins category={category} />
      </div>
    </main>
  );
}

/** One quiet line under the light: it's put away, or its name could have more life in it */
function Beside({ category }: { category: Category }) {
  const { seen } = useData();
  const key = `name-${category.id}`;
  const better = betterNames(category.name);
  if (category.archived)
    return (
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-label text-muted">Put away. Nothing in it is lost.</p>
        <Button size="sm" variant="secondary" onClick={() => update((draft) => edit(draft, category.id, { archived: false }), `${nameOfPart(category)} is back`)}>
          Bring it back
        </Button>
      </div>
    );
  if (!better.length || seen.includes(key)) return null;
  return (
    <div className="mt-5">
      <Words label="A name that makes you want to open it?" words={better.map((text) => ({ text }))} onPick={({ text }) => update((draft) => edit(draft, category.id, { name: text }), `Now called ${text}`)}>
        <IconButton size="sm" label="Keep the name as it is" icon={<Icon name="close" size={14} />} onClick={() => quietly((draft) => void draft.seen.push(key))} />
      </Words>
    </div>
  );
}
