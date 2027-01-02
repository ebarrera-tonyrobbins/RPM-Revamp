"use client";

import { Icon } from "@/components/shared/icon";
import { useUi } from "@/components/shared/ui-context";
import { useToday } from "@/components/shared/use-now";
import { DropdownMenu } from "@/components/ui/dropdown-menu";
import type { Data, Day } from "@/lib/data/types";
import { addDays, daysBetween, format, fromDay, mondayOf } from "@/lib/dates";

/** "January 4 to 10", or "December 28 to January 3" */
export const weekDates = (week: Day, month: "long" | "short" = "long") => {
  const [first, last] = [mondayOf(week), addDays(mondayOf(week), 6)];
  const full = { month, day: "numeric" } as const;
  return `${format(first, full)} to ${format(last, first.slice(0, 7) === last.slice(0, 7) ? { day: "numeric" } : full)}`;
};
/** "This week", "Next week", or its dates */
export const weekName = (week: Day, now: Day) => {
  const away = daysBetween(mondayOf(now), mondayOf(week)) / 7;
  return away === 0 ? "This week" : away === 1 ? "Next week" : away === -1 ? "Last week" : weekDates(week);
};

/** What This Week calls itself when it shows that week: "This Week", "Next Week" or "the week of January 18" */
export const weekTitle = (week: Day, now: Day) => weekWords(week, now).replace(/^(\w)(\w+) week$/, (_, first: string, rest: string) => `${first.toUpperCase()}${rest} Week`);
/** "this week", "next week" or "the week of January 18": for the middle of a sentence */
export const weekWords = (week: Day, now: Day) => {
  const name = weekName(week, now);
  return name.endsWith("week") ? name.toLowerCase() : `the week of ${format(mondayOf(week), { month: "long", day: "numeric" })}`;
};

/**
 * From their planning day on, people plan the week ahead. Someone who plans early in the week, Monday to Wednesday, plans the week they're in.
 * On a Sunday there's no week left to plan, whatever the planning day is.
 */
export function suggestWeek(data: Data, now: Day): Day {
  const fromMonday = (weekday: number) => (weekday + 6) % 7;
  const planning = fromMonday(data.settings.planningDay);
  const at = fromMonday(fromDay(now).getDay());
  const ahead = at === 6 || (planning >= 3 && at >= planning);
  return mondayOf(ahead ? addDays(now, 7) : now);
}

/** The week in the address, when it's a real one that isn't over yet */
export function weekFrom(asked: string | null, data: Data, now: Day): Day {
  const real = asked && /^\d{4}-\d{2}-\d{2}$/.test(asked) && !Number.isNaN(fromDay(asked).getTime());
  return real && mondayOf(asked) >= mondayOf(now) ? mondayOf(asked) : suggestWeek(data, now);
}

export function WeekChoice({ week }: { week: Day }) {
  const ui = useUi();
  const now = useToday();
  const these = [...new Set([mondayOf(now), addDays(mondayOf(now), 7), week])];
  return (
    <DropdownMenu
      title="Which week are you planning?"
      items={these.map((one) => ({ label: weekName(one, now), description: weekDates(one), checked: one === week, onSelect: () => ui.go(`/week/plan?day=${one}`) }))}
      trigger={({ triggerProps }) => (
        <button type="button" {...triggerProps} className="press -ml-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-small px-2 text-left text-label text-muted hover:bg-subtle hover:text-ink md:min-h-9">
          <span>
            {weekName(week, now)}, {weekDates(week, "short")}
          </span>
          <Icon name="down" size={12} />
        </button>
      )}
    />
  );
}
