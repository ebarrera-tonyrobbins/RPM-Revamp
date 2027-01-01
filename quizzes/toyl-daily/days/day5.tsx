import { Page, Section, Text, Button, Select, Callout, Quote, Rows, Metrics, NumberedList, useGrokTheme, useState, useEffect } from "grok/canvas";
import type { ReactNode } from "grok/canvas";

type Src = [number, number];
type MCQ = { k: "mc" | "tf" | "sc"; q: string; ctx?: string; o: string[]; a: number; e: string; s: Src; z?: string };
type ORD = { k: "ord"; q: string; items: string[]; e: string; s: Src; z?: string };
type SRT = { k: "sort"; q: string; cats: string[]; items: { t: string; c: number }[]; e: string; s: Src; z?: string };
type OPN = { k: "open"; q: string; m: string; s: Src; z?: string };
type Q = MCQ | ORD | SRT | OPN;
type Inst = { q: Q; n: number; ord: number[] };
type Run = { shuf: boolean; items: Inst[]; i: number; res: boolean[] };
type Prog = { best: number; attempts: number; last: number; weak: number[] };
type Saved = { v: number; shuf: boolean; ns: number[]; ords: number[][]; i: number; res: boolean[]; fin: boolean | null; pick: number | null; placed: number[]; assign: string[]; revealed: boolean };

const mc = (q: string, o: string[], e: string, s: Src, z?: string): Q => ({ k: "mc", q, o, a: 0, e, s, z });
const sc = (ctx: string, q: string, o: string[], e: string, s: Src, z?: string): Q => ({ k: "sc", ctx, q, o, a: 0, e, s, z });
const tf = (q: string, truth: boolean, e: string, s: Src, z?: string): Q => ({ k: "tf", q, o: ["True", "False"], a: truth ? 0 : 1, e, s, z });
const ord = (q: string, items: string[], e: string, s: Src, z?: string): Q => ({ k: "ord", q, items, e, s, z });
const sort = (q: string, cats: string[], items: { t: string; c: number }[], e: string, s: Src, z?: string): Q => ({ k: "sort", q, cats, items, e, s, z });
const open = (q: string, m: string, s: Src, z?: string): Q => ({ k: "open", q, m, s, z });

const DAY = 5;
const TITLE = "How to Get What You Really Want";
const TRK: string[] = ["RPM System for Producing Extraordinary Results", "The Power of a Clear Result", "Example: Nissan & Mr. K", "Simplify Your Life by Chunking", "Chunking a Typical Day", "What RPM Will Give You", "How to Use RPM Blocks", "The Essence of RPM: A Clear Direction & Plenty of Choices", "You Assignment: Adopt the Right Psychology"];
const RAWQ: Q[] = [
      mc("How does Tony separate a goal from an outcome?", ["A goal is an idea, maybe with a deadline. It becomes an outcome when you start developing a plan", "A goal is short-term and an outcome is long-term", "They mean the same thing", "An outcome is a goal someone else sets for you"], "It's the plan that makes the difference between wanting and committing.", [5, 1], "A goal is an idea, maybe with a deadline. When it becomes an outcome is when you begin to actually develop a plan."),
      tf("True or false: if you could get the outcome without carrying out the whole action plan, Tony says you'd happily take that.", true, "True. The outcome is not the to-do list, and the plan can change when it doesn't work.", [5, 1], "…your outcome is not your to do list"),
      mc("In the Six Flags story, what did the vision focus on?", ["Giving people one of the most fun and exciting days of their lives", "Building faster rides", "Cutting costs", "Beating the local fair on price"], "The aim was a day customers would value, not a ride. The staff had to know the Result and the Purpose, and also have a clear action plan.", [5, 2], "They don't want a ride. They want an incredible day."),
      mc("An ad won awards and was enjoyable, but Nissan's dealers complained it didn't bring buyers in. What is Tony's lesson?", ["The ad team chased the wrong outcome. Winning awards doesn't fill showrooms", "Advertising doesn't matter", "The sales team failed", "Awards are always a bad sign"], "Without a clear outcome you can be busy and noticed and still miss. It costs money in business and stress in life.", [5, 3], "That's not the outcome."),
      mc("How does Tony define chunking?", ["Turning more into less by grouping related actions under one outcome", "Breaking one big task into tiny steps", "Moving things to later", "Making the longest possible list"], "Related activities go together into one thought process, so a list of many things becomes a few chunks.", [5, 4], "chunking is simply the process of turning more into less"),
      sort("Chunk Tony's day. Which result does each item belong to?", ["Physical body", "Family", "Company"], [{ t: "Go running", c: 0 }, { t: "Lift weights", c: 0 }, { t: "Call your wife", c: 1 }, { t: "Call your daughter", c: 1 }, { t: "Prepare for the stockholders meeting", c: 2 }, { t: "Schedule a massage", c: 0 }], "Running, weights and the massage become one block about the body. The two calls become support for the family. The meeting prep belongs to the company.", [5, 5]),
      mc("In Tony's tested layout of an RPM Block, where does the Result go?", ["In the middle, as the target", "At the top", "On the far right", "At the bottom"], "Purpose goes to the right and the Massive Action Plan on the left. Putting the Result in the middle keeps your eye on the target.", [5, 7], "…your brain will always look to the target"),
      ord("Put these in the order Tony refines a result sentence.", ["Start with a general picture", "Make it even better", "It gets long, so tighten it up"], "Don't stall trying to get it perfect on the first pass. Draft it, improve it and cut it down.", [5, 5], "You start out with a general picture. You start to make it even better, and it gets a little long, and then you tighten it up."),
      mc("What makes an RPM Block different from a to-do list?", ["It pairs a Result and a Purpose with a set of actions", "It has fewer items", "It has priority letters", "It is written on paper"], "A to-do list is only actions. A block keeps the target and the reason on the page with them.", [5, 5], "a result, a purpose, and a set of actions, as opposed to a to-do list"),
      mc("In the 12-mile run story, why brainstorm several options (run, swim, bike, basketball)?", ["A clear direction with plenty of choices means you can switch if one fails", "More options always mean more discipline", "The first idea is never any good", "It makes the plan look thorough"], "The outcome stays fixed while the route stays flexible. That keeps drive high when a plan breaks.", [5, 8], "creating choices but having a clear direction"),
      open("In your own words: explain chunking using a messy list of your own.", "Take every item on the list and look for what relates. For instance, three body-related items become one physical-progress Result, and calls to family become one family Result. Then give each a Purpose. A list of many items turns into a few outcomes you can hold in your head.", [5, 4]),
      open("In your own words: why do the Result and Purpose come before the actions? Use the Nissan or Six Flags story.", "Without a clear Result and why, effort goes to the wrong thing. Nissan's ad team chased an award-winning, enjoyable commercial, and dealers complained it didn't get people into showrooms. Six Flags' crews only changed behaviour once they understood the vision and purpose, and then got a clear plan.", [5, 3]),
      mc("Why does RPM keep the action plan flexible?", ["With a big goal your plan often doesn't work, so a clear outcome and purpose let you find another way", "Plans are never useful", "Flexible plans are faster", "It avoids writing things down"], "If you know your outcome you keep the target. If you know your purpose you can find the passion to try again.", [5, 1]),
      mc("What does Tony say RPM is, as a tool?", ["A thinking process; paper or software both work", "A piece of software", "A paper planner", "A time-tracking method"], "It isn't a little planner or software. Paper and software are ways to capture the thinking.", [5, 1]),
      mc("What had the Six Flags janitors been missing beyond the vision?", ["Clear rules for what to do, such as eye contact and a smile within 10 feet", "Higher pay", "New uniforms", "More breaks"], "A result and a purpose, plus a clear action plan: eye contact at 10 feet, one of five tested phrases within five feet, and walking people to their destination.", [5, 2]),
      mc("Why did the Six Flags team need to understand the purpose, and not just the rules?", ["So they would care for customers even when customers weren't nice", "To pass an exam", "To please the boss", "To get a bonus"], "The reason wasn't that customers were perfect. They were giving people an experience worth far more than the price.", [5, 2]),
      mc("Roughly how many chunks can most people comfortably hold at once?", ["Three", "Seven", "Twelve", "One"], "People tend to remember about three groupings. More than that and they get overwhelmed.", [5, 4]),
      mc("What was the lesson of the woman who couldn't exercise but loved to eat?", ["Eating is two chunks to her and exercising is a thousand, so too many small steps overwhelms", "Exercise is hard for everyone", "She lacked discipline", "She needed a gym"], "Too many small steps is as daunting as one huge step. It was how she chunked it, not the activity.", [5, 4]),
      mc("How does Tony define “work” in contrast to a result?", ["Actions with no clear outcome and no empowering purpose", "Anything that takes effort", "Paid activity", "Anything on a to-do list"], "A chunk has both the what and the why.", [5, 4]),
      mc("What does the 80/20 point in chunking tell you?", ["About 20% of the actions give about 80% of the results, so you don't have to cross off every item", "Spend 80% of time planning", "Do 20% of the list", "Delegate 80%"], "Focus on the outcome and the key actions. RPM gives you options.", [5, 5]),
      mc("What does Tony replace a list of 25 action items with?", ["Four, five or six outcomes for the day, each with its purpose", "A longer list", "A calendar", "A priority-coded list"], "It's easier to remember four outcomes than 25 actions.", [5, 5]),
      mc("What question does chunking prompt that a to-do list doesn't?", ["What else could I do to make this outcome happen?", "What is next on the list?", "Who can do this?", "How much time will it take?"], "Focusing on the outcome and the why gives more options and often a better result.", [5, 6]),
      mc("In the eleven-letters exercise, what does Tony say about 90% of people who failed?", ["They tried to chunk the letters in twos and got overwhelmed", "They didn't look long enough", "They lacked a memory", "They didn't care"], "Those who succeeded saw three chunks, or recognised a whole word, ALBUQUERQUE. Meaning and emotion help chunking.", [5, 6]),
      mc("In an RPM Block, where do the Purpose and the Massive Action Plan go?", ["Purpose on the right and action items on the left", "Purpose at the top and actions below", "Both on the left", "Both on the right"], "The Result is in the middle, your brain's target. Purpose goes right and actions left, in a linear numbered list. Stacked vertically it all jams together.", [5, 7]),
      mc("What is the emotional threshold, from the 12-mile run story?", ["The point where you say “I have had it” and finally change something you've put off", "A fitness plateau", "A pain limit", "A goal date"], "People keep their shoulds going until their brain says it's enough. Without a purpose, one bad attempt makes them quit.", [5, 8]),
      mc("What does Tony want you to remember from the RPM examples?", ["A clear outcome and purpose matter most; the plan can change easily; it affects everything in life", "Plans must never change", "Willpower is enough", "Options are a distraction"], "Clear outcome and purpose affect everything: fit or fat, how a company does, even how nations behave in war.", [5, 8]),
      mc("Which of these is NOT one of the Day 5 assignment questions?", ["List your top ten goals for the year", "An area where a clear outcome and purpose got results even though the plan failed", "An area where unclear outcome and purpose led to frustration", "Something that's easy for you that others find difficult"], "The four prompts: success with a failed plan, frustration with an unclear outcome, something you fail to do because of how you chunk it, and something others find hard that is a single chunk for you.", [5, 9]),
    mc("According to Tony, roughly how many people have no clear idea of their outcome?", ["About 95%", "About 50%", "About 10%", "About 25%"], "So the chance of achieving an outcome you can't state is “slim and none.”", [5, 1], "95% of the planet has no clear idea of what their outcome is"),
    mc("What do the three parts of RPM give you when the plan fails?", ["Your outcome keeps you aware of the target, your purpose gives you the passion to try again, and a flexible plan gives you power", "A perfect plan", "A new boss", "A refund"], "Most of the time with a big goal, the plan doesn't work. You then come up with another plan.", [5, 1], "you always know the target and you never lose sight of what the real target is"),
    mc("According to Tony, which is better for RPM, paper or software?", ["Both can work. Paper is critical for capturing it all, and software manages multiple projects and areas powerfully", "Paper only", "Software only", "Neither"], "He insists RPM is a thinking process, not a planner or software.", [5, 1]),
    mc("In the Bob Pittman story, what was the ultimate vision for Six Flags?", ["Give people one of the most fun, enjoyable and exciting days of their lives and compete with Disney", "Open more parks", "Cut prices", "Build the tallest coaster"], "Tony says companies are almost always missing a clear vision.", [5, 2], "one of the most fun, enjoyable, and exciting days of their lives"),
    mc("When an employee said “there's no way we compete with Disney,” how did Bob respond?", ["Thanked him for proving his point: now they were comparing Six Flags with Disney, not with the local fair", "Argued with him", "Fired him", "Ignored him"], "Bob said they weren't delivering what people want: not a ride but an incredible day.", [5, 2], "They don't want a ride. They want an incredible day"),
    mc("Why couldn't Bob install the vision with a big speech alone?", ["Speeches last a few weeks. You have to create a system", "People didn't listen", "He didn't have the budget", "The vision was weak"], "He gave a speech to see who responded, then worked directly with those who didn't.", [5, 2], "You can't just do a speech"),
    mc("What did Bob discover when he worked as a janitor for a few days?", ["The cleanup crews were the hardest working people in the park, but they hated customers", "They were lazy", "They were underpaid", "They were rude to staff"], "They cleaned something beautifully and a customer then messed it up.", [5, 2], "they hate customers"),
    mc("Why does Bob tell the janitors customers matter, even if they aren't nice?", ["The customers pay every salary, and satisfied customers refer others and keep the opportunities", "Customers are always right", "To avoid being fired", "To get tips"], "He also asked “Doesn't it feel good to make somebody feel good?”", [5, 2], "they pay every single person's salary"),
    mc("A janitor confronted a customer who threw down his frozen yogurt. What did Bob realize?", ["They had the vision and purpose but were missing a clear action plan, specific rules for what to do", "The janitor was right", "The yogurt was bad", "More training on cleaning was needed"], "That's when he added the 10-foot eye contact and smile rule, and the rest.", [5, 2], "what was missing was a clear action plan"),
    mc("In Bob's action plan, what must a janitor do if a customer asks where to go?", ["Show them, walking them over rather than just telling", "Point them to a map", "Call security", "Ignore them"], "Within five feet, they could say one of five tested phrases. Within 10 feet, make eye contact and smile.", [5, 2], "You show them"),
    mc("How did Bob check and enforce the new action plan?", ["Tested people, tied bonuses to it, and used three strikes and you're out for those who wouldn't", "Hired new people only", "Used surveys only", "Ignored it"], "He said a company is only as strong as its weakest link.", [5, 2], "three strikes and you're out"),
    mc("What was the outcome of the Six Flags vision work?", ["Customer satisfaction soared, then attendance and profit increased", "Prices rose", "Costs fell", "Parks closed"], "That's how Bob later sold his portion for a large profit.", [5, 2]),
    mc("What does Tony ask if you don't run an organization?", ["Do you run a family? A family and your job need a vision with an ultimate outcome", "Why not?", "Who does?", "What will you do?"], "He asks if you've done the category vision exercise, and to do two or three each day.", [5, 2]),
    mc("In the Nissan ad story, what did Tony notice about the Mr. K commercial?", ["It was enjoyable and won a Clio award, but he couldn't remember the company, and none of his 12 leaders could either", "It was boring", "It had a clear message", "It was never aired"], "He asked: what was the outcome of that ad? He thinks the agency's outcome was to make a commercial that would win awards.", [5, 3], "not a single person out of a group of 12 members of my leadership team"),
    mc("What did the USA Today article show about Nissan sales after the Mr. K ads began?", ["Sales fell 2% below the year before while the overall market was up 2%, a 4% gap", "Sales rose", "Sales were flat", "Sales doubled"], "Nissan then overhauled the ads to emphasize cars and trucks instead of Mr. K.", [5, 3], "sales of Nissan, cars and trucks have fallen by 2% below the year earlier period"),
    mc("What did the Nissan executive say about the ads, and what's Tony's response?", ["“They're really being talked about,” and Tony says that's not the outcome", "“They're selling cars”", "“They're cheap”", "“They're going to be repeated”"], "People who don't take time to get a clear result pay in millions in business and in stress personally.", [5, 3], "they're really being talked about by a lot of people"),
    mc("Why did dealers say the ads were failing?", ["They needed an ad that gets people out of their chairs on Saturday afternoon and into the dealership", "They were too long", "They cost too much", "They were not funny"], "They said people didn't even know it was Nissan.", [5, 3], "get people out of the chairs on Saturday afternoon"),
    mc("According to Tony, what happens when you chunk a task into too many small steps?", ["It seems like it will take forever and is equally daunting and overwhelming, like eating a whole whale in one bite when too big", "It becomes easy", "It becomes fun", "It takes less time"], "Both one huge piece and a million pieces overwhelm. You want ideally sized pieces.", [5, 4], "equally daunting, equally overwhelming"),
    mc("In the stick-shift example, what happens as you get good at something?", ["Many items become one chunk, such as “driving the car”", "You forget the steps", "You need more attention", "You need a coach"], "That's how we get better: by grouping things together.", [5, 4], "many items become one item"),
    mc("Tony calls chunking “the opposite of overwhelming.” What is he describing?", ["Taking a zillion pieces and turning them into a few ideally sized ones", "Taking little things and making them big", "Making lists longer", "Adding more detail"], "Chunking is organizing information, ideas, thoughts or actions into ideally sized pieces to produce results.", [5, 4], "chunking is simply the process of turning more into less"),
    mc("According to Tony, what makes something play instead of work?", ["Having an empowering purpose, so you've chunked both what you want and why", "Doing it for fun only", "Being unpaid", "Being short"], "Work has no clear outcome and no empowering purpose.", [5, 4]),
    mc("In Tony's sample day, which action items chunk into one outcome about the body?", ["Going running, lifting weights and scheduling a massage", "Picking up the cleaning", "Meeting the marketing director", "Calling your wife"], "The outcome might be “make major progress on my physical body,” with a purpose like renewing energy and inner strength.", [5, 5], "making major progress on your physical body"),
    mc("Which action items in Tony's sample day chunk into a family outcome?", ["Calling your wife and calling your daughter, possibly adding lunch with your son", "Meeting a marketing director", "Preparing for the stockholders meeting", "Picking up the cleaning"], "Once you have an outcome and purpose, you can add things that fit, like a lunch.", [5, 5], "to really support our family"),
    mc("What does Tony do to the vague item “prepare for the stockholders meeting” inside an RPM Block?", ["Break it into specific actions: review notes from the last investor meeting, brainstorm key points and humor, call top investors", "Cancel it", "Put it last", "Delegate it entirely"], "The block's result was to make major progress on increasing profitability and stock price, with the purposes of great products and impact.", [5, 5]),
    mc("How can chunking help a whole week, according to Tony?", ["Turn about 52 action items into six, seven or eight outcomes", "Make a longer list", "Make more days", "Remove all meetings"], "Then you decide when to do each one, and at any moment you can see what you're after and why.", [5, 5], "convert those things into six or seven or eight outcomes"),
    mc("According to Tony, how might the fourth outcome in the sample day be framed?", ["Connect with key people in the organization so they're completely supported", "Clean the house", "Buy a car", "Take a nap"], "He says four outcomes are easier to remember than 25 action items, and you don't have to do every action to make progress.", [5, 5]),
    mc("What's the “Albuquerque” example meant to show?", ["Past experience lets you see 11 letters as one chunk, as RPM lets you see many to-dos as one outcome", "Geography is important", "Memory is fixed", "Speed reading is key"], "About 90% of people fail by seeing it as one big thing or too many small chunks. People who succeed often chunk in threes or see the word.", [5, 6], "Albuquerque"),
    mc("According to Tony, what will happen as you do RPM plans for a while?", ["You'll recognize patterns, and a pile of to-dos will become one or two outcomes", "Nothing changes", "You'll write less", "You'll need more help"], "It's like driving a car without thinking about it. You'll also see you don't have to use all 11 letters to get the result.", [5, 6]),
    mc("What does RPM become, besides a thinking process?", ["A visual chunking system", "A budget", "A time log", "A habit tracker"], "Chunking by outcome gives you freedom, results and fulfillment, and focuses you on the result and the why, not the to-do list.", [5, 6], "RPM is also a visual chunking system"),
    mc("Why does Tony put the Result in the middle of the RPM page?", ["It's the target, so your brain always knows where to look", "It's easier to write", "Paper is symmetrical", "To hide the actions"], "He says they tested this layout in different ways. Stacking everything vertically merges it together and overwhelms you.", [5, 7], "that's the target"),
    mc("Why do the action items go on the left in a column?", ["There are many of them and they're linear, so you can look left and see number one, two, three", "They're the least important", "The left is easiest to read", "To keep them hidden"], "Even on plain paper you can draw a line down the middle: outcome in the center, purpose to the right, actions to the left.", [5, 7], "They're linear"),
    mc("According to Tony, why do we get overwhelmed looking at a standard list?", ["One line after another vertically merges together and there's no way to separate them mentally", "Lists are too long", "Lists have too many words", "Lists use small print"], "With the RPM layout, all you have to do is hit the center: the result.", [5, 7]),
    mc("In the 12-mile run story, what was the person's real outcome?", ["To lose 21 pounds, not to run 12 miles", "To run a marathon", "To join a gym", "To buy equipment"], "Their purpose included regaining power, energy and pride. With that, when running failed, they could switch to swimming, cycling or diet.", [5, 8], "They want to lose 21 pounds"),
    mc("What happens to someone who hasn't run in five years and forces 12 miles without a clear outcome and purpose?", ["They quit when it's tough, or injure themselves and use it as an excuse not to exercise", "They succeed", "They become fitter at once", "They don't try"], "Tony says they might pull a hamstring and decide they can't lose weight anymore.", [5, 8]),
    mc("Besides outcome and purpose, what else does Tony say about the thought process in Day 5?", ["It affects everything, from whether you're fit or fat to how companies and nations succeed", "It's only for business", "It's only for athletes", "It's mostly for managers"], "He also repeats that you can overwhelm yourself by chunking too big or too small.", [5, 8]),
    mc("What does the third Day 5 assignment question ask about?", ["Something you fail to do regularly because you chunk it as one big overwhelming piece or a million pieces", "Your best day", "Your weekly plan", "Your goals"], "The fourth asks for something others find hard that is easy for you because it's one or a few chunks.", [5, 9]),
    mc("What does the first Day 5 assignment question ask?", ["An area where you had a crystal clear outcome and purpose and got the result even though the plan didn't work", "An area you failed in", "Your top goals", "Your categories"], "The second asks for an area where unclear outcomes cost you something important.", [5, 9]),
    mc("According to Tony, what's the split between psychology and mechanics in making this work?", ["80% psychology and mindset, 20% mechanics", "50/50", "20% psychology, 80% mechanics", "100% mechanics"], "That's why he wants you to personally adopt how important outcome and purpose are.", [5, 9], "80% of making this work is psychology"),
];
const QS: Q[] = RAWQ.map((q, i) => ({ q, i }))
  .sort((a, b) => a.q.s[1] - b.q.s[1] || a.i - b.i)
  .map((x) => x.q);

const PK = "toyl-day" + DAY + "-progress-v1";
const RK = "toyl-day" + DAY + "-run-v1";
const NT = TRK.length;

function readJSON(k: string): unknown {
  try {
    const raw = localStorage.getItem(k);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}
function writeJSON(k: string, v: unknown): boolean {
  try {
    localStorage.setItem(k, JSON.stringify(v));
    return true;
  } catch (e) {
    return false;
  }
}
function removeKey(k: string): void {
  try {
    localStorage.removeItem(k);
  } catch (e) {
    return;
  }
}
function storageWorks(): boolean {
  try {
    localStorage.setItem("toyl-test", "1");
    localStorage.removeItem("toyl-test");
    return true;
  } catch (e) {
    return false;
  }
}
function numArr(x: unknown): number[] | null {
  if (!Array.isArray(x)) return null;
  const out: number[] = [];
  for (const v of x) {
    if (typeof v !== "number") return null;
    out.push(v);
  }
  return out;
}
function parseProg(x: unknown): Prog | null {
  if (!x || typeof x !== "object") return null;
  const o = x as { [k: string]: unknown };
  if (typeof o.best !== "number" || typeof o.attempts !== "number" || typeof o.last !== "number") return null;
  const weak = numArr(o.weak) ?? [];
  return { best: o.best, attempts: o.attempts, last: o.last, weak };
}
function parseSaved(x: unknown): Saved | null {
  if (!x || typeof x !== "object") return null;
  const o = x as { [k: string]: unknown };
  const ns = numArr(o.ns);
  if (o.v !== QS.length || !ns || ns.length === 0 || !Array.isArray(o.ords) || !Array.isArray(o.res)) return null;
  const ords: number[][] = [];
  for (const r of o.ords) {
    const a = numArr(r);
    if (!a) return null;
    ords.push(a);
  }
  if (ords.length !== ns.length) return null;
  for (const n of ns) if (n < 0 || n >= QS.length) return null;
  const res: boolean[] = [];
  for (const b of o.res) {
    if (typeof b !== "boolean") return null;
    res.push(b);
  }
  const i = typeof o.i === "number" ? o.i : -1;
  if (i < 0 || i >= ns.length || res.length > ns.length) return null;
  const placed = numArr(o.placed) ?? [];
  const assign: string[] = Array.isArray(o.assign) ? o.assign.map((v: unknown) => (typeof v === "string" ? v : "")) : [];
  return {
    v: QS.length,
    shuf: o.shuf === true,
    ns,
    ords,
    i,
    res,
    fin: typeof o.fin === "boolean" ? o.fin : null,
    pick: typeof o.pick === "number" ? o.pick : null,
    placed,
    assign,
    revealed: o.revealed === true,
  };
}
function shuffle<T>(a: T[]): T[] {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const x = b[i];
    b[i] = b[j];
    b[j] = x;
  }
  return b;
}
function srcLabel(s: Src): string {
  return "Day " + s[0] + " · " + TRK[s[1] - 1];
}
function typeLabel(q: Q): string {
  if (q.k === "mc") return "Multiple choice";
  if (q.k === "tf") return "True or false";
  if (q.k === "sc") return "Scenario";
  if (q.k === "ord") return "Put in order";
  if (q.k === "sort") return "Sort";
  return "In your own words";
}
function answerText(q: Q): string {
  if (q.k === "open") return q.m;
  if (q.k === "ord") return q.items.join(" → ");
  if (q.k === "sort") return q.items.map((it) => it.t + ": " + q.cats[it.c]).join(" · ");
  return q.o[q.a];
}
function makeOrd(q: Q): number[] {
  if (q.k === "mc" || q.k === "sc") return shuffle(q.o.map((_, i) => i));
  if (q.k === "tf") return [0, 1];
  if (q.k === "ord") return shuffle(q.items.map((_, i) => i));
  if (q.k === "sort") return shuffle(q.items.map((_, i) => i));
  return [];
}
function trackCounts(): number[] {
  const c = TRK.map(() => 0);
  for (const x of QS) c[x.s[1] - 1] += 1;
  return c;
}

function Eyebrow({ children }: { children: ReactNode }) {
  const t = useGrokTheme();
  return (
    <div style={{ ...t.font.label, fontFamily: t.font.family, color: t.text.tertiary, textTransform: "uppercase", letterSpacing: "0.06em" }}>{children}</div>
  );
}
function Prompt({ children }: { children: ReactNode }) {
  const t = useGrokTheme();
  return (
    <div style={{ ...t.font.heading2, fontFamily: t.font.family, fontWeight: t.weight.semibold, color: t.text.primary, margin: 0 }}>{children}</div>
  );
}
function Stack({ children }: { children: ReactNode }) {
  return <div style={{ display: "flex", flexDirection: "column", gap: 10, alignItems: "flex-start" }}>{children}</div>;
}

export default function App() {
  const t = useGrokTheme();
  const [persist] = useState<boolean>(storageWorks);
  const [prog, setProg] = useState<Prog | null>(() => parseProg(readJSON(PK)));
  const [saved, setSaved] = useState<Saved | null>(() => parseSaved(readJSON(RK)));
  const [view, setView] = useState<"home" | "quiz" | "done">("home");
  const [run, setRun] = useState<Run | null>(null);
  const [fin, setFin] = useState<boolean | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [assign, setAssign] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<boolean>(false);
  const [showTracks, setShowTracks] = useState<boolean>(false);

  const snapshot = (): Saved | null => {
    if (!run) return null;
    return { v: QS.length, shuf: run.shuf, ns: run.items.map((x) => x.n), ords: run.items.map((x) => x.ord), i: run.i, res: run.res, fin, pick, placed, assign, revealed };
  };

  useEffect(() => {
    if (view === "quiz" && run) {
      const s: Saved = { v: QS.length, shuf: run.shuf, ns: run.items.map((x) => x.n), ords: run.items.map((x) => x.ord), i: run.i, res: run.res, fin, pick, placed, assign, revealed };
      writeJSON(RK, s);
    }
  }, [view, run, fin, pick, placed, assign, revealed]);

  const resetQ = () => {
    setFin(null);
    setPick(null);
    setPlaced([]);
    setAssign([]);
    setRevealed(false);
  };

  const start = (shuf: boolean) => {
    const idx = QS.map((_, i) => i);
    const order = shuf ? shuffle(idx) : idx;
    setRun({ shuf, items: order.map((n) => ({ q: QS[n], n, ord: makeOrd(QS[n]) })), i: 0, res: [] });
    resetQ();
    removeKey(RK);
    setSaved(null);
    setView("quiz");
  };

  const resume = () => {
    if (!saved) return;
    setRun({ shuf: saved.shuf, items: saved.ns.map((n, k) => ({ q: QS[n], n, ord: saved.ords[k] })), i: saved.i, res: saved.res });
    setFin(saved.fin);
    setPick(saved.pick);
    setPlaced(saved.placed);
    setAssign(saved.assign);
    setRevealed(saved.revealed);
    setView("quiz");
  };

  const discard = () => {
    removeKey(RK);
    setSaved(null);
  };

  const record = (ok: boolean) => {
    if (!run) return;
    setFin(ok);
    setRun({ ...run, res: [...run.res, ok] });
  };

  const next = () => {
    if (!run) return;
    if (run.i + 1 < run.items.length) {
      setRun({ ...run, i: run.i + 1 });
      resetQ();
      return;
    }
    const sc0 = run.res.filter((x) => x).length;
    const p = Math.round((100 * sc0) / run.items.length);
    const weakNow: number[] = [];
    run.items.forEach((it, idx) => {
      if (run.res[idx] === false && weakNow.indexOf(it.q.s[1]) < 0) weakNow.push(it.q.s[1]);
    });
    weakNow.sort((a, b) => a - b);
    const np: Prog = { best: Math.max(prog ? prog.best : 0, p), attempts: (prog ? prog.attempts : 0) + 1, last: p, weak: weakNow };
    setProg(np);
    writeJSON(PK, np);
    removeKey(RK);
    setSaved(null);
    setView("done");
  };

  const home = () => {
    if (view === "quiz") setSaved(snapshot());
    setView("home");
    setRun(null);
    resetQ();
  };

  const cur = run ? run.items[run.i] : null;
  const q = cur ? cur.q : null;
  const total = run ? run.items.length : 0;
  const score = run ? run.res.filter((x) => x).length : 0;
  const pct = total ? Math.round((100 * score) / total) : 0;
  const counts = trackCounts();
  const weak = prog ? prog.weak : [];

  const missed: Inst[] = run ? run.items.filter((_, i) => run.res[i] === false) : [];
  const weakRows: { title: string; detail: string; meta: string }[] = [];
  if (run) {
    const groups: { [k: string]: { t: number; n: number } } = {};
    for (const m of missed) {
      const k = String(m.q.s[1]);
      if (!groups[k]) groups[k] = { t: m.q.s[1], n: 0 };
      groups[k].n += 1;
    }
    Object.keys(groups)
      .map((k) => groups[k])
      .sort((a, b) => a.t - b.t)
      .forEach((g) => weakRows.push({ title: "Track " + g.t + " · " + TRK[g.t - 1], detail: g.n + (g.n === 1 ? " question missed" : " questions missed"), meta: "Day " + DAY }));
  }

  const sortReady = q && q.k === "sort" && cur ? cur.ord.every((_, di) => assign[di] !== undefined && assign[di] !== "") : false;

  return (
    <Page title={"TOYL Day " + DAY + " Quiz"} summary={"Day " + DAY + " of the Time of Your Life main course: " + TITLE + ". " + QS.length + " questions run in track order and cover every track. Each answer names its source track, and your progress is saved so you can resume after a reload."}>
      {view === "home" && (
        <Section heading={"Day " + DAY + " · " + TITLE} caption={QS.length + " questions across all " + NT + " tracks"}>
          {saved && (
            <div style={{ marginBottom: 20 }}>
              <Callout tone="info" lead="Quiz in progress">
                {"Resume Day " + DAY + " (question " + (saved.i + 1) + " of " + saved.ns.length + "). Your answers so far are kept."}
              </Callout>
              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <Button label={"Resume at question " + (saved.i + 1)} onClick={resume} />
                <Button label="Start over" variant="quiet" onClick={discard} />
              </div>
            </div>
          )}
          {prog && (
            <div style={{ ...t.font.subtext, fontFamily: t.font.family, color: t.text.secondary, marginBottom: 16 }}>
              {"Best " + prog.best + "% · last " + prog.last + "% · " + prog.attempts + (prog.attempts === 1 ? " attempt" : " attempts")}
            </div>
          )}
          {!saved && (
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <Button label={prog ? "Retake, shuffled" : "Start the quiz"} variant="primary" onClick={() => start(!!prog)} />
              <Button label={showTracks ? "Hide tracks" : "Show tracks"} variant="quiet" onClick={() => setShowTracks(!showTracks)} />
            </div>
          )}
          {saved && (
            <div style={{ marginTop: 4 }}>
              <Button label={showTracks ? "Hide tracks" : "Show tracks"} variant="quiet" onClick={() => setShowTracks(!showTracks)} />
            </div>
          )}
          {weak.length > 0 && (
            <div style={{ ...t.font.subtext, fontFamily: t.font.family, color: t.text.secondary, marginTop: 16 }}>
              {"Re-listen to track" + (weak.length === 1 ? " " : "s ") + weak.join(", ") + " (from your last attempt)"}
            </div>
          )}
          {showTracks && (
            <div style={{ marginTop: 16 }}>
              <Rows rows={TRK.map((title, ti) => ({ title: "Track " + (ti + 1) + " · " + title, detail: counts[ti] + (counts[ti] === 1 ? " question" : " questions"), meta: weak.indexOf(ti + 1) >= 0 ? "Re-listen" : "" }))} />
            </div>
          )}
        </Section>
      )}

      {view === "home" && !persist && (
        <Callout tone="info" lead="Progress isn't being saved">
          This window blocks local storage, so progress and resume only last until you close the Page.
        </Callout>
      )}

      {view === "quiz" && run && q && cur && (
        <Section>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <Eyebrow>{"Day " + DAY + " · " + TITLE}</Eyebrow>
            <Button label="Pause" variant="quiet" onClick={home} />
          </div>
          <div style={{ height: 3, background: t.border.subtle, borderRadius: 2, margin: "12px 0 24px" }}>
            <div style={{ height: 3, width: Math.round((100 * run.i) / total) + "%", background: t.text.primary, borderRadius: 2 }} />
          </div>
          <Eyebrow>{"Question " + (run.i + 1) + " of " + total + " · " + typeLabel(q)}</Eyebrow>
          {q.k === "sc" && q.ctx && (
            <div style={{ ...t.font.body1, fontFamily: t.font.family, color: t.text.secondary, borderLeft: "2px solid " + t.border.strong, paddingLeft: 16, margin: "14px 0 0" }}>{q.ctx}</div>
          )}
          <div style={{ margin: "12px 0 20px" }}>
            <Prompt>{q.q}</Prompt>
          </div>

          {(q.k === "mc" || q.k === "tf" || q.k === "sc") && (
            <Stack>
              {cur.ord.map((oi, di) => (
                <Button
                  key={di}
                  label={q.o[oi]}
                  variant="quiet"
                  onClick={() => {
                    if (fin !== null) return;
                    setPick(di);
                    record(oi === q.a);
                  }}
                />
              ))}
            </Stack>
          )}

          {q.k === "ord" && (
            <Stack>
              {placed.length > 0 && <NumberedList items={placed.map((di) => q.items[cur.ord[di]])} />}
              {fin === null && cur.ord.map((oi, di) => (placed.indexOf(di) >= 0 ? null : <Button key={di} label={q.items[oi]} variant="quiet" onClick={() => setPlaced([...placed, di])} />))}
              {fin === null && (
                <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                  <Button label="Check order" disabled={placed.length !== q.items.length} onClick={() => record(placed.every((di, pos) => cur.ord[di] === pos))} />
                  <Button label="Undo" variant="quiet" disabled={placed.length === 0} onClick={() => setPlaced(placed.slice(0, -1))} />
                </div>
              )}
            </Stack>
          )}

          {q.k === "sort" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {cur.ord.map((oi, di) => (
                <Select
                  key={di}
                  label={q.items[oi].t}
                  options={q.cats}
                  value={assign[di] ?? ""}
                  placeholder="Choose"
                  disabled={fin !== null}
                  onChange={(v: string) => {
                    const na = assign.slice();
                    na[di] = v;
                    setAssign(na);
                  }}
                />
              ))}
              {fin === null && (
                <div>
                  <Button label="Check answers" disabled={!sortReady} onClick={() => record(cur.ord.every((oi, di) => assign[di] === q.cats[q.items[oi].c]))} />
                </div>
              )}
            </div>
          )}

          {q.k === "open" && fin === null && (
            <Stack>
              <Text>Say it out loud or jot it down first, then check yourself against the model answer.</Text>
              {!revealed && <Button label="Show model answer" onClick={() => setRevealed(true)} />}
              {revealed && (
                <div style={{ width: "100%" }}>
                  <Callout tone="info" lead="Model answer">
                    {q.m}
                  </Callout>
                  <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                    <Button label="I had the idea" onClick={() => record(true)} />
                    <Button label="Need to review" variant="quiet" onClick={() => record(false)} />
                  </div>
                </div>
              )}
            </Stack>
          )}

          {fin !== null && (
            <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 16 }}>
              {q.k !== "open" && (
                <Callout tone={fin ? "success" : "warning"} lead={fin ? "Correct" : "Not quite"}>
                  {(q.k === "mc" || q.k === "tf" || q.k === "sc") && !fin && pick !== null ? "You chose “" + q.o[cur.ord[pick]] + "”. The answer is “" + q.o[q.a] + "”. " : ""}
                  {q.k === "ord" && !fin ? "The order is: " + q.items.join(", then ") + ". " : ""}
                  {q.e}
                </Callout>
              )}
              {q.k === "open" && (
                <Callout tone="info" lead={fin ? "Marked as understood" : "Marked for review"}>
                  {q.m}
                </Callout>
              )}
              {q.k === "sort" && (
                <Rows rows={q.items.map((it, n) => {
                  const di = cur.ord.indexOf(n);
                  const right = assign[di] === q.cats[it.c];
                  return { title: it.t, detail: "Belongs under " + q.cats[it.c], status: { label: right ? "Right" : "Missed", tone: right ? ("success" as const) : ("warning" as const) } };
                })} />
              )}
              {q.z && <Quote cite={srcLabel(q.s)}>{q.z}</Quote>}
              {!q.z && <Eyebrow>{"Source · " + srcLabel(q.s)}</Eyebrow>}
              <div>
                <Button label={run.i + 1 < total ? "Next question" : "See results"} onClick={next} />
              </div>
            </div>
          )}
        </Section>
      )}

      {view === "done" && run && (
        <Section heading={"Day " + DAY + " · " + TITLE}>
          <Text>
            {pct >= 90 ? "A strong run. Retake it shuffled in a few days to keep it fresh." : pct >= 70 ? "Good grasp. A few ideas are worth another pass." : "Worth another listen to the tracks below, then retake it."}
          </Text>
          <Metrics metrics={[
            { value: score + " / " + total, label: "Score", detail: pct + "%" },
            { value: (prog ? prog.best : pct) + "%", label: "Best so far" },
            { value: weakRows.length === 0 ? "None" : String(weakRows.length), label: "Tracks to re-listen" },
          ]} />
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <Button label="Retake, shuffled" onClick={() => start(true)} />
            <Button label="Back to Day overview" variant="quiet" onClick={() => { setView("home"); setRun(null); resetQ(); }} />
          </div>
        </Section>
      )}

      {view === "done" && run && missed.length === 0 && (
        <Callout tone="success" lead="Nothing to re-listen to">
          You got every question right, so every track in this day is solid.
        </Callout>
      )}

      {view === "done" && run && missed.length > 0 && (
        <Section heading="Re-listen to these tracks" caption="Grouped by track, so you know exactly what to replay.">
          <Rows rows={weakRows} />
        </Section>
      )}

      {view === "done" && run && missed.length > 0 && (
        <Section heading="Questions to review" caption="What you missed, with the answer and where it came from.">
          <Rows rows={missed.map((m) => ({ title: m.q.q, detail: answerText(m.q), meta: srcLabel(m.q.s) }))} />
        </Section>
      )}

      {view === "done" && !persist && (
        <Callout tone="info" lead="Progress isn't being saved">
          This window blocks local storage, so progress only lasts until you close the Page.
        </Callout>
      )}
    </Page>
  );
}
