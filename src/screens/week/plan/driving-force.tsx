"use client";

import { Lit } from "@/components/shared/lit";
import { InlineText } from "@/components/shared/text";
import { Tip } from "@/components/shared/tip";
import { update, useData } from "@/lib/data/store";

/** On a phone the light stays at the top, however long the words under it get, so they always read well */
export const LIGHT_ON_TOP = "max-md:[&_.atmosphere]:h-[22rem]! max-md:[&_.atmosphere]:[mask-image:linear-gradient(#000_55%,transparent)]";

/** Stage 1. Their own vision and purpose, very large, and nothing else. */
export function DrivingForce({ titleId }: { titleId: string }) {
  const { vision, purpose } = useData();
  const write = (key: "vision" | "purpose") => (text: string) => update((draft) => void (draft[key] = text), { merge: key });
  return (
    <Lit up={0.7} className={`life-dusk ${LIGHT_ON_TOP} flex min-h-[56dvh] md:min-h-[min(34rem,62dvh)] flex-col px-5 pt-5 pb-7 md:px-12 md:pt-10 md:pb-12`}>
      <div className="mt-auto flex flex-col gap-5 pt-32 md:max-w-[66%] md:pt-0">
        <h2 id={titleId} tabIndex={-1} className="-mb-3 flex min-h-7 items-center gap-1 text-label outline-none">
          Connect to your driving force <Tip id="vision" />
        </h2>
        <div className="text-display font-medium tracking-tight text-pretty">
          <InlineText lines label="Vision: what do you ultimately want for your life?" placeholder="What do you ultimately want for your life?" value={vision} onChange={write("vision")} />
        </div>
        <div className="text-heading text-pretty">
          <InlineText lines label="Purpose: why do you want all that?" placeholder="Why do you want all that?" value={purpose} onChange={write("purpose")} />
        </div>
        {!vision && !purpose && <p className="text-label">A first honest line is enough. You can change it every week, or come back to it.</p>}
      </div>
    </Lit>
  );
}
