"use client";

import { colorOf, findBlock, slotsOn } from "@/lib/data/select";
import { useData } from "@/lib/data/store";
import type { Day } from "@/lib/data/types";
import { CHOICES } from "@/lib/product-choices";

const SPAN = CHOICES.dayEnds - CHOICES.dayStarts;
const at = (minutes: number) => Math.min(Math.max((minutes - CHOICES.dayStarts) / SPAN, 0), 1) * 100;

/** A day's time from morning to night, standing up: each bar is a piece of Block Time in the color of its part of life */
export function DayShape({ day, className = "h-16" }: { day: Day; className?: string }) {
  const data = useData();
  return (
    <span aria-hidden="true" className={`relative block w-full ${className}`}>
      {slotsOn(data, day)
        .filter((slot) => slot.start !== null)
        .map((slot) => {
          const top = Math.min(at(slot.start!), 97);
          return (
            <span
              key={slot.id}
              className={`${colorOf(data, findBlock(data, slot.blockId)?.categoryId)} absolute rounded-[2px] ${slot.kind === "block" ? "inset-x-[22%] bg-life-ink" : "inset-x-[38%] bg-line-strong/60"}`}
              style={{ top: `${top}%`, height: `max(2px, calc(${at(slot.start! + slot.length) - top}% - 1.5px))` }}
            />
          );
        })}
    </span>
  );
}
