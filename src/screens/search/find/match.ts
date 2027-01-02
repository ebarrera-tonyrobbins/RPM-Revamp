/*
 * Finding things while someone types. Plain functions, no screen.
 * It forgives accents, word order and small typos. Every word they type has to fit somewhere in what's found.
 */

export type Entry = {
  id: string;
  /** What it's called. This counts most. */
  title: string;
  /** Its why. This counts about half. */
  why?: string;
  /** Other words it can be found by, like the category it's in */
  also?: string;
  /** From 0 to 1: how much someone probably needs it now */
  pull?: number;
};
export type Index<T extends Entry> = { entries: T[]; words: Map<string, [at: number, weight: number][]> };

const SAME: Record<string, string> = { ø: "o", ł: "l", đ: "d", ß: "ss", æ: "ae", œ: "oe" };
/** "Café, l'été" and "cafe lete" are the same thing to a person looking for it */
export const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}|['’‘]/gu, "")
    .replace(/[øłđßæœ]/g, (letter) => SAME[letter])
    .replace(/(\d)[,.](?=\d{3})/g, "$1");
export const wordsOf = (text: string) => plain(text).match(/[\p{L}\p{N}]+/gu) ?? [];

/** Words that say little. They only count when there's nothing else. */
const SMALL = new Set("a an and at do for how i in is it its me my of on or our that the this to we what when why with you your".split(" "));

export function makeIndex<T extends Entry>(entries: T[]): Index<T> {
  const words: Index<T>["words"] = new Map();
  entries.forEach((entry, at) => {
    const seen = new Map<string, number>();
    for (const [text, weight] of [[entry.title, 1], [entry.why, 0.5], [entry.also, 0.35]] as const)
      for (const word of wordsOf(text ?? "")) if ((seen.get(word) ?? 0) < weight) seen.set(word, weight);
    for (const [word, weight] of seen) {
      const places = words.get(word);
      if (places) places.push([at, weight]);
      else words.set(word, [[at, weight]]);
    }
  });
  return { entries, words };
}

/** How many letters are wrong, missing, extra or swapped, when someone may still be typing the word */
export function typos(typed: string, word: string): number {
  let before: number[] = [];
  let row = Array.from({ length: word.length + 1 }, (_, i) => i);
  for (let i = 1; i <= typed.length; i++) {
    const next = [i];
    for (let j = 1; j <= word.length; j++) {
      const same = typed[i - 1] === word[j - 1];
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (same ? 0 : 1));
      if (i > 1 && j > 1 && typed[i - 1] === word[j - 2] && typed[i - 2] === word[j - 1]) next[j] = Math.min(next[j], before[j - 2] + 1);
    }
    [before, row] = [row, next];
  }
  // The rest of the word may not be typed yet
  return Math.min(...row);
}

/** How well a typed word fits a real one, from 0 to 1 */
function fit(typed: string, word: string, loose: boolean) {
  if (word === typed) return 1;
  if (word.startsWith(typed)) return 0.75 + 0.15 * (typed.length / word.length);
  if (typed.length > 2 && word.includes(typed)) return 0.4;
  if (!loose || typed.length < 4 || word.length < typed.length - 2) return 0;
  const most = typed.length > 7 ? 2 : 1;
  const wrong = typos(typed, word);
  return wrong <= most ? 0.4 - wrong * 0.1 : 0;
}

function look<T extends Entry>({ entries, words }: Index<T>, typed: string[], phrase: string, loose: boolean) {
  let found: Map<number, number> | null = null;
  for (const one of typed) {
    const best = new Map<number, number>();
    for (const [word, places] of words) {
      const good = fit(one, word, loose);
      if (good) for (const [at, weight] of places) if ((found?.has(at) ?? true) && good * weight > (best.get(at) ?? 0)) best.set(at, good * weight);
    }
    for (const [at, score] of best) best.set(at, score + (found?.get(at) ?? 0));
    found = best;
    if (!found.size) return [];
  }
  return [...(found ?? [])].map(([at, sum]) => {
    const entry = entries[at];
    const title = plain(entry.title);
    const together = title.includes(phrase) ? (title.startsWith(phrase) ? 0.4 : 0.2) : 0;
    // The words that come first in a name usually say what it's about
    const first = title.indexOf(typed[0]);
    const early = first < 0 ? 0 : 0.12 * (1 - first / title.length);
    return { entry, score: sum / typed.length + together + early + (entry.pull ?? 0) * 0.3 };
  });
}

/** Best first. Typos are only forgiven when nothing fits as it was typed. */
export function search<T extends Entry>(index: Index<T>, text: string): { entry: T; score: number }[] {
  const all = wordsOf(text);
  const telling = all.filter((word) => !SMALL.has(word));
  const typed = [...new Set(telling.length ? telling : all)];
  if (!typed.length) return [];
  const phrase = plain(text).trim();
  const exact = look(index, typed, phrase, false);
  return (exact.length ? exact : look(index, typed, phrase, true)).sort((a, b) => b.score - a.score);
}
