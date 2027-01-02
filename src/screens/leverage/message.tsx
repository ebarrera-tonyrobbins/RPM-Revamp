"use client";

import { SectionTitle } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { say, update } from "@/lib/data/store";
import type { Handoff } from "@/lib/data/types";

/** A message that follows what's above it, until someone puts it in their own words. Those are kept with the hand-off. */
export function messageOf(handoff: Handoff, which: "message" | "thanks", made: string) {
  const own = handoff[which];
  const write = (text?: string) =>
    update(
      (draft) => {
        const found = draft.handoffs.find((one) => one.id === handoff.id);
        if (found) found[which] = text === made ? undefined : text;
      },
      text === undefined ? "Our words again" : { merge: `${which}-${handoff.id}` },
    );
  return { text: own ?? made, own: own !== undefined, write, again: () => write() };
}

export async function copy(text: string, name: string) {
  try {
    await navigator.clipboard.writeText(text);
    say(`Copied. Now send it to ${name} yourself.`);
  } catch {
    say("This browser won't copy. Select the message and copy it yourself.");
  }
}

/** Ready to copy. Nothing leaves from here. */
export function Message({ title, message }: { title: string; message: ReturnType<typeof messageOf> }) {
  return (
    <section>
      <SectionTitle
        action={
          message.own && (
            <Button size="sm" variant="ghost" className="-mr-3!" onClick={message.again}>
              Start over
            </Button>
          )
        }
      >
        {title}
      </SectionTitle>
      <div className="mt-2 rounded-control bg-page px-5 py-4">
        {/* Grows with the message, like every text that's changed where it's read */}
        <span className="inline-text text-body" data-value={message.text}>
          <textarea dir="auto" aria-label={title} rows={1} value={message.text} onChange={(e) => message.write(e.target.value)} />
        </span>
      </div>
    </section>
  );
}
