import { Page, Section, Text, Button, Callout, Rows, useGrokTheme, useState, useEffect } from "grok/canvas";
import type { ReactNode, CSSProperties } from "grok/canvas";

type Q = { d: number; src: string; q: string; o: string[]; e: string };
type Saved = { v: number; qord: number[]; ords: number[][]; i: number; res: boolean[]; pick: number | null; done: boolean; best: number | null; attempts: number };

const KEY = "toyl-final-recap-2-v1";
const DAY_NAMES: string[] = ["", "Focus", "Time Targets", "Categories", "Vision", "Chunking & Blocks", "5 Master Steps", "Projects", "Weekly Planning", "Decisions", "Celebrating"];

const QS: Q[] = [
 {
  "d": 1,
  "src": "D1 T01",
  "q": "According to Tony, what question do achievers always start with?",
  "o": [
   "What do I want?",
   "What do I have to do?",
   "What should I do first?",
   "How much time do I have?"
  ],
  "e": "“Achievers never start by asking what do I do… they always ask, what do I want? That's the genesis of something magical.” Failures start with “what do I got to do.”"
 },
 {
  "d": 1,
  "src": "D1 T06",
  "q": "At racing school, what was the instruction for coming out of a spin?",
  "o": [
   "Look where you want to go, not at what you fear",
   "Brake hard and steer into the direction of the spin",
   "Close your eyes and let the car straighten out on its own",
   "Focus on the wall so you know exactly where the danger is"
  ],
  "e": "“Focus on where you want to go when you get caught in the spin. Don't focus on what you fear.” Looking the right way doesn't guarantee success, but looking at the wall guarantees the crash."
 },
 {
  "d": 1,
  "src": "D1 T11",
  "q": "How does Tony define “work”?",
  "o": [
   "Any activity you don't connect to an empowering purpose",
   "Any activity you get paid to do for someone else at work",
   "Any task that takes real effort and a lot of your time",
   "Any chore you would rather hand off to another person"
  ],
  "e": "“Work is any activity that you don't associate an empowering purpose to… It's somebody else's purpose.” Connect a purpose and the same activity becomes play. “Success without fulfillment is failure.”"
 },
 {
  "d": 2,
  "src": "D2 T05",
  "q": "Which ring of the time target is the “dimension of delusion,” and why is it called that?",
  "o": [
   "Urgent but not important: you think you have no choice, but you do",
   "Important but not urgent: you think you have time, but you don't",
   "Urgent and important: you think it's a must, but it's only a should",
   "Neither urgent nor important: you think you're relaxing, but you're escaping"
  ],
  "e": "Delusion is urgent but not important: “you're deluding yourself… that you don't have a choice, but you do.” Distraction is neither urgent nor important, demand is urgent and important, and the zone is important but not urgent."
 },
 {
  "d": 2,
  "src": "D2 T11",
  "q": "What does leverage let you do, in Tony's words?",
  "o": [
   "Do what you do best, and get other people to do the rest",
   "Hand off tasks to other people and forget about them completely",
   "Work longer hours yourself so that nothing gets left undone",
   "Cut your goals down to only what you can finish on your own"
  ],
  "e": "“Do what you do best. Get other people to do the rest.” “The biggest shift in your life is when you start using leverage.” Unlike delegation, with leverage you're still responsible for the Result."
 },
 {
  "d": 2,
  "src": "D2 T16",
  "q": "In the Control Model, what sits at the bull's-eye?",
  "o": [
   "What you control: yourself, your focus, your feelings and meanings",
   "What you can influence: your kids, your team and the other people around you",
   "What you can't control or influence, like the weather or the past",
   "What other people expect of you, like your boss and your family"
  ],
  "e": "The bull's-eye is what you control: yourself, your focus, feelings, attitude and meanings. The middle ring is what you can influence, and the outer ring is what you can neither control nor influence. “The one thing you can control most is what things mean to you.”"
 },
 {
  "d": 3,
  "src": "D3 T05",
  "q": "What does the Wheel of Life exercise help you see?",
  "o": [
   "How balanced your life is across its main areas, like a wheel on a car",
   "How many hours you spent in each time dimension during the past week",
   "Which of your projects are behind schedule and need more of your attention",
   "How close you are to reaching your one-year goals in each of your categories"
  ],
  "e": "You rate areas such as Physical, Emotional, Finance, Family, Spirituality and Career from 0 to 100% and connect the points. “If this was the wheel on your car called life, how would your life run?” A balanced wheel builds momentum."
 },
 {
  "d": 3,
  "src": "D3 T09",
  "q": "Why does Tony suggest names like “Physical Power” instead of “Physical Body” for a category?",
  "o": [
   "Inspiring words pull you forward, while plain names feel like a have-to",
   "Longer names are easier to remember when you review your categories each week",
   "Formal names make the categories look more serious and professional to others",
   "Plain names are reserved for professional categories only, not personal ones"
  ],
  "e": "Push (“have to”) comes from fear and necessity and has “not a lot of juice”; pull comes from an inspiring vision. Word choice changes intensity, like “Dieting” vs “Creating World-Class Energy and Health.”"
 },
 {
  "d": 3,
  "src": "D3 T10",
  "q": "What point does the story of “John,” the good man who sometimes behaves badly, make about identity?",
  "o": [
   "What you believe about who someone is shapes how you read what they do",
   "People's behavior is always consistent with what they say they believe",
   "A bad day proves that a good person has changed for the worse",
   "Identity only matters at work, where people judge each other closely"
  ],
  "e": "When good John behaves badly, people call it a “bad day”; when bad John is nice, they wonder what he wants. “It doesn't matter what's true. What matters is what you believe.” Your beliefs about yourself, like a thermostat setting, limit what you allow."
 },
 {
  "d": 4,
  "src": "D4 T04",
  "q": "In the Success Cycle, what does each Result build, which then raises your sense of potential?",
  "o": [
   "Belief",
   "Action",
   "Vision",
   "Discipline"
  ],
  "e": "The cycle runs Potential → Action → Results → Belief → back to Potential. More belief raises potential and action, which is “why the rich get richer.” Little belief leads to little action and the “See, I told you” spiral."
 },
 {
  "d": 4,
  "src": "D4 T06",
  "q": "Which standard does Tony say gets all the rewards?",
  "o": [
   "Outstanding",
   "Excellent",
   "Good",
   "Perfect"
  ],
  "e": "Poor work gets fired or outsourced, good gets poor rewards, excellent gets good rewards, and outstanding, “a quarter inch above excellence,” gets all of them. “Excellent sucks. You can quote me on that.” Outstanding is based on heart, not perfection."
 },
 {
  "d": 4,
  "src": "D4 T09",
  "q": "Why list your resources for a category when building your vision?",
  "o": [
   "Seeing your resources makes the vision more believable",
   "Resources decide which category gets your time this week",
   "Resources replace the need to set goals for the category",
   "Listing resources shows other people how committed you are"
  ],
  "e": "Resources include people, things, systems, equipment, a trainer, music or your own determination. Seeing them makes you realize you have “more choices than I thought,” so the vision feels more believable."
 },
 {
  "d": 5,
  "src": "D5 T02",
  "q": "At Six Flags, the janitors knew the vision and the purpose, yet one still berated a customer. What was missing?",
  "o": [
   "A clear action plan with specific behaviors",
   "A stronger vision everyone could believe",
   "A bigger purpose tied to their families",
   "More motivation from managers on duty"
  ],
  "e": "Tony: “what was missing was a clear action plan.” Specific rules followed, like eye contact and a smile within 10 feet and walking guests to where they're going. Vision and purpose weren't enough without the MAP."
 },
 {
  "d": 5,
  "src": "D5 T03",
  "q": "What lesson does Tony draw from Nissan's “Mr. K” ads, which won an award but hurt sales?",
  "o": [
   "Activity that misses the real outcome is wasted, however impressive it looks",
   "Creative ads always sell more cars than plain, informative ads ever could",
   "Awards are the best measure of whether an advertising campaign really worked",
   "Dealers should decide which ads a car company runs and how they are made"
  ],
  "e": "The agency's outcome was to entertain and win a Clio, not to sell cars. Sales fell 2% while the market rose 2%. “In business, it costs millions of dollars. In your personal life, it costs you emotionally.”"
 },
 {
  "d": 5,
  "src": "D5 T06",
  "q": "What does Tony mean when he calls RPM “a visual chunking system”?",
  "o": [
   "It turns a long list of actions into a few Results you can see at a glance",
   "It uses colors and pictures to make a long to-do list look nicer",
   "It draws your calendar as a picture of the whole week ahead of you",
   "It sorts your actions into drawers by the category they belong to"
  ],
  "e": "Like recognizing the letters of “Albuquerque” as three chunks or one word, RPM lets you see a pile of actions as a few outcomes. The summary card: RPM turns “12 items into just 3 or 4 results.”"
 },
 {
  "d": 6,
  "src": "D6 T06",
  "q": "Why does Tony have you mark the “musts” in a block with an asterisk?",
  "o": [
   "To show the few actions that deliver most of the Result",
   "To show which actions have the earliest deadlines to meet",
   "To show which actions someone else will do for you later",
   "To show which actions take the most time to finish"
  ],
  "e": "“20% of things you do will give you 80% of the reward you want in life.” The musts are the actions you commit to; the rest are options. The block also tracks Total Time and Total Must Time."
 },
 {
  "d": 6,
  "src": "D6 T09",
  "q": "At the end of the day, what happens to an important action you didn't finish?",
  "o": [
   "It moves to another day's or the week's capture list",
   "It is deleted, since it clearly wasn't one of your musts",
   "It is marked done, since you made at least some progress",
   "It stays in the block, which is never changed again later"
  ],
  "e": "In the soccer mom story, unfinished important items are “transferred to another day's capture list” (or the week's). Items that no longer matter are dropped. “At the end of the day, everything should be accounted for.”"
 },
 {
  "d": 6,
  "src": "D6 T05",
  "q": "In the soccer mom story, what test did Tony use to refine her Result about her kids?",
  "o": [
   "How would you feel if that's all you did that day?",
   "How many actions would it take to finish it today?",
   "How long would it take to get it done by tonight?",
   "Would your husband agree that it matters the most?"
  ],
  "e": "Her Result grew from connecting with her kids to “at the deepest level,” then “and have fun with them,” then “really affect their values.” Asked how she'd feel if that was all she did, she said “nothing else would matter.”"
 },
 {
  "d": 7,
  "src": "D7 T05",
  "q": "What is a Pathway to Power?",
  "o": [
   "A plan that already got a similar Result, which you can reuse or adapt",
   "A list of the people who can help you reach your Result faster than alone",
   "The shortest route through your calendar for getting through a busy week",
   "A step-by-step guide to using every section of the paper planner"
  ],
  "e": "Pathways come from noticing patterns. Big Bad Dog's weight-loss plan could be reused by anyone with the same goal, even with different purposes. Using your own or someone else's proven plan “compresses time.”"
 },
 {
  "d": 7,
  "src": "D7 T03",
  "q": "What are “must results” in a project?",
  "o": [
   "The few key results you most need to focus on right now",
   "The key results that other people have asked you to finish",
   "The key results that have the earliest deadlines",
   "The key results that take the least time to complete"
  ],
  "e": "Tony asterisks a few key results as must results. “There are about 15 key results I need to get, but there are five here that I've got to focus on right now.” They are to a project what must actions are to a block."
 },
 {
  "d": 7,
  "src": "D7 T06",
  "q": "Why did handing helpers a block with its Result and Purpose work well for Neecie's wedding?",
  "o": [
   "They understood the outcome and why, so they could add their own ideas",
   "They could skip reading the plan and just follow the list of actions",
   "They were paid more when the Result and Purpose were written down",
   "They could decide which Result the wedding should aim for instead"
  ],
  "e": "Neecie gave the birthday-party block to two people and it got done. With the Result and Purpose, helpers “got to feel like they were contributing.” A good block is one you could hand to a total stranger."
 },
 {
  "d": 8,
  "src": "D8 T08",
  "q": "When reviewing last week, why write down your top accomplishments as Results, not action items?",
  "o": [
   "Keeping score: you can be winning and feel like you're losing",
   "Results take less time to write down than action items do",
   "Action items belong only on the capture list, never in a review",
   "Results are easier to show your boss at the end of the week"
  ],
  "e": "“You can be winning and feel like you're losing if you don't keep score.” Tony writes 10–12 accomplishments a week, plus magic moments, and notes major outcomes that didn't get done and why."
 },
 {
  "d": 8,
  "src": "D8 T08",
  "q": "What does choosing your top three outcomes for the week give you?",
  "o": [
   "A short list that would still make it a great week if all else fell apart",
   "A limit on how many blocks you are allowed to plan for the whole week",
   "A list of the outcomes your boss expects you to report on each Friday",
   "A replacement for planning each day of the week on that day"
  ],
  "e": "“If all heck broke loose and I just accomplished these three results this week, that would be one heck of a week.” An aggressive version is the top five, such as three professional and two personal."
 },
 {
  "d": 8,
  "src": "D8 T04",
  "q": "Which parts of your RPM setup does Tony say rarely change?",
  "o": [
   "Your vision, your purpose and your categories",
   "Your weekly and daily plans for each week",
   "Your projects and your goals for the year",
   "Your capture lists and your calendars"
  ],
  "e": "About “two-thirds of it you will never have to do again”: vision, purpose and categories rarely change, unless life changes, like becoming a parent. Goals, projects, and weekly and daily plans change regularly."
 },
 {
  "d": 9,
  "src": "D9 T05",
  "q": "Why does Tony say important or difficult decisions must be made on paper?",
  "o": [
   "To stop your mind looping over the same thoughts",
   "To keep a record you can show other people later",
   "To make sure you remember the decision next year",
   "To slow you down so you decide less often"
  ],
  "e": "Writing it down avoids “looping.” “A lot of times you feel like you have no time because you're using your mind in a way that creates pressure.” The other rules: know your outcome, why and evidence; decide on probability; see decisions as values clarification."
 },
 {
  "d": 9,
  "src": "D9 T04",
  "q": "Which of these is one of the reasons Tony gives for why people avoid making decisions?",
  "o": [
   "Fear of making the wrong choice",
   "Not having enough options to choose from",
   "Having too much free time to think",
   "Not caring about the outcome at all"
  ],
  "e": "The reasons are fear, uncertainty, weak decision-making muscles and overwhelm. “The only failure is failing to decide.” “It's being on the fence that makes you crazy.”"
 },
 {
  "d": 9,
  "src": "D9 T07",
  "q": "What is the first step of the 4-step Problem Solver?",
  "o": [
   "Get resourceful and focus on a solution, not the problem",
   "Define the situation exactly as it is, without any emotion",
   "Picture your ideal vision of how things should be instead",
   "List all of your resources and your real constraints"
  ],
  "e": "First get resourceful: focus on a solution, remember times you pulled off the impossible. Then define the situation without emotion, get a clear vision, and list resources and constraints. After that comes OOC/EMR."
 },
 {
  "d": 10,
  "src": "D10 T08",
  "q": "What did Tony borrow from Benjamin Franklin when he created his Code of Conduct?",
  "o": [
   "Keeping a list of virtues and checking it every day",
   "Writing a daily to-do list and ranking it by priority",
   "Planning each week on Sunday with a list of goals",
   "Setting one-year goals for every area of his life"
  ],
  "e": "Franklin made a list of virtues at 26 and measured himself against it daily, because “you can't manage what you don't measure.” Tony's Code of Conduct is a list of states to be in every day, checked at day's end."
 },
 {
  "d": 10,
  "src": "D10 T09",
  "q": "At the mall book signing where nobody came, what did Tony realize he had lost?",
  "o": [
   "He had been so busy doing that he had stopped being",
   "He had lost interest in writing books for the public",
   "He had lost the money he spent on the advertisement",
   "He had lost his ability to speak in front of crowds"
  ],
  "e": "Meeting a struggling single mother, he cried: “I was so busy doing all this stuff to change the world… that I'd lost a part of myself.” He calls it “the day I got my life back… The day I created a code of conduct.”"
 },
 {
  "d": 10,
  "src": "D10 T04",
  "q": "Why does Tony suggest making the Emotional Flood a recurring Result in a category like “emotional juice”?",
  "o": [
   "Doing it regularly keeps you in a resourceful state",
   "Doing it once is enough to last for the rest of the year",
   "It replaces the need to celebrate at the end of each day",
   "It is required before you can write your weekly plan"
  ],
  "e": "He suggests “at least once a week to do an emotional flood, if not once a day,” or four or five minutes each day. “In order to be upset, you have to forget all the great things in your life.”"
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
    <Page title="TOYL Final Recap Quiz: Set 2" summary={"A second set of " + total + " questions across all 10 days of the Time of Your Life main course, covering ideas the first recap did not test. Options shuffle each attempt, every answer cites its day and track, and your progress is saved so you can pick up where you left off."}>
      {view === "home" && (
        <Section heading="All 10 days, set 2" caption={total + " multiple-choice questions · about 15 minutes"}>
          <Text>
            These questions cover stories, exercises and ideas from each day that the first recap quiz did not ask about, with about three questions per day. Your progress on the first quiz is kept separately.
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
            <Eyebrow>{"Final recap, set 2 · " + score + " correct so far"}</Eyebrow>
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
