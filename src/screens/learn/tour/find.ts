import { pageNow } from "@/screens/search/point";

/* Finding real things on the real screen, by what they're called. The same names a screen reader says. */

/** What can be used right now: the dialog on top, or else the page */
export const stage = (): HTMLElement | null => [...document.querySelectorAll<HTMLElement>("dialog[open]")].at(-1) ?? pageNow();

const nameOf = (el: Element) => (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/\s+/g, " ").trim();
/** The first one people can see, whose name matches */
export function named(root: HTMLElement, selector: string, name: RegExp | string): HTMLElement | null {
  const fits = typeof name === "string" ? (text: string) => text === name : (text: string) => name.test(text);
  return [...root.querySelectorAll<HTMLElement>(selector)].find((el) => fits(nameOf(el)) && el.checkVisibility()) ?? null;
}
export const button = (root: HTMLElement, name: RegExp | string) => {
  const found = named(root, "button", name);
  return found && !(found as HTMLButtonElement).disabled ? found : null;
};
export const field = (root: HTMLElement, name: RegExp) => named(root, "textarea, input", name) as HTMLTextAreaElement | null;
/** Something that can take the focus: the thing itself, or the first one in it */
export const focusable = (el: HTMLElement) => (el.matches("button, a, input, textarea, [tabindex]") ? el : el.querySelector<HTMLElement>("button:not(:disabled), a, input, textarea"));
