"use client";

import { useEffect, useState, type ReactNode } from "react";
import { Page } from "@/components/shared/page";
import { UiContext, useUi } from "@/components/shared/ui-context";

const HOME = "/settings";
/** The row someone just left Settings by */
let left = "";
export const leaveBy = (id: string) => void (left = id);
/** Back in Settings, the keyboard is on the row they left by */
export function useReturn() {
  useEffect(() => {
    if (!left) return;
    document.getElementById(`row-${left}`)?.focus({ preventScroll: true });
    left = "";
  }, []);
}

/** A part of Settings with a page of its own. Its arrow does what the browser's Back does, so Settings is as they left it. */
export function OwnPage({ title, children }: { title: string; children: ReactNode }) {
  const ui = useUi();
  const [from] = useState(() => left);
  useEffect(() => {
    left = from;
    return () => {
      // Gone somewhere else, so there's no row to come back to
      if (window.location.pathname !== HOME) left = "";
    };
  }, [from]);
  const go = (path: string) => (path === HOME && from ? window.history.back() : ui.go(path));
  return (
    <UiContext.Provider value={{ ...ui, go }}>
      <Page title={title} back={{ label: "Settings", path: HOME }}>
        {children}
      </Page>
    </UiContext.Provider>
  );
}
