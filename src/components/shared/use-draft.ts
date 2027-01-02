"use client";

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from "react";

/* Words that are still being typed. They survive a reload, and a big button can pick them up, so nothing typed is lost. */

/** Private windows can block the browser's own place for this. Then it only forgets on a reload. */
const spare = new Map<string, string>();
const heard = new Set<() => void>();
const listen = (tell: () => void) => {
  heard.add(tell);
  return () => void heard.delete(tell);
};
const nameOf = (key: string) => `rpm-draft-${key}`;
const read = (key: string) => {
  try {
    return sessionStorage.getItem(nameOf(key)) ?? "";
  } catch {
    return spare.get(key) ?? "";
  }
};
const write = (key: string, text: string) => {
  try {
    if (text) sessionStorage.setItem(nameOf(key), text);
    else sessionStorage.removeItem(nameOf(key));
  } catch {
    spare.set(key, text);
  }
  heard.forEach((tell) => tell());
};

/** Like useState with a text, under a name of its own */
export function useDraft(key: string) {
  const text = useSyncExternalStore(listen, () => read(key), () => "");
  return [text, (next: string) => write(key, next)] as const;
}

export const hasDraft = (key: string) => Boolean(read(key).trim());
/** What's still in a line, for the button that ends the step. The line is empty after this. */
export function takeDraft(key: string) {
  const text = read(key).trim();
  if (text) write(key, "");
  return text;
}

/** Words for an earlier day go along to this one, so midnight doesn't hide them */
export function carryDraft(prefix: string, day: string) {
  if (hasDraft(prefix + day)) return;
  const start = nameOf(prefix);
  const names = (() => {
    try {
      return Object.keys(sessionStorage);
    } catch {
      return [...spare.keys()].map(nameOf);
    }
  })();
  const days = names.filter((name) => name.startsWith(start)).map((name) => name.slice(start.length));
  const last = days.filter((one) => /^\d{4}-\d\d-\d\d$/.test(one) && one < day).sort().at(-1);
  const text = last && takeDraft(prefix + last);
  if (text) write(prefix + day, text);
}

/** When the line goes away with words in it, they're kept. Like pressing Add. */
export function useLeftover(key: string, keep: (text: string) => void) {
  const latest = useRef(keep);
  useEffect(() => void (latest.current = keep));
  const here = useRef(false);
  useLayoutEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
      window.setTimeout(() => {
        if (here.current) return;
        const text = takeDraft(key);
        if (text) latest.current(text);
      });
    };
  }, [key]);
}
