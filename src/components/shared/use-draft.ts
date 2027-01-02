"use client";

import { useState } from "react";

/** Half-typed words that survive a reload. Like useState with a text, under a name of its own. */
export function useDraft(key: string) {
  const name = `rpm-draft-${key}`;
  const [text, setText] = useState(() => {
    try {
      return sessionStorage.getItem(name) ?? "";
    } catch {
      return "";
    }
  });
  const change = (next: string) => {
    setText(next);
    try {
      if (next) sessionStorage.setItem(name, next);
      else sessionStorage.removeItem(name);
    } catch {
      // Private windows can block this. Typing still works, it only forgets on a reload.
    }
  };
  return [text, change] as const;
}
