"use client";

import { EmptyNote } from "@/components/shared/text";
import type { Day } from "@/lib/data/types";

/** Hours committed to each Result, day by day. Used on This Week and inside the weekly plan. */
export function Hours({ week }: { /** Any day in the week, usually its Monday */ week: Day }) {
  return <EmptyNote>Being built: hours for {week}</EmptyNote>;
}
