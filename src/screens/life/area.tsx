"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Icon } from "@/components/shared/icon";
import { SectionTitle } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { Button } from "@/components/ui/button";
import type { Drag } from "@/components/shared/use-drag";
import { newCategory, newId } from "@/lib/data/make";
import { nextColor } from "@/lib/data/select";
import { quietly, update, useData } from "@/lib/data/store";
import type { Category, LifeColor } from "@/lib/data/types";
import { Band, Part } from "./band";
import { Naming, useStarts, Words } from "./naming";
import { edit, inArea, nameIt, place, remove, type Area } from "./parts";

/*
 * Each part's color runs into the next one: every color reaches over its edge and fades, and the one beside it does the same.
 * Only the first and the last end cleanly.
 */
const css = `
.strata { isolation: isolate; }
.strata > li::before { content: ""; position: absolute; z-index: -1; inset: -2.5rem 0; background: linear-gradient(100deg, var(--life-soft) 30%, color-mix(in oklab, var(--life-glow) 30%, var(--life-soft))); mask-image: linear-gradient(transparent, #000 5rem, #000 calc(100% - 5rem), transparent); }
.strata > li:first-child::before { top: 0; border-radius: var(--aui-radius-lg) var(--aui-radius-lg) 0 0; mask-image: linear-gradient(#000 calc(100% - 5rem), transparent); }
.strata > li:last-child::before { bottom: 0; border-radius: 0 0 var(--aui-radius-lg) var(--aui-radius-lg); mask-image: linear-gradient(transparent, #000 5rem); }
.strata > li:only-child::before { border-radius: var(--aui-radius-lg); mask-image: none; }
`;

/** The parts of one side of life, in the person's own order. New ones are named right in their place. */
export function AreaParts({ area, drag, grip }: { area: Area; drag: Drag | null; grip: (id: string) => object }) {
  const data = useData();
  /** What's being named, and the name it had before */
  const [naming, setNaming] = useState<{ id: string; before: string | null; /** Emptied, which is never saved */ blank?: boolean } | null>(null);
  const adding = useRef<HTMLButtonElement>(null);
  const saved = inArea(data, area);
  const fresh = naming && !data.categories.some((one) => one.id === naming.id);
  const parts: Category[] = fresh ? [...saved, newCategory({ id: naming.id, area, color: nextColor(data) })] : saved;
  const starts = useStarts(area);
  const start = () => setNaming({ id: newId(), before: null });
  /** One tap is enough to begin. Its name can get better right after. */
  const startWith = (name: string, color?: LifeColor) => {
    const id = newId();
    call(id, name, color);
    setNaming({ id, before: null });
  };

  const call = (id: string, name: string, color?: LifeColor) => {
    setNaming((now) => now && { ...now, blank: !name.trim() });
    if (name.trim()) update((draft) => nameIt(draft, id, name, area, color), { merge: `name-${id}` });
  };
  const leave = (category: Category) => {
    setNaming(null);
    // Nothing was added, so the button is there again and gets the focus back
    if (fresh) requestAnimationFrame(() => (document.activeElement === document.body || !document.activeElement) && adding.current?.focus());
    if (fresh || (category.name.trim() && !naming?.blank)) return;
    // Emptied isn't a name. A new one goes away again, an old one keeps what it had.
    if (naming?.before) quietly((draft) => edit(draft, category.id, { name: naming.before! }));
    else if (naming?.before === null) quietly((draft) => remove(draft, category.id));
  };
  const done = (category: Category) => {
    if (!category.name.trim() || naming?.blank) return;
    if (naming?.before === null) return flushSync(start);
    requestAnimationFrame(() => document.getElementById(`part-${category.id}`)?.focus());
  };

  return (
    <section aria-label={area} data-drop={parts.length ? undefined : `area:${area}`} className="rounded-card">
      <SectionTitle>
        {area} {area === "Personal" && <Tip id="categories" />}
      </SectionTitle>
      {parts.length > 0 && (
        <ol data-drop={`area:${area}`} className={`strata relative mt-3 rounded-card ${drag ? "z-10" : ""}`}>
          <style href="strata" precedence="default">
            {css}
          </style>
          {parts.map((category, i) => (
            <Band key={category.id} id={category.id} color={category.color} drag={drag?.id === category.id ? drag : null} grip={naming ? undefined : grip(category.id)}>
              {naming?.id === category.id ? (
                <div className="min-w-0 md:col-span-2">
                  <Naming id={category.id} name={naming.blank ? "" : category.name} area={area} onName={(name, color) => call(category.id, name, color)} onDone={() => done(category)} onLeave={() => leave(category)} />
                </div>
              ) : (
                <Part
                  category={category}
                  at={i}
                  of={saved.length}
                  onPlace={(to, side = area) => update((draft) => place(draft, category.id, side, to), side === area ? undefined : `Now in ${side}`)}
                  onRename={() => setNaming({ id: category.id, before: category.name })}
                />
              )}
            </Band>
          ))}
        </ol>
      )}
      {parts.length ? (
        <button ref={adding} type="button" onClick={start} className="press -mx-2 mt-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
          <Icon name="plus" size={14} />
          Add a part
        </button>
      ) : (
        <div className="mt-3">
          <Words label={area === "Personal" ? "What matters most to keep making better?" : "What does your work depend on?"} dots words={starts} onPick={(word) => startWith(word.text, word.color)}>
            <Button size="sm" variant="ghost" icon={<Icon name="plus" size={14} />} onClick={start}>
              My own
            </Button>
          </Words>
        </div>
      )}
    </section>
  );
}
