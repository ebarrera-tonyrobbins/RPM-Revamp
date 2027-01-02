"use client";

import { useId, useState, type FocusEvent, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { WhyHelp } from "@/components/shared/ai-help";
import { Lit } from "@/components/shared/lit";
import { InlineText } from "@/components/shared/text";
import { Button } from "@/components/ui/button";
import { Ways, type VisionOf } from "./ways";

type Part = "vision" | "purpose";
type Ask = { /** The course's question, shown while it's empty */ question: string; /** The first words, for an easy start */ start: string };

/** Large words for a short line, smaller ones for a long one. They always stay the biggest thing here. */
const size = (text: string) => (text.length <= 110 ? "text-display" : text.length <= 260 ? "text-result" : "text-heading");
/** A vision this short may still be looking for its words */
const SHORT = 60;

/** Puts the cursor after the last word, right away, so the first letter typed isn't lost */
function writeIn(id: string) {
  const field = document.getElementById(id) as HTMLTextAreaElement | null;
  field?.focus();
  field?.setSelectionRange(field.value.length, field.value.length);
}

/** A vision and its purpose on the light, in the person's own words, and changed right there. The light opens once there's a vision. */
export function VisionLight({
  id,
  label,
  above,
  vision,
  purpose,
  asks,
  of,
  onChange,
}: {
  /** The part of life, or "" for all of it */
  id: string;
  label: string;
  above: ReactNode;
  vision: string;
  purpose: string;
  asks: Record<Part, Ask>;
  /** What it's a vision of, for the ways into it */
  of: VisionOf;
  onChange: (part: Part, text: string) => void;
}) {
  const uid = useId();
  const text = { vision, purpose };
  /** What's being written, and whether it's only just beginning. Then the question stays, with a way into it. */
  const [writing, setWriting] = useState<{ part: Part; fresh: boolean } | null>(null);
  const next: Part | null = !vision.trim() ? "vision" : !purpose.trim() ? "purpose" : null;
  const begun = (part: Part) => writing?.part === part && writing.fresh;

  const box = (part: Part) => ({
    onFocus: () => writing?.part !== part && setWriting({ part, fresh: text[part].trim().length < SHORT }),
    onBlur: (e: FocusEvent) => {
      if (e.currentTarget.contains(e.relatedTarget)) return;
      setWriting((now) => (now?.part === part ? null : now));
      // First words with nothing after them were only an offer
      if (text[part].trim() === asks[part].start) onChange(part, "");
    },
    // Pressing a question or an idea leaves the cursor where it is
    onMouseDown: (e: { target: EventTarget; preventDefault: () => void }) => !(e.target instanceof HTMLTextAreaElement) && begun(part) && e.preventDefault(),
  });
  /** Its place is there before the first letter, so the words don't jump */
  const question = (part: Part) => begun(part) && <p className={`mb-1.5 text-label text-pretty ${text[part] ? "" : "invisible"}`}>{asks[part].question}</p>;

  return (
    <Lit up={vision.trim() ? 0.8 : 0.35} aria-label={label} className="px-5 pt-4 pb-7 md:px-10 md:pt-8 md:pb-10">
      {above}
      <div className="flex flex-col md:max-w-[64%]">
        <div {...box("vision")}>
          {question("vision")}
          <div className={`font-medium tracking-tight text-pretty ${size(vision)}`}>
            <InlineText lines id={`${uid}-vision`} label="Vision" placeholder={asks.vision.question} value={vision} onChange={(value) => onChange("vision", value)} onDone={() => vision.trim() && !purpose.trim() && writeIn(`${uid}-purpose`)} />
          </div>
          {begun("vision") && <Ways of={of} />}
        </div>
        {/* One question at a time. It can still be reached with Tab, and then it's there. */}
        <div {...box("purpose")} className={begun("vision") && !purpose.trim() ? "sr-only" : "mt-4 md:mt-5"}>
          {question("purpose")}
          <div className={`text-pretty ${purpose.length > 260 ? "text-body" : "text-heading"}`}>
            <InlineText lines id={`${uid}-purpose`} label="Purpose" placeholder={asks.purpose.question} value={purpose} onChange={(value) => onChange("purpose", value)} />
          </div>
          {begun("purpose") && <WhyHelp about={{ id: id || "life", categoryId: id, result: vision, purpose, actions: [] }} onUse={(value) => onChange("purpose", value)} />}
        </div>
        {next && !writing && (
          <div className="mt-7">
            <Button
              size="lg"
              onClick={() => {
                flushSync(() => onChange(next, `${asks[next].start} `));
                writeIn(`${uid}-${next}`);
              }}
            >
              {`Start with “${asks[next].start}”`}
            </Button>
          </div>
        )}
      </div>
    </Lit>
  );
}
