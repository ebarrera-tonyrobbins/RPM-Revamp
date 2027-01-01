"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { Slot } from "@/lib/rpm";

export const PAGES = { today: "Today", week: "This Week", projects: "Projects", life: "My Life", journal: "Journal" } as const;
export type Page = keyof typeof PAGES;

export type Ui = {
  /** Opens a Result over the current page */
  openBlock: (id: string) => void;
  /** Opens the calendar window, for an empty time or an existing appointment */
  openTime: (at: { day: string; start: number; slot?: Slot }) => void;
  openCapture: () => void;
  openCloseDay: () => void;
  /** Fills the screen when a Result is reached */
  celebrate: (id: string) => void;
  /** The profile button with its menu. On a phone it sits beside each page title. */
  profile: ReactNode;
};

export const UiContext = createContext<Ui | null>(null);
export function useUi() {
  const ui = useContext(UiContext);
  if (!ui) throw new Error("useUi needs the app around it");
  return ui;
}
