"use client";

import { useState } from "react";
import { Icon, Star } from "@/components/shared/icon";
import { Lit } from "@/components/shared/lit";
import { Sheet } from "@/components/shared/sheet";
import { InlineText, SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { Button } from "@/components/ui/button";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { colorOf, findCategory } from "@/lib/data/select";
import { say, update, useData } from "@/lib/data/store";
import type { SavedPlan } from "@/lib/data/types";
import { planAsText } from "../data/changes";
import { many } from "../words";
import { usePlan } from "./start";

const nameOf = (plan: SavedPlan) => plan.name.trim() || "A plan without a name";
const remove = (id: string) => update((draft) => void (draft.plans = draft.plans.filter((one) => one.id !== id)), "Plan deleted");

/** Only onto their own clipboard. Nothing is sent anywhere. */
const copy = (plan: SavedPlan) =>
  Promise.resolve()
    .then(() => navigator.clipboard.writeText(planAsText(plan)))
    .then(
      () => say("Copied. Paste it wherever you like."),
      () => say("Copying isn't possible here. The plan is still yours to look at."),
    );

/** Plans that worked once, ready to be used again */
export function Plans() {
  const { plans } = useData();
  const use = usePlan();
  const [looking, setLooking] = useState<{ id: string; rename: boolean } | null>(null);
  const shown = plans.find((plan) => plan.id === looking?.id);
  if (!plans.length) return null;
  return (
    <section>
      <SectionTitle>
        Plans that worked <Tip id="savedPlan" />
      </SectionTitle>
      <ul className="mt-2">
        {plans.map((plan) => (
          <li key={plan.id} className="flex items-start gap-2 border-b border-line py-3">
            <button type="button" onClick={() => setLooking({ id: plan.id, rename: false })} className="press -mx-2 min-w-0 flex-1 cursor-pointer rounded-control px-2 py-1 text-left hover:bg-subtle">
              <span className="line-clamp-3 text-body font-medium text-pretty wrap-anywhere">{nameOf(plan)}</span>
              {plan.purpose && <span dir="auto" className="mt-0.5 line-clamp-3 text-label text-pretty wrap-anywhere text-muted">{plan.purpose}</span>}
              <span className="mt-1.5 block text-caption text-muted">{many(plan.results.length, "Result")}</span>
            </button>
            <Button size="sm" variant="secondary" aria-label={`Use ${nameOf(plan)} again`} onClick={() => use(plan)}>
              Use again
            </Button>
            <DropdownMenu
              align="end"
              aria-label={`More for ${nameOf(plan)}`}
              items={[
                { label: "Look at it", onSelect: () => setLooking({ id: plan.id, rename: false }) },
                { label: "Rename", onSelect: () => setLooking({ id: plan.id, rename: true }) },
                { label: "Copy this plan", description: "As words to paste anywhere", onSelect: () => void copy(plan) },
                { label: "Delete", danger: true, divider: true, onSelect: () => remove(plan.id) },
              ]}
              trigger={({ triggerProps }) => <IconButton size="sm" {...triggerProps} label={`More for ${nameOf(plan)}`} title="More" icon={<Icon name="more" />} />}
            />
          </li>
        ))}
      </ul>
      {shown && <PlanSheet key={shown.id} plan={shown} rename={looking!.rename} onClose={() => setLooking(null)} />}
    </section>
  );
}

/** A plan from up close. Its words can change here without touching the project it came from. */
function PlanSheet({ plan, rename, onClose }: { plan: SavedPlan; rename: boolean; onClose: () => void }) {
  const data = useData();
  const use = usePlan();
  const category = findCategory(data, plan.categoryId);
  const edit = (next: Partial<SavedPlan>, key: string) => update((draft) => void draft.plans.forEach((one) => one.id === plan.id && Object.assign(one, next)), { merge: `plan-${key}-${plan.id}` });
  return (
    <Sheet
      label={nameOf(plan)}
      onClose={onClose}
      focus={rename ? "plan-name" : undefined}
      className={colorOf(data, plan.categoryId)}
      footer={
        <>
          <p className="text-label text-pretty text-muted max-md:hidden">You can change any of it once it&apos;s a project.</p>
          <Button
            size="lg"
            className="max-md:flex-1"
            onClick={() => {
              onClose();
              use(plan);
            }}
          >
            Start a project with this
          </Button>
        </>
      }
    >
      <button type="button" aria-label="Close" title="Close" onClick={onClose} className="press float absolute top-4 right-4 z-20 flex size-11 cursor-pointer items-center justify-center rounded-full text-ink hover:bg-subtle md:top-5 md:right-5 md:size-9">
        <Icon name="close" size={18} />
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        <Lit up={0.6} className="rounded-none px-5 pt-20 pb-7 md:px-10 md:pt-10 md:pb-10">
          <div className="md:max-w-[62%]">
            <p dir="auto" className="text-label">{category?.name || "A plan that worked"}</p>
            <h2 className={`mt-2 ${plan.name.length > 90 ? "text-heading" : "text-result"} font-medium tracking-tight text-pretty`}>
              <InlineText id="plan-name" label="Name of this plan" placeholder="Name this plan" value={plan.name} onChange={(name) => edit({ name }, "name")} />
            </h2>
            <div className="mt-2">
              <InlineText label="Purpose: why is it a must?" placeholder="Why is it a must?" value={plan.purpose} onChange={(purpose) => edit({ purpose }, "why")} className="text-title" />
            </div>
          </div>
        </Lit>
        <section className="px-5 py-7 md:px-10 md:py-9">
          <SectionTitle>Its key Results</SectionTitle>
          {!plan.results.length && <p className="py-2 text-label text-muted">No Results yet. It keeps the big Result and its why.</p>}
          <ol className="mt-1">
            {plan.results.map((one, i) => (
              <li key={i} className="border-b border-line py-4 last:border-0">
                <h3 className="flex items-start gap-2 text-body font-medium text-pretty wrap-anywhere">
                  <span dir="auto" className="min-w-0">{one.result}</span>
                  {one.must && (
                    <span className="mt-1 text-must">
                      <span className="sr-only">A must</span>
                      <Star filled />
                    </span>
                  )}
                </h3>
                {one.purpose && <p dir="auto" className="mt-0.5 text-label text-pretty wrap-anywhere text-muted">{one.purpose}</p>}
                {one.actions.length > 0 && (
                  <ul aria-label="Actions" className="mt-3 flex flex-col gap-1.5 pl-5 text-label text-muted">
                    {one.actions.map((action, n) => (
                      <li dir="auto" key={n} className={`text-pretty wrap-anywhere ${action.must ? "text-ink" : ""}`}>
                        {action.text}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </section>
      </div>
    </Sheet>
  );
}
