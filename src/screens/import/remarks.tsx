"use client";

import { useState } from "react";
import { SectionTitle } from "@/components/shared/text";
import type { Remark } from "@/lib/transfer";
import { count } from "./words";

const SHOWN = 5;
/** Every line that had a problem, where it is, and why. Nothing is left out in silence. */
export function Remarks({ title, sub, list }: { title: string; /** What to do about it */ sub: string; list: Remark[] }) {
  const [shown, setShown] = useState(SHOWN);
  if (!list.length) return null;
  return (
    <section>
      <SectionTitle>{title}</SectionTitle>
      <p className="max-w-[38rem] pb-1 text-body text-pretty text-muted">{sub}</p>
      <ul>
        {list.slice(0, shown).map((one, i) => (
          <li key={i} className="grid gap-x-6 border-b border-line py-3 md:grid-cols-[11rem_minmax(0,1fr)]">
            <span className="text-body wrap-anywhere">{one.where}</span>
            <span className="text-body text-pretty wrap-anywhere text-muted">{one.text}</span>
          </li>
        ))}
      </ul>
      {list.length > shown && <More onClick={() => setShown(shown === SHOWN ? 50 : shown + 200)}>{list.length - shown > 200 ? "Show more" : `Show the other ${count(list.length - shown)}`}</More>}
    </section>
  );
}

export const More = ({ onClick, children }: { onClick: () => void; children: string }) => (
  <button type="button" onClick={onClick} className="press -mx-2 mt-1 flex min-h-11 cursor-pointer items-center rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
    {children}
  </button>
);
