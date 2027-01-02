"use client";

import type { CSSProperties, HTMLAttributes } from "react";
import { colorOf, findBlock } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import { clock, duration, inSentence } from "@/lib/dates";
import { Icon } from "../icon";
import type { Timed } from "./layout";
import { fromTo, nameOfSlot } from "./words";

const LINE = 17;
const WIDE = 300;
/** Faint stripes: this one doesn't move */
const FIXED = "bg-[repeating-linear-gradient(135deg,transparent_0_5px,color-mix(in_oklab,var(--aui-subtle)_75%,transparent)_5px_10px)]";

/** One slot in the hours. It says as much as it has room for: the name, then the why, then the time. */
export function TimeBlock({
  slot,
  width,
  height,
  style,
  look,
  coarse,
  helpId,
  grips,
  className = "",
  ...rest
}: {
  slot: Timed;
  width: number;
  height: number;
  style: CSSProperties;
  look: "rest" | "chosen" | "lifted";
  /** A finger, which needs bigger places to grab */
  coarse: boolean;
  helpId: string;
  grips?: { start: HTMLAttributes<HTMLElement>; end: HTMLAttributes<HTMLElement> };
} & Omit<HTMLAttributes<HTMLElement>, "slot">) {
  const data = useData();
  const block = findBlock(data, slot.blockId);
  const mine = slot.kind === "block";
  const name = nameOfSlot(data, slot);
  const wide = width >= WIDE;
  const lifted = look === "lifted";
  // Text only takes whole lines, so nothing is ever cut through the middle
  const pad = height < 40 ? 0 : height < 64 ? 3 : 6;
  const grip = coarse && grips && height >= 44 ? 7 : 0;
  const lines = Math.max(1, Math.floor((height - pad * 2 - grip) / LINE));
  const why = mine && !lifted ? block?.purpose.trim() : "";
  const nameLines = wide ? (width >= 560 || (lines < 3 && why) ? 1 : Math.min(lines, 2)) : lines < 3 ? lines : lines > 5 ? 3 : 2;
  const timeLine = !wide && width > 88 && (lines > 3 || (lines === 3 && !why));
  const whyLines = why ? Math.min(lines - nameLines - (timeLine ? 1 : 0), wide ? 2 : 4) : 0;
  const tone = !mine
    ? `cursor-pointer bg-page text-muted ring-1 ring-line ring-inset ${FIXED}`
    : look === "chosen"
      ? "cursor-grab bg-life text-white"
      : "cursor-grab bg-life-soft text-life-ink ring-1 ring-life-ink/15 ring-inset hover:ring-life-ink/40";

  return (
    <div
      role="button"
      tabIndex={0}
      data-slot={slot.id}
      aria-label={`${name}, ${inSentence(slot.day!)} at ${clock(slot.start)}, ${duration(slot.length)}${mine ? "" : ", appointment"}${block?.achievedOn && mine ? ", you got it" : ""}`}
      aria-describedby={mine ? helpId : undefined}
      style={style}
      className={`${colorOf(data, block?.categoryId)} slot group/slot pointer-events-auto absolute rounded-small select-none ${lifted ? "lifted" : ""} ${className}`}
      {...rest}
    >
      {/* A short slot is easier to hit than it looks */}
      {coarse && height < 44 && <span className="absolute inset-x-0" style={{ insetBlock: Math.max(-12, (height - 44) / 2) }} />}
      {/* The words change while it's dragged. A touch that began on a word that's gone would stop, so touches land on the slot itself. */}
      <div className={`pointer-events-none flex size-full flex-col overflow-hidden rounded-small ${width < 72 ? "text-[12px]" : "text-caption"} leading-[17px] ${tone} ${lines === 1 ? "justify-center" : ""}`} style={{ padding: `${pad}px ${width < 72 ? 4 : 8}px` }}>
        <div className={wide ? `flex items-baseline gap-3 ${width < 560 ? "justify-between" : ""}` : ""}>
          <div dir="auto" className={`min-w-0 font-medium wrap-anywhere ${nameLines === 1 ? "truncate" : "line-clamp-(--lines)"} ${height < 18 ? "text-[11px] leading-[13px]" : ""}`} style={{ "--lines": nameLines } as CSSProperties}>
            {block?.achievedOn && mine && <Icon name="check" size={12} className="mr-1 inline-block align-[-1px]" />}
            {name}
          </div>
          {wide && !lifted && (
            <div className={`shrink-0 tabular-nums ${height < 18 ? "text-[11px] leading-[13px]" : ""}`}>
              {fromTo(slot.start, slot.length)}
            </div>
          )}
        </div>
        {timeLine && !lifted && <div className="truncate tabular-nums">{fromTo(slot.start, slot.length)}</div>}
        {whyLines > 0 && (
          <div dir="auto" className={whyLines === 1 ? "truncate" : "line-clamp-(--lines) wrap-anywhere"} style={{ "--lines": whyLines } as CSSProperties}>
            {why}
          </div>
        )}
      </div>
      {grips && (
        <>
          {!coarse && height >= 28 && <span {...grips.start} className="absolute inset-x-0 -top-0.5 h-2 cursor-ns-resize" />}
          <span {...grips.end} className={`absolute inset-x-0 cursor-ns-resize ${coarse ? (height < 44 ? "hidden" : "-bottom-1 h-5") : height < 28 ? "-bottom-0.5 h-1.5" : "-bottom-0.5 h-2.5"}`}>
            {height >= 28 && (
              <span aria-hidden="true" className={`absolute bottom-1 left-1/2 h-[3px] w-5 -translate-x-1/2 rounded-full bg-current opacity-0 transition-opacity ${coarse ? "bottom-1.5! opacity-35" : "group-hover/slot:opacity-45"}`} />
            )}
          </span>
        </>
      )}
      {lifted && <TimeTag below={slot.start < 30}>{`${fromTo(slot.start, slot.length)}, ${duration(slot.length)}`}</TimeTag>}
    </div>
  );
}

/** The new time, beside whatever is being moved or drawn */
export const TimeTag = ({ children, below }: { children: string; below?: boolean }) => (
  <span className={`pointer-events-none absolute left-0 rounded-small bg-ink px-2 py-1 text-caption leading-4 font-medium whitespace-nowrap text-surface tabular-nums ${below ? "top-full mt-1.5" : "bottom-full mb-1.5"}`}>{children}</span>
);
