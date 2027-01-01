import { Page, Section, Text, Button, Callout, Rows, useGrokTheme, useState, useEffect } from "grok/canvas";
import type { ReactNode, CSSProperties } from "grok/canvas";

type Q = { d: number; src: string; q: string; o: string[]; e: string };
type Saved = { v: number; qord: number[]; ords: number[][]; i: number; res: boolean[]; pick: number | null; done: boolean; best: number | null; attempts: number };

const KEY = "toyl-final-recap-v1";
const DAY_NAMES: string[] = ["", "Focus", "Time Targets", "Categories", "Vision", "Chunking & Blocks", "5 Master Steps", "Projects", "Weekly Planning", "Decisions", "Celebrating"];

const QS: Q[] = [
 {
  "d": 1,
  "src": "D1 T10",
  "q": "What are the three RPM questions, in the order you ask them?",
  "o": [
   "What do I want? Why do I want it? How will I achieve it?",
   "What do I have to do? When is it due? Who can help me do it?",
   "How will I do it? Why do I want it? What do I want?",
   "Why do I want it? What do I want? How will I do it?"
  ],
  "e": "Tony: “What do you want? Why do you want it? How are you going to achieve it? In that order.” The workbook says to ask them in this exact order every time."
 },
 {
  "d": 1,
  "src": "D1 T06",
  "q": "Without a plan for your life, which three things grab your focus?",
  "o": [
   "Pain or fear, immediate pleasure, other people's demands",
   "Deadlines, meetings, emails, and the items on your to-do list",
   "Lack of time, lack of money, lack of energy, lack of support",
   "Urgency, distraction, demands, and the need for completion"
  ],
  "e": "Tony calls this a life of reaction. Immediate pleasure includes quick completions you're good at, like cleaning your desk instead of starting the big project. Without a plan, urgent starts to feel important."
 },
 {
  "d": 2,
  "src": "D2 T07",
  "q": "On the time target, what is the zone, the bull's-eye?",
  "o": [
   "Important but not urgent",
   "Urgent and important",
   "Urgent but not important",
   "Neither urgent nor important"
  ],
  "e": "The zone is important but not urgent: health, family, friends, thinking, planning, growth. The other rings are demand (urgent and important), delusion (urgent, not important) and distraction (neither)."
 },
 {
  "d": 2,
  "src": "D2 T02",
  "q": "How many options does Tony say you need before you really have a choice?",
  "o": [
   "At least three",
   "Only one",
   "Exactly two",
   "Five or more"
  ],
  "e": "“When you think you have one choice, you got no choice. When you think you have two options, you basically have a dilemma… There's always at least three options.” Day 9 repeats this rule."
 },
 {
  "d": 3,
  "src": "D3 T02",
  "q": "What are the two Areas of Management for most people?",
  "o": [
   "Personal and professional",
   "Home life and family life",
   "Health and personal wealth",
   "Your career and your finances"
  ],
  "e": "“You have two areas of management… your personal life and… your professional life.” Your categories of improvement sit inside these two areas."
 },
 {
  "d": 3,
  "src": "D3 T06",
  "q": "In the moving-house metaphor, what are the drawers?",
  "o": [
   "Your categories",
   "Your projects",
   "Your RPM blocks",
   "Your action items"
  ],
  "e": "Drawers group related items, like diet, exercise and breathing in one “physical” drawer. When a request or idea comes in, you file it in its drawer so it's all there when you focus on that category."
 },
 {
  "d": 3,
  "src": "D3 T06",
  "q": "What does Tony mean by “making a living instead of designing your life”?",
  "o": [
   "Planning only your work and letting every other area of life slide",
   "Earning a paycheck and saving money instead of starting your own business",
   "Working long hours at the office so you have no time left for your family",
   "Setting big goals for your career but never writing any of them down"
  ],
  "e": "Categories keep work from being the only thing you plan. “I've never met anybody who said at the end of their life. I wish I spent more time at the office.” The point is to design your whole life, not just make a living."
 },
 {
  "d": 4,
  "src": "D4 T07",
  "q": "What is an Ultimate Vision for a category?",
  "o": [
   "The ultimate outcome you want for that area of your life",
   "A list of the tasks you will finish in that area this year",
   "The reason you care about that area, written in emotional words",
   "A 90-day target with a number you can measure it against"
  ],
  "e": "Day 7 T02 calls it “the ultimate outcome for the category,” and the Ultimate Purpose is “the ultimate why.” Example question: “What would your body be like if you were at your best?”"
 },
 {
  "d": 4,
  "src": "D4 T10",
  "q": "Which list matches the Magnificent 7 from the workbook?",
  "o": [
   "Vision, purpose, roles, three to thrive, resources, 1-year and 90-day results, RPM action plans",
   "Vision, categories, projects, chunks, blocks, action items, and the weekly celebration journal",
   "Capture, create, commit, schedule, complete, measure, celebrate, and the weekly review",
   "Ultimate vision, ultimate purpose, values, passions, roles, yearly goals, and 90-day goals"
  ],
  "e": "Workbook p.51: Vision, Purpose, Roles, 3-to-Thrive, Resources, 1-Year & 90-Day Results, RPM Action Plans. You do it for every category and revisit it each week in the weekly plan."
 },
 {
  "d": 4,
  "src": "D4 T10",
  "q": "How many one-year goals does Tony suggest per category, and what comes after them?",
  "o": [
   "Two to five, then 90-day goals",
   "One, then monthly goals",
   "Five to ten, then weekly goals",
   "As many as you like, then daily goals"
  ],
  "e": "Set 2–5 specific one-year goals per category, then break them into 90-day goals. His example: 30 lbs in a year becomes about 8 lbs in 90 days. Goals must be specific enough to measure."
 },
 {
  "d": 5,
  "src": "D5 T04",
  "q": "What is chunking?",
  "o": [
   "Grouping related actions into ideally sized pieces that serve one result",
   "Breaking one big action down into the smallest possible steps you can list",
   "Ranking every action on your capture list by its priority, from A down to C",
   "Filing each captured action into the category drawer that it belongs to"
  ],
  "e": "“Chunking is organizing information, ideas, thoughts, actions, anything into ideally sized pieces… chunking is simply the process of turning more into less.” It is Step 1 of planning, together with capture."
 },
 {
  "d": 5,
  "src": "D5 T05",
  "q": "When does a chunk of related actions become an RPM block?",
  "o": [
   "When it has a Result, a Purpose and a set of actions",
   "When every action in it has its own due date",
   "When it has been filed under a larger project",
   "When it holds five or more related actions"
  ],
  "e": "“That's called an RPM block. That's when you have a result, a purpose, and a set of actions, as opposed to a to-do list.” The workbook adds circling the Result and boxing the whole plan."
 },
 {
  "d": 5,
  "src": "D5 T07",
  "q": "On the workbook block form, what is the left-to-right order of the three main columns?",
  "o": [
   "MAP, Result, Purpose",
   "Result, Purpose, MAP",
   "Purpose, Result, MAP",
   "Result, MAP, Purpose"
  ],
  "e": "Left to right the form reads MAP, Result, Purpose. The Result sits in the middle as the target, the Purpose goes on the right so you associate to it, and the MAP goes on the left to use like a checklist."
 },
 {
  "d": 5,
  "src": "D8 T02",
  "q": "Even though the form is laid out differently, in what order do you think through a block?",
  "o": [
   "Result, then Purpose, then MAP",
   "MAP, then Result, then Purpose",
   "Purpose, then MAP, then Result",
   "MAP, then Purpose, then Result"
  ],
  "e": "Day 8: “We start with the outcome. And then we figure out why… And then we figure out the action items.” Day 1 adds “Reasons come first, answers come second,” so the Purpose comes before the MAP."
 },
 {
  "d": 6,
  "src": "D6 T01",
  "q": "Which is the right order of the 5 Master Steps?",
  "o": [
   "Capture, Create, Commit, Schedule, Complete, Measure and Celebrate",
   "Create, Capture, Schedule, Commit, Complete, Measure and Celebrate",
   "Capture, Commit, Create, Schedule, Complete, Measure and Celebrate",
   "Capture, Create, Schedule, Complete, Commit, Measure and Celebrate"
  ],
  "e": "1 Capture (including chunking), 2 Create your RPM plan with the three questions, 3 Commit to Block Time and resolve your musts, 4 Schedule it and imagine the results, 5 Complete, Measure and Celebrate. The same steps work for a day, week, month or project."
 },
 {
  "d": 6,
  "src": "D6 T03",
  "q": "In Step 3, what do you commit to?",
  "o": [
   "Time to focus on Results, not specific action items",
   "Each action item, placed at an exact time of day",
   "The number of items you will cross off by the end of the day",
   "The appointments other people have booked with you"
  ],
  "e": "“You don't commit to action items. Who cares about that? You look at the results and you commit time to focus on getting those results.” The workbook: “I'm going to spend 90 minutes working on this Result.”"
 },
 {
  "d": 6,
  "src": "D6 T11",
  "q": "What does Tony say about Block Time if something interrupts it?",
  "o": [
   "It can move, but it doesn't go away",
   "It gets cancelled for the rest of that day",
   "It turns into a fixed appointment on your calendar",
   "It moves onto next week's capture list for later"
  ],
  "e": "Block Time is flexible, unlike a scheduled item at a fixed time. The workbook: “If necessary, you can move your Block Time, but it does NOT go away. It gets another place on your schedule.”"
 },
 {
  "d": 6,
  "src": "D6 T04",
  "q": "What does Step 5, Complete, Measure and Celebrate, ask you to check?",
  "o": [
   "Whether you got the Result, then celebrate what went well",
   "How many action items you crossed off your list by the end of the day",
   "Whether every block was finished before its deadline",
   "How many hours you spent working on each of your blocks"
  ],
  "e": "Day 6 T11: “did i get the result i was after.” Then stop and write down your magic moments. “too often in life we miss the celebration stage. And that's why we're stressed.”"
 },
 {
  "d": 7,
  "src": "D7 T07",
  "q": "What are the 5 Levels of Management, from the top down?",
  "o": [
   "Areas of Management, Categories, Projects, RPM Blocks, Action Items",
   "Categories, Projects, RPM Blocks, Chunks, Action Items",
   "Areas of Management, Projects, Categories, RPM Blocks, Action Items",
   "Driving Force, Categories, Chunks, RPM Blocks, Action Items"
  ],
  "e": "Top to bottom: Areas of Management (personal and professional), Categories, Projects, RPM Blocks, Action Items. Chunks are not a level. A chunk is a pile of actions that becomes a block once it has a Result and a Purpose."
 },
 {
  "d": 7,
  "src": "D7 T04",
  "q": "What decides whether something is a project rather than an RPM block?",
  "o": [
   "Its size: several Results, usually taking more than a week",
   "Its deadline: anything that is due within a month is a project",
   "Its category: work items are projects, personal items are blocks",
   "Its priority: only your most important Results become projects"
  ],
  "e": "A project is needed “when the result you're after is going to require more than one outcome.” Clue: “If something's going to take more than a day, more than a week, it's more than likely a project.” A block is one Result that takes a day, an hour or a week. A deadline alone doesn't make a project."
 },
 {
  "d": 7,
  "src": "D7 T04",
  "q": "Is “Renew passport by the 30th” a project or an RPM block?",
  "o": [
   "A block: one Result you can finish within a week",
   "A project, because it has a firm deadline",
   "A project, because it involves other people",
   "An action item, because it is one single task"
  ],
  "e": "It's one Result that can be done within a week, so it's a block, even with a due date. Compare “lose 3 lbs” (a block) with “lose 60 lbs” (a project), and the son-to-college project, which had “By Dec 31st” on its Ultimate Result."
 },
 {
  "d": 7,
  "src": "D7 T03",
  "q": "In a project, what are the key results?",
  "o": [
   "The RPM blocks that make up the project",
   "The individual action items inside each of the blocks",
   "The categories of improvement the project belongs to",
   "The deadlines that are set for each of the actions"
  ],
  "e": "“Key results, must results, they're merely shortcut names for RPM blocks.” A project has an Ultimate Result, an Ultimate Purpose and a series of key results, and you plan it with the same 5 Master Steps."
 },
 {
  "d": 7,
  "src": "D7 T07",
  "q": "What makes something a true action item?",
  "o": [
   "One simple, specific task you could hand to someone else",
   "Any single item that appears on your capture list for the week",
   "A group of related tasks that all serve the very same Result",
   "A Result that takes more than one outcome to fully achieve"
  ],
  "e": "“Do a bunch of research” is not an action item; “do two hours of research on how to accomplish X” is. Test: “Could I hand this to somebody else, have them read it and know exactly what to do?”"
 },
 {
  "d": 8,
  "src": "D8 T05",
  "q": "What are the four stages of the weekly planning process, in order?",
  "o": [
   "Connect to your driving force; own your categories, roles and goals; create your RPM master plan; set yourself up to win",
   "Capture everything for the week; create your RPM blocks; commit block time across the days; celebrate your wins",
   "Review last week; review your projects; plan each day of the week in detail; schedule all of your musts",
   "Set your ultimate vision; set your yearly goals; set your 90-day goals; set your weekly results"
  ],
  "e": "Audio stage names: Connect to your driving force, Own your categories, roles and goals, Create your RPM master plan, Set yourself up to win. The workbook words stages 1–3 differently but keeps the same flow."
 },
 {
  "d": 8,
  "src": "D8 T08",
  "q": "Which are the four steps inside Stage 3, Create your RPM master plan?",
  "o": [
   "Learn from the past, review projects, create your RPM plan, pick your top three",
   "Connect to your driving force, review your roles, plan the week, set up to win",
   "Capture your actions, chunk them into results, commit block time, schedule",
   "Review your categories, set new goals, pick your projects, plan each day"
  ],
  "e": "Look back at last week's accomplishments and what didn't get done and why, check which project outcomes need work this week, run the 5 Master Steps for the week, then pick the top three (or five) outcomes."
 },
 {
  "d": 8,
  "src": "D8 T05",
  "q": "You think of something to handle next week, with no specific day. Where does Tony capture it?",
  "o": [
   "On next week's capture list",
   "On Monday's own capture list",
   "Straight into your calendar",
   "On today's own daily plan"
  ],
  "e": "Default to the weekly capture. “Unless I know something has to happen on a specific day like Tuesday, then I'd run on the capture of Tuesday. But 90% of the time, I don't want to load up Tuesday until I looked at my week as a whole.”"
 },
 {
  "d": 8,
  "src": "D8 T09",
  "q": "What are the two moves in Stage 4, Set yourself up to win?",
  "o": [
   "Schedule your profound musts now, and plan for likely challenges with a backup",
   "Review last week's wins and magic moments, and carry over anything left undone",
   "Pick your top three outcomes for the week, and number your blocks by importance",
   "Connect to your driving force for the week, and review each category's roles"
  ],
  "e": "Lock the top two or three outcomes into the calendar, then “anticipate the likely challenges and the barriers… and resolve a strategy.” “One plan is not good enough… you better have a backup plan.”"
 },
 {
  "d": 9,
  "src": "D9 T06",
  "q": "What do the letters OOC/EMR stand for in the six-step decision maker?",
  "o": [
   "Outcomes, Options, Consequences, Evaluate, Mitigate, Resolve",
   "Outcomes, Obstacles, Choices, Execute, Measure, Review",
   "Options, Outcomes, Criteria, Evaluate, Modify, Results",
   "Organize, Order, Choose, Eliminate, Move, Repeat"
  ],
  "e": "Outcomes ranked in order of importance, Options (at least three), Consequences, Evaluate (importance, probability, emotional impact), Mitigate the downsides, and Resolve. Resolve ends by turning the choice into an RPM plan."
 },
 {
  "d": 10,
  "src": "D10 T02",
  "q": "What are the three stages of the Emotional Flood?",
  "o": [
   "Blow out the negative, stack great memories, picture the future as done",
   "Write down your goals, plan out your week, then celebrate the wins you had",
   "List all of your problems, find the solutions, take massive action",
   "Recall your past, forgive the people who hurt you, set a new intention"
  ],
  "e": "The workbook names them Destroy the Loop, Stack the Victories and Create a Future Flick. Tony suggests making it a recurring result, at least weekly or daily, in a category like “emotional juice.”"
 },
 {
  "d": 10,
  "src": "D10 T10",
  "q": "What is a Code of Conduct, and where does it go?",
  "o": [
   "Six to twelve “Be ___” states, kept at the front next to your Driving Force",
   "A list of rules for how your team behaves, kept with your work categories",
   "Your top three outcomes for the coming week, kept on the weekly commit sheet",
   "A set of habits you want to build, checked off at the end of every month"
  ],
  "e": "It's how you commit to being, not what you do: “be fun, be playful, be loving…” Write “be” in front of each, check daily (“have I been this way today?”), and keep it at the front of your planner next to your Driving Force."
 }
];

function readSaved(): Saved | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as Partial<Saved>;
    if (o.v !== QS.length || !Array.isArray(o.qord) || !Array.isArray(o.ords) || !Array.isArray(o.res)) return null;
    if (o.qord.length !== QS.length || o.ords.length !== QS.length) return null;
    for (const n of o.qord) if (typeof n !== "number" || n < 0 || n >= QS.length) return null;
    return {
      v: QS.length,
      qord: o.qord,
      ords: o.ords,
      i: typeof o.i === "number" ? Math.min(Math.max(o.i, 0), QS.length - 1) : 0,
      res: o.res.filter((b) => typeof b === "boolean"),
      pick: typeof o.pick === "number" ? o.pick : null,
      done: o.done === true,
      best: typeof o.best === "number" ? o.best : null,
      attempts: typeof o.attempts === "number" ? o.attempts : 0,
    };
  } catch (e) {
    return null;
  }
}
function writeSaved(s: Saved): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch (e) {
    return;
  }
}
function shuffle(n: number): number[] {
  const b = Array.from({ length: n }, (_, i) => i);
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const x = b[i];
    b[i] = b[j];
    b[j] = x;
  }
  return b;
}
function storageWorks(): boolean {
  try {
    localStorage.setItem(KEY + "-probe", "1");
    localStorage.removeItem(KEY + "-probe");
    return true;
  } catch (e) {
    return false;
  }
}

function Eyebrow({ children }: { children: ReactNode }) {
  const t = useGrokTheme();
  return <div style={{ ...t.font.label, fontFamily: t.font.family, color: t.text.tertiary, textTransform: "uppercase", letterSpacing: "0.06em" }}>{children}</div>;
}

export default function App() {
  const t = useGrokTheme();
  const [persist] = useState<boolean>(storageWorks);
  const [saved, setSaved] = useState<Saved | null>(() => readSaved());
  const [run, setRun] = useState<Saved | null>(null);
  const [view, setView] = useState<"home" | "quiz" | "done">("home");

  useEffect(() => {
    if (run) writeSaved(run);
  }, [run]);

  const start = () => {
    const next: Saved = {
      v: QS.length,
      qord: shuffle(QS.length),
      ords: QS.map((q) => shuffle(q.o.length)),
      i: 0,
      res: [],
      pick: null,
      done: false,
      best: saved ? saved.best : null,
      attempts: saved ? saved.attempts : 0,
    };
    setRun(next);
    setView("quiz");
  };

  const resume = () => {
    if (!saved) return;
    setRun(saved);
    setView(saved.done ? "done" : "quiz");
  };

  const answer = (di: number) => {
    if (!run || run.pick !== null) return;
    const qi = run.qord[run.i];
    const ok = run.ords[run.i][di] === 0;
    setRun({ ...run, pick: di, res: [...run.res, ok] });
    void qi;
  };

  const next = () => {
    if (!run) return;
    if (run.i + 1 < QS.length) {
      setRun({ ...run, i: run.i + 1, pick: null });
      return;
    }
    const score = run.res.filter((x) => x).length;
    const pct = Math.round((100 * score) / QS.length);
    const fin: Saved = { ...run, done: true, pick: null, best: Math.max(run.best ?? 0, pct), attempts: run.attempts + 1 };
    setRun(fin);
    setSaved(fin);
    setView("done");
  };

  const pause = () => {
    if (run) setSaved(run);
    setView("home");
  };

  const cur = run ? QS[run.qord[run.i]] : null;
  const total = QS.length;
  const score = run ? run.res.filter((x) => x).length : 0;
  const pct = Math.round((100 * score) / total);
  const answered = run ? run.pick !== null : false;

  const optStyle = (state: "idle" | "right" | "wrong" | "dim"): CSSProperties => ({
    display: "flex",
    gap: 12,
    alignItems: "flex-start",
    width: "100%",
    textAlign: "left",
    padding: "14px 16px",
    borderRadius: 12,
    border: "1px solid " + (state === "right" ? t.text.success : state === "wrong" ? t.text.warning : t.border.default),
    background: state === "right" || state === "wrong" ? t.fill.secondary : "transparent",
    color: state === "dim" ? t.text.secondary : t.text.primary,
    fontFamily: t.font.family,
    ...t.font.body1,
    cursor: answered ? "default" : "pointer",
    lineHeight: 1.45,
    boxSizing: "border-box",
  });

  const inProgress = saved !== null && !saved.done && saved.res.length >= 0 && (saved.i > 0 || saved.res.length > 0 || saved.pick !== null);

  const dayRows = run
    ? Array.from({ length: 10 }, (_, k) => k + 1).map((d) => {
        let n = 0;
        let ok = 0;
        run.qord.forEach((qi, pos) => {
          if (QS[qi].d === d) {
            n += 1;
            if (run.res[pos]) ok += 1;
          }
        });
        return { d, n, ok };
      }).filter((r) => r.n > 0)
    : [];

  const missed = run ? run.qord.map((qi, pos) => ({ qi, pos })).filter((m) => run.res[m.pos] === false) : [];

  return (
    <Page title="TOYL Final Recap Quiz" summary={"A " + total + "-question recap of all 10 days of the Time of Your Life main course, weighted toward the RPM mechanics in Days 5–8. Options shuffle each attempt, every answer cites its day and track, and your progress is saved so you can pick up where you left off."}>
      {view === "home" && (
        <Section heading="All 10 days, one recap" caption={total + " multiple-choice questions · about 15 minutes"}>
          <Text>
            Days 5–8 carry most of the questions: the RPM block, chunking, the 5 Master Steps, projects and the 5 Levels, and weekly planning. Days 3–4 cover categories and vision, and Days 1, 2, 9 and 10 cover focus, the zone, decisions and celebrating.
          </Text>
          {saved && !saved.done && inProgress && (
            <div style={{ marginTop: 16 }}>
              <Callout tone="info" lead="Quiz in progress">
                {"You're on question " + (saved.i + 1) + " of " + total + ". Your answers so far are kept."}
              </Callout>
            </div>
          )}
          {saved && saved.best !== null && (
            <div style={{ ...t.font.subtext, fontFamily: t.font.family, color: t.text.secondary, marginTop: 16 }}>
              {"Best " + saved.best + "% · " + saved.attempts + (saved.attempts === 1 ? " attempt" : " attempts")}
            </div>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
            {saved && !saved.done && inProgress ? (
              <>
                <Button label={"Resume at question " + (saved.i + 1)} variant="primary" onClick={resume} />
                <Button label="Start over" variant="quiet" onClick={start} />
              </>
            ) : saved && saved.done ? (
              <>
                <Button label="See last results" onClick={resume} />
                <Button label="Retake, shuffled" variant="primary" onClick={start} />
              </>
            ) : (
              <Button label="Start the quiz" variant="primary" onClick={start} />
            )}
          </div>
        </Section>
      )}

      {view === "home" && !persist && (
        <Callout tone="info" lead="Progress isn't being saved">
          This window blocks local storage, so progress only lasts until you close the Page.
        </Callout>
      )}

      {view === "quiz" && run && cur && (
        <Section>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <Eyebrow>{"Final recap · " + score + " correct so far"}</Eyebrow>
            <Button label="Pause" variant="quiet" onClick={pause} />
          </div>
          <div style={{ height: 3, background: t.border.subtle, borderRadius: 2, margin: "12px 0 24px" }}>
            <div style={{ height: 3, width: Math.round((100 * (run.i + (answered ? 1 : 0))) / total) + "%", background: t.text.primary, borderRadius: 2 }} />
          </div>
          <Eyebrow>{"Question " + (run.i + 1) + " of " + total}</Eyebrow>
          <div style={{ ...t.font.heading2, fontFamily: t.font.family, fontWeight: t.weight.semibold, color: t.text.primary, margin: "12px 0 20px", lineHeight: 1.35 }}>{cur.q}</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {run.ords[run.i].map((oi, di) => {
              let state: "idle" | "right" | "wrong" | "dim" = "idle";
              if (answered) {
                if (oi === 0) state = "right";
                else if (run.pick === di) state = "wrong";
                else state = "dim";
              }
              return (
                <button key={di} type="button" style={optStyle(state)} onClick={() => answer(di)} aria-disabled={answered}>
                  <span style={{ color: t.text.tertiary, minWidth: 18, fontWeight: 600 }}>{"ABCD"[di]}</span>
                  <span style={{ flex: 1 }}>{cur.o[oi]}</span>
                  {answered && oi === 0 && <span style={{ color: t.text.success, fontWeight: 600 }}>✓</span>}
                  {answered && run.pick === di && oi !== 0 && <span style={{ color: t.text.warning, fontWeight: 600 }}>✗</span>}
                </button>
              );
            })}
          </div>
          {answered && (
            <div style={{ marginTop: 24, display: "flex", flexDirection: "column", gap: 16 }}>
              <Callout tone={run.res[run.i] ? "success" : "warning"} lead={(run.res[run.i] ? "Correct" : "Not quite") + " · " + cur.src}>
                {cur.e}
              </Callout>
              <div>
                <Button label={run.i + 1 < total ? "Next question" : "See results"} variant="primary" onClick={next} />
              </div>
            </div>
          )}
        </Section>
      )}

      {view === "done" && run && (
        <Section heading="Your results">
          <div style={{ ...t.font.heading1, fontFamily: t.font.family, fontWeight: t.weight.semibold, color: t.text.primary }}>
            {score + " / " + total}
            <span style={{ ...t.font.body1, color: t.text.secondary, marginLeft: 12 }}>{pct + "%"}</span>
          </div>
          <Text>
            {pct >= 90 ? "A strong recap. The method is solid." : pct >= 70 ? "Good grasp. Check the days below where you missed questions." : "Worth another pass through the days below, then retake it."}
          </Text>
          {run.best !== null && (
            <div style={{ ...t.font.subtext, fontFamily: t.font.family, color: t.text.secondary, marginTop: 8 }}>
              {"Best " + run.best + "% · " + run.attempts + (run.attempts === 1 ? " attempt" : " attempts")}
            </div>
          )}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
            <Button label="Retake, shuffled" variant="primary" onClick={start} />
            <Button label="Overview" variant="quiet" onClick={() => { setSaved(run); setView("home"); }} />
          </div>
        </Section>
      )}

      {view === "done" && run && (
        <Section heading="By day" caption="Correct answers out of the questions from each day.">
          <Rows
            rows={dayRows.map((r) => ({
              title: "Day " + r.d + " · " + DAY_NAMES[r.d],
              meta: r.ok + " / " + r.n,
              status: r.ok === r.n ? { label: "All right", tone: "success" as const } : r.ok === 0 ? { label: "Review", tone: "warning" as const } : { label: "Partial" },
            }))}
          />
        </Section>
      )}

      {view === "done" && run && missed.length > 0 && (
        <Section heading="Questions to review" caption="What you missed, with the answer and where it came from.">
          <Rows rows={missed.map((m) => ({ title: QS[m.qi].q, detail: "Answer: " + QS[m.qi].o[0] + ". " + QS[m.qi].e, meta: QS[m.qi].src }))} />
        </Section>
      )}

      {view === "done" && run && missed.length === 0 && (
        <Callout tone="success" lead="Nothing to review">
          You got every question right across all 10 days.
        </Callout>
      )}
    </Page>
  );
}
