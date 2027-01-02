"use client";

import type { ReactNode } from "react";
import { Icon } from "./icon";
import { useUi } from "./ui-context";

/**
 * The top and margins every page shares: one main column, a title, and at most a few actions.
 * "read" suits words and plans. "wide" suits calendars and boards.
 */
export function Page({
  title,
  kind = false,
  sub,
  actions,
  back,
  width = "read",
  className = "",
  children,
}: {
  title: ReactNode;
  /** The title only says what kind of page this is. The real name, its h1, comes right after. */
  kind?: boolean;
  sub?: ReactNode;
  actions?: ReactNode;
  back?: { label: string; path: string };
  width?: "read" | "wide";
  className?: string;
  children: ReactNode;
}) {
  const ui = useUi();
  const Title = kind ? "p" : "h1";
  return (
    <main id="main" className={`phone-end mx-auto w-full px-4 pb-20 md:px-8 ${width === "read" ? "max-w-[52rem]" : "max-w-[76rem]"} ${className}`}>
      <header className="relative z-10 flex flex-wrap items-center gap-x-3 gap-y-3 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-4 md:pt-10 md:pb-6">
        {back && (
          <button type="button" onClick={() => ui.go(back.path)} aria-label={`Back to ${back.label}`} className="press -ml-2 flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-subtle">
            <Icon name="left" size={20} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <Title className="text-[27px] leading-8 text-balance wrap-anywhere max-[340px]:text-heading font-medium tracking-tight">{title}</Title>
          {/* On the narrowest phones a long date goes on under search and the photo, so its arrows keep their size */}
          {sub && <div className="mt-0.5 text-label text-muted max-[360px]:mt-3 max-[360px]:-mr-28">{sub}</div>}
        </div>
        <div className="flex shrink-0 items-center gap-1 max-[360px]:self-start md:hidden">{ui.corner}</div>
        {actions && <div className="flex items-center gap-2 max-md:-my-0.5 max-md:w-full max-md:overflow-x-auto max-md:py-0.5 max-md:no-bar">{actions}</div>}
      </header>
      {children}
    </main>
  );
}

/** What's on screen, with what comes before and after on either side. Every page moves through time this way. */
export function Around({ before, after, onStep, children }: { before: string; after: string; onStep: (by: 1 | -1) => void; children: ReactNode }) {
  const arrow = (by: 1 | -1, name: string) => (
    <button type="button" aria-label={name} title={name} onClick={() => onStep(by)} className="press flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full hover:bg-subtle hover:text-ink md:size-8">
      <Icon name={by < 0 ? "left" : "right"} size={14} />
    </button>
  );
  return (
    <div className="-mt-1 -ml-3.5 flex items-center md:-ml-2.5">
      {arrow(-1, before)}
      <span className="whitespace-nowrap">{children}</span>
      {arrow(1, after)}
    </div>
  );
}
