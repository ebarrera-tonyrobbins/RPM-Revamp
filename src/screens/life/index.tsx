"use client";

import { useRef } from "react";
import { useSettle } from "@/components/shared/motion";
import { Page } from "@/components/shared/page";
import { Tip } from "@/components/shared/tip";
import { useDrag } from "@/components/shared/use-drag";
import { categoriesOf } from "@/lib/data/select";
import { update, useData } from "@/lib/data/store";
import { AreaParts } from "./area";
import { VisionLight } from "./light";
import { AREAS, inArea, place, type Area } from "./parts";
import { PutAway } from "./put-away";

const ASKS = {
  vision: { question: "What do I ultimately want my life to look like?", start: "A life where" },
  purpose: { question: "Why does that matter? What will it give me?", start: "Because" },
};

/** What someone's life is about, in their own words, and the lasting parts of it */
export function LifeScreen() {
  const data = useData();
  const box = useRef<HTMLDivElement>(null);
  const land = useSettle(box, categoriesOf(data).map((one) => one.id + one.area).join());
  const { drag, handle } = useDrag({
    onDrop: (at) => {
      land(at);
      if (!at.over || at.over === at.id) return;
      const over = data.categories.find((one) => one.id === at.over);
      const area = over?.area ?? (at.over.replace("area:", "") as Area);
      if (!AREAS.includes(area)) return;
      const to = over ? inArea(data, area).indexOf(over) : Infinity;
      update((draft) => place(draft, at.id, area, to));
    },
  });

  return (
    <Page title="My Life">
      <div ref={box} className="flex flex-col gap-12 md:gap-14">
        <VisionLight
          id=""
          of="life"
          label="My vision and purpose"
          above={
            <div className="mb-24 flex items-center gap-1 text-label md:mb-4">
              My vision <Tip id="vision" />
            </div>
          }
          vision={data.vision}
          purpose={data.purpose}
          asks={ASKS}
          onChange={(part, text) => update((draft) => void (draft[part] = text), { merge: `life-${part}` })}
        />
        {AREAS.map((area) => (
          <AreaParts key={area} area={area} drag={drag} grip={handle} />
        ))}
        <PutAway />
        <p id="part-keys" hidden>
          Up and down arrows change the order.
        </p>
      </div>
    </Page>
  );
}
