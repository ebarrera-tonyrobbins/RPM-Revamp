"use client";

import type { ReactNode } from "react";
import { Icon } from "@/components/shared/icon";

const ROW = "press -mx-3 flex min-h-14 w-[calc(100%+1.5rem)] cursor-pointer items-center gap-3 rounded-control px-3 py-3 text-left hover:bg-subtle/70";

function Words({ name, now, icon, turned }: { name: string; now?: string; icon: "down" | "right"; turned?: boolean }) {
  return (
    <>
      <span className="flex min-w-0 flex-1 flex-col gap-x-6 md:flex-row md:items-baseline md:justify-between">
        <span className="text-title">{name}</span>
        {now && <span className="text-label text-muted wrap-anywhere md:text-right">{now}</span>}
      </span>
      <Icon name={icon} size={13} className={`text-muted transition-transform duration-200 ${turned ? "rotate-180" : ""}`} />
    </>
  );
}

/** One thing to settle. It says how it is now, and opens right here. */
export function Part({ id, name, now, open, onOpen, children }: { id: string; name: string; /** How it is now */ now?: string; open: boolean; onOpen: (id: string) => void; children: ReactNode }) {
  return (
    <li className="border-b border-line">
      <h3>
        <button type="button" id={`row-${id}`} aria-expanded={open} aria-controls={`part-${id}`} onClick={() => onOpen(id)} className={ROW}>
          <Words name={name} now={now} icon="down" turned={open} />
        </button>
      </h3>
      {open && (
        <div id={`part-${id}`} role="group" aria-labelledby={`row-${id}`} className="settle flex max-w-[38rem] flex-col items-start gap-5 pt-2 pb-9">
          {children}
        </div>
      )}
    </li>
  );
}

/** One that needs a page of its own */
export function PartLink({ id, name, now, onGo }: { id: string; name: string; now?: string; onGo: (id: string) => void }) {
  return (
    <li className="border-b border-line">
      <h3>
        <button type="button" id={`row-${id}`} onClick={() => onGo(id)} className={ROW}>
          <Words name={name} now={now} icon="right" />
        </button>
      </h3>
    </li>
  );
}

/** A few words that say what something means */
export const Say = ({ children }: { children: ReactNode }) => <p className="text-body text-pretty text-muted">{children}</p>;

/** Facts, each with the few words that matter most first */
export function Facts({ items }: { items: [string, ReactNode][] }) {
  return (
    <ul className="flex flex-col gap-3">
      {items.map(([first, rest]) => (
        <li key={first} className="text-body text-pretty text-muted">
          <span className="text-ink">{first}</span> {rest}
        </li>
      ))}
    </ul>
  );
}
