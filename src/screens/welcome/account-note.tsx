"use client";

import { usePathname } from "next/navigation";
import { useUi } from "@/components/shared/ui-context";
import { quietly, useData } from "@/lib/data/store";

/** After the first Result there's something worth keeping, so that's when an account comes up. Once. */
export function AccountNote() {
  const ui = useUi();
  const { seen } = useData();
  const path = usePathname();
  if (!seen.includes("first-plan") || seen.includes("account-note") || path !== "/today") return null;
  const done = () => quietly((draft) => void draft.seen.push("account-note"));
  const look = "min-h-9 cursor-pointer px-1 font-medium text-ink underline underline-offset-2";
  return (
    <p className="flex flex-wrap items-center justify-center gap-x-2 bg-subtle px-4 pt-[env(safe-area-inset-top)] text-center text-caption text-muted">
      Saved in this browser.
      <button
        type="button"
        className={look}
        onClick={() => {
          done();
          ui.go("/settings");
        }}
      >
        Have it everywhere
      </button>
      <button type="button" className={look} onClick={done}>
        Not now
      </button>
    </p>
  );
}
