"use client";

import { useState } from "react";
import { quietly, useData } from "@/lib/data/store";
import { useDictation } from "./use-dictation";

const SEEN = "dictation";

/** Dictation that says once, before the first time, where the sound may go. Show TalkLine close to the button. */
export function useTalk(onText: (text: string) => void) {
  const { seen } = useData();
  const voice = useDictation(onText);
  const [asking, setAsking] = useState(false);
  const allow = () => {
    quietly((draft) => void draft.seen.push(SEEN));
    setAsking(false);
    voice.start();
  };
  const toggle = () => (voice.on ? voice.stop() : seen.includes(SEEN) ? voice.start() : setAsking(!asking));
  return { ...voice, toggle, asking, allow };
}

/** What dictation has to say right now. Nothing most of the time. */
export function TalkLine({ talk, className = "" }: { talk: ReturnType<typeof useTalk>; className?: string }) {
  if (!talk.on && !talk.problem && !talk.asking) return null;
  return (
    <p role="status" className={`text-label text-pretty ${className}`}>
      {talk.problem ||
        (talk.on ? (
          talk.saying || "Listening. Pause between thoughts."
        ) : (
          <>
            Some browsers send the sound to their own service to turn it into words.{" "}
            <button type="button" onClick={talk.allow} className="min-h-9 cursor-pointer font-medium underline underline-offset-4">
              Start talking
            </button>
          </>
        ))}
    </p>
  );
}
