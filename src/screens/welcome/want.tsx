"use client";

import { flushSync } from "react-dom";
import { Lit } from "@/components/shared/lit";
import { isStill } from "@/components/shared/motion";
import { InlineText } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { quietly, update, useData } from "@/lib/data/store";
import type { Category } from "@/lib/data/types";
import { WRITE } from "./words";
import { likeOf } from "./parts";

export const WANT = "first-want";

/** What they want in the part of life they picked, and why. It stays on top while the rest of the page grows. */
export function Want({ category, further, onFurther }: { category: Category; /** The next part is already open */ further: boolean; onFurther: () => void }) {
  const data = useData();
  const edit = (next: Partial<Category>, merge: string) => update((draft) => void Object.assign(draft.categories[0], next), { merge: `first-${merge}` });
  const wants = Boolean(category.vision.trim());
  // Once their thoughts are in groups, those are what the page is about
  const small = data.groups.length > 0;
  const next = () => {
    flushSync(onFurther);
    document.getElementById(WRITE)?.focus({ preventScroll: true });
    document.getElementById(WRITE)?.closest("section")?.scrollIntoView({ block: "nearest", behavior: isStill() ? "auto" : "smooth" });
  };
  const like = likeOf(category.name);
  return (
    <div className={`life-${category.color}`}>
      <Lit as="header" up={small ? 0.3 : category.purpose.trim() ? 0.9 : wants ? 0.6 : 0.35} className={`first-light flex flex-col md:justify-end rounded-none! transition-[min-height,padding] duration-700 ease-rpm ${small ? "min-h-40 justify-end pt-20 pb-6 md:pb-8" : further ? "min-h-[20rem] justify-end pt-28 pb-9 md:min-h-[23rem] md:pb-12" : "min-h-svh pt-[23svh] pb-16 md:pt-28 md:pb-[26svh]"}`}>
        <div className="mx-auto w-full max-w-[62rem] px-5 md:px-8">
          <div className="write flex flex-col md:max-w-[62%]">
            <div className="text-label">
              <InlineText id={`${WANT}-name`} label="This part of your life" placeholder="Name this part of your life" value={category.name} onChange={(name) => edit({ name }, "name")} onDone={() => document.getElementById(WANT)?.focus()} />
            </div>
            <h1 className={`mt-1 font-medium tracking-tight text-pretty ${small ? "text-title" : category.vision.length > 70 ? "text-result" : "text-display"}`}>
              <InlineText id={WANT} label="What do you want here?" placeholder="What do you want here?" value={category.vision} onChange={(vision) => edit({ vision }, "want")} onDone={() => document.getElementById(`${WANT}-why`)?.focus()} />
            </h1>
            {!wants && (
              <div className="mt-2 flex flex-wrap items-center gap-x-4 text-body text-white/85">
                {like && <p className="text-pretty">Like “{like}.”</p>}
                <button type="button" onClick={() => quietly((draft) => void (draft.categories = []))} className="min-h-11 cursor-pointer font-medium text-white underline underline-offset-4">
                  Pick something else
                </button>
              </div>
            )}
            {wants && (
              <div className={`settle ${small ? "text-label" : "mt-4 text-title"}`}>
                <InlineText id={`${WANT}-why`} label="Why does it matter to you?" placeholder="Why does it matter to you?" value={category.purpose} onChange={(purpose) => edit({ purpose }, "why")} onDone={() => category.purpose.trim() && next()} />
              </div>
            )}
            {wants && !further && (
              <div className="settle mt-8">
                <Button size="lg" onClick={next}>
                  Keep going
                </Button>
              </div>
            )}
          </div>
        </div>
      </Lit>
    </div>
  );
}
