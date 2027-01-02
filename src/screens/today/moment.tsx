"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Atmosphere } from "@/components/shared/atmosphere";
import { Button } from "@/components/ui/button";

/** One quiet moment that fills the screen: picturing the day done, and letting it go at night */
export function Moment({ label, small, children, action, onAction, onLeave, color = "" }: { label: string; small: string; children: ReactNode; action: string; onAction: () => void; /** Escape */ onLeave: () => void; color?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);
  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onLeave();
      }}
      className={`${color} lit bloom fixed! inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 backdrop:bg-transparent`}
    >
      <Atmosphere up={1} />
      <div className="flex h-full flex-col justify-end pt-[max(4.5rem,14dvh)] md:w-[62vw] md:max-w-[54rem] md:justify-center md:pt-0 md:pl-[8vw]">
        <div data-words className="min-h-0 overflow-y-auto px-6 pt-4 pb-6 [mask-image:linear-gradient(transparent,#000_1rem,#000_calc(100%-1.5rem),transparent)] md:pt-16">
          <p className="settle mb-6 max-w-md text-title text-pretty" style={{ animationDelay: "300ms" }}>
            {small}
          </p>
          {children}
        </div>
        <div className="settle shrink-0 px-6 pt-3 pb-[calc(2.5rem+env(safe-area-inset-bottom))]" style={{ animationDelay: "1400ms" }}>
          <Button size="lg" autoFocus onClick={onAction}>
            {action}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
