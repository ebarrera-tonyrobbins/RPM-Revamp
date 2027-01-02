import { isStill } from "@/components/shared/motion";

/* After going to a page, the eye should land on what was chosen. This finds the words on it, and shows where they are. */

/** The page people can see. The ones they came from stay around, hidden. */
export const pageNow = () => [...document.querySelectorAll<HTMLElement>("main")].find((one) => one.checkVisibility()) ?? null;

const same = (text: string) => text.replace(/\s+/g, " ").trim();
function findWords(page: HTMLElement, words: string) {
  const wanted = same(words);
  for (const field of page.querySelectorAll<HTMLTextAreaElement | HTMLInputElement>("textarea, input")) if (same(field.value) === wanted && field.checkVisibility()) return field;
  let best: HTMLElement | null = null;
  const walk = document.createTreeWalker(page, NodeFilter.SHOW_ELEMENT);
  for (let at = walk.nextNode() as HTMLElement | null; at; at = walk.nextNode() as HTMLElement | null)
    if (at.childElementCount < 4 && same(at.textContent ?? "").includes(wanted) && (!best || best.contains(at)) && at.checkVisibility()) best = at;
  return best;
}

function show(el: HTMLElement) {
  const row = el.closest<HTMLElement>("li, tr, [data-slot-id]") ?? el;
  const box = row.getBoundingClientRect();
  if (box.top < 90 || box.bottom > window.innerHeight - 110) row.scrollIntoView({ block: "center", behavior: isStill() ? "auto" : "smooth" });
  const target = el.closest<HTMLElement>("button, a") ?? row;
  if (!target.matches("button, a, [tabindex]")) target.tabIndex = -1;
  target.focus({ preventScroll: true });
  const tint = { backgroundColor: "color-mix(in oklab, var(--life-glow, var(--aui-focus)) 26%, transparent)", borderRadius: "8px" };
  row.animate([tint, { ...tint, offset: 0.55 }, { backgroundColor: "transparent", borderRadius: "8px" }], { duration: 2200, easing: "ease-out" });
}

let turn = 0;
/** Waits a moment for the page. If the words aren't there, the page is still the right one. */
export function pointAt(words: string, under?: string, path = window.location.pathname) {
  const mine = ++turn;
  const until = performance.now() + 4000;
  const look = () => {
    if (mine !== turn || performance.now() > until) return;
    const page = window.location.pathname === path ? pageNow() : null;
    const fold = under && page ? [...page.querySelectorAll<HTMLElement>("button[aria-expanded=false]")].find((one) => one.textContent?.startsWith(under)) : null;
    fold?.click();
    const el = page && !document.querySelector("dialog[open]") && findWords(page, words);
    if (el) window.setTimeout(() => mine === turn && el.isConnected && show(el), 60);
    else window.setTimeout(look, 80);
  };
  look();
}
