"use client";

import { useUi } from "@/components/shared/ui-context";
import { capture } from "@/lib/data/actions";
import { update } from "@/lib/data/store";
import type { Act } from "./find";
import { pointAt } from "./point";

/** Opens what was found, in its own place */
export function useAct() {
  const ui = useUi();
  return (act: Act) => {
    switch (act.do) {
      case "result":
        return ui.openResult(act.id);
      case "handoff":
        return ui.openHandoff({ blockId: act.blockId, actionId: act.actionId, handoffId: act.id });
      case "close":
        return ui.openCloseDay();
      case "theme":
        return update((draft) => void (draft.settings.theme = act.to), `${act.to === "dark" ? "Dark" : "Light"} mode is on`);
      case "capture":
        if (!act.text) return ui.openCapture();
        return update((draft) => capture(draft, [act.text!]), "Kept for this week");
      case "go":
        ui.go(act.path);
        if (act.words) pointAt(act.words, act.under, act.path.split("?")[0]);
    }
  };
}
