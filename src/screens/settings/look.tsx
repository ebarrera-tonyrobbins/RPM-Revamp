"use client";

import { useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useSettle } from "@/components/shared/motion";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useData } from "@/lib/data/store";
import type { Settings } from "@/lib/data/types";
import { change } from "./change";

const less = () => window.matchMedia("(prefers-reduced-motion: reduce)");
const watch = (tell: () => void) => {
  const query = less();
  query.addEventListener("change", tell);
  return () => query.removeEventListener("change", tell);
};

export function Look() {
  const { theme, motion } = useData().settings;
  const calm = useSyncExternalStore(watch, () => less().matches, () => false);
  return (
    <>
      <Choice name="Light or dark">
        <SegmentedControl
          aria-label="Light or dark"
          value={theme}
          onChange={(theme: Settings["theme"]) => change({ theme })}
          options={[
            { value: "system", label: "As on this device" },
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
          ]}
        />
      </Choice>
      <Choice name="Motion">
        <SegmentedControl
          aria-label="Motion"
          value={motion}
          onChange={(motion: Settings["motion"]) => change({ motion })}
          options={[
            { value: "system", label: "As on this device" },
            { value: "still", label: "Still" },
          ]}
        />
      </Choice>
      <Example says={calm ? "This device asks for less motion, so RPM is already still." : motion === "still" ? "Things are simply where they belong, without the way there." : "Things settle where they belong."} />
    </>
  );
}

const Choice = ({ name, children }: { name: string; children: ReactNode }) => (
  <div className="flex max-w-full flex-col items-start gap-2">
    <p className="text-label text-muted">{name}</p>
    {children}
  </div>
);

/* Sorted, each part of life has its own column */
const THOUGHTS = [
  { id: "a", text: "Call the school", part: "life-coral" },
  { id: "b", text: "Finish the deck", part: "life-blue" },
  { id: "c", text: "Soccer at 3", part: "life-coral" },
  { id: "d", text: "Ana's contract", part: "life-blue" },
];

/** The one thing in RPM that really moves: thoughts on their way to where they belong */
function Example({ says }: { says: string }) {
  const box = useRef<HTMLDivElement>(null);
  const [sorted, setSorted] = useState(false);
  useSettle(box, String(sorted));
  const order = (sorted ? [0, 1, 2, 3] : [1, 2, 0, 3]).map((i) => THOUGHTS[i]);
  return (
    <div className="w-full">
      <div ref={box} className="grid grid-cols-2 gap-2 rounded-card bg-surface p-4 shadow-card">
        {order.map(({ id, text, part }) => (
          <span key={id} data-glide={id} className={`${part} rounded-control bg-life-soft px-3 py-2.5 text-label text-life-ink`}>
            {text}
          </span>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-x-3">
        <Button size="sm" variant="secondary" onClick={() => setSorted(!sorted)}>
          {sorted ? "Mix them up" : "Sort them"}
        </Button>
        <p className="min-w-0 flex-1 basis-56 py-2 text-label text-pretty text-muted">{says}</p>
      </div>
    </div>
  );
}
