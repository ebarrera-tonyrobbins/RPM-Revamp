"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Day, Slot } from "@/lib/data/types";

/*
 * What a screen can ask of whatever surrounds it. The website's frame answers these, and Tony AI could answer them its own way.
 * Screens never import the frame.
 */
export type Ui = {
  /** Go to a page: "/week", "/projects/abc" */
  go: (path: string) => void;
  /** Opens a Result in full, over the current page */
  openResult: (id: string) => void;
  /** Opens Capture. A day is filled in when the person is clearly planning that day. */
  openCapture: (day?: Day) => void;
  /** Opens an empty time on the calendar, or a slot that's already there. For new time for a known Result, pass a slot that isn't saved yet. */
  openTime: (at: { day: Day; start: number | null; slot?: Slot }) => void;
  openCloseDay: (day?: Day) => void;
  /** Opens handing something off, or a hand-off that already exists */
  openHandoff: (what: { blockId: string; actionId?: string | null; handoffId?: string }) => void;
  openSearch: () => void;
  /** Fills the screen when a Result is reached */
  celebrate: (blockId: string) => void;
  /** Search and the profile photo. On a phone they sit beside the page title. */
  corner: ReactNode;
};

export const UiContext = createContext<Ui | null>(null);
export function useUi() {
  const ui = useContext(UiContext);
  if (!ui) throw new Error("useUi needs a frame around it");
  return ui;
}
