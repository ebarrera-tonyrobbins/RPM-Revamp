"use client";

import { SectionTitle } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { say } from "@/lib/data/store";
import { useKept } from "../today/bits";

/** A message that follows what's above it, until someone puts it in their own words */
export function useMessage(key: string, made: string) {
  const [own, setOwn] = useKept(key);
  return { text: own || made, own: Boolean(own) && own !== made, write: (text: string) => setOwn(text === made ? "" : text), again: () => setOwn("") };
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
export function Message({ title, message }: { title: string; message: ReturnType<typeof useMessage> }) {
  return (
    <section>
      <SectionTitle
        action={
          message.own && (
            <Button size="sm" variant="ghost" className="-mr-3!" onClick={message.again}>
              Write it again for me
            </Button>
          )
        }
      >
        {title}
      </SectionTitle>
      <div className="mt-2 rounded-control bg-page px-5 py-4">
        {/* Grows with the message, like every text that's changed where it's read */}
        <span className="inline-text text-body" data-value={message.text}>
          <textarea aria-label={title} rows={1} value={message.text} onChange={(e) => message.write(e.target.value)} />
        </span>
      </div>
    </section>
  );
}
