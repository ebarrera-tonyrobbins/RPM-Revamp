import type { MouseEvent } from "react";

/** For a button that offers the next thing in the same place. A double click only counts as one. */
export const once = (run: () => void) => (e: MouseEvent) => {
  if (e.detail < 2) run();
};
