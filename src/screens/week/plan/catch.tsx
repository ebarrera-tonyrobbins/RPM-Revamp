"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Icon } from "@/components/shared/icon";
import { InlineText } from "@/components/shared/text";

/** One open line that's always ready. Enter keeps what's written and waits for the next. Leaving keeps it too, so nothing is lost. */
export function Catch({ label, placeholder, onKeep, className = "" }: { label: string; placeholder: string; onKeep: (text: string) => void; className?: string }) {
  const id = useId();
  const [text, setText] = useState("");
  const keep = () => {
    if (!text.trim()) return;
    onKeep(text.trim());
    setText("");
  };
  const last = useRef(keep);
  useEffect(() => {
    last.current = keep;
  });
  useEffect(() => {
    const leaving = () => last.current();
    window.addEventListener("pagehide", leaving);
    return () => window.removeEventListener("pagehide", leaving);
  }, []);
  return (
    <div onBlur={keep} className={`flex min-h-11 items-start gap-2.5 ${className}`}>
      <label htmlFor={id} className="flex h-11 shrink-0 cursor-text items-center text-muted">
        <Icon name="plus" size={14} />
      </label>
      <div className="min-w-0 flex-1 py-2">
        <InlineText id={id} label={label} placeholder={placeholder} value={text} onChange={setText} onDone={() => document.getElementById(id)?.focus()} className="text-body" />
      </div>
    </div>
  );
}
