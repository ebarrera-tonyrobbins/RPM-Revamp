import { addDays, mondayOf, today, weekOf } from "../dates";
import { emptyData, item, newAction, newBlock, newCategory, newDay, newId, newProject, newThought, newWeek } from "./make";
import type { Category, Data, Slot } from "./types";

/** An invented person, mid-week. Dates are set around today, so the app always looks in use. */
export function sampleData(): Data {
  const now = today();
  const week = weekOf(now);
  const tomorrow = addDays(now, 1);
  const category = (id: string, area: Category["area"], color: Category["color"], name: string, rest: Partial<Category>) => newCategory({ id, area, color, name, ...rest });
  const time = (blockId: string, day: string, start: number | null, length: number): Slot => ({
    id: newId(),
    kind: "block",
    blockId,
    title: "",
    day,
    start: start === null ? null : start * 60,
    length,
  });
  const appointment = (title: string, day: string, start: number, length: number, blockId: string | null = null): Slot => ({
    id: newId(),
    kind: "appointment",
    blockId,
    title,
    day,
    start: start * 60,
    length,
  });
  const act = newAction;
  const blank = emptyData();

  return {
    ...blank,
    welcomed: true,
    sample: true,
    settings: { ...blank.settings, name: "Joy" },
    vision: "A life where the people I love feel it every day, and my work lifts everyone it touches.",
    purpose: "Because time with them is the one thing I can't get back.",
    categories: [
      category("family", "Personal", "coral", "Keeper of the Family Flame", {
        vision: "A home full of laughter where my kids tell me everything.",
        purpose: "This is what I'm made for.",
        roles: [item("Super mom"), item("Memory maker")],
        thrive: [item("Dinner together, phones away"), item("One-on-one time with each of them"), item("Saturday adventures")],
        resources: [item("My sister Dana"), item("The neighborhood carpool")],
        oneYear: [item("Two family trips we'll talk about for years"), item("Dinner together five nights a week")],
        ninetyDays: [item("A weekly date with each of the kids")],
      }),
      category("body", "Personal", "teal", "World-Class Energy", {
        vision: "Strong, rested and full of energy at every age.",
        purpose: "So I have more to give, for longer.",
        roles: [item("Powerhouse")],
        thrive: [item("Sleep by 10:30"), item("Run three mornings a week"), item("Real food at lunch")],
        resources: [item("The trail behind the school"), item("Running group on Saturdays")],
        oneYear: [item("Run a half marathon")],
        ninetyDays: [item("Train four days a week")],
      }),
      category("love", "Personal", "rose", "Soulmate", {
        vision: "A marriage that keeps surprising us both.",
        purpose: "He's my best friend.",
        roles: [item("Ultimate soulmate")],
      }),
      category("money", "Personal", "gold", "Financial Freedom", {
        vision: "Work because I love it, not because I have to.",
        purpose: "Freedom for my family.",
        oneYear: [item("Six months of savings in the bank")],
      }),
      category("team", "Professional", "blue", "Raving Fan Team", {
        vision: "A sales team that wins together and loves coming to work.",
        purpose: "When they grow, everything grows.",
        roles: [item("Sales maestro"), item("Coach")],
        thrive: [item("Coaching before closing"), item("The three biggest accounts"), item("Celebrating out loud")],
        resources: [item("Ana in operations")],
        oneYear: [item("$5M in new sales")],
        ninetyDays: [item("$1.2M in new sales")],
      }),
      category("craft", "Professional", "violet", "Master of My Craft", {
        vision: "The person leaders call when it matters.",
        purpose: "I want to be proud of how I do this.",
        roles: [item("Lifelong student")],
      }),
    ],
    projects: [
      newProject({
        id: "launch",
        categoryId: "team",
        result: "Raise $100,000 for kids at our spring event",
        purpose: "Every child deserves a fair start, and we can give it to them.",
        by: addDays(now, 74),
      }),
      newProject({
        id: "half",
        categoryId: "body",
        result: "Finish my first half marathon feeling strong",
        purpose: "To prove to myself that I'm just getting started.",
        by: addDays(now, 120),
      }),
    ],
    blocks: [
      newBlock({
        id: "kids",
        categoryId: "family",
        result: "Connect with my kids and have fun with them",
        purpose: "This is what I'm made for. They deserve all of me, not what's left of me.",
        role: "Super mom",
        actions: [
          act("Tell stories on the drive", { id: "stories", must: true, minutes: 20, status: "done", doneOn: now }),
          act("Play soccer with Johnny", { id: "soccer", must: true, minutes: 45 }),
          act("Make pancakes with Mary", { id: "pancakes", minutes: 25 }),
          act("Plan Saturday chores together", { id: "chores", minutes: 10 }),
        ],
      }),
      newBlock({
        id: "sales",
        categoryId: "team",
        result: "Help my team close $100k this week",
        purpose: "They've worked so hard for this. I want them to feel what winning is like.",
        role: "Sales maestro",
        by: week[6],
        actions: [
          act("Call the three biggest accounts", { id: "accounts", must: true, minutes: 45 }),
          act("Coach Andre before his pitch", { id: "coach", must: true, minutes: 30, status: "progress" }),
          act("Send the updated proposal", { id: "proposal", minutes: 15, status: "leveraged" }),
          act("Review the pipeline", { id: "pipeline", minutes: 30 }),
          act("Celebrate the week with the team", { id: "celebrate", minutes: 20 }),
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
          act("Run three miles", { id: "run", must: true, minutes: 35, status: "done", doneOn: now }),
          act("Lift weights", { id: "lift", minutes: 30 }),
          act("Prep healthy lunches", { id: "lunches", minutes: 25 }),
        ],
      }),
      newBlock({
        id: "john",
        categoryId: "love",
        result: "Make John feel special tonight",
        purpose: "He's been carrying a lot. I want him to know I see it.",
        role: "Ultimate soulmate",
        actions: [act("Cook his favorite chicken dish", { id: "chicken", must: true, minutes: 45 }), act("Leave a note in his bag", { id: "note", minutes: 5 })],
      }),
      newBlock({
        id: "venue",
        categoryId: "team",
        projectId: "launch",
        must: true,
        result: "Lock in a venue we're proud of",
        purpose: "The right room makes people want to give.",
        actions: [act("Visit the two finalists", { must: true, minutes: 90 }), act("Ask for a charity rate", { must: true, minutes: 15 })],
      }),
      newBlock({
        id: "donors",
        categoryId: "team",
        projectId: "launch",
        must: true,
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
        achievedOn: addDays(now, -3),
        createdOn: addDays(now, -12),
        actions: [act("Check the school calendar", { minutes: 10, status: "done" })],
      }),
    ],
    slots: [
      time("energy", now, 6.5, 60),
      time("kids", now, 7.5, 60),
      appointment("Team standup", now, 9, 30),
      time("sales", now, 10, 120),
      appointment("Lunch with Priya", now, 12.5, 60),
      time("kids", now, 16, 60),
      time("john", now, 18, 90),
      ...week
        .filter((day) => day !== now)
        .flatMap((day, i) => [
          ...(i % 2 === 0 ? [time("energy", day, 6.5, 60)] : []),
          ...(i < 4 ? [appointment("Team standup", day, 9, 30), time("sales", day, 10 + (i % 3), 90)] : []),
          ...(i % 3 === 1 ? [time("donors", day, null, 60)] : []),
          time("kids", day, 16 + (i % 2), 60),
        ]),
      appointment("Dentist", addDays(week[0], 8), 15, 60),
      appointment("Visit the Harbor Room", addDays(week[0], 9), 11, 90, "venue"),
    ],
    weeks: {
      [mondayOf(now)]: { ...newWeek(), blockIds: ["kids", "sales", "energy", "john", "donors", "venue"], thrive: ["kids", "sales", "energy"], plannedOn: addDays(week[0], -1) },
    },
    days: { [now]: { ...newDay(), blockIds: ["energy", "kids", "sales", "john"], plannedOn: now } },
    thoughts: [
      newThought("Pick up the dry cleaning", { day: now }),
      newThought("Ask Priya about the school play", { day: now }),
      newThought("Call Mom about her birthday"),
      newThought("Book flights for spring break"),
      newThought("Fix the kitchen light"),
      newThought("Pay the mortgage"),
      newThought("Write Andre's review"),
      newThought("Clean out the garage"),
      newThought("Buy a birthday gift for my sister"),
      newThought("Read one chapter a night", { day: tomorrow }),
    ],
    wins: [
      { id: newId(), day: addDays(now, -1), kind: "win", text: "Andre closed his first big account", categoryId: "team", blockId: null },
      { id: newId(), day: addDays(now, -1), kind: "moment", text: "Milk came out of Johnny's nose at breakfast", categoryId: "family", blockId: null },
      { id: newId(), day: addDays(now, -2), kind: "win", text: "Ran four miles without stopping", categoryId: "body", blockId: null },
      { id: newId(), day: addDays(now, -2), kind: "moment", text: "Mary read me a whole book by herself", categoryId: "family", blockId: null },
      { id: newId(), day: addDays(now, -3), kind: "win", text: "Pick a date that works for everyone", categoryId: "team", blockId: "date" },
      { id: newId(), day: addDays(now, -5), kind: "moment", text: "John and I danced in the kitchen", categoryId: "love", blockId: null },
      { id: newId(), day: addDays(now, -9), kind: "win", text: "Paid off the last credit card", categoryId: "money", blockId: null },
      { id: newId(), day: addDays(now, -16), kind: "moment", text: "The whole team stayed late just to help Ana finish", categoryId: "team", blockId: null },
      { id: newId(), day: addDays(now, -33), kind: "win", text: "First five-mile run", categoryId: "body", blockId: null },
      { id: newId(), day: addDays(now, -52), kind: "moment", text: "Johnny fell asleep on my shoulder during the movie", categoryId: "family", blockId: null },
      { id: newId(), day: addDays(now, -80), kind: "win", text: "Asked for the bigger budget and got it", categoryId: "team", blockId: null },
      { id: newId(), day: addDays(now, -140), kind: "win", text: "Finished the leadership course", categoryId: "craft", blockId: null },
    ],
    people: [
      { id: "ana", name: "Ana" },
      { id: "dana", name: "Dana" },
      { id: "andre", name: "Andre" },
    ],
    handoffs: [
      {
        id: "h1",
        personId: "ana",
        blockId: "sales",
        actionId: "proposal",
        why: "It lets the team walk into the pitch feeling ready.",
        due: addDays(now, 2),
        checkIns: [{ id: "c1", day: now, done: false }],
        status: "agreed",
        createdOn: addDays(now, -1),
      },
    ],
  };
}
