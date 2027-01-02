"use client";

import { Button } from "@/components/ui/button";
import { freshStart } from "@/lib/data/actions";
import { quietly, update } from "@/lib/data/store";
import { today } from "@/lib/dates";

/** Someone is back after a long time. A clear start, with everything older kept out of the way. */
export function BackAgain({ onDone }: { onDone: () => void }) {
  return (
    <main id="main" className="phone-end mx-auto flex min-h-[80dvh] max-w-xl flex-col justify-center gap-4 px-5">
      <h1 className="text-display font-medium tracking-tight text-balance">It&rsquo;s good to see you.</h1>
      <p className="text-title text-pretty text-muted">Start with this week. Your older plans are kept, and you can bring any of them back from This Week.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button
          size="lg"
          onClick={() => {
            update(freshStart, "Your older plans are set aside");
            quietly((draft) => void (draft.lastSeen = today()));
            onDone();
          }}
        >
          Start fresh
        </Button>
        <Button
          size="lg"
          variant="ghost"
          onClick={() => {
            quietly((draft) => void (draft.lastSeen = today()));
            onDone();
          }}
        >
          Pick up where I was
        </Button>
      </div>
    </main>
  );
}
