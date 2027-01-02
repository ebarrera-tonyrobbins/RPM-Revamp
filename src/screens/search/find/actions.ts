import type { Act, Thing } from "./things";
import type { Day } from "@/lib/data/types";
import { addDays, mondayOf } from "@/lib/dates";

/* Places to go and things to do, by the words people use for them */

const go = (path: string): Act => ({ do: "go", path });
const thing = (id: string, kind: string, icon: Thing["icon"], title: string, line: string, also: string, act: Act, pull = 0.6): Thing => ({ id, kind, icon, title, line, also, act, pull });

export function placesAndActions(now: Day, dark: boolean): Thing[] {
  const place = (path: string, icon: Thing["icon"], title: string, line: string, also: string) => thing(path, "Place", icon, title, line, also, go(path));
  const action = (id: string, icon: Thing["icon"], title: string, line: string, also: string, act: Act) => thing(id, "To do", icon, title, line, also, act, 0.7);
  return [
    action("plan-week", "week", "Plan this week", "Choose what matters before the days fill up", "my weekly planning", go("/week/plan")),
    action("plan-next-week", "week", "Plan next week", "Look ahead while it's still open", "my weekly planning", go(`/week/plan?day=${addDays(mondayOf(now), 7)}`)),
    action("plan-today", "today", "Plan today", "Pick today's Results", "my day daily planning morning", go("/today")),
    action("plan-tomorrow", "today", "Plan tomorrow", "Pick tomorrow's Results", "my day daily planning evening", go(`/today?day=${addDays(now, 1)}`)),
    action("close-day", "rest", "Close the day", "Celebrate first, then settle what's left", "end finish today evening done review", { do: "close" }),
    action("capture", "plus", "Capture a thought", "Get it out of your head", "add new write note brain dump task", { do: "capture" }),
    action("moment", "journal", "Write down a moment", "Something you want to remember", "add new win magic journal", go("/journal?write")),
    place("/today", "today", "Today", "What matters right now", "day"),
    place("/week", "week", "This Week", "Your Results, and when they happen", "weekly top results"),
    place("/week/calendar", "week", "Calendar", "Your time, by day, week or month", "schedule hours block time appointments month"),
    place("/projects", "projects", "Projects", "What takes more than one Result", "goals plans that worked"),
    place("/life", "life", "My Life", "Your vision, and the parts of your life", "categories vision purpose roles"),
    place("/journal", "journal", "Journal", "Wins and moments worth keeping", "look back history memories"),
    place("/leverage", "person", "With others", "What you've handed over, and when to check in", "leverage delegate hand off people team"),
    place("/learn", "book", "Learn RPM", "Short answers about how it works", "help method how tour course guide"),
    place("/settings", "gear", "Settings", "Reminders, coaching and how it looks", "preferences account theme notifications"),
    place("/settings?open=copy", "upload", "Take a copy", "A file with everything in it", "export download backup save file print"),
    place("/import", "upload", "Bring in your plans", "From another app or the RPM planner", "import upload file"),
    dark
      ? action("light", "sun", "Use light mode", "Bright, for the day", "theme look appearance switch", { do: "theme", to: "light" })
      : action("dark", "rest", "Use dark mode", "Easier on the eyes at night", "theme look appearance switch night", { do: "theme", to: "dark" }),
  ];
}

/** "capture buy milk" means: keep "buy milk" */
export const captureIn = (text: string) => text.match(/^\s*(?:capture|remember|note)[:\s]+(\S[\s\S]*)$/i)?.[1].trim() ?? "";
