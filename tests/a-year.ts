import { newBlock, newDay, newId } from "@/lib/data/make";
import { sampleData } from "@/lib/data/sample";
import type { Data, Win } from "@/lib/data/types";
import { addDays, today } from "@/lib/dates";

/* An invented person's rich year, for tests and pictures of the Journal. */

type Line = [category: string, text: string];
const MOMENTS: Line[] = [
  ["family", "Johnny explained black holes to me with a colander and a flashlight"],
  ["love", "John warmed up the car so I wouldn't have to sit down in the cold"],
  ["family", "Mary sang the whole way home and didn't know I was listening"],
  ["body", "The sun came up right as I reached the top of the hill"],
  ["team", "Andre called just to say thank you"],
  ["family", "We built a fort so big that dinner had to be served inside it"],
  ["love", "We got lost looking for the restaurant and laughed until we cried"],
  ["family", "Mom told the kids about the day I was born"],
  ["craft", "A woman in the third row stood up and said she was going to call her father"],
  ["family", "Mary lost her first tooth in a pancake"],
  ["family", "All four of us in the lake, fully dressed"],
  ["love", "Slow dancing in a parking lot because our song came on"],
  ["team", "The whole room went quiet, and then everybody cheered for Priya"],
  ["family", "Johnny held my hand in front of his friends"],
  ["body", "Ran in the rain and felt ten years old"],
  ["family", "Grandpa taught them how to whistle"],
  ["", "A stranger paid for my coffee, and I paid for the next five"],
  ["love", "He wrote “still you” on the bathroom mirror"],
  ["family", "We counted eleven shooting stars from the trampoline"],
  ["craft", "I forgot I was nervous, and I just talked to them"],
  ["family", "Mary asked if we could stay on this exact beach forever"],
  ["team", "Ana's first presentation. I've never clapped so hard"],
  ["family", "The kids made us breakfast, and there was an egg in the toaster"],
  ["body", "My whole family at the finish line with a sign that was upside down"],
  ["love", "Eleven years, and he still saves me the last bite"],
  ["family", "Both of them asleep on me, and nowhere I had to be"],
  ["family", "Johnny read his poem out loud. It was about our kitchen"],
  ["money", "Told the kids we're going to see the ocean, and they thought I was joking"],
  ["family", "Dana and I talked on the porch until two in the morning"],
  ["love", "Snow outside, soup on the stove, and his feet on mine"],
];
const WINS: Line[] = [
  ["body", "Ran three times this week"],
  ["team", "Signed Lakeside after five months of talking"],
  ["money", "Put the first thousand away for the trip"],
  ["craft", "Spoke without notes for the first time"],
  ["body", "Slept eight hours four nights in a row"],
  ["team", "Andre closed his first big account"],
  ["family", "Home for dinner every night this week"],
  ["craft", "Finished the book I kept starting"],
  ["team", "Had the hard talk with Lewis, and we're better for it"],
  ["body", "First five-mile run"],
  ["money", "Paid off the last credit card"],
  ["love", "Planned a whole weekend without him noticing"],
  ["team", "Best month the team has ever had"],
  ["", "Fixed the kitchen light myself"],
  ["body", "No coffee after noon for a month"],
  ["craft", "They asked me back for the fall"],
  ["family", "Said no to the trip and yes to the school play"],
  ["team", "Hired someone better than me at the numbers"],
  ["money", "Six months of savings in the bank"],
  ["body", "Ran ten miles and wanted more"],
  ["family", "Cleared the whole garage with the kids"],
  ["team", "Asked for the bigger budget and got it"],
  ["craft", "Wrote every morning before the house woke up"],
  ["love", "Put the phone in the drawer on Fridays"],
];
const RESULTS: [string, string, string][] = [
  ["family", "Give my kids a summer they'll tell their own kids about", "We only get so many summers with them in this house."],
  ["body", "Finish ten miles and feel strong at the end", "I want to be the grandmother who races them to the car."],
  ["team", "Build a team that wins without me in the room", "When they grow, everything grows."],
  ["love", "Make our anniversary feel like the first year", "He's my best friend, and I want him to know it."],
  ["money", "Know where every dollar goes", "Freedom for my family starts with not being afraid to look."],
  ["craft", "Give a talk I'm proud of", "Somebody in that room needs to hear it."],
  ["family", "Help Johnny feel at home in his new class", "He's braver than he thinks, and I want him to see it."],
  ["team", "Get Andre ready to lead his own accounts", "Somebody did this for me once."],
];
const LEARNED = ["Getting in early makes me calmer, not only faster.", "I don't have to fix it. I have to listen.", "The walk was worth more than the hour of work I skipped for it.", "Ask first, then talk."];
const WHO = ["Super mom", "Memory maker", "Sales maestro, Coach", "Powerhouse", "Ultimate soulmate", "Lifelong student, Super mom", "The one who stayed"];

/** times 1 is a rich year. More of it makes hundreds of entries, for speed. */
export function aYear(times = 1): Data {
  const now = today();
  const data = sampleData();
  const back = (i: number, of: number, shift = 0) => addDays(now, -Math.round(((i + shift) / of) * 364));
  const again = (round: number) => (round ? `, time ${round + 1}` : "");
  const wins: Win[] = [];
  for (let round = 0; round < times; round++) {
    const shift = round / times;
    MOMENTS.forEach(([categoryId, text], i) => wins.push({ id: newId(), day: back(i, MOMENTS.length, shift), kind: "moment", text: text + again(round), categoryId, blockId: null }));
    WINS.forEach(([categoryId, text], i) => wins.push({ id: newId(), day: back(i, WINS.length, shift), kind: "win", text: text + again(round), categoryId, blockId: null }));
  }
  data.wins = [...data.wins, ...wins];
  data.blocks.push(...RESULTS.map(([categoryId, result, purpose], i) => newBlock({ categoryId, result, purpose, achievedOn: back(i, RESULTS.length, 0.4), createdOn: back(i, RESULTS.length, 0.6) })));
  LEARNED.forEach((learned, i) => (data.days[back(i, 40, 0.3)] = { ...newDay(), learned }));
  WHO.forEach((who, i) => {
    const day = back(i, 30, 0.2);
    data.days[day] = { ...(data.days[day] ?? newDay()), who };
  });
  return data;
}

/** A season with four things in it */
export function few(): Data {
  const now = today();
  const data = sampleData();
  const at = (n: number, kind: Win["kind"], [categoryId, text]: Line): Win => ({ id: newId(), day: addDays(now, -n), kind, text, categoryId, blockId: null });
  data.blocks = data.blocks.filter((block) => !block.achievedOn);
  data.wins = [at(6, "moment", MOMENTS[0]), at(31, "win", WINS[1]), at(48, "moment", MOMENTS[10]), at(70, "moment", MOMENTS[16])];
  return data;
}
