/** The button someone pressed took itself away, so the focus goes to what appeared or moved. Runs once the page has changed. */
export function focusOn(...find: (string | (() => HTMLElement | null | undefined))[]) {
  requestAnimationFrame(() => {
    for (const one of find) {
      const el = typeof one === "string" ? document.getElementById(one) : one();
      if (!el) continue;
      // On a phone that would bring up the keyboard
      if (el.matches("textarea, input") && matchMedia("(pointer: coarse)").matches) return;
      // A heading can't have the focus by itself
      if (el.tabIndex < 0 && !el.hasAttribute("tabindex")) el.tabIndex = -1;
      el.focus({ preventScroll: true });
      el.scrollIntoView({ block: "nearest", behavior: "instant" });
      return;
    }
  });
}
