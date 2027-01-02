"use client";

import { useAi } from "@/lib/ai/client";
import type { AiState } from "@/lib/ai/state";

const SAYS: Record<AiState, string> = {
  ready: "Claude is ready. Look for it while you sort your thoughts, write a why or plan a Result.",
  noKey: "There's no key on this computer yet, so simple rules do this for now.",
  badKey: "Claude didn't accept the key on this computer, so simple rules do this for now.",
  away: "For now it only works on the computer RPM runs on, so simple rules do this here.",
  unknown: "Claude can't be reached right now, so simple rules do this for now.",
};

/** How the AI is doing on this computer, in one line */
export const AiStatus = () => SAYS[useAi().state];
