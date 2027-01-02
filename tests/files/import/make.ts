import { addDays, today } from "@/lib/dates";

/* Invented plans, in the format of docs/import-format.md, with dates set around today. Maya and everyone around her are made up. */

const on = (days: number) => addDays(today(), days);

/** A few months of someone who uses the old app every week */
export const aSmallFile = () => ({
  format: "rpm-plans",
  version: 1,
  app: "rpm-planner",
  madeOn: today(),
  person: { name: "Maya" },
  vision: "A life full of music, movement and people who feel at home with me.",
  purpose: "Because I know how short a good day is.",
  categories: [
    { id: 11, name: "Mother of the Year", area: "Personal", color: "#e4572e", vision: "Two kids who know they can tell me anything.", purpose: "They're watching how I live.", roles: ["Safe harbor", "Chief of silliness"], ninetyDays: ["A tent weekend, just us"] },
    { id: 12, name: "Body of an Athlete", area: "Personal", color: "#2e933c", vision: "Strong enough to dance all night at seventy.", roles: ["Athlete"] },
    { id: 13, name: "The Studio", area: "Professional", color: "#3d6fd9", vision: "The place in town where shy kids find their voice.", purpose: "Somebody did it for me.", oneYear: ["Sixty students", "A second room"] },
    { id: 14, name: "Old Band Days", area: "Personal", archived: true },
  ],
  people: [
    { id: 1, name: "Theo" },
    { id: 2, name: "Ines Duarte" },
  ],
  projects: [
    { id: 21, categoryId: 13, result: "Open the second room", purpose: "So no child hears “we're full” again.", by: on(70) },
    { id: 22, categoryId: 14, result: "Record the last songs", archived: true },
  ],
  blocks: [
    { id: 101, categoryId: 13, projectId: 21, result: "Find a room with good light and no neighbors", purpose: "It has to feel like a place where you can be loud.", createdOn: on(-9), plannedOn: on(-2), actions: [{ id: 1, text: "Visit the old bakery", must: true, minutes: 60 }, { id: 2, text: "Ask the landlord about evenings", minutes: 15, person: 2 }, { id: 3, text: "Measure the back wall", minutes: 20, status: "done", doneOn: on(-3) }] },
    { id: 102, categoryId: 11, result: "A Saturday the kids talk about all week", purpose: "Phones away, and all of me there.", createdOn: on(-4), actions: [{ id: 4, text: "Let Theo choose the breakfast", must: true, minutes: 30 }, { id: 5, text: "Find the big kite", minutes: 15 }] },
    { id: 103, categoryId: 12, result: "Feel light and strong again", purpose: "I teach better when I've moved.", role: "Athlete", createdOn: on(-6), actions: [{ id: 6, text: "Swim on Tuesday and Thursday", must: true, minutes: 45 }] },
    { id: 104, categoryId: 12, result: "Run the lake loop without stopping", purpose: "I said I would.", createdOn: on(-400), by: on(-300), actions: [{ id: 7, text: "Buy shoes that fit", minutes: 60 }] },
    { id: 105, categoryId: 11, result: "Theo loves reading", purpose: "Books saved me.", createdOn: on(-200), plannedOn: on(-190) },
    { id: 106, categoryId: 13, result: "A spring concert nobody forgets", purpose: "They worked all winter for this.", createdOn: on(-260), achievedOn: on(-240), actions: [{ id: 8, text: "Book the town hall", status: "done" }] },
    { id: 107, categoryId: 13, result: "Every parent knows what we do", createdOn: on(-150), status: "Completed", plannedOn: on(-120) },
    { id: 108, categoryId: 12, result: "Sleep eight hours, a whole month", purpose: "Everything is easier then.", achievedOn: on(-50) },
    { id: 109, categoryId: 11, result: "New curtains", status: "Canceled", createdOn: on(-90) },
    { id: 110, result: "Sort out the papers in the blue box", purpose: "I want to stop thinking about it.", createdOn: on(-5) },
  ],
  time: [
    { id: 201, kind: "block", blockId: 101, day: on(2), start: "10:00", length: 90 },
    { id: 202, kind: "block", blockId: 102, day: on(-7), start: "09:00", length: 120 },
    { id: 203, kind: "appointment", title: "Dentist with Theo", day: on(5), start: "15:30", length: 45 },
  ],
  captured: [
    { id: 301, text: "Call the piano tuner", categoryId: 13, createdOn: on(-3) },
    { id: 302, text: "Passport photos", createdOn: on(-2) },
    { id: 303, text: "Learn to make bread", createdOn: on(-500) },
    { id: 304, text: "Return the library books", createdOn: on(-20), done: true },
  ],
  wins: [
    { id: 401, day: on(-240), text: "A spring concert nobody forgets", blockId: 106, categoryId: 13 },
    { id: 402, day: on(-31), kind: "magic moment", text: "Theo fell asleep while I was still singing", categoryId: 11 },
  ],
});

const CATEGORIES = ["Mother of the Year", "Body of an Athlete", "The Studio", "House of Calm", "Friends for Life", "Money that Works", "Always Learning", "Love of My Life"];
const WANT = ["Feel proud of how I show up", "A week with room to breathe", "Everyone knows what matters most", "Real progress, not only busy days", "An evening we'll remember", "Clear numbers and a calm head", "Finish what I started in spring", "Say yes only to what fits"];
const DO = ["Write the first page", "Call Ines about the dates", "Clear the big table", "Forty minutes outside", "Ask for what we really need", "Plan dinner for six", "Send the thank-you notes"];

/** Ten years, every week: thousands of blocks with five actions each. perWeek decides how many. */
export function tenYears(perWeek = 9) {
  const weeks = 520;
  const blocks = Array.from({ length: weeks * perWeek }, (_, i) => {
    const day = on(-Math.floor(i / perWeek) * 7 - (i % 7));
    // One in eight was never finished
    const open = i % 8 === 3 || i < perWeek;
    return {
      id: 10_000 + i,
      categoryId: 1 + (i % CATEGORIES.length),
      result: `${WANT[i % WANT.length]}, week ${weeks - Math.floor(i / perWeek)}`,
      purpose: "Because the people I love get the best of me then, and not what's left over at the end of the day.",
      createdOn: day,
      ...(open ? {} : { achievedOn: day }),
      actions: DO.slice(i % 3, (i % 3) + 5).map((text, n) => ({ id: i * 10 + n, text, must: n < 2, minutes: 15 + n * 15, status: open ? "open" : "done" })),
    };
  });
  return {
    format: "rpm-plans",
    version: 1,
    app: "rpm-planner",
    madeOn: today(),
    categories: CATEGORIES.map((name, i) => ({ id: i + 1, name, vision: `Everything about ${name.toLowerCase()} feels easy and alive.` })),
    blocks,
    captured: Array.from({ length: 600 }, (_, i) => ({ id: i + 1, text: `${DO[i % DO.length]} (${i})`, createdOn: on(-i * 6), done: i % 2 === 0 })),
  };
}
