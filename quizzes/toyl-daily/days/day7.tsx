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

const DAY = 7;
const TITLE = "Projects: Turning Dreams Into Reality";
const TRK: string[] = ["Mastering & Managing Projects", "What Is a Project?", "Sample Project: Sending Your Son to College", "Big Bad Dog's Weight Loss Program", "Ultimate Benefit: Pathways to Power", "Project Planning: Neecie's Wedding", "The 5 Levels of Management", "Review & Starting a Project"];
const RAWQ: Q[] = [
      mc("When does a result need a project and not just an RPM Block?", ["When it takes more than one outcome, usually more than a week", "When it has a deadline", "When it involves other people", "When it is a work task"], "One Result in a day or week is a block. Several outcomes, taking weeks or months, is a project.", [7, 2], "when the result you're after is going to require more than one outcome"),
      ord("Put Tony's levels of management in order from smallest to largest.", ["Action item", "RPM Block", "Project", "Category", "Area of management (personal or professional)"], "Each level sits inside the next: blocks serve projects, projects live in categories, and categories sit in your two areas.", [7, 7]),
      mc("Which of these passes Tony's test for an action item?", ["Do two hours of research on how to accomplish X", "Do a bunch of research", "Make progress on the move", "Get the project handled"], "An action item is one simple, specific, measurable thing. The test: could I hand this to someone else and have them know exactly what to do?", [7, 7], "Could I hand this to somebody else, have them read it and know exactly what to do?"),
      mc("What goes into a project's “table of contents”?", ["An ultimate result, an ultimate purpose and a list of key results", "A list of every action", "A budget and a deadline", "Roles and resources"], "Each key result later becomes its own RPM plan, and the must results are the few to start on first.", [7, 3]),
      sort("Block or project?", ["RPM Block", "Project"], [{ t: "Lose 3 pounds", c: 0 }, { t: "Lose 60 pounds", c: 1 }, { t: "Get your son accepted to Harvard", c: 1 }, { t: "Plan the Friday surprise party for Gary", c: 0 }], "Tony's rule: more than a day or a week usually means a project. The party was one key result inside the wedding project, so it was a block.", [7, 4]),
      sc("A man wants to lose a lot of weight but can't think of key results.", "What does Tony have him do?", ["Brain-dump a capture list first, then group it into key results", "Pick a diet", "Set a deadline and push", "Skip the planning"], "The capture list was grouped into five key results, and everything on it fit into one.", [7, 4]),
      mc("What is Tony's reframe for the weight-loss project?", ["Nobody wants to lose anything. You want to gain something", "Lose it slowly", "Never track weight", "Reward yourself with food"], "You lose something and then look for it again. You want a gain, like energy, vitality or a target weight.", [7, 4], "nobody wants to lose anything"),
      mc("In Neecie's wedding, why ask “Could you hand this block to a total stranger?”", ["With a clear Result and Purpose, helpers know what to do and can add ideas, so you can leverage it", "To make the plan shorter", "To keep the wedding secret", "To avoid paying vendors"], "Handing over the block with its Result and Purpose let people feel they were contributing. She leveraged almost all of it.", [7, 6]),
      mc("What is a Pathway to Power?", ["A proven pattern or plan you can reuse to get a similar result", "A shortcut that skips planning", "A type of category", "A personal motto"], "Patterns are power. Someone else's plan, or your own from last time, saves you from starting over.", [7, 5], "patterns are power"),
      tf("True or false: Tony says RPM is about managing things, not creating them.", false, "False. It's about how to create things, not how to manage them.", [7, 3], "how do I create things, not how do I manage things"),
      open("In your own words: how is a project different from an RPM Block? Give one of each.", "A block is a single Result with its Purpose and actions, often done in a day or a week. A project needs several Results, called key results, each of which becomes its own block. Example: “lose 3 pounds this week” versus “lose 60 pounds.”", [7, 2]),
      open("In your own words: how would you plan a project you've been putting off?", "Write the ultimate result and ultimate purpose in pencil, brainstorm key results and pick the must ones, then build a block for each. Block time for them early, so they aren't a last-minute rush.", [7, 8]),
      mc("What does Tony say about absorbing this way of thinking?", ["With enough repetition in a short enough period, it starts to feel natural", "It comes only to naturally organised people", "It needs a year", "You must memorise the steps first"], "Projects are a way to practise the whole system many times in a short period.", [7, 1]),
      mc("According to Tony, what are the “three monsters” that drive a to-do list when you don't know what you want?", ["Fear or pain, immediate pleasure, and other people's demands", "Money, time, people", "Anger, boredom, laziness", "Boss, clients, family"], "Without a clear result, the monsters decide what you do first. A life plan lets your categories be the filters instead.", [7, 2]),
      mc("In the Day 7 recap, what must happen to the year's goals?", ["They must be converted to outcomes", "They must be dropped", "They must be ranked", "They must be delegated"], "“A goal is a dream.” An outcome has a plan behind it.", [7, 2], "those goals must be converted to outcomes"),
      ord("Put the order for starting a project.", ["Ultimate result", "Ultimate purpose", "Key results", "Mark the musts", "Turn each key result into an RPM plan"], "You start with the ultimate result, then why, then brainstorm key results. Each key result later gets refined into its own RPM plan.", [7, 3]),
      mc("In a project, “must results” are like what in an RPM Block?", ["Must actions", "Purposes", "Priorities", "Categories"], "If you're pressed for time you do the musts. In the Harvard example about five of 15 key results were must results.", [7, 3]),
      mc("Why couldn't the man in the Big Bad Dog story keep weight off?", ["He had no clear outcome and no why strong enough to get him past the burger place", "He lacked time", "He didn't exercise", "He had bad genes"], "He'd lose 10–20 pounds and go back. Without a plan, outcome and strong purpose, willpower fades.", [7, 4]),
      ord("Put the steps Tony took with Big Bad Dog in order.", ["Ultimate outcome and purpose", "Capture list of everything he could think of", "Group it into key results", "Refine key results into RPM plans", "Schedule the blocks"], "The capture list was grouped into five key results, and all the items fit inside them.", [7, 4]),
      mc("What does “Pathways to Power” let you do with a plan you've already built?", ["Reuse it, because the same outcomes and actions repeat for anyone with a similar result", "Sell it", "Keep it private", "Skip planning next time"], "Different people have different purposes and numbers, but many of the same outcomes and actions repeat.", [7, 5]),
      mc("What did the signature exercise (write your name, then every other letter) show?", ["A new pattern feels hard at first, but with practice takes less than half the time for half the work", "Handwriting improves with age", "Half the work takes half the time", "Planning is slow"], "It's the same as RPM: it feels complex at first and becomes fast once the pattern is learned.", [7, 5]),
      mc("How does Tony use the baseball example (deciding to swing in a tenth of a second)?", ["Experts see patterns that beginners can't; Jordan was poor because he lacked the pattern data", "Baseball is a project", "Athletes plan more", "Experience always wins"], "Mastery is about identifying the pathway, not just experience.", [7, 5]),
      mc("What did Tony have the stressed bride do before touching her 22-item to-do list?", ["Write her ultimate outcome and purpose for the wedding", "Hire a planner", "Delay the wedding", "Rank her tasks"], "Her outcome was the wedding of a lifetime for Gary and herself, fun for guests. Not everything on the list had to happen.", [7, 6]),
      mc("What does the wedding example show about the plan?", ["The plan can change as long as the result and purpose stay in front of you", "A plan can't change", "Lists are better", "Plans are for experts"], "If you keep what you want and why, the how can change.", [7, 6]),
      mc("What is the minimum level at which Tony says to manage your life?", ["Level 2: RPM blocks", "Level 1: action items", "Level 3: projects", "Level 5: areas"], "“Actions without purpose is a drain.” The lowest worthwhile level is a Result with a Purpose.", [7, 7]),
      mc("In Tony's five levels, what are key results and must results?", ["Shortcut names for RPM blocks inside a project", "Another word for categories", "Action items", "Areas of management"], "Whenever you think of a key result, treat it as a shortcut to building an RPM plan.", [7, 7], "Key results, must results, they're merely shortcut names for RPM blocks"),
      mc("How does Tony separate a category from a project?", ["Categories are constant; projects (and goals) end", "Categories are short and projects are long", "They're the same", "Projects are personal, categories are professional"], "Several projects can sit under a single category.", [7, 7], "Projects may, goals may, but categories are constant"),
      mc("What does Tony ask you to do for the Day 7 assignment?", ["Pick a project; write the ultimate result and purpose, then key results, and try one RPM block", "Plan the whole year", "Write ten projects", "Review last week"], "Use pencil: early outcomes aren't very good, and a clear outcome pulls you like a magnet.", [7, 8]),
    mc("What does Tony mean by “immersion” in the Day 7 opening?", ["Doing enough of this in a short enough period that you absorb it", "Taking a long break", "Going on retreat", "Memorizing the steps"], "He compliments you for stepping up to a way of thinking that's difficult at first.", [7, 1], "when you've done enough of this and you've done it in a short enough period of time, pretty soon you'll start to absorb it"),
    mc("According to Tony, why do you need to know what you want before asking what to do today?", ["You can't know what to do first or second if you don't know what you're after", "It's more polite", "Plans need names", "To impress others"], "Otherwise your list is driven by fear or pain, immediate pleasure, or others' demands.", [7, 2], "you can't get an answer of what you need to do when you don't know what it is you want"),
    mc("What does Tony say your categories become once you define personal and professional ones?", ["Filters, instead of fears, short-term desires or demands", "Goals", "Rewards", "Reminders"], "They organize your life for peak results and peak fulfillment.", [7, 2], "They become the filters instead of the fears"),
    mc("According to Tony, what's the benefit of focusing on one category at a time, such as your body?", ["Focus equals power: you put your whole mind in one place", "It saves time", "It's easier to forget others", "It makes you rich"], "He applies it to business too, such as just marketing or just cost control.", [7, 2], "focus equals power"),
    mc("What did Tony remind you about the split between mechanics and psychology?", ["20% mechanics, 80% psychology", "50/50", "80% mechanics", "All psychology"], "He says this reminder is the reason he repeats the psychology of categories.", [7, 2], "20% of getting a result is mechanics. 80% is the psychology"),
    mc("Tony says a goal is a dream. What must you do to goals for the year?", ["Convert them to outcomes, creating a plan", "Leave them as they are", "Write them in a list", "Share them"], "Managing life at the action-item level (Level 1) overwhelms you with too many items.", [7, 2], "a goal is a dream"),
    mc("According to Tony, how many items might a massive action plan in an RPM block have, and when do you need a project?", ["Three or four items. A project is needed when more than one outcome is required to get the ultimate result", "100 items, always", "One item, never", "Ten items, weekly"], "Level 2 is the RPM block.", [7, 2]),
    mc("In the Harvard example, why does the goal call for a project and not a single block?", ["It takes weeks or months, and many results along the way", "It costs money", "It's important", "It's hard"], "The ultimate result is acceptance to Harvard and having the time of his life learning the best skills.", [7, 3], "That is going to require a project"),
    mc("Which of these is a key result in the Harvard project?", ["Know what life at Harvard is really like, so he's fully prepared", "Buy a Harvard jacket", "Pick a dorm", "Win a scholarship at school"], "Others: SATs at 1,400 or above, a financing package or aid, and a network of people who can coach him.", [7, 3], "know what life at Harvard's really like"),
    mc("In the Harvard example, why is passing the SAT at 1,400 or above a must, while building a network isn't yet?", ["Below that score he probably wouldn't be considered, and the network won't matter without it", "The SAT is easier", "The network is optional forever", "The SAT is cheap"], "A must result is a key result that has to happen to reach the ultimate result.", [7, 3], "below that, I'm probably not even going to be considered"),
    mc("What does Tony mean by “misters”?", ["Must results, the key results you absolutely need to reach the ultimate result", "Mentors", "Mistakes", "Master plans"], "For example, of 15 key results, five might be the musts.", [7, 3], "Misters, we call them for short"),
    mc("Why does Tony say to identify and schedule must results upstream?", ["So you aren't stressed at the last minute remembering something you forgot", "To impress others", "To finish early", "So others can help"], "It keeps you from getting overwhelmed.", [7, 3], "way upstream"),
    mc("What does Tony call a to-do planner in the project talk?", ["An excuse for a life", "A tool of the wise", "A good start", "The master plan"], "It lets you prove there was too much to do. He says we care about results, not excuses.", [7, 3], "an excuse for a life"),
    mc("Which three words describe how Tony wants you to be driven?", ["Results driven, purpose driven, results focused", "Time driven, list driven, boss driven", "Action driven, task driven, fear driven", "Fun driven, money driven, goal driven"], "What you focus on, you move toward, and the result gives your mind a shortcut.", [7, 3], "results driven, not action driven"),
    mc("Why does Tony often start by asking about the “outcome” and then ask for the “specific result”?", ["Outcome is an easier word to start with, and the follow-up makes people precise, like the funnel from general to specific", "Result is banned", "They're opposites", "It's tradition"], "Asking for a measurable result straight away can make people lock up.", [7, 3], "Outcome is the easiest word to start with"),
    mc("According to Tony, what's a good clue that something is a project?", ["It will take more than a day or a week and more than one outcome", "It involves money", "It has a deadline", "It involves other people"], "He contrasts losing three pounds, a block, with losing 60 or more, a project.", [7, 4], "If something's going to take more than a day, more than a week, it's more than likely a project"),
    mc("What does Tony say stops people on the way to losing 80 pounds if their why isn't strong enough?", ["A craving, like for burgers and fries, that makes them say 'screw this idea'", "Lack of time", "Their friends", "Their doctor"], "He says you need a clear outcome and a why strong enough to make it past Burger King.", [7, 4], "make it past burger king"),
    mc("What was Big Bad Dog's ultimate outcome?", ["Extraordinary energy and vitality, weigh 227 pounds, and become a master trainer", "Run a marathon", "Lose 227 pounds", "Win a contest"], "Tony said this beats 'lose 80 pounds,' because nobody wants to lose anything.", [7, 4], "extraordinary level of energy"),
    mc("What was Big Bad Dog's ultimate purpose?", ["If he could do this he could accomplish anything, be a role model to his kids, and feel ultimate pride", "Look better", "Win a bet", "Please his boss"], "Tony asked 'why do you want to do this?'", [7, 4], "I could accomplish anything in my life"),
    mc("What was Big Bad Dog's first step in the project, and what happened to his 13-item list?", ["A capture list of 13 things, which fit into five key results", "A diet, with 13 foods", "A budget, with five lines", "An exercise plan"], "Tony says five items feel better than a long list that isn't laid out in a way he could act on.", [7, 4], "they all fit into those five key results"),
    sc("Which of these were NOT among Big Bad Dog's five key results?", "Pick the one that wasn't in his plan.", ["Quit his job", "Determine his current physical condition", "Begin a detoxification program", "Create a dietary lifestyle and strategy"], "The five were: determine current physical condition, detoxification program, a dietary lifestyle and strategy (including on the road), a mindset or philosophy, and an exercise program that burns fat.", [7, 4]),
    mc("Why does Tony say a goal is just a dream, but an outcome is different?", ["An outcome has a deadline and a plan behind it", "An outcome is bigger", "An outcome is private", "An outcome is cheaper"], "Big Bad Dog's first block carried a date.", [7, 4], "A goal is just a dream. An outcome has a deadline"),
    mc("Why did Big Bad Dog want to determine his current physical condition?", ["A reality check and leverage, to create pain that drives him, and to measure progress like triglycerides", "To impress a doctor", "To win a bet", "For insurance"], "He had diabetes, so he also needed his blood sugar levels.", [7, 4], "to get a reality check"),
    mc("For Big Bad Dog's detox block, which actions were the musts?", ["Learn from the Saturday session, start the program, and create a support system", "Buy supplies, interview people, and pick a date", "Read a book, rest, eat", "Call his wife"], "The block's total time, including a seminar, was about six hours.", [7, 4], "Those are three months"),
    mc("Why did Big Bad Dog write 'a dietary lifestyle and a strategy that I don't have to think about and that's enjoyable' and not just 'a dietary plan'?", ["Clarity is power: the more specific the outcome, the better the answer to how to get it done", "It's shorter", "It sounds nicer", "It was required"], "His actions included a one-month menu with rules, ideas for eating on the road, serving sizes and a cook.", [7, 4], "The more specific you are about the outcome"),
    mc("What nickname did the project's man use for the role he wanted to be?", ["Big Bad Dog", "Iron Man", "Top Dog", "The Beast"], "Tony saw him less than a year later, and he'd already lost 80 pounds.", [7, 4], "Big Bad Dog"),
    mc("According to Tony, why does a clear project plan help you in a big project?", ["You'll otherwise lose your sense of purpose or forget the outcome, and a plan lets you anticipate challenges", "It's shorter than a list", "It gets approved", "It's a legal need"], "He says the plan feels like it takes longer to write, but it's worth it.", [7, 4], "you can anticipate challenges"),
    mc("According to Tony, what's the idea behind “pathways to power”?", ["Patterns are power: a plan that worked for one person can be reused by anyone who wants that result", "Shortcuts are bad", "Paths must be new each time", "Experience is enough"], "Big Bad Dog could show others exactly how he lost 85 pounds. Almost anyone losing weight needs the same key results.", [7, 5], "patterns are power"),
    mc("How long does a baseball hitter have to decide to swing at a fastball, according to Tony?", ["About one tenth of a second, and the whole swing happens in under half a second", "One second", "Two seconds", "A full second and a half"], "Tony notes the best hitters fail 70% of the time.", [7, 5], "You have one tenth of a second to decide"),
    mc("How do expert hitters decide so quickly?", ["They've seen enough pitchers and recognise the patterns before the ball is released", "They guess", "They watch the ball", "They have faster eyes"], "Tony says he found out by asking professional players.", [7, 5], "decide before the ball is released"),
    mc("Why does Tony say Michael Jordan was a poor baseball player?", ["He lacked the years of pattern recognition against pitchers, though he had it on a basketball court", "He was too tall", "He lacked eye-hand coordination", "He had no motivation"], "Jordan knows what opponents do in basketball. That's pathways to power.", [7, 5], "He doesn't have the years of watching someone"),
    mc("Why does Tony say experience alone is no guarantee of success?", ["You may repeat the same mistake if you never identified which pathway produced the result", "Experience is rarely useful", "It needs a mentor", "It's expensive"], "Capturing, RPM blocks and projects help you spot patterns that transfer between work and personal life.", [7, 5], "experience is no guarantee of success"),
    mc("In the signature exercise, what happens when you write half your name, skipping every other letter?", ["It takes less than half the time, often a third, as you learn the pattern", "It takes the same time", "It takes twice as long", "You make more errors"], "Tony says that's a metaphor for mastering RPM.", [7, 5], "it takes less than half as much time"),
    mc("In the wedding project, how many action items did the bride have in her head, and how did Tony respond?", ["About 22, and he first asked her ultimate outcome", "About 5, and he told her to relax", "About 100, and he told her to hire a planner", "None, and he made her a list"], "He said most of it was in her head, which guarantees stress.", [7, 6], "You got about twenty-two action items"),
    mc("What did Neecie finally write as the ultimate outcome for her wedding?", ["Create the wedding of a lifetime: an incredible experience for Gary and myself, and totally fun for our guests", "Have a small wedding", "Save money", "Finish the checklist"], "Her purpose: a remarkable beginning for an awesome marriage and to express her love to Gary, family and friends.", [7, 6], "wedding of a lifetime"),
    mc("According to Tony, what's the quickest way back to the Zone from stress?", ["Planning: doing important, not urgent things, and anticipating", "Taking a break", "Quitting", "Calling a friend"], "Neecie was in the urgent-important mode, freaking out.", [7, 6], "What brings you back to the zone is planning"),
    mc("Why did Tony say Neecie's reasons for doing things herself to save money didn't hold up?", ["Friends would help and many vendors deliver at no extra charge, so leverage is possible", "Saving money is bad", "Friends are unreliable", "Vendors are expensive"], "Her refined result: have a pleasurable Friday and Saturday evening and join her guests while someone else handles the details.", [7, 6], "other people will deliver"),
    mc("How did Tony turn Neecie's shopping errands into a positive outcome?", ["A fun day of shopping with her best friends, Kim and Kay", "Hiring a shopper", "Ordering online", "Skipping them"], "He asked if she liked shopping, then related it to a positive outcome.", [7, 6], "a fun day of shopping with Kim and Kay"),
    mc("What were Neecie's four key results (as Tony summarizes in the end)?", ["Details handled in advance, a pleasurable Friday and Saturday evening, a fun shopping day with friends, and the surprise 50th birthday party for Gary", "Dress, flowers, cake, venue", "Guests, vans, parking, band", "Food, music, photos, rings"], "Tony said she leveraged most of it and had the time of her life.", [7, 6], "being four outcomes for her"),
    mc("How much of Gary's birthday block did Neecie leverage?", ["All but three of about twelve items", "None", "Half", "All"], "She gave the RPM block on paper to two people who got it all done, and friends added ideas.", [7, 6], "She leveraged all but three things"),
    mc("What did Tony suggest after the wedding to keep the marriage thriving?", ["Add a category for being an extraordinary wife, lover and best friend, with goals", "Take a vacation", "Do a yearly review", "Hire a coach"], "He says projects and pathways make you good with practice, and you can help others plan too.", [7, 6], "a category called an extraordinary wife lover best friend"),
    mc("According to Tony, what do successful people do when facing something big?", ["They chunk it, know what they want and why, and find many ways to make it happen; the system makes this consistent", "They hire experts", "They avoid it", "They plan less"], "Consistency produces results quicker, and balance too.", [7, 6], "they're good at chunking"),
    mc("Which level of management does Tony say is a “recipe for stress”?", ["Level 1: managing action items", "Level 2: RPM blocks", "Level 3: projects", "Level 4: categories"], "He says the minimum level to manage your life is Level 2.", [7, 7], "Are you managing action items? Recipe for stress"),
    mc("Where do projects fit among the levels, and what sits at the top?", ["Projects fit under categories, and categories fit under personal or professional life, the fifth level", "Projects sit above categories", "Projects replace categories", "Projects sit at Level 5"], "His examples: a project to build your home under 'creating the good life,' or brochures and a new sales team under marketing.", [7, 7], "projects fit under those categories"),
    mc("According to Tony, how long does a block take compared with a project?", ["A block takes an hour, a day or a week. A project usually takes more than a week, sometimes months", "A block takes months", "They take the same", "A project takes a day"], "If it requires more than one action, it's at least an RPM block. If it needs multiple outcomes, it's a project.", [7, 7], "A project usually takes more than a week or sometimes even months"),
    mc("According to Tony, how do you know something is a category of improvement?", ["It needs constant, consistent focus and has several projects, and extends beyond a quarter or a year", "It's a one-off goal", "It has a deadline", "It's a hobby"], "Categories are constant. Projects and goals may end.", [7, 7], "categories are constant"),
    mc("What's the link between mastering projects and running a company, according to Tony?", ["Running a company is taking outcomes and converting them into real results, so mastering projects scales up", "They are unrelated", "Companies need different tools", "You need an MBA"], "He says we only really know something by doing it, not by understanding it intellectually.", [7, 7], "The way we ultimately know is by doing it"),
    mc("In the Day 7 recap, what does a project have?", ["An ultimate outcome, an ultimate purpose and a series of key results", "A deadline and a budget", "A list of actions", "A team"], "It's planned with the same five steps as a day.", [7, 8], "What does a project have?"),
    mc("Why does Tony suggest writing outcomes in pencil the first time?", ["The first draft is rarely good, so you can erase and rework it. A clear outcome is like a magnet", "Pencil is cheaper", "It's neater", "To hide it"], "He says once you have a clear goal, your brain starts to be pulled toward it.", [7, 8], "use pencil"),
    mc("What are the levels of the Day 7 assignment, from basic to ambitious?", ["Ultimate result and purpose plus key results; at least one RPM block if daring; the whole project if accelerated", "Just write a list", "A full-year plan only", "Only a purpose"], "It should be a project you've been putting off because it seems too big.", [7, 8], "if you're really daring, do at least one RPM block"),
    mc("According to Tony, what's the gift of having planned a project?", ["You can hand the plan to someone else instead of just saying 'I lost 80 pounds, why don't you?'", "A bonus", "Free time", "A certificate"], "He says you'll be making it happen, not hoping and dreaming.", [7, 8], "here's one way to do it, and you can hand them that plan"),
    mc("What will Session 8 cover?", ["The weekly planning process, putting it all together", "Yearly planning", "Health", "Money"], "Tony says we're nearing the end of the program.", [7, 8], "the weekly planning process"),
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
