import type { Day, Item } from "@/lib/data/types";
import { today } from "@/lib/dates";
import { splitThoughts } from "@/lib/grouping";

/** What's in Capture before it's kept. It survives closing the sheet and reloading the page. */
export type Draft = { rows: Item[]; text: string; day: Day | null };

const KEY = "rpm-capture";
const BLANK: Draft = { rows: [], text: "", day: null };

export function readDraft(): Draft {
  try {
    const draft: Draft = { ...BLANK, ...JSON.parse(sessionStorage.getItem(KEY) ?? "{}") };
    if (!draft.rows.length && !draft.text) return BLANK;
    return { ...draft, day: draft.day && draft.day >= today() ? draft.day : null };
  } catch {
    return BLANK;
  }
}
export function writeDraft(draft: Draft | null) {
  try {
    if (draft && (draft.rows.length || draft.text)) sessionStorage.setItem(KEY, JSON.stringify(draft));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Private windows can block this. Capture still works, it only forgets when closed.
  }
}

/** Several lines are already someone's own split, so a comma inside one stays. One line, or a whole paragraph, goes through splitThoughts. */
export function pieces(text: string): string[] {
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.flatMap((line) => {
    if (lines.length > 1 && line.length <= 240) return [line.replace(/^(?:[-*•]|\d+[.)])\s+/, "")];
    const found = splitThoughts(line);
    return found.length ? found : [line];
  });
}
