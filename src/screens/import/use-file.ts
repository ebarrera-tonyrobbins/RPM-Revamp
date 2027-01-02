import { useEffect, useMemo, useState } from "react";
import { getData } from "@/lib/data/store";
import type { Data } from "@/lib/data/types";
import { bringIn, fits, isTrouble, readFile, readText, sortOut, usualChoices, whatFits, type Choices, type Found, type Trouble } from "@/lib/transfer";

/** The file someone is looking at, and what they chose for it. It waits in this tab, so a reload doesn't lose it. */
type Kept = { text: string; source: string; choices: Choices };
type Look = Omit<Kept, "text"> & { text: string; found: Found; /** Less than we'd like, because the browser has no room for more */ less: boolean };

const KEY = "rpm-import";
const keep = (kept: Kept | null) => {
  try {
    if (kept) sessionStorage.setItem(KEY, JSON.stringify(kept));
    else sessionStorage.removeItem(KEY);
  } catch {
    // A very large file, or a private window. Then a reload asks for the file again.
    sessionStorage.removeItem(KEY);
  }
};
function kept(): Look | null {
  try {
    const was: Kept | null = JSON.parse(sessionStorage.getItem(KEY) ?? "null");
    const found = was && readText(was.text, was.source);
    return was && found && !isTrouble(found) ? { ...was, found, less: false } : null;
  } catch {
    return null;
  }
}

export function useFile(data: Data) {
  const [look, setLook] = useState<Look | null>(kept);
  const [trouble, setTrouble] = useState<Trouble | null>(null);
  const [reading, setReading] = useState(false);

  const show = (text: string, source: string) => {
    const now = getData();
    const found = readText(text, source);
    if (isTrouble(found) || !now) {
      setTrouble(isTrouble(found) ? found : null);
      return false;
    }
    const sorted = sortOut(now, found);
    const next = { text, source, found, ...whatFits(sorted, usualChoices(sorted), now) };
    setTrouble(null);
    setLook(next);
    window.scrollTo({ top: 0, behavior: "instant" });
    return true;
  };
  /** Lets the page say that it's reading before the work starts */
  const busy = async (work: () => Promise<void> | void) => {
    setReading(true);
    await new Promise((done) => window.setTimeout(done, 40));
    try {
      await work();
    } catch {
      setTrouble({ title: "We couldn't read this file", text: "Nothing was added. Make the file again in the RPM app, and choose the new one." });
    }
    setReading(false);
  };
  const choose = (file: File) =>
    busy(async () => {
      const read = await readFile(file);
      if ("title" in read) setTrouble(read);
      else show(read.text, file.name);
    });
  /** onGood: it could be read, so the words don't have to wait in their box any longer */
  const paste = (text: string, onGood?: () => void) => busy(() => void (show(text, "Pasted text") && onGood?.()));

  const sorted = useMemo(() => look && sortOut(data, look.found), [data, look]);
  const next = useMemo(() => look && sorted && bringIn(sorted, look.choices, look.source), [look, sorted]);
  const room = useMemo(() => !next || fits(next.data, data), [next, data]);

  // Written after a moment, so typing a name stays quick with a large file
  useEffect(() => {
    if (!look) return;
    const timer = window.setTimeout(() => keep({ text: look.text, source: look.source, choices: look.choices }), 250);
    return () => window.clearTimeout(timer);
  }, [look]);

  return {
    look,
    sorted,
    next,
    room,
    trouble,
    reading,
    choose,
    paste,
    change: (change: (choices: Choices) => void) =>
      setLook((was) => {
        if (!was) return was;
        const choices = structuredClone(was.choices);
        change(choices);
        return { ...was, choices };
      }),
    /** Back to choosing a file */
    clear: () => {
      keep(null);
      setLook(null);
      setTrouble(null);
    },
    /** It's in now, so a reload doesn't show it again. Undo still can. */
    forget: () => keep(null),
  };
}
export type Open = ReturnType<typeof useFile>;
/** What the preview always has */
export type Seen = { sorted: NonNullable<Open["sorted"]>; next: NonNullable<Open["next"]>; choices: Choices; change: Open["change"] };
