"use client";

import { useState } from "react";
import { Icon } from "@/components/shared/icon";
import { useDictation } from "@/components/shared/use-dictation";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { quietly, update, useData } from "@/lib/data/store";
import { pieces } from "@/screens/capture/draft";
import { useKept } from "@/screens/today/bits";
import { addIdeas } from "../data/changes";

/** Capture asks once whether talking is fine. It's the same question here. */
const SEEN = "dictation";

/** One more thought for this project. Enter keeps it, and the field is ready for the next. Pasted lines each become one, and so do spoken pauses. */
export function AddIdea({ projectId, first }: { projectId: string; /** Nothing is written down yet */ first: boolean }) {
  const data = useData();
  const [text, setText] = useKept(`idea-${projectId}`);
  const [asking, setAsking] = useState(false);
  const keep = (texts: string[]) => {
    const all = texts.map((one) => one.trim()).filter(Boolean);
    if (all.length) update((draft) => addIdeas(draft, projectId, all));
    return all.length > 0;
  };
  const voice = useDictation((said) => keep(pieces(said)));
  const talk = () => {
    if (voice.on) return voice.stop();
    if (!data.seen.includes(SEEN)) return setAsking(true);
    voice.start();
  };

  return (
    <div>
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
          id={`project-idea-${projectId}`}
          aria-label="Add a thought"
          placeholder={first ? "One thought, then Enter" : "What else?"}
          value={text}
          enterKeyHint="done"
          autoComplete="off"
          onChange={(e) => setText(e.target.value)}
          onPaste={(e) => {
            const pasted = e.clipboardData.getData("text");
            if (pasted.split(/\r?\n/).filter((line) => line.trim()).length < 2) return;
            e.preventDefault();
            keep(pieces(pasted));
          }}
          className="h-13 min-w-0 flex-1 bg-transparent text-body outline-none placeholder:text-(--aui-placeholder)"
        />
        {text.trim() ? (
          <Button type="submit" size="sm" variant="secondary">
            Add
          </Button>
        ) : (
          voice.can && <IconButton variant={voice.on ? "primary" : "ghost"} aria-pressed={voice.on} label={voice.on ? "Stop listening" : "Talk instead of typing"} icon={<Icon name={voice.on ? "stop" : "mic"} size={18} />} onClick={talk} />
        )}
      </form>
      {(asking || voice.on || voice.problem) && (
        <p role="status" className="flex flex-wrap items-center gap-x-2 pt-2 text-label text-muted">
          {asking ? "Some browsers send the sound to their own service to turn it into words." : voice.problem || voice.saying || "Listening. Pause between thoughts."}
          {asking && (
            <button
              type="button"
              className="min-h-9 cursor-pointer font-medium text-ink underline underline-offset-4 max-md:min-h-11"
              onClick={() => {
                quietly((draft) => void draft.seen.push(SEEN));
                setAsking(false);
                voice.start();
              }}
            >
              Start talking
            </button>
          )}
        </p>
      )}
    </div>
  );
}
