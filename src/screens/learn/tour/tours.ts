import { blocksInWeek, findBlock, settled, weekPlan, weekThoughts } from "@/lib/data/select";
import type { Block, Data, Day } from "@/lib/data/types";
import { mondayOf } from "@/lib/dates";
import type { Act } from "@/screens/search/find";
import { suggestWeek } from "@/screens/week/plan/which-week";
import { thoughtToTurn } from "../example";
import { button, field, named } from "./find";

/* Short tours on someone's own plans. One line at a time, and each ends with something real that they did. */

export type At = {
  data: Data;
  /** The same data when this step began, to see what they did since */
  was: Data;
  now: Day;
  /** The week This Week is showing */
  week: Day;
  /** The open dialog, or the page */
  root: HTMLElement;
};
export type Step = {
  say: string | ((at: At) => string);
  find: (at: At) => HTMLElement | null;
  /** They did it, so it goes on by itself. Without it there's something to look at, and a button. */
  done?: (at: At) => boolean;
  /** Doing it once is enough, and more is welcome: the button waits for this */
  enough?: (at: At) => boolean;
  /** The button's words */
  next?: string;
  /** The words go above it, so what's under it stays in sight */
  above?: boolean;
  /** Not for them right now */
  skip?: (at: At) => boolean;
};
type Needs = { say: string; todo: { label: string; act: Act } };
export type TourPlan = {
  id: string;
  title: string;
  line: string;
  path: string;
  /** What has to be there first. Never an empty screen with an arrow. */
  needs: (data: Data, now: Day) => Needs | null;
  /** A Result it opens to begin with */
  opens?: (data: Data, now: Day) => string;
  steps: Step[];
  end: string;
  /** The page that says more */
  more: string;
};

/** Like This Week itself: the week ahead when this one has nothing in it */
export const weekShown = (data: Data, now: Day) => (weekPlan(data, now).plannedOn === null && !blocksInWeek(data, now).length ? suggestWeek(data, now) : mondayOf(now));
const open = (data: Data, now: Day) => blocksInWeek(data, weekShown(data, now)).filter((block) => !block.achievedOn);
const top = ({ data, week }: At) => weekPlan(data, week).thrive.filter((id) => findBlock(data, id));
const time = (data: Data) => data.slots.filter((slot) => slot.kind === "block" && slot.day !== null);
const gaveTime = ({ data, was }: At) => time(data).length > time(was).length;
const mustCount = (data: Data) => data.blocks.reduce((sum, block) => sum + block.actions.filter((action) => action.must).length, 0);
const choosing = (root: HTMLElement) => named(root, "ol", "Your top Results, in order");
/** An empty day for a top Result without time, or for the first one that has room */
const freeDay = ({ root, data, week }: At) => {
  const ids = [...new Set([...weekPlan(data, week).thrive, ...blocksInWeek(data, week).map((block) => block.id)])];
  const names = ids.flatMap((id) => findBlock(data, id)?.result.trim() ?? []);
  const bare = names.filter((name) => !named(root, "button", new RegExp(`^\\S+, .*: ${escape(name)}$`)));
  for (const name of [...bare, ...names]) {
    const day = named(root, "button", new RegExp(`^Give \\S+ time for ${escape(name)}$`));
    if (day) return day;
  }
  return null;
};
const escape = (text: string) => text.replace(/\s+/g, " ").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toResult: Needs = { say: "This one needs a Result or two in your week first. Turning a thought into one takes a minute.", todo: { label: "Do that first", act: { do: "go", path: "/week?tour=result" } } };
const toCapture: Needs = { say: "This one starts with something that's on your mind. Write a few things down first.", todo: { label: "Write them down", act: { do: "capture" } } };
const first = (data: Data, now: Day) => (weekThoughts(data, now).length ? toResult : toCapture);

const thrive: TourPlan = {
  id: "thrive",
  title: "Find your 3 to Thrive",
  line: "Choose the few Results that would make this a great week",
  path: "/week",
  more: "thrive",
  needs: (data, now) => (open(data, now).length > 1 ? null : first(data, now)),
  steps: [
    {
      say: (at) => (top(at).length ? "These lead your week. Would you still choose them today? Press “Change these”." : "If you only got three Results this week, which ones would still make it great? Press to choose."),
      find: ({ root }) => button(root, /^(Change these|Choose them)$/),
      done: ({ root }) => Boolean(choosing(root)),
    },
    {
      say: (at) => (top(at).length >= 3 ? "Would you be happy with only these on Sunday night? Swap one if you wouldn't." : "Take the one you'd be happiest about on Sunday night. Then the next. Three is plenty."),
      find: (at) => (top(at).length < 3 ? button(at.root, /^Choose /) : null) ?? choosing(at.root),
      enough: (at) => top(at).length > 0,
      next: "These are the ones",
    },
    {
      say: "Press Done, and they lead your week.",
      find: ({ root }) => button(root, "Done"),
      done: ({ root }) => !choosing(root),
      skip: ({ root }) => !choosing(root),
    },
    {
      say: "Now give one of them time, before the days fill up. Press a free day.",
      find: freeDay,
      done: gaveTime,
    },
  ],
  end: "These lead your week now. Everything else fits around them.",
};

const week: TourPlan = {
  id: "week",
  title: "See your week the RPM way",
  line: "What you want first, then when it happens",
  path: "/week",
  more: "week",
  needs: (data, now) => (open(data, now).length ? null : first(data, now)),
  steps: [
    {
      say: (at) => (top(at).length ? "Start here. Not with what you have to do, but with what you want from this week." : "This is where your week begins: with the few Results that matter most."),
      find: ({ root }) => root.querySelector<HTMLElement>("section.lit"),
    },
    {
      say: "Every Result says why, right under it. Read that first. It's what carries you on Thursday.",
      find: ({ root }) => root.querySelector<HTMLElement>("section.lit li button span:nth-of-type(2)"),
      skip: (at) => !top(at).length,
    },
    {
      say: "What's on your mind waits here. It isn't your plan, and you don't have to do all of it.",
      find: ({ root }) => root.querySelector<HTMLElement>("section[aria-label='On your mind'] h2"),
      skip: ({ data, now }) => !weekThoughts(data, now).length,
    },
    {
      say: "And this is when it happens. Give a Result some time: press a free day.",
      find: freeDay,
      done: gaveTime,
    },
  ],
  end: "That time belongs to the Result now. When you get there, do whatever moves it most.",
};

const result: TourPlan = {
  id: "result",
  title: "Turn a to-do into a Result",
  line: "Take something off your list and say what you really want from it",
  path: "/week",
  more: "result",
  needs: (data, now) => (weekThoughts(data, now).length ? null : toCapture),
  steps: [
    {
      say: ({ data, now }) => `“${cut(thoughtToTurn(data, now)?.text ?? "")}” is something to do. Open its menu and choose “Turn into a Result”. Any other thought works too.`,
      find: ({ root, data, now }) => {
        const text = thoughtToTurn(data, now)?.text;
        return (text ? button(root, `More for ${text.replace(/\s+/g, " ").trim()}`) : null) ?? button(root, /^More for /);
      },
      above: true,
      done: ({ root }) => Boolean(field(root, /^Result: what do I really want from this/)),
    },
    {
      say: "What do you want to have when it's done? Not what you'll do. What you'll have.",
      find: ({ root }) => field(root, /^Result: /),
      enough: ({ root }) => Boolean(field(root, /^Result: /)?.value.trim()),
      done: ({ root }) => Boolean(field(root, /^Result: /)?.value.trim()) && document.activeElement === field(root, /^Purpose: /),
      next: "That's it",
    },
    {
      say: "Why is it a must? One honest line. Say who it's for.",
      find: ({ root }) => field(root, /^Purpose: /),
      enough: ({ root }) => Boolean(field(root, /^Purpose: /)?.value.trim()),
      next: "That's why",
    },
    {
      say: "Every Result belongs to a part of your life. Which one is this for?",
      find: ({ root }) => button(root, "Choose its part of life"),
      done: ({ root }) => Boolean(button(root, /^Add to (this|next|that) week$/)),
      skip: ({ root }) => Boolean(button(root, /^Add to (this|next|that) week$/)),
      above: true,
    },
    {
      say: "Your to-do is now one of several ways there. Add the Result to your week.",
      find: ({ root }) => button(root, /^Add to (this|next|that) week$/),
      done: ({ root }) => !field(root, /^Result: what do I really want from this/),
    },
  ],
  end: "You had something to do. Now you have something you want.",
};

const ways = (block: Block) => block.actions.filter((action) => action.text.trim() && !settled(action));
/** The Result with the most ways there and the fewest stars */
const crowded = (data: Data, now: Day) =>
  open(data, now)
    .filter((block) => ways(block).length > 1 && ways(block).some((action) => !action.must))
    .sort((a, b) => ways(b).filter((action) => !action.must).length - ways(a).filter((action) => !action.must).length)[0];

const musts: TourPlan = {
  id: "musts",
  title: "Star the few that matter most",
  line: "Find the actions that do most of the work, for the days with no time",
  path: "/week",
  more: "plan",
  needs: (data, now) => (crowded(data, now) ? null : open(data, now).length ? { say: "This one needs a Result with a few ways to get there. Open one and write down everything that could help.", todo: { label: "Open a Result", act: { do: "result", id: open(data, now)[0].id } } } : first(data, now)),
  opens: (data, now) => crowded(data, now).id,
  steps: [
    {
      say: "Read your why first. The actions are only there for this.",
      find: ({ root }) => field(root, /^Purpose: /),
    },
    {
      say: "Which one gets you closest to it? Give it a star. That makes it a must.",
      find: ({ root }) => button(root, /^Make .+ a must$/),
      done: ({ data, was }) => mustCount(data) > mustCount(was),
    },
    {
      say: "This is what the musts take. On a day with no room, they're the whole plan.",
      find: ({ root }) => named(root, "p", /^(The musts take|About .+ all musts)/),
      above: true,
      next: "Good to know",
    },
  ],
  end: "A few stars, and a bad day still moves you closer.",
};

const cut = (text: string) => (text.length > 32 ? `${text.slice(0, 30).trim()}…` : text);

export const TOURS = [week, thrive, result, musts];
export const findTour = (id: string) => TOURS.find((tour) => tour.id === id);
