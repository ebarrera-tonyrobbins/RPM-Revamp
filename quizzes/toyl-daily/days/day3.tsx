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

const DAY = 3;
const TITLE = "Creating Your Life Plan";
const TRK: string[] = ["Design Your Life", "Areas of Management", "Categories of Improvement", "You Can't Manage What You Don't Measure", "The Wheel of Life", "What Categories Give You", "Create Your Personal Categories", "Design Your Professional Categories", "Make Categories More Inspiring", "The Power of Identity", "Assignment: Juice up Your Categories & Roles"];
const RAWQ: Q[] = [
      mc("How many areas of management does Tony say you have?", ["Two: personal and professional", "Four", "Twelve", "One: your whole life"], "Personal life and professional life. Categories of improvement sit inside those two areas.", [3, 2]),
      mc("What is a “category of improvement”?", ["An area of life you commit to constantly improve, with a title, a focus and regular measurement", "A one-off goal with a deadline", "A kind of to-do list", "A project with milestones"], "Categories are the ongoing areas such as body, family, finances or marketing. You name them, focus on them and review them on a schedule.", [3, 3]),
      tf("True or false: Tony says you can manage something effectively even if you can't measure it.", false, "False. If you can't measure it, you can't manage it, so each category needs a way to be checked.", [3, 4], "Anything you're going to effectively manage, you must be able to measure."),
      mc("How does Tony distinguish a goal from an outcome?", ["Outcomes are things you actually produce the result on, while goals often don't get achieved", "Goals are personal and outcomes are professional", "Outcomes are just shorter goals", "There is no difference"], "A goal is a wish. An outcome is something you commit to and produce, which is why RPM works with outcomes.", [3, 4], "Outcomes are something you absolutely produce the result on"),
      mc("What does the Wheel of Life teach about balance?", ["A balanced wheel runs faster and smoother, so balance creates momentum", "Balance means an equal number of hours in every area", "A bumpy wheel is fine at any speed", "You should shrink your strongest areas"], "A lumpy wheel is rough at 20 mph and shakes apart at 100. A balanced one gets you going faster with less stress.", [3, 5], "…when you create balance, you create momentum"),
      sc("You're working on something when a call comes in about your finances.", "In Tony's drawers idea, what do you do with it?", ["File it under your finances category so it's all there when you focus on finances", "Drop everything and deal with it now", "Add it to one long master to-do list", "Ignore it"], "Categories work like drawers. Related items go in together, so nothing gets lost and you aren't overwhelmed.", [3, 6]),
      mc("Which of these is NOT something Tony says categories give you?", ["A guarantee that every item gets done today", "Balance through regular review", "Nothing important left out", "A way to avoid overwhelm"], "He lists balance, avoiding “making a living instead of designing your life,” making sure nothing is left out, and keeping you out of overwhelm.", [3, 6], "…making a living instead of designing your life"),
      mc("What's the difference between “push” and “pull” in motivation?", ["Pull comes from an inspiring vision and lasts, while push comes from problems or necessity", "Push is long-term and pull is short-term", "Both are equally effective", "Pull is about other people's demands"], "Have-to and fear give little juice. An inspiring pull drives you more lastingly.", [3, 9]),
      sort("Which of these are categories, meaning ongoing areas to improve?", ["Category", "Not a category"], [{ t: "Physical power", c: 0 }, { t: "Extraordinary family life", c: 0 }, { t: "Call the dentist on Tuesday", c: 1 }, { t: "Finish the quarterly report", c: 1 }], "Categories are constant areas of life such as body, family and finances. A call or a report is an action or a result inside one.", [3, 7]),
      mc("In the “juice up” idea, roles are to categories what ___ is to results.", ["Purpose", "Deadlines", "Actions", "Measurements"], "A Result gets its emotional drive from Purpose. A category gets its drive from juicy roles.", [3, 11], "…the way you juice up your categories is come up with some juicy rolls [roles]"),
      open("In your own words: explain the drawers idea and how it helps when you feel overwhelmed.", "Group related things into a handful of drawers, the categories. Anything that arrives (a call, an idea, a request) belongs in one, so it isn't floating in your head or on a giant list. You can focus on one drawer at a time, and nothing important gets left out.", [3, 6]),
      open("In your own words: take one of your categories. How would you rename it so it inspires you, and what role would you give it?", "Rename it with language that pulls you, like Tony's “physical power” or “emotional juice” instead of dull labels, and give it a vivid role you want to play. A dull name gives dull energy, and a role ties the area to who you are.", [3, 10]),
      mc("When you notice you're stressed, what does Tony suggest reminding yourself?", ["I'm probably making this much more important than it really is", "I need to work harder", "This is somebody else's fault", "I should have planned better"], "Stress often comes from what you focus on and the meaning you attach. You can still focus on your result, purpose and plan.", [3, 1]),
      mc("Why does Tony say you need to know all the areas that matter to you?", ["Otherwise you pour energy into one area and another comes back to bite you", "To make the list longer", "To impress people", "So you can delegate them"], "Even with clear outcomes, he'd neglect his own emotional life or his body while focusing elsewhere. Naming the areas puts stakes in the ground.", [3, 2]),
      mc("How does the weekly question change once you have categories?", ["From “what am I going to do?” to “what's my outcome for this area this week?”", "From weekly to daily", "From outcomes to actions", "From results to goals"], "For the body, family or his emotional well-being, he asks what outcome he wants that week.", [3, 3]),
      mc("Why does measuring regularly improve results?", ["You see when you're off course and can find another way", "It makes you feel guilty", "It forces deadlines", "It replaces planning"], "The more often you check, the more chances to correct. Tony measures some things weekly, some daily.", [3, 4]),
      mc("What does the Wheel of Life exercise have you do?", ["Rate each area from zero to 100% of what you want, connect the points and see the shape of your life", "Draw your calendar", "List your top goals", "Write your values"], "If the shape were the wheel on your car, a lumpy one makes for a rough ride.", [3, 5]),
      mc("Why are some areas of your life so much stronger than others?", ["That's where your focus tends to go, or where you've raised your standards", "Luck", "Genetics", "You work harder there"], "What you focus on and raise your standards in gets better over time.", [3, 5]),
      mc("What does Tony want from categories beyond a tidy to-do list?", ["Visions for each area, so you pursue something rather than being pursued", "A bigger to-do list", "More deadlines", "A simpler calendar"], "He doesn't want a bigger to-do list sorted into drawers. He wants a vision for each area.", [3, 6], "I don't want just a bigger to do list that's sorted into a bunch of drawers"),
      mc("How do categories change how you treat someone close to you?", ["If your outcome is to make them feel appreciated, you don't greet them with your to-do list", "You schedule time for them", "You avoid conflict", "You delegate the relationship"], "Knowing your outcomes makes you more sensitive. Categories also help you understand what matters to your kids, spouse and coworkers.", [3, 6]),
      mc("What does Tony tell you to do first when creating personal categories?", ["List the names of the areas; forget vision and goals for now", "Write your goals for each", "Rank them by importance", "Ask your family"], "Your first set won't be perfect. The aim is to start, then refine as you live with them.", [3, 7]),
      mc("Which set best matches the professional categories Tony gives Jolie, an actress?", ["Creating job opportunities, improving her skills, managing her business", "Hours per day, sleep, diet", "Her agent's tasks only", "Marketing, finance, HR"], "Each is an area of constant improvement she reviews each week. She thinks of herself as Jolie Enterprises.", [3, 8]),
      mc("What do the words you choose do to your emotion?", ["Change the intensity you feel, such as “better than dead” versus “outstanding”", "Nothing", "Only matter in writing", "Only matter in public"], "Tony says word choice matters even though he doesn't believe in positive thinking.", [3, 9]),
      mc("In the John story, what is identity?", ["The set of beliefs you hold about someone (or yourself), which shapes what you do and say", "A person's name", "Their job title", "Their public image"], "A friend you see as a lover of life gets excuses when he's mean. If you decide he's a manipulator, even kindness looks suspect.", [3, 10]),
      mc("What does the thermostat metaphor illustrate?", ["We act to return to the level we see as “us”, so identity sets our comfort zone", "Rooms should be 72 degrees", "Temperature affects mood", "Money follows health"], "If your identity is set at one level, you'll drift back there. That is also why labels like “procrastinator” stick.", [3, 10]),
      mc("A teacher hates her job. How does Tony use roles?", ["He asks what she wanted when she began, and she renames herself a “developer of the human spirit”", "He tells her to quit", "He suggests more pay", "He moves her to another school"], "A new role brought a new set of rules for how she'd treat her students and what her job was about.", [3, 10]),
    mc("According to Tony's session 3 review, what are the events of your life NOT what makes you happy or sad?", ["It's what you focus on in them and the meaning you attach to them", "The events themselves", "Your income", "Other people's views"], "Tony recaps the first two sessions: focus controls direction, feeling and action. Now it's time to make it happen with a life plan.", [3, 1], "the events of our life are not going to make us happy or sad"),
    mc("Even with outcomes set for your day or week, what problem remains, according to Tony?", ["You can still focus only on certain areas of life and leave others out completely", "You'll have no time", "You'll lack purpose", "You'll set too many outcomes"], "That's why Session 3 introduces a life plan that manages your whole life.", [3, 1], "It's still possible to focus only on certain areas of your life"),
    mc("According to Tony, what does the term RPM stand for in this review?", ["Result, purpose, massive action plan", "Rapid project management only", "Rank, plan, measure", "Review, prioritize, move"], "He ties it to stress: ask what you want, why, and what to do.", [3, 1]),
    mc("Why does Tony say it's useful to separate your personal and professional life into two areas of management?", ["Certain things in each must be continuously focused on and improved, even though they relate through mindset", "They're unrelated", "Work comes first", "It's required by law"], "Together they form your life management system.", [3, 2]),
    mc("In Tony's family example, what happened when he put all his energy into the kids?", ["His wife felt neglected: “what about me?” and it came back to bite him", "His kids rebelled", "His business grew", "Nothing"], "Other examples: neglecting his physical body or his emotional life. You must put stakes in the ground for all areas.", [3, 2]),
    mc("Besides a title, what two things do you give each category of improvement?", ["A focus, and a regular measurement", "A budget and a boss", "A deadline and a reward", "A list and a coach"], "That's how a life becomes driven, excited and passionate, not just doing well once in a while.", [3, 3], "You want to give them a title. You want to give them a focus and you want to measure them on a regular basis"),
    mc("According to Tony, why is it important to focus on improving health continuously?", ["If you don't continuously focus on it, it wanes and dwindles instead of getting better", "It's cheap", "It's legally required", "Others expect it"], "He says you've got to use those muscles, use that breath, take care of your body, and nurture your emotions.", [3, 3], "it doesn't get better, it wanes, it dwindles"),
    mc("Tony's professional example of marketing versus employees shows what?", ["If you chase raving fan customers but neglect your internal customers, the people who work with you, the company suffers", "Marketing is useless", "Employees come first always", "Finances don't matter"], "You also have to focus on making the finances solid. Even employees can look at their job in categories.", [3, 3]),
    mc("According to Tony, what percentage of people who make New Year's resolutions fail to keep them?", ["98%", "50%", "10%", "75%"], "He says the other reason is they do it because they think they should. “We don't do our shoulds. We get our must outcomes.”", [3, 4], "98% of the people who make resolutions fail to keep them"),
    mc("Why does Tony say checking in monthly instead of yearly improves your chances so much?", ["You see when you're off course and can change something, like a flight to Hawaii. Monthly is 12 times, weekly 52 times better", "It makes you work harder", "It forces deadlines", "It reduces cost"], "Checking in daily or more means it's in your face and you'll find another way.", [3, 4], "You'd have a 52 times better chance"),
    mc("In turnarounds, how often does Tony measure the core aspects of a company?", ["Weekly, with some things daily and some even hourly at first", "Yearly", "Quarterly", "Never"], "As you measure and focus on them, you come up with better solutions.", [3, 4]),
    mc("How many categories does Tony himself have, and how are they split?", ["About 20: 11 professional and nine personal", "Five", "Twelve", "50"], "He says there might be about a dozen in a typical life, and more if your life is complex.", [3, 4], "has 20 categories"),
    mc("Which six areas does the personal Wheel of Life include in this program?", ["Physical, emotional, financial, family, spiritual, career", "Social, sports, hobbies, travel, home, pets", "Work, rest, play, sleep, food, money", "Past, present, future, vision, purpose, role"], "In the wheel, the center is zero and the edge is 100% of what you want.", [3, 5], "There's a section on finance"),
    mc("In the Wheel of Life, what does the outer edge of the circle represent?", ["100% of what you desire for that area", "Your average", "A deadline", "Others' expectations"], "You rate each area from the center (zero) outward and then connect the points to see the shape.", [3, 5], "the edge of the circle is 100% of what you desire"),
    mc("What does Tony say about how precisely you should place your marks on the wheel?", ["Don't make it a big deal. It's only for perspective, so have a good time", "Be exact to the percent", "Ask others for their ratings", "Redo it daily"], "He says it's not the end-all and be-all.", [3, 5], "Don't make this anal"),
    mc("If your life wheel were a car wheel with a bizarre shape, what does Tony say about speed?", ["At 20 miles an hour you might survive, but at 100 you'd crash", "It would run faster", "Speed doesn't matter", "It would balance itself"], "With real balance you might go 200 miles an hour like a snowball, more smoothly and with bigger results.", [3, 5], "if you try to do this thing 100 miles an hour, you're going to crash"),
    mc("According to Tony, what mindset change could strengthen a weak area of your wheel?", ["Believing it's easy and fulfilling, like your relationship with your kids, so you give it more focus", "Working harder", "Ignoring it", "Waiting for time"], "What you continuously focus on, and raise your standard on, gets better through time.", [3, 5], "What if you had the same mindset that it was easy to take care of your body"),
    mc("What happens if all the areas of your life are improving together, according to Tony?", ["You get geometric improvement and can explode to the next level", "Nothing special", "You run out of time", "You become unfocused"], "Categories make you look at each area weekly, or daily, so they grow together.", [3, 6], "you'll start to get a geometric improvement"),
    mc("What trap do categories keep you out of, according to Tony?", ["Making a living instead of designing your life, and forgetting friends, children, family or your body while you work on one thing", "Having too much free time", "Being too balanced", "Planning too much"], "Examples: working on spirituality while your body deteriorates, or marketing so hard you don't manage costs.", [3, 6], "making a living instead of designing your life"),
    mc("Tony compares categories with flying instead of walking. What's the point?", ["It's more complex at first but gives you far more freedom, and soon becomes automatic", "Flying is easier", "Walking is better", "Don't use tools"], "It gives you choices you wouldn't have, and will become as automatic as driving.", [3, 6]),
    mc("Why do you put diet, exercise and breathing into one health category rather than separate ones?", ["Things that relate to the same area of focus belong in one drawer, like all forks, knives and spoons together", "Too many categories are free", "They're unrelated", "To keep it short"], "Too many items would overwhelm you. The whole life might fit into about a dozen drawers, such as six personal and six professional.", [3, 6]),
    mc("How do drawers help you when a request comes at you?", ["You know where it belongs, put it there, and can address it later when you focus on that area, instead of losing it or being overwhelmed", "You do it immediately", "You delegate it", "You ignore it"], "It's not “out of sight, out of mind” and it's not everything in front of you at once.", [3, 6]),
    mc("In the peaceful-place exercise, what does the interruption (daughter, office, IRS, spouse) show?", ["Without categories you'd feel stressed and react, while with them you can place each item, choose an outcome, and say “I'll call you back in a couple of hours”", "Interruptions are rare", "You should switch off your phone", "You should never take breaks"], "Tony uses it to show you can stay out of reaction. One of his categories is staying centered, since giving constantly without caring for yourself means reacting.", [3, 6], "I'll call you back"),
    mc("According to Tony, why do people come to you with a problem “breaking your space”?", ["It has become urgent and important, because it wasn't handled proactively in its category", "People are rude", "You're too available", "It's random"], "With a vision and an RPM plan for each category you'd see the physical or family problem coming and be proactive.", [3, 6]),
    mc("What does Tony want you to have in each category instead of a bigger sorted to-do list?", ["A picture, feeling, or gut-level idea of your ultimate goal for that area", "A longer list", "A deadline", "A rule"], "He wants you to pursue something instead of being pursued by it.", [3, 6], "so that I'm pursuing something instead of being pursued by it"),
    mc("What does Tony say categories create over time?", ["New habits of how to think, feel and interact", "More paperwork", "More meetings", "More stress"], "He says that's ultimately what changes your life.", [3, 6], "these create new habits"),
    mc("How could categories help you understand the people around you?", ["You could see the areas that matter most to them, personally and professionally, and the visions and results they want", "You could control them", "You could grade them", "You wouldn't need to talk"], "Tony says his kids have categories too.", [3, 6]),
    mc("Why does Tony say your life plan should focus on areas rather than on exact jobs or careers?", ["The average person is going to have seven careers, but some things like improving your body are forever", "Careers don't matter", "Jobs are too simple", "Areas are quicker"], "He says you know the areas you want to improve even if you don't know exactly what that looks like.", [3, 6], "The average person today is going to have seven careers"),
    mc("How does Tony define health when he describes his “physical power” category?", ["Vitality and energy, with everything inside working at optimum levels, not just the absence of disease", "No illness", "Muscle size", "Weight loss"], "It doesn't show up by hanging out. You have an outcome each day or week to improve it.", [3, 7], "Health is vitality and energy"),
    mc("Why does a bare “work out” on a to-do list not work, according to Tony?", ["It isn't part of a life plan and has no compelling reason, like “I've got to lose five pounds because of love handles”", "It's too easy", "It takes too long", "Workouts are unimportant"], "A reason like that “isn't going to get you to do squat.” Purpose in a category does.", [3, 7]),
    mc("Why does Tony have a category for friendships?", ["Relationships drift when you get caught up and don't focus, not because you don't care", "Friends are the only priority", "To impress people", "To network"], "With a focus, you know who your friends are and how to nurture them proactively, without last-minute birthday panic.", [3, 7], "it's not because you're mad. It's not because you don't care"),
    mc("What does Tony say about living life “by default”?", ["It sets you up for a life of pain and regret, versus living consciously with stakes in the ground", "It's relaxing", "It's fine for most things", "It's required"], "He says if you choose to distract yourself consciously, that's fine.", [3, 7], "Living a life by default is setting yourself up for a life of pain and regret"),
    mc("Which of these are examples of Tony's personal categories?", ["Physical power, emotional juice, extraordinary family life, extraordinary friendships, spirit and soul, being a force for good, finance", "Marketing, sales, accounting", "Monday, Tuesday, Wednesday", "Rest, repeat, review"], "He asks you to write six to eight, with 10 to 12 at most, and says 12 in a personal life is “pretty hairy.”", [3, 7]),
    mc("What should you do about your first draft of categories?", ["Make your first best shot and refine it, since the aim is outstanding, not perfect", "Wait until it's perfect", "Skip it", "Copy Tony's"], "Tony admits his first list left some things out. He says the task is simple and will take 10 to 20 minutes.", [3, 7]),
    mc("What does Tony say about the complexity of your life and your plan?", ["Your life is complex, but the goal is to make it simple", "Complexity is unavoidable", "Simplicity is impossible", "Hire someone"], "He suggests pulling over if you're in your car, rather than saying you'll do it later and getting caught in urgencies or distractions.", [3, 7], "Your life is complex. Our goal is make it simple"),
    mc("According to Tony, how should you think about the activities in your professional life when making categories?", ["As groups of things that all relate to one area of your career, not individual tasks", "As a long list of tasks", "As a daily schedule", "As someone else's job"], "Activities that relate go into the same category.", [3, 8], "think of a group of things that you do that all relate to one area of your business career"),
    mc("Besides getting jobs and building skills, which categories did Jolie add for her acting career?", ["Networking and PR, and managing her business, including her manager and agent", "Taxes", "Hobbies", "Travel"], "She treats herself as “Jolie Enterprises,” and she says she now doesn't drop things out.", [3, 8]),
    mc("According to Tony, who needs to market themselves, even if they work for a company?", ["Everyone who wants their professional life to grow", "Only entrepreneurs", "Only actors", "Only salespeople"], "He calls this simply a personal management system: you've got to manage yourself.", [3, 8]),
    mc("The sales and marketing manager changed “manage my people” to what?", ["Total team empowerment, with weekly ways to excite, acknowledge and involve them", "Control the team", "Supervise the team", "Reduce team size"], "Tony asked whether she wanted to just manage them or empower them, and he said many leave it out.", [3, 8], "total team empowerment"),
    mc("Which of these were categories of the sales and marketing manager?", ["Creating new sales, raving-fan customers, her own skills, team empowerment, managing costs, her relationship with the vice president", "Meetings, memos, mail", "Lunch, golf, travel", "Hiring, firing, retiring"], "Each has specific goals and weekly review, so she isn't reacting to people calling with problems.", [3, 8]),
    mc("What comes after you create your categories, according to Tony?", ["Setting specific goals in each area, such as for your body, family and finances", "Throwing them away", "Hiring a coach", "Taking a vacation"], "He says to take 10 to 15 minutes, be strategic, and don't be perfect.", [3, 8]),
    mc("What does Tony say about the idea that you're not motivated because you don't have enough problems?", ["It's total garbage. Lasting drive comes from being pulled by an inspiring vision, not pushed by problems", "It's true", "Problems are necessary", "Only some people need them"], "Push is fear, frustration or necessity and has little juice. Pull is a vision so exciting you want to do it.", [3, 9], "That's total garbage"),
    mc("Why does Tony compare “you're mistaken,” “you're wrong” and “you're lying”?", ["Changing a single word changes how you feel, so the words we select affect our emotions", "To teach debate", "To warn against lying", "To show people are sensitive"], "He gives “okay” versus “delicious” and “better than dead” versus “outstanding” too.", [3, 9]),
    mc("Who is moving you through words every single day, according to Tony?", ["Yourself, through what you say to yourself", "Famous speakers", "Your boss", "Your family"], "He isn't talking about positive thinking. Be smart and choose words that change your intensity.", [3, 9], "who's moving us every single day through words is ourselves"),
    mc("Which wording of the same task does Tony say would juice you more?", ["“I can't wait to do this” instead of “I have to do this”", "“I must do this”", "“I should do this”", "“I need to do this”"], "He also suggests “physical power” or “world-class health and fitness” rather than “physical body.”", [3, 9]),
    mc("What does Tony say identity is about John, as a friend?", ["Your beliefs about John affect what you do, say and even think when you're with him, whether or not they're true", "John's real character", "John's reputation", "John's job"], "It doesn't matter what's true. What matters is what you believe.", [3, 10], "It doesn't matter what's true. What matters is what you believe"),
    mc("If your best friend John treats you badly one day, what will you probably do, according to Tony?", ["Rationalize it, such as “he was having a bad day,” because of the identity you hold for him", "End the friendship", "Retaliate", "Ask others"], "Tony adds that you'd hope someone would do the same for you.", [3, 10], "John was having a what? Bad day"),
    mc("If you believe John is a manipulator and he suddenly treats you nicely, what's your first thought?", ["What does he want?", "He's changed", "He's lonely", "I should thank him"], "Your identity for someone controls how you read their behavior.", [3, 10]),
    mc("What does it mean if you believe “I'm not that kind of person” when someone suggests something outrageous?", ["Your identity limits your capabilities, like a comfort zone", "You're being smart", "You're being safe", "You're being honest"], "Tony says identity can literally stop you.", [3, 10]),
    mc("In the thermostat metaphor, what happens when your temperature drops below your setting?", ["You feel it's not good enough, get drive, and move to change it back", "Nothing", "You move the setting down", "You relax"], "The 78 degrees stands for your usual level of finances, love, relationship, or weight.", [3, 10]),
    mc("What do some people do after failing at the same goal several times, according to Tony?", ["They settle on an identity such as “I'm a procrastinator” or “I'm fat,” which at least gives them certainty", "They try harder", "They quit forever", "They ask a coach"], "He says one of our needs is certainty in a world that changes.", [3, 10], "They at least get certainty"),
    mc("How does Tony suggest turning a bland category like “physical maintenance” into something juicier?", ["Rename it, e.g. world-class fitness, and add roles like “Adonis”", "Remove it", "Make it shorter", "Delay it"], "Roles are titles that make you smile and feel good.", [3, 10], "world-class fitness"),
    mc("Which of Tony's roles sits under “Creator of the Good Life”?", ["Creator of ultimate environments, and fun phantom or surprise sorcerer", "Tax collector", "Event planner", "Accountant"], "He says these make him want to spend time there more than “create homes and environments that support myself.”", [3, 10]),
    mc("What roles does Tony suggest under a financial category?", ["Extraordinary investor, financial genius, protector of the family assets", "Banker, saver, spender", "Debtor, taxpayer, payer", "Worker, boss, owner"], "He suggests the category title “financial independence.”", [3, 10]),
    mc("In the teacher story, what did Tony mean by a role being “who do you want to be”?", ["Her original vision for becoming a teacher was to be a developer of the human spirit", "A job description", "A contract", "A rule"], "As that role she'd care about every child, make learning fun, and help parents.", [3, 10], "who do you want to be"),
    mc("What did Tony rename “emotional well-being” as?", ["Emotional juice, for more passion", "Emotional health", "Emotional control", "Emotional balance"], "One of his roles under it is an outrageous and playful kid who makes you smile.", [3, 11], "to emotional juice because there's more passion to that"),
    mc("In RPM, what juices up the result, and what juices up a category?", ["Purpose juices a result, and roles juice a category", "Deadlines both", "Goals both", "Rules both"], "Tony says roles make categories fun.", [3, 11]),
    mc("What does the Day 3 assignment ask you to do?", ["Pick two or three personal and two or three professional categories and write juicy roles for them", "Write all your goals", "Plan a week", "Draw a vision board"], "Look at the examples in the workbook. The next session is about vision.", [3, 11]),
    mc("What will the next session cover, according to Tony?", ["Your ultimate vision for each area, why, resources, and specific goals for the year or next 90 days", "Time targets", "Weekly planning", "Decision making"], "He says it will all come together in a simple, clear way.", [3, 11]),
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
