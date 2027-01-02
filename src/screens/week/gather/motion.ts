"use client";

/** What someone was on is about to leave, so the focus goes to its neighbor */
export function passFocus(id: string) {
  const all = [...document.querySelectorAll(".slip[id]")].map((el) => el.id);
  const at = all.indexOf(id);
  const next = all[at + 1] ?? all[at - 1];
  if (next) keepFocus(next);
}
/** The element someone was on moved to another place on the page, so the focus follows it */
export const keepFocus = (id: string) =>
  // On a slow moment the new place isn't there yet at the first look
  [30, 90, 200, 400].forEach((wait) =>
    window.setTimeout(() => {
      const at = document.activeElement;
      if (!at || at === document.body || !at.isConnected) document.getElementById(id)?.focus({ preventScroll: true });
    }, wait),
  );
