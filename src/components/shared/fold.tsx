"use client";

import { useId, useState, type ReactNode } from "react";
import { Icon } from "@/components/shared/icon";

/** One quiet line that opens what's rarely needed */
export function Fold({ label, start = false, children }: { label: string; /** Already open */ start?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(start);
  const id = useId();
  return (
    <div>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)} className="press -mx-2 flex min-h-11 cursor-pointer items-center gap-2 rounded-control px-2 text-label text-muted hover:bg-subtle hover:text-ink">
        {label}
        <Icon name="down" size={12} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div id={id} className="settle pt-3">
          {children}
        </div>
      )}
    </div>
  );
}
