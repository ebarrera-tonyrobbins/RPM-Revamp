"use client";

import { useState, type ReactNode } from "react";

const LONG = 360;

/** Someone's own words. A very long entry starts folded, so the days after it stay close. */
export function Words({ text, className = "" }: { text: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const long = text.length > LONG;
  return (
    <>
      <span dir="auto" className={`whitespace-pre-line text-pretty wrap-anywhere ${long && !open ? "line-clamp-6" : "block"} ${className}`}>{text}</span>
      {long && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="min-h-11 cursor-pointer text-label underline underline-offset-4 md:min-h-9"
        >
          {open ? "Fold it again" : "Read all of it"}
        </button>
      )}
    </>
  );
}

/** Words that open when pressed. A real button sits behind them, so the text can still be folded and selected. */
export function Press({ id, onPress, label, className = "", children }: { id?: string; onPress: () => void; label: string; className?: string; children: ReactNode }) {
  return (
    <div className={`relative -mx-1.5 rounded-small px-1.5 py-0.5 hover:bg-subtle in-[.lit]:hover:bg-black/20 ${className}`}>
      <button type="button" id={id} aria-label={label} onClick={onPress} className="absolute inset-0 thumb:-inset-y-2 cursor-pointer rounded-small" />
      <div className="pointer-events-none relative [&_button]:pointer-events-auto">{children}</div>
    </div>
  );
}
