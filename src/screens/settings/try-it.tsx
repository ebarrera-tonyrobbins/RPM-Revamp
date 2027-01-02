"use client";

import { useUi } from "@/components/shared/ui-context";
import { Button } from "@/components/ui/button";
import { emptyData } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import { replaceAll, useData } from "@/lib/data/store";
import type { Data } from "@/lib/data/types";
import { CopyButton } from "./take-a-copy";

/** For people who are trying this first draft. It isn't a setting, so it sits apart from them. */
export function TryIt() {
  const data = useData();
  const ui = useUi();
  const mine = !data.sample && (data.blocks.length > 0 || data.thoughts.length > 0 || data.categories.length > 0 || data.wins.length > 0);
  const start = (next: Data, message: string) => {
    const { theme, motion } = data.settings;
    replaceAll({ ...next, settings: { ...next.settings, theme, motion } }, message);
    ui.go("/today");
  };
  return (
    <section aria-labelledby="try" className="mt-20 rounded-card bg-subtle/70 p-6 md:p-8">
      <h2 id="try" className="text-title font-medium tracking-tight">
        Trying out this first draft?
      </h2>
      <p className="mt-1 max-w-prose text-body text-pretty text-muted">
        {mine
          ? "Either one takes the place of your own plans. You can undo it until you close or reload RPM, so take a copy first."
          : data.sample
            ? "These plans are invented. Get them fresh, or see what RPM is like with nothing in it."
            : "See RPM with a whole life in it, or with nothing."}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        {mine && <CopyButton label="Take a full copy" />}
        <Button variant={mine ? "ghost" : "secondary"} onClick={() => start(sampleData(), "These are invented plans")}>
          Use invented plans
        </Button>
        <Button variant={mine ? "ghost" : "secondary"} onClick={() => start({ ...emptyData(), welcomed: true }, "RPM is empty now")}>
          Start empty
        </Button>
      </div>
    </section>
  );
}
