"use client";

import { useId } from "react";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";
import { useDraft } from "@/components/shared/use-draft";

/** One open line that's always ready. Enter keeps what's written and waits for the next. Leaving the line keeps it too, and a half-typed one is still there after a reload. */
export function Catch({ draft, id: given, label, placeholder, onKeep, size = "text-body" }: { /** What these words are for. No two lines share one. */ draft: string; id?: string; label: string; placeholder: string; onKeep: (text: string) => void; size?: string }) {
  const own = useId();
  const id = given ?? own;
  const [text, setText] = useDraft(draft);
  const keep = () => {
    if (!text.trim()) return;
    onKeep(text.trim());
    setText("");
  };
  return (
    <div onBlur={keep} className="flex min-h-11 items-start gap-2.5">
      <label htmlFor={id} className={`${size} flex h-[calc(1lh+20px)] shrink-0 cursor-text items-center opacity-80`}>
        <Icon name="plus" size={14} />
      </label>
      <div className="min-w-0 flex-1 py-2">
        <InlineText id={id} label={label} placeholder={placeholder} value={text} onChange={setText} onDone={() => document.getElementById(id)?.focus()} className={size} />
      </div>
    </div>
  );
}
