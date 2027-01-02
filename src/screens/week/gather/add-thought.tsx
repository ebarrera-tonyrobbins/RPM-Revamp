"use client";

import { Icon } from "@/components/shared/icon";
import { useDraft } from "@/components/shared/use-draft";
import { Button } from "@/components/ui/button";
import { capture } from "@/lib/data/actions";
import { update } from "@/lib/data/store";

/** One more thought, without leaving the page. Enter keeps it, and the field is ready for the next. Pasted lines each become one. */
export function AddThought({ first }: { /** Nothing is captured yet */ first: boolean }) {
  const [text, setText] = useDraft("thought");
  const keep = (lines: string[]) => {
    const texts = lines.map((line) => line.replace(/^\s*(?:[-*•]|\d+[.)])\s+/, "").trim()).filter(Boolean);
    if (texts.length) update((draft) => capture(draft, texts));
    return texts.length > 0;
  };
  return (
    <form
      className="flex min-h-13 items-center gap-2.5 border-b border-line-strong focus-within:border-ink"
      onSubmit={(e) => {
        e.preventDefault();
        if (keep([text])) setText("");
      }}
    >
      <Icon name="plus" className="text-muted" />
      <input
        dir="auto"
        aria-label="Add a thought"
        placeholder={first ? "What's on your mind?" : "What else is on your mind?"}
        value={text}
        enterKeyHint="done"
        autoComplete="off"
        onChange={(e) => setText(e.target.value)}
        onPaste={(e) => {
          const lines = e.clipboardData.getData("text").split(/\r?\n/);
          if (lines.filter((line) => line.trim()).length < 2) return;
          e.preventDefault();
          keep(lines);
        }}
        className="h-13 min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-(--aui-placeholder)"
      />
      {text.trim() && (
        <Button type="submit" size="sm" variant="secondary">
          Add
        </Button>
      )}
    </form>
  );
}
