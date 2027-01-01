import { addDays, today, weekOf } from "./dates";
import { newAction, newBlock, newId, type Block, type Category, type Project, type Slot, type Thought, type Win } from "./rpm";

export type Data = {
  name: string;
  vision: string;
  purpose: string;
  categories: Category[];
  projects: Project[];
  blocks: Block[];
  /** The week's top Results, in order */
  thrive: string[];
  slots: Slot[];
  thoughts: Thought[];
  wins: Win[];
};

export const emptyData = (): Data => ({
  name: "You",
  vision: "",
  purpose: "",
  categories: [],
  projects: [],
  blocks: [],
  thrive: [],
  slots: [],
  thoughts: [],
  wins: [],
});

/** An invented person, mid-week. Dates are set around today so the app always looks in use. */
export function sampleData(): Data {
  const now = today();
  const week = weekOf(now);
  const tomorrow = addDays(now, 1);
  const category = (id: string, area: Category["area"], color: Category["color"], name: string, rest: Partial<Category>): Category => ({
    id,
    area,
    color,
    name,
    vision: "",
    purpose: "",
    roles: "",
    oneYear: "",
    ninetyDays: "",
    ...rest,
  });
  const slot = (blockId: string | null, day: string, start: number, length: number, title = ""): Slot => ({
    id: newId(),
    blockId,
    day,
    start: start * 60,
    length,
    title,
  });
  const act = newAction;

  return {
    name: "Joy",
    vision: "A life where the people I love feel it every day, and my work lifts everyone it touches.",
    purpose: "Because time with them is the one thing I can't get back.",
    categories: [
      category("family", "Personal", "coral", "Keeper of the Family Flame", {
        vision: "A home full of laughter where my kids tell me everything.",
        purpose: "This is what I'm made for.",
        roles: "Super mom, memory maker",
        oneYear: "Two family trips, and dinner together five nights a week",
        ninetyDays: "A weekly date with each of the kids",
      }),
      category("body", "Personal", "teal", "World-Class Energy", {
        vision: "Strong, rested and full of energy at every age.",
        purpose: "So I have more to give, for longer.",
        roles: "Powerhouse",
        oneYear: "Run a half marathon",
        ninetyDays: "Train four days a week",
      }),
      category("love", "Personal", "rose", "Soulmate", {
        vision: "A marriage that keeps surprising us both.",
        purpose: "He's my best friend.",
        roles: "Ultimate soulmate",
      }),
      category("money", "Personal", "gold", "Financial Freedom", {
        vision: "Work because I love it, not because I have to.",
        purpose: "Freedom for my family.",
        oneYear: "Six months of savings in the bank",
      }),
      category("team", "Professional", "blue", "Raving Fan Team", {
        vision: "A sales team that wins together and loves coming to work.",
        purpose: "When they grow, everything grows.",
        roles: "Sales maestro, coach",
        oneYear: "$5M in new sales",
        ninetyDays: "$1.2M in new sales",
      }),
      category("craft", "Professional", "violet", "Master of My Craft", {
        vision: "The person leaders call when it matters.",
        purpose: "I want to be proud of how I do this.",
        roles: "Lifelong student",
      }),
    ],
    projects: [
      {
        id: "launch",
        categoryId: "team",
        result: "Raise $100,000 for kids at our spring event",
        purpose: "Every child deserves a fair start, and we can give it to them.",
        due: addDays(now, 74),
      },
      {
        id: "half",
        categoryId: "body",
        result: "Finish my first half marathon feeling strong",
        purpose: "To prove to myself that I'm just getting started.",
        due: addDays(now, 120),
      },
    ],
    blocks: [
      newBlock({
        id: "kids",
        categoryId: "family",
        result: "Connect with my kids and have fun with them",
        purpose: "This is what I'm made for. They deserve all of me, not what's left of me.",
        role: "Super mom",
        actions: [
          act("Tell stories on the drive", { must: true, minutes: 20, status: "done" }),
          act("Play soccer with Johnny", { must: true, minutes: 45 }),
          act("Make pancakes with Mary", { minutes: 25 }),
          act("Plan Saturday chores together", { minutes: 10 }),
        ],
      }),
      newBlock({
        id: "sales",
        categoryId: "team",
        result: "Help my team close $100k this week",
        purpose: "They've worked so hard for this. I want them to feel what winning is like.",
        role: "Sales maestro",
        actions: [
          act("Call the three biggest accounts", { must: true, minutes: 45 }),
          act("Coach Andre before his pitch", { must: true, minutes: 30, status: "progress" }),
          act("Send the updated proposal", { minutes: 15, status: "leveraged", who: "Ana" }),
          act("Review the pipeline", { minutes: 30 }),
          act("Celebrate the week with the team", { minutes: 20 }),
        ],
      }),
      newBlock({
        id: "energy",
        categoryId: "body",
        projectId: "half",
        result: "Make major progress on my energy and strength",
        purpose: "I have more patience and more joy when I've moved.",
        role: "Powerhouse",
        actions: [
          act("Run three miles", { must: true, minutes: 35, status: "done" }),
          act("Lift weights", { minutes: 30 }),
          act("Prep healthy lunches", { minutes: 25 }),
        ],
      }),
      newBlock({
        id: "john",
        categoryId: "love",
        result: "Make John feel special tonight",
        purpose: "He's been carrying a lot. I want him to know I see it.",
        role: "Ultimate soulmate",
        actions: [
          act("Cook his favorite chicken dish", { must: true, minutes: 45 }),
          act("Leave a note in his bag", { minutes: 5 }),
        ],
      }),
      newBlock({
        id: "venue",
        categoryId: "team",
        projectId: "launch",
        result: "Lock in a venue we're proud of",
        purpose: "The right room makes people want to give.",
        actions: [act("Visit the two finalists", { must: true, minutes: 90 }), act("Ask for a charity rate", { must: true, minutes: 15 })],
      }),
      newBlock({
        id: "donors",
        categoryId: "team",
        projectId: "launch",
        result: "Get ten lead donors to say yes",
        purpose: "Early belief brings everyone else in.",
        actions: [
          act("List everyone who gave last year", { minutes: 30, status: "done" }),
          act("Call the first five", { must: true, minutes: 60 }),
          act("Write the one-page story", { must: true, minutes: 45 }),
        ],
      }),
      newBlock({
        id: "date",
        categoryId: "team",
        projectId: "launch",
        result: "Pick a date that works for everyone",
        purpose: "Nothing moves until this does.",
        achieved: true,
        actions: [act("Check the school calendar", { minutes: 10, status: "done" })],
      }),
    ],
    thrive: ["kids", "sales", "energy"],
    slots: [
      slot("energy", now, 6.5, 60),
      slot("kids", now, 7.5, 60),
      slot(null, now, 9, 30, "Team standup"),
      slot("sales", now, 10, 120),
      slot(null, now, 12.5, 60, "Lunch with Priya"),
      slot("kids", now, 16, 60),
      slot("john", now, 18, 90),
      ...week
        .filter((day) => day !== now)
        .flatMap((day, i) => [
          ...(i % 2 === 0 ? [slot("energy", day, 6.5, 60)] : []),
          ...(i < 4 ? [slot(null, day, 9, 30, "Team standup"), slot("sales", day, 10 + (i % 3), 90)] : []),
          ...(i % 3 === 1 ? [slot("donors", day, 14, 60)] : []),
          slot("kids", day, 16 + (i % 2), 60),
        ]),
      slot(null, addDays(week[0], 8), 15, 60, "Dentist"),
    ],
    thoughts: [
      { id: newId(), text: "Pick up the dry cleaning", day: now },
      { id: newId(), text: "Ask Priya about the school play", day: now },
      { id: newId(), text: "Call Mom about her birthday", day: null },
      { id: newId(), text: "Book flights for spring break", day: null },
      { id: newId(), text: "Fix the kitchen light", day: null },
      { id: newId(), text: "Pay the mortgage", day: null },
      { id: newId(), text: "Write Andre's review at work", day: null },
      { id: newId(), text: "Clean out the garage", day: null },
      { id: newId(), text: "Buy a birthday gift for my sister", day: null },
      { id: newId(), text: "Read one chapter a night", day: tomorrow },
    ],
    wins: [
      { id: newId(), day: addDays(now, -1), kind: "win", text: "Andre closed his first big account", categoryId: "team" },
      { id: newId(), day: addDays(now, -1), kind: "moment", text: "Milk came out of Johnny's nose at breakfast", categoryId: "family" },
      { id: newId(), day: addDays(now, -2), kind: "win", text: "Ran four miles without stopping", categoryId: "body" },
      { id: newId(), day: addDays(now, -2), kind: "moment", text: "Mary read me a whole book by herself", categoryId: "family" },
      { id: newId(), day: addDays(now, -3), kind: "win", text: "Picked the date for the spring event", categoryId: "team" },
      { id: newId(), day: addDays(now, -5), kind: "moment", text: "John and I danced in the kitchen", categoryId: "love" },
    ],
  };
}
