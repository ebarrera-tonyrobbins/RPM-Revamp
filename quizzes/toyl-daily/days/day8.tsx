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

const DAY = 8;
const TITLE = "How to Get Started: The Weekly Planning Process";
const TRK: string[] = ["Now Let's Really Get Started", "Are You Living a Life of Reaction?", "Exercise: Get Certain You Can Make Dreams Real", "Putting It All Together, Ingredients for a Life That Works", "The Weekly Planning Process", "Stage 1: Connect to Your Driving Force", "Stage 2: Own Your Roles, Goals & Resources", "Stage 3: Create Your RPM Master Plan", "Stage 4: Set Yourself Up to Win", "Your Assignment: Identify Your Driving Force & Plan Your Week"];
const RAWQ: Q[] = [
      ord("Put the four stages of the weekly planning process in order.", ["Connect to your driving force", "Own your roles, goals and resources", "Create your RPM master plan", "Set yourself up to win"], "Remember who you are first, then review each area, then plan the week, then protect it.", [8, 5]),
      ord("Put the four steps inside Stage 3 (create your RPM master plan) in order.", ["Learn from the past", "Review your projects", "Create your RPM plan", "Pick your top three outcomes"], "Look back, check projects, then capture, chunk and commit. Then choose the few results that make the week.", [8, 8]),
      sc("You remember you need to follow up with a client sometime next week, no specific day.", "Where does it go?", ["Next week's capture list", "Tuesday's capture", "Straight into the calendar", "Nowhere until Monday morning"], "Date-specific things go on that day's capture. Everything else defaults to the week, so you can see it as a whole.", [8, 5], "…90% of the time, I don't want to load up Tuesday until I looked at my week as a whole"),
      tf("True or false: when you plan the week, you also plan each day in detail.", false, "False. Days are planned on the day, from the week's capture and commitments.", [8, 8], "you don't plan your days when you're planning your weeks"),
      mc("Why write down last week's accomplishments as results?", ["Keeping score: you can be winning and feel like you're losing", "To prove progress to your boss", "To fill out the journal", "So you can skip next week's plan"], "Learning from the past includes celebrating wins, and noting what didn't get done and why.", [8, 8], "you can be winning and feel like you're losing if you don't keep score"),
      mc("What's the point of choosing your top three outcomes for the week?", ["If everything else went wrong, hitting those three would still make it a great week", "It limits your workload", "It's the minimum you owe your boss", "It replaces the daily plan"], "Pick them for each of the professional and personal sides.", [8, 8], "…that would be one heck of a week"),
      mc("What are the two moves of Stage 4, “Set yourself up to win”?", ["Schedule your profound musts first, and anticipate challenges with a backup plan", "Review the vision and rest", "Delegate everything", "Cut the week down to one project"], "Tony's flight story: he locked the time and also pre-arranged a way to move a meeting if the plane was delayed.", [8, 9], "…you better have a backup plan"),
      sc("After committing, you see 22 hours booked on Tuesday and only 3 on Thursday.", "What does the weekly grid tell you?", ["You're overloaded on one day, so rebalance before planning days", "Nothing, since days will sort themselves out", "You should add more to Thursday", "You should drop your musts"], "The commit grid exposes overload so you can rebalance before the week starts.", [8, 8]),
      sort("Which parts of the system rarely change, and which change regularly?", ["Rarely changes", "Changes regularly"], [{ t: "Ultimate vision", c: 0 }, { t: "Ultimate purpose", c: 0 }, { t: "Your categories", c: 0 }, { t: "Your weekly plan", c: 1 }, { t: "Your daily plan", c: 1 }, { t: "New projects", c: 1 }], "Tony says about two-thirds of the setup you won't have to do again. New categories appear only when life changes, such as becoming a parent.", [8, 4], "…two-thirds of it"),
      open("In your own words: walk through the weekly planning process.", "Connect to your vision and purpose. Review each category's roles and goals. Look back, review projects, capture and chunk into blocks, commit them across the week and pick the top three. Finally, schedule the profound musts first and plan for obstacles with a backup.", [8, 5]),
      open("In your own words: why connect to your driving force before touching your task list?", "A task list with no sense of what your life is about drives reaction. Remembering who you want to be and why lets you choose what matters this week.", [8, 7], "It makes no sense to sit down with your to-do list…"),
      mc("How often do you use the four-stage weekly planning process?", ["At least once a week", "Every day", "Once a month", "Once a year"], "It's the way you take your vision and turn it into results, from the big picture down to what you do today.", [8, 1]),
      mc("What is a to-do list, in Tony's view?", ["A list of things you think you have to do in reaction to the demands of your environment", "A plan for your goals", "A record of achievements", "A tool for delegating"], "More success led to bigger lists and more stress, and crossing items off seems to multiply them like the alien in the movie.", [8, 2]),
      mc("What are “synthetic demands”?", ["Man-made demands you or the environment invent, which pile up stress", "Demands from machines", "Demands from your boss only", "Real emergencies"], "Stacked day after day, they can lead to a feeling of learned helplessness.", [8, 2], "synthetic demands"),
      mc("What do you do in the exercise about things that once seemed impossible?", ["List them, pick the top few and write the steps you took, then look for a pattern", "List your fears", "Plan your next year", "Rate your habits"], "You'll find the same pattern: a clear outcome, a strong why and consistent focus.", [8, 3]),
      mc("What explains why clear outcomes seem to pull in the things you need?", ["Consistent focus with emotional intensity loads your brain's reticular activating system", "Luck", "Willpower", "Good planning"], "Once you're clear on your outcome and why, you notice what helps.", [8, 3]),
      mc("What are the parts of your life's driving force?", ["Ultimate vision, ultimate purpose, and a set of values or standards to live by", "Goals, habits, rewards", "Roles, tasks, deadlines", "Money, health, family"], "It's the ultimate result of all ultimate outcomes, the ultimate why and the virtues that guide your actions.", [8, 4]),
      mc("How many management areas does Tony say most people need?", ["Two: personal and professional", "Three", "Five", "Ten"], "“There are two for 95% of the population.” The categories sit inside them.", [8, 4]),
      mc("What do companies do that Tony likes, on the weekly planning stage?", ["Block time on Friday to plan next week and review outcomes and purposes with managers", "Weekly all-hands meetings", "Monday status reports", "Daily stand-ups"], "Some link bonuses to results, not just activity or movement.", [8, 5]),
      mc("What is the danger Tony describes about vision and categories?", ["Writing them down once and never looking again", "Having too many", "Sharing them", "Updating them too often"], "That is why the weekly process includes reconnecting and locking in the time.", [8, 5]),
      mc("How long does Stage 1 (connect to your driving force) take?", ["About five to ten minutes of reading and feeling your vision", "An hour", "A whole day", "One minute"], "The drive to make life work comes from the vision.", [8, 6]),
      mc("What is Stage 2, “own your roles, goals and resources,” about?", ["Remembering your categories, roles and goals so your brain focuses on what you're after, not the wall in front of you", "Writing new goals", "Delegating to others", "Reviewing your calendar"], "Do both personal and professional in five or ten minutes. “It makes no sense to sit down with your to-do list without taking the time to remember what your life's about.”", [8, 7]),
      mc("What does Tony add to last week's list of accomplishments?", ["Magic moments, the juice of life", "Failures", "Unfinished tasks", "Compliments"], "Looking back first, he writes accomplishments and magic moments, instead of making another to-do list.", [8, 8]),
      mc("In Stage 3, why look at your projects?", ["To decide what outcomes in each project need attention this week", "To start new projects", "To close old ones", "To rank them"], "Example: this week's outcome on the sales team project is to meet the recruiter.", [8, 8]),
      mc("What trick does Tony use when capturing for the week?", ["Keep a one-page list of his categories and ask what the most important results are in each", "Use a longer list", "Start from the calendar", "Ask his team"], "It keeps all areas of life in view.", [8, 8]),
      mc("What is a “profound must”?", ["One of your top two or three outcomes, locked into your schedule so nothing else can take the time", "Your boss's request", "A daily habit", "An urgent task"], "He blocks the time first. Then anything else has to work around it.", [8, 9], "profound must"),
      mc("What's Tony's guidance if you don't know your vision for the Day 8 assignment?", ["Start anyway; a rough written vision is better than none", "Wait until you know", "Copy someone else's", "Skip it"], "“If you don't have a vision now written down, what's the difference?” You can improve it.", [8, 10]),
      mc("What state does Tony recommend for writing your vision?", ["A peak state: move, breathe, maybe play music", "Quiet and calm", "Late at night", "After a meal"], "He suggests jumping jacks, a walk or favourite music before writing.", [8, 10], "peak state"),
    mc("Why did it take eight days to put it all together, according to Tony?", ["Because you only did about 90 minutes a day", "The system is complicated", "He was slow", "It's a long course by design"], "He says it takes time to get all the pieces together, and Day 8 is where it all comes together.", [8, 1], "you only did 90 minutes a day"),
    mc("What was Tony's “huge revelation” that gave him freedom?", ["Once he focused on real outcomes and purpose, he could always come up with an action list and didn't need the whole list", "More lists work better", "Time management classes work", "Delegating everything works"], "Time-management classes had only taught better ways to organize to-dos, the same thinking process.", [8, 1], "I didn't need the whole action list"),
    mc("Why did Tony begin to develop projects as his life got more complex?", ["He needed a place to put the things related to one another and turn larger goals into reality", "Someone told him to", "He got bored", "To save paper"], "Later he realised he needed something to organize projects within, so he started at the top: what he wants for his life.", [8, 1], "I had to have a place to put all these things"),
    mc("How long should you spend weekly focusing on your whole life, and what questions do you ask?", ["Five to fifteen minutes max: who do I want to be, what does my life stand for, what's my ultimate vision and purpose", "Two hours", "One minute", "A full day"], "Tony says your one-year goals are like action items toward your ultimate vision.", [8, 1], "five, ten, fifteen minutes max"),
    mc("How does Tony describe the reactive life using a funnel?", ["Life comes at you full tilt as demands for time, attention, focus and emotions, and you react", "You pour into it", "You fill it up", "It catches your plans"], "He says no other time in history has demanded more from us.", [8, 2], "I used to live my life in total reaction"),
    mc("According to Tony, why is a to-do list like an alien?", ["Crossing items off makes them multiply, so it keeps growing", "It's scary", "It's from outer space", "It talks to you"], "He says the list is things you think you must do in reaction to the environment.", [8, 2], "it's like an alien"),
    mc("What does Tony say people do when they've accumulated too many demands?", ["They fall into learned helplessness, lower their expectations and dream of escape, like retirement", "They quit work", "They plan better", "They hire help"], "He warns that retirement brings a new set of demands, and you don't want to plan your life for doing nothing.", [8, 2], "learned helplessness"),
    mc("Why do the goals people set at New Year's or round birthdays often fail?", ["There's no plan or project to bring them down to what to do today, so they fall back into reaction", "They're too ambitious", "They're too short", "Nobody remembers them"], "Tony says a zero birthday creates a false sense of urgency.", [8, 2], "no plan, no way of managing it"),
    mc("According to Tony, why are many people afraid to set goals?", ["They've been disappointed, and think they lack time to make goals real, which is conditioning", "They're lazy", "Goals are illegal", "They have no ideas"], "He believes in neither just goal-setting nor just positive thinking, but you have to start with a clear list.", [8, 2], "most people are afraid to even set them"),
    mc("What does Tony say you do with the file folders and demands in the friend's office story?", ["Start with the outcome, then the why, then the action items, not dump the pile first", "Throw them away", "File them better", "Delegate them"], "He says don't create an outcome without a purpose.", [8, 2], "We start with the outcome"),
    mc("Step one of the exercise before the weekly planning process asks you to list what?", ["Things in your life today that were once dreams, goals or desires, and star the two to four that once seemed impossible", "Your debts", "Your regrets", "Your habits"], "Step two: write how you achieved them, to see a pattern in the steps. It takes five minutes max.", [8, 3], "I want you to write down everything you can think of that's in your life today that was once a desire"),
    mc("What pattern does Tony say people share in how they made impossible things happen?", ["Something stimulated a new vision, from pain or from pleasure, and they got clear on what they wanted and why", "Luck", "Money", "A coach"], "He says to get around passionate people if you're not passionate.", [8, 3], "Something stimulated them"),
    mc("According to Tony, what is the combination that gets us whatever we're after?", ["Consistent focus with emotional intensity, and the reticular activating system looks for ways", "Hard work and luck", "Time and money", "Talent and training"], "He says most people consistently focus on what they fear, like the race car and the wall.", [8, 3], "Consistent focus with emotional intensity"),
    mc("According to Tony, what's the first answer to creating an extraordinary quality of life?", ["Stop reacting to the environment's demands and create a plan for your own life before planning days or weeks", "Work harder", "Find a mentor", "Exercise"], "He says the promise of the program is a system for creating, directing and celebrating an extraordinary quality of life.", [8, 3], "you create a plan for your own life before you ever start making a plan for your day or your week"),
    mc("What does Tony say a vision for your whole life covers?", ["Who you want to become, how you want to live, what you stand for and want to be remembered for", "Your job title", "Your yearly income", "Your hobbies"], "It's the ultimate outcome of all ultimate outcomes. It needs an ultimate purpose and a set of values or standards.", [8, 4], "what we want to be remembered for"),
    mc("What does Tony say about people who have a big-picture vision but don't act on it?", ["They never broke it down to what to do today or how to keep life balanced", "They're lucky", "They succeed", "They need more vision"], "That's why he wants a powerful system for managing it.", [8, 4], "they've never broken it down all the way down to what am I going to do today"),
    mc("How often do you measure your categories, according to Tony?", ["At least weekly", "Daily", "Monthly", "Yearly"], "He says to decide which areas are most important to constantly improve, proactively, not in reaction.", [8, 4], "at least weekly"),
    mc("In Tony's 70-year-old exercise, why create your own vision for each category?", ["Otherwise you settle for whatever society plugged into your brain", "It's fun", "To compare with others", "For a coach"], "He contrasts a typical image of a 70-year-old with a man bench pressing 450 pounds who looks 50.", [8, 4], "whatever society is plugged into our brain"),
    mc("What's the “pattern” at the life level and at the category level?", ["Life: vision, purpose and a code of conduct. Category: ultimate vision, ultimate purpose and one-year goals", "Life: goals, tasks, lists. Category: tasks only", "Both: three tasks", "Both: just goals"], "One-year goals are action steps toward your ultimate vision.", [8, 4], "an ultimate vision an ultimate purpose and a set of one year goals"),
    mc("Why does Tony turn one-year goals into quarterly goals?", ["Something a year out is hard to manage but 90 days is manageable", "Quarters are shorter", "They're easier to forget", "It's the law"], "The whole system is about making the ultimate dream manageable so you can do it today.", [8, 4], "something 90 days from now you can manage"),
    mc("How do 90-day goals become real in Tony's system?", ["Each becomes a project or RPM block, which goes to the weekly plan and then a day at a specific time", "They're written down", "They're shared", "They're posted"], "He says if you talk about it, it's a dream, if you envision it, it's exciting, if you plan it, it's possible, and when you schedule it, it's real.", [8, 4], "when you schedule it, it is real"),
    mc("According to Tony, which parts of the system will you rarely need to redo after the 10 days?", ["About two-thirds: your vision, purpose and categories", "Goals and projects", "Daily plans", "Weekly plans"], "You may enhance them, but changes are rare, like having a child or a new role. You regularly set new goals, projects and weekly and daily plans.", [8, 4], "two-thirds of it you will never have to do again"),
    mc("What does Tony preview for Sessions 9 and 10?", ["Day 9: decision making; Day 10: helping others be fulfilled and the 'emotional flood'", "Day 9: finance; Day 10: health", "Day 9: sales; Day 10: leadership", "Day 9: review; Day 10: test"], "Day 9 is a tool for problem-solving and decisions, and Day 10 adds the emotional flood.", [8, 4], "I'm going to teach you something I call the emotional flood"),
    mc("How does Tony describe the weekly planning process picture?", ["A clock with four boxes at 12, 3, 6 and 9, and a target in the middle: a happy and driven life", "A pyramid", "A funnel", "A ladder"], "He says only happy gets boring and only driven gets stressed, so aim for both.", [8, 5], "four boxes, one at 12 o'clock, one at three o'clock, one at six, and one at nine"),
    mc("Why does Tony strap his RPM Life Planner to himself?", ["To dump ideas, to-dos and outcomes into the weekly capture as they arise and forget them", "To look busy", "To avoid losing it", "To impress people"], "Unless something must happen on a specific day, he doesn't load up Tuesday until he sees the whole week.", [8, 5], "strap your RPM Life Planner to your butt"),
    mc("How should you choose when to plan your week?", ["At your best time, locked in and consistent. For Tony it's Sunday afternoon", "On Monday morning always", "Whenever", "Only at month end"], "Some companies block Friday time to plan and review with supervisors.", [8, 5], "lock in the time and don't change it"),
    mc("Why do some companies link bonuses to weekly results?", ["So people focus on results and not activity or movement", "To spend less", "To keep staff busy", "For tax"], "It also helps stop overloading employees.", [8, 5], "not just produce movement, not just produce activity"),
    mc("In Stage 1, “connect to your driving force,” what do you read and how long?", ["Your vision statement and ultimate purpose, five or ten minutes", "Your to-do list, an hour", "Your email, five minutes", "Your goals, a day"], "Tony says it doesn't need a perfect answer, just one at a gut level.", [8, 6], "connect to your driving force"),
    mc("In Stage 2, what do you review, and how long does Tony say it takes you?", ["Your personal and professional categories, visions, purposes, and one-year and quarterly goals, about ten minutes", "Only your email", "Your bank balance", "Your calendar"], "Tony himself spends more than an hour envisioning.", [8, 7], "own your categories, your roles, and your goals"),
    mc("Why does Tony spend time envisioning weekly, and sometimes daily?", ["He believes most of what he's experienced came from creating it vividly in his mind, like the turn-as-far-as-you-can exercise", "To relax", "To avoid work", "To impress others"], "When building his career he spent an hour a day doing only that.", [8, 7], "I create it in my mind"),
    mc("How many accomplishments does Tony say he ends up with by the end of the year by writing them weekly?", ["Five or six hundred", "About 50", "About 100", "About 1,000"], "He writes 10 to 12 a week. Keeping score means you can't be winning and feeling like you're losing.", [8, 8], "five or sometimes 600"),
    mc("What is a good accomplishment for the weekly list, according to Tony?", ["A result you're proud of, not an action item. It needn't be earth-shattering", "Only a big win", "Only work tasks", "Only finished projects"], "You'll often find you accomplish more than you give yourself credit for.", [8, 8], "A result, not an action item"),
    mc("Why does Tony recall magic moments right after an experience?", ["Retrieving a memory while it's still in short-term memory builds a way to retrieve it later", "To forget them", "To post them", "To brag"], "Our brain stores everything. Retrieval is a different process.", [8, 8], "If you retrieve it while it's still in short-term memory"),
    mc("In the “learn from the past” step, what's the second thing to write besides accomplishments?", ["Major outcomes planned that didn't get done, and why, so you can attack and master them", "A list of excuses", "A list of complaints", "Tasks to delegate"], "Done week after week, it shows a pattern you need to master.", [8, 8], "what didn't get done"),
    mc("How do you use your projects in weekly planning?", ["Glance at each project, and write the outcomes needing attention this week into the weekly capture with a short reference", "Rewrite each project", "Ignore them", "Plan them fully each week"], "His example: meet the recruiter, as outcome four in the new sales team project.", [8, 8], "look at your projects"),
    mc("What's the trick Tony uses to stimulate capture for the week?", ["Look at a one-page list of personal and professional categories and ask the most important outcomes in each", "Ask his team", "Use last week's list", "Wait for requests"], "His categories include chairman of the Anthony Robbins companies and creator of life-changing products.", [8, 8], "I've typed out a list of my professional categories and my personal categories on one page"),
    mc("What was Tony's example RPM block for the week as chairman?", ["Complete the catalog and have it mailed on time, with actions like writing the editor's letter, reviewing copy, and meeting with marketing", "Hire a CEO", "Plan a retreat", "Update the website"], "Brainstorming the letter and writing it are two separate action items.", [8, 8], "complete the Anthony Robbins catalog and have it mailed on time"),
    mc("How many action items does Tony convert into how many weekly outcomes?", ["About 125 or more into about 12 to 14 outcomes. The average person's 75 convert to 7–10", "10 into 100", "125 into 125", "75 into 75"], "He says 25 phone calls and seven to-dos a day easily make 75 items.", [8, 8], "maybe 125 action items or more"),
    mc("In Step 3 (commit) of the weekly plan, how does Tony lay out blocks?", ["He numbers the blocks and writes hours on each day, for example an hour a day for his body, to see the big picture", "He does not number them", "He puts all on Monday", "He leaves them blank"], "He notices a day with 22 hours booked and another with three, and moves some before planning days.", [8, 8], "I number them"),
    mc("How do you schedule weekly outcomes onto a specific day?", ["Write on that day's capture, 'outcome one, four and seven from the week', then forget it until that day", "Write full plans for each day", "Put them on a calendar only", "Ask others"], "He says you don't plan days in detail when planning weeks, to avoid overwhelm.", [8, 8], "you just take the things from your week and commit them to the capture of certain days"),
    mc("What are the 'top three' for the week, and why pick them?", ["Your top three outcomes (maybe two personal, three professional). If all else went wrong, achieving them would still be a great week", "Three tasks", "Three meetings", "Three people"], "He says you won't achieve every outcome every time, but you'll make more progress than anyone around you.", [8, 8], "that would be one heck of a week"),
    mc("In the daughter story, why did Tony lock the meeting time into his calendar?", ["Otherwise people would book his whole week and they'd end up stressed with no time together", "She insisted", "He liked meetings", "It was a business rule"], "She was home only two days and wanted to meet about her career and finances.", [8, 9], "I would have booked half my time"),
    mc("What's the second part of “setting yourself up to win” in Tony's story?", ["Anticipate challenges and have a backup plan: he guessed she'd be tired after a six-and-a-half-hour flight", "Cancel the meeting", "Add more meetings", "Hire an assistant"], "He asked a colleague to hold an option to move their Friday 2 o'clock meeting to Thursday if needed.", [8, 9], "One plan is not good enough"),
    mc("How did the daughter story end?", ["She was exhausted, so they had dinner that night and held the meeting the next day, and Tony still got his must", "The meeting was cancelled", "They met at the airport", "She changed her flight"], "Tony says he got his profound must by scheduling it and anticipating challenges.", [8, 9], "I got my profound must"),
    mc("How long does Tony say planning the week really takes, and how many hours is he planning?", ["About an hour. He's planning 168 hours of his life", "10 minutes. 40 hours", "Three hours. 100 hours", "A day. 24 hours"], "He calls it his hour of power. It may take longer at first.", [8, 9], "I'm planning 168 hours of my life"),
    mc("What does Tony say a weekly RPM master plan gives you?", ["You know the most important results, why they're musts and how you'll do them, so you aren't stressed the day of or the night before", "A longer to-do list", "A list of tasks for others", "A budget"], "He says that flexibility and certainty gives you a whole different week.", [8, 9], "you're not trying to figure it out the day of or the night before"),
    mc("What does Tony do to avoid making the vision “life and death” in the assignment?", ["He says don't worry about being perfect, since right now you have nothing written down anyway", "He says it must be perfect", "He says skip it", "He says copy his"], "He suggests music and putting yourself in a peak state, such as a walk, breathing or jumping jacks.", [8, 10], "Don't make it into a big deal"),
    mc("What does Tony call the vision of who you are and what you stand for?", ["Your identity, written as you are at your best", "Your résumé", "Your slogan", "Your title"], "He shared his own: an extraordinary loving man, a source of inspiration, a creator of magic moments.", [8, 10], "I call that your identity"),
    mc("What should you write about yourself in the first part of the vision exercise?", ["Who you are and what you stand for when you're at your best, not when beating yourself up", "Your weaknesses", "Your job duties", "Your goals"], "Next you add what you want to accomplish, give, create and what results you want.", [8, 10], "who are you when you're at your best"),
    mc("What does Tony ask for in the purpose exercise?", ["Why ultimately you're here, and the emotions that drive you, like love, fun, growth and connection", "A list of tasks", "A mission statement for work", "A budget"], "He shared his purpose: to humbly serve by being a loving, powerful example of life's possibilities.", [8, 10], "what really drives you"),
    mc("What are the two Day 8 assignments?", ["Write your ultimate vision and purpose; then plan your week", "Plan your year; plan your month", "Write a budget; plan a project", "Read; review"], "He says the weekly plan should cover learning from last week, your projects, and RPM blocks, with top outcomes locked in.", [8, 10], "two assignments"),
    mc("What does Tony say Session 9 covers?", ["Decision-making and problem-solving", "Finance", "Health", "Teams"], "He says you'll become a fast-track strategic planner, a master of your time and life.", [8, 10], "decision-making and problem-solving session"),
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
