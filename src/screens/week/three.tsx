"use client";

import { EmptyNote } from "@/components/shared/text";
import type { Day } from "@/lib/data/types";

/** 3 to Thrive: the week's top Results, chosen and ordered. Used on This Week and inside the weekly plan. */
export function Three({ week }: { /** Any day in the week, usually its Monday */ week: Day }) {
  return <EmptyNote>Being built: 3 to Thrive for {week}</EmptyNote>;
}
