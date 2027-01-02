"use client";

import { EmptyNote } from "@/components/shared/text";
import type { Day } from "@/lib/data/types";

/** Everything captured for the week, gathering into groups, and turning a group into a Result. Used on This Week and inside the weekly plan. */
export function Gather({ week }: { /** Any day in the week, usually its Monday */ week: Day }) {
  return <EmptyNote>Being built: gathering thoughts for {week}</EmptyNote>;
}
