"use client";

import { useId, useState, type ReactNode } from "react";
import { Lit } from "@/components/shared/lit";
import { InlineText } from "@/components/shared/text";
import { Button } from "@/components/ui/button";

type Ask = { /** The course's question, shown while it's empty */ question: string; /** The first words, for an easy start */ start: string };

/** Large words for a short line, smaller ones for a long one. They always stay the biggest thing here. */
const size = (text: string) => (text.length <= 110 ? "text-display" : text.length <= 260 ? "text-result" : "text-heading");

/** Puts the cursor after the last word */
function writeIn(id: string) {
  requestAnimationFrame(() => {
    const field = document.getElementById(id) as HTMLTextAreaElement | null;
    field?.focus();
    field?.setSelectionRange(field.value.length, field.value.length);
  });
}

/** A vision and its purpose on the light, in the person's own words, and changed right there. The light opens once there's a vision. */
export function VisionLight({
  label,
  above,
  vision,
  purpose,
  asks,
  onChange,
}: {
  label: string;
  above: ReactNode;
  vision: string;
  purpose: string;
  asks: { vision: Ask; purpose: Ask };
  onChange: (part: "vision" | "purpose", text: string) => void;
}) {
  const uid = useId();
  const text = { vision, purpose };
  const [writing, setWriting] = useState(false);
  const next = !vision.trim() ? "vision" : !purpose.trim() ? "purpose" : null;
  /** First words with nothing after them were only an offer */
  const leave = (part: "vision" | "purpose") => {
    setWriting(false);
    if (text[part].trim() === asks[part].start) onChange(part, "");
  };

  return (
    <Lit up={vision.trim() ? 0.8 : 0.35} aria-label={label} className="px-5 pt-4 pb-7 md:px-10 md:pt-8 md:pb-10">
      {above}
      <div className="flex flex-col md:max-w-[64%]">
        <div className={`font-medium tracking-tight text-pretty ${size(vision)}`} onFocus={() => setWriting(true)} onBlur={() => leave("vision")}>
          <InlineText id={`${uid}-vision`} label="Vision" placeholder={asks.vision.question} value={vision} onChange={(value) => onChange("vision", value)} onDone={() => vision.trim() && !purpose.trim() && writeIn(`${uid}-purpose`)} />
        </div>
        <div className={`mt-4 text-pretty md:mt-5 ${purpose.length > 260 ? "text-body" : "text-heading"}`} onFocus={() => setWriting(true)} onBlur={() => leave("purpose")}>
          <InlineText id={`${uid}-purpose`} label="Purpose" placeholder={asks.purpose.question} value={purpose} onChange={(value) => onChange("purpose", value)} />
        </div>
        {next && (
          <div className={`mt-7 ${writing ? "invisible" : ""}`}>
            <Button
              size="lg"
              onClick={() => {
                onChange(next, `${asks[next].start} `);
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
