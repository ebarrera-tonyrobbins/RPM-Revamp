import { Page, Section, Text, Button, Select, Callout, Quote, Rows, Metrics, NumberedList, useGrokTheme, useState } from "grok/canvas";
import type { ReactNode } from "grok/canvas";

type Src = [number, number];
type MCQ = { k: "mc" | "tf" | "sc"; q: string; ctx?: string; o: string[]; a: number; e: string; s: Src; z?: string };
type ORD = { k: "ord"; q: string; items: string[]; e: string; s: Src; z?: string };
type SRT = { k: "sort"; q: string; cats: string[]; items: { t: string; c: number }[]; e: string; s: Src; z?: string };
type OPN = { k: "open"; q: string; m: string; s: Src; z?: string };
type Q = MCQ | ORD | SRT | OPN;
type Inst = { q: Q; ord: number[] };
type Run = { mode: "day" | "mix"; day: number; items: Inst[]; i: number; res: boolean[] };
type Prog = { [key: string]: { best: number; attempts: number; last: number } };

const mc = (q: string, o: string[], e: string, s: Src, z?: string): Q => ({ k: "mc", q, o, a: 0, e, s, z });
const sc = (ctx: string, q: string, o: string[], e: string, s: Src, z?: string): Q => ({ k: "sc", ctx, q, o, a: 0, e, s, z });
const tf = (q: string, truth: boolean, e: string, s: Src, z?: string): Q => ({ k: "tf", q, o: ["True", "False"], a: truth ? 0 : 1, e, s, z });
const ord = (q: string, items: string[], e: string, s: Src, z?: string): Q => ({ k: "ord", q, items, e, s, z });
const sort = (q: string, cats: string[], items: { t: string; c: number }[], e: string, s: Src, z?: string): Q => ({ k: "sort", q, cats, items, e, s, z });
const open = (q: string, m: string, s: Src, z?: string): Q => ({ k: "open", q, m, s, z });

const TR: string[][] = [
  ["Welcome to the Time of Your Life", "The RPM Life Management System", "How to Use This System", "What is Time?", "The Power of Focus", "3 Reactors: Pain, Pleasure, Other People's Demands", "3 Keys to Getting What You Want", "Questions Control Your Focus", "In-Can-tations & In-Can't-ations", "RPM's 3 Questions", "The Difference Between Work & Play", "Exercise: Focus on Results", "Exercise: Ask Yourself Empowering Questions", "Unreasonable People Shape the World", "Your Assignment: Focus Assessment"],
  ["Destroy Your Stress & Tap into the Power of Fulfillment", "The Power of the Zone", "Urgency: The Source of Stress", "The Time Target Symbol", "The Dimension of Distraction & Delusion", "The Dimension of Demand", "Hit the Bulls-Eye: Get in the Zone!", "Exercise: Do a Time Accounting", "The Trap of Unnecessary Urgency", "The Power of Leverage", "What Was Urgent & Important In Your Week?", "Pathways to Power", "When Are You in the Zone?", "Set Time Targets: Spend Time Where It Matters", "The Secret to Fulfillment", "The Control Model", "Your Assignment: Time Assessment"],
  ["Design Your Life", "Areas of Management", "Categories of Improvement", "You Can't Manage What You Don't Measure", "The Wheel of Life", "What Categories Give You", "Create Your Personal Categories", "Design Your Professional Categories", "Make Categories More Inspiring", "The Power of Identity", "Assignment: Juice up Your Categories & Roles"],
  ["Recap: What We've Learned so Far", "How to Create Your Vision", "Big Visions Move People", "The Success Cycle", "Only Vision Can Make a Difference", "Raise Your Standards from Good to Outstanding!", "Your Ultimate Vision", "Your Ultimate Purpose", "Roles, Resources & 3 to Thrive", "Make It Real by Creating Compelling Goals", "Capture Your Vision, Purpose & Roles", "Roger Love's Magnificent 7", "Have Fun in the Process by \"Scoring Your Life", "Clarity is Power: Be Specific.", "Your Assignment: Create Your Vision"],
  ["RPM System for Producing Extraordinary Results", "The Power of a Clear Result", "Example: Nissan & Mr. K", "Simplify Your Life by Chunking", "Chunking a Typical Day", "What RPM Will Give You", "How to Use RPM Blocks", "The Essence of RPM: A Clear Direction & Plenty of Choices", "You Assignment: Adopt the Right Psychology"],
  ["5 Steps to an Outstanding Day", "Step 1: Capture, Step 2: Create Your RPM Plan", "Step 3: Commit", "Step 4: Schedule, Step 5: Complete, Measure, Celebrate!", "Example: A Soccer Mom Uses RPM", "The Soccer Mom Schedules Her Time", "5 Quick Tips to Enhance Your RPM Plan", "The Soccer Mom Creates New Results", "The Soccer Mom Utilizes Block Time", "This Will All Be Second Nature Soon", "Your Assignment: Plan Your Day"],
  ["Mastering & Managing Projects", "What Is a Project?", "Sample Project: Sending Your Son to College", "Big Bad Dog's Weight Loss Program", "Ultimate Benefit: Pathways to Power", "Project Planning: Neecie's Wedding", "The 5 Levels of Management", "Review & Starting a Project"],
  ["Now Let's Really Get Started", "Are You Living a Life of Reaction?", "Exercise: Get Certain You Can Make Dreams Real", "Putting It All Together, Ingredients for a Life That Works", "The Weekly Planning Process", "Stage 1: Connect to Your Driving Force", "Stage 2: Own Your Roles, Goals & Resources", "Stage 3: Create Your RPM Master Plan", "Stage 4: Set Yourself Up to Win", "Your Assignment: Identify Your Driving Force & Plan Your Week"],
  ["The Decision Making Model", "The Power of Decisions", "3 Decisions You're Constantly Making", "Why People Avoid Making Decisions", "4 Rules for Decision Making", "OOC/EMR: The 6 Step Process for Making Decisions", "How RPM Helped Me Be in Two Places at Once", "The Decision Making Process", "What Are the Options?", "Determine the Consequences & Evaluate Each Option", "Eliminate Options That Won't Work", "Mitigate the Downsides of the Remaining Options", "Evaluate Your Alternative Solutions", "Resolve What You'll Do: Visualize the Results & Set Yourself up to Win", "A Happy Ending", "Your Assignment: Use OOC/EMR to Make a Decision"],
  ["Introduction to the Emotional Flood", "Step 1: \"Blow Out\" the Challenging Times", "Step 2: Flood Yourself with Great Memories", "Step 3: Step into the Future", "More Time in the Zone: Create Magic Moments", "How Will You Play the Game: Your Code of Conduct", "A Terrible Day in Milwaukee", "How Ben Franklin Turned My Life Around", "Signing Books at the Mall", "You Final Assignment: Make Your Code Of Conduct", "One Last Story"],
];

const DAYS: { n: number; title: string; qs: Q[] }[] = [
  {
    n: 1,
    title: "An Extraordinary Life: The Power of Focus",
    qs: [
      mc("What does Tony say achievers ask first, instead of “What do I have to do?”", ["“What do I want?”", "“What is urgent right now?”", "“What do other people expect of me?”", "“What does my plan say for today?”"], "Failures start from the to-do question. Achievers start from the result they want, and that is where RPM begins.", [1, 1], "…they always ask, what do I want?"),
      mc("Which of these is NOT one of the three things that grab your attention when you have no plan?", ["Not owning a good planner", "What you think will lead to pain, your fears", "Immediate pleasure, or a quick completion you're good at", "Other people's demands"], "The three reactors are fear and pain, immediate pleasure (or an easy finish), and other people's demands. Together they produce a life of reaction.", [1, 6]),
      mc("You're caught in a spin on the track. What does the race-car lesson say to focus on?", ["Where you want to go", "The wall you're afraid of hitting", "The car's instruments", "Braking as hard as you can"], "People steer toward what they look at. RPM exists to point your focus at what you want, not at what you fear.", [1, 6], "Focus on where you want to go when you get caught in the spin. Don't focus on what you fear."),
      tf("True or false: Tony says the results you're getting decide whether you feel stressed or fulfilled.", false, "False. Feeling stressed or fulfilled has little to do with what you're doing. It comes from what you focus on.", [1, 5], "What you focus on, you feel, whether it's true or not."),
      ord("Put RPM's three questions in the order Tony says to ask them.", ["What do you want? (Result)", "Why do you want it? (Purpose)", "How will you get it? (Massive Action Plan)"], "What, then why, then how. A to-do list starts from the how, which is the mistake RPM corrects.", [1, 10], "What do you want? Why do you want it? How are you going to achieve it?"),
      mc("Why does Tony ask for the Purpose before the action plan?", ["Why you want it changes how you go about it", "Purpose is quicker to write than actions", "Actions stop mattering once you have a purpose", "It keeps the plan short"], "A strong why shapes which actions you pick and gives you the drive to follow through. That emotional fuel comes from Purpose.", [1, 8], "Reasons come first, answers come second."),
      sort("Here's a messy list. Which items are Results and which are Actions?", ["Result", "Action"], [{ t: "Lose five pounds of fat by December 22", c: 0 }, { t: "Call the gym about class times", c: 1 }, { t: "Buy new running shoes", c: 1 }, { t: "Feel strong and proud of my body this month", c: 0 }], "A Result is the outcome you're committed to. Tony's own example is the fat-loss one. Actions are steps you might take to reach it.", [1, 7]),
      mc("How does Tony define “work”?", ["Any activity you don't connect to an empowering purpose", "Anything you get paid for", "Anything that's tiring", "Anything you do at an office"], "Without your own purpose it is someone else's purpose, and it drains you. Attach a purpose of your own and the same activity becomes play.", [1, 11], "Work is any activity that you don't associate in empowering purpose to…"),
      tf("True or false: Tony says a new planner or piece of software is what will change your life.", false, "False. Tools help, but the ultimate tool is the thinking process: the three questions and where they point your focus.", [1, 11], "I don't want this to turn into a fancy to-do planner"),
      tf("True or false: an “incantation” is a phrase said over and over with your whole body and emotion involved.", true, "True. It isn't a quiet affirmation. It's said out loud, with your physiology engaged.", [1, 9], "…total emotional intensity…"),
      open("In your own words: why is “What should I do?” the wrong question for planning a life, and what does Tony ask instead?", "“What should I do?” produces a reactive to-do list with no feeling and no direction. Questions steer focus, and focus drives how you feel and act. So start with what you want (Result) and why (Purpose). Then choose actions (the MAP).", [1, 8], "The worst question you can ask the plan your life is, what should I do?"),
      open("In your own words: what is RPM a tool for doing, consistently?", "Consistently focusing on what you want instead of what you fear. It is a thinking process first. Paper or software only helps you capture it.", [1, 5], "consistently focusing on what you want instead of what you fear"),
    ],
  },
  {
    n: 2,
    title: "Time Targets: The Secret to Fulfillment",
    qs: [
      mc("How many options does Tony say there are in any situation?", ["At least three, always", "Two: a good one and a bad one", "Just one right answer", "As many as time allows"], "One option is no choice and two is a dilemma. He says to look until you find at least three.", [2, 2], "There's always at least three options. Always."),
      mc("What does Tony call the source of stress?", ["Urgency", "Ambition", "Having too many categories", "A lack of motivation"], "We make small things urgent and then treat urgency as importance. That is what drives the stress.", [2, 3], "…urgency is the source of stress"),
      ord("Order the four dimensions of the Time Target from the outer ring to the bull's-eye.", ["Distraction (not urgent, not important)", "Delusion (urgent, not important)", "Demand (urgent and important)", "The Zone (important, not urgent)"], "From the outside in: distraction, delusion, demand, then the zone, the bull's-eye of fulfillment.", [2, 7]),
      sort("Which dimension of time is each of these in?", ["Distraction", "Delusion", "Demand", "The Zone"], [{ t: "Flipping through magazines with no purpose", c: 0 }, { t: "Taking a ringing phone call in the middle of an important conversation", c: 1 }, { t: "A child breaks an arm and you have to go", c: 2 }, { t: "Planning your week", c: 3 }], "Tony's examples: magazines are distraction, the phone story is urgent but not important, the broken arm is a true demand, and planning is important but not urgent.", [2, 5]),
      sc("A colleague rushes in: “This is urgent, I need you to fix it right now!”", "What does Tony do first?", ["Ask what result they're after and why", "Drop everything and fix it", "Tell them to send an email", "Say it isn't your job"], "He turns their urgency into a result: what do you want, why, and what do you think needs to happen. Then he helps find a better way.", [2, 5], "don't tell me your urgency. Tell me the result you're after."),
      tf("True or false: stressed and fulfilled people differ mainly in what percentage of their time they spend in each dimension.", true, "True. The stressed spend most time in urgent and important or in escape, and the fulfilled spend a large share in the zone.", [2, 9], "…what percentage of time…"),
      mc("What's Tony's rule of thumb for time in the zone?", ["At least about half your time", "About ten percent", "Nearly all of it", "Whatever is left after work"], "Around half is ideal. He also warns that spending almost all your time there can be a way to escape the fear of failing.", [2, 14], "at least 50% of your time in the zone"),
      mc("What is Tony's view of spending your own time on things that don't matter to you and that someone else could do?", ["It's insane, so get leverage", "It's a necessary sacrifice", "It builds character", "It's fine if you can afford the time"], "Leverage is how you stay in the zone: let others do the rest, even when you're starting out and broke.", [2, 10], "it's insane to spend your time doing things that don't matter to you that someone else could do for you"),
      mc("In the Control Model, what sits in the bull's-eye?", ["Things you control: yourself, your focus, your feelings, the meanings you choose", "Things you can influence, like other people", "Things you can neither control nor influence", "Your calendar"], "Control sits in the centre, influence in the middle ring, and the outer ring is what you can't affect, like the weather or the past.", [2, 16]),
      tf("True or false: Tony says you get more time mainly by rearranging your schedule.", false, "False. More time comes from raising your level of fulfillment.", [2, 16], "More time comes not by changing your schedule, but changing your level of fulfillment"),
      open("In your own words: what is the difference between urgent and important, and why does mixing them up create stress?", "Urgent means it demands attention now. Important means it matters to your life. We make small things urgent, because completion and drama feel significant, and then treat them as important. Important-but-not-urgent things (health, family, planning) get neglected. The result is a life of reaction.", [2, 3]),
      open("In your own words: what does Tony mean by leverage, and why is it more than saving time?", "Getting other people, trades, systems and patterns to handle what doesn't need you, so your time goes where it matters. It keeps you in the zone and frees time for what you do best.", [2, 11], "Do what you do best. Get other people to do the rest."),
    ],
  },
  {
    n: 3,
    title: "Creating Your Life Plan",
    qs: [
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
    ],
  },
  {
    n: 4,
    title: "The Power of Vision",
    qs: [
      ord("Put the Success Cycle in order, going clockwise from the top left.", ["Potential", "Action", "Results", "Belief"], "Potential leads to action, action leads to results, results build belief, and belief feeds potential. It spins up or down.", [4, 4]),
      mc("What does Tony say is usually missing when someone lacks drive?", ["A large enough vision", "More intelligence", "Another motivational tape", "A better planner"], "Small visions don't move people. A vision that is big, and believable, supplies the drive.", [4, 3], "you haven't got a large enough vision"),
      mc("What does the finger-turn exercise show?", ["The brain can't tell a vividly imagined experience from a real one, so imagining results in advance changes what you do", "Flexibility is genetic", "Visions need to be perfect pictures", "You should stretch before planning"], "You turn further after imagining a bigger turn. Getting results in advance is how vision breaks the cycle.", [4, 5], "the brain does not know the difference between something we vividly imagine and something we actually experience"),
      tf("True or false: Tony says excellent is the standard to aim for.", false, "False. He calls excellence a low standard and tells you to go for outstanding.", [4, 6], "Outstanding is the standard"),
      ord("Put the parts of your Vision for Success (the Magnificent Seven) in order.", ["Ultimate vision", "Ultimate purpose", "Roles", "Three to Thrive", "Resources", "One-year and 90-day goals", "A plan"], "This follows the pyramid in Track 11. The audio runs through the first six and then calls the plan the final step, so the count sounds slightly loose.", [4, 11]),
      mc("What is “Three to Thrive”?", ["Three areas within a category to focus on regularly", "Three goals for the year", "Three people who support you", "Three daily habits for the whole day"], "For a body category, for instance: diet, structure and exercise or mindset. Tony adds that you don't even have to use it.", [4, 9]),
      mc("What is a “pivot point” in a purpose?", ["Something you want so badly it really drives you, so keep digging until you find it", "The deadline in your plan", "The measurement of success", "A backup option"], "Roger Love's purpose became powerful when it turned into seeing his daughter play with her own grandchildren.", [4, 12], "…pivot point"),
      tf("True or false: Tony says the mechanics are 80% of getting results and the psychology is 20%.", false, "False. It's the other way around: 20% mechanics and 80% psychology.", [4, 1], "80% is the psychology"),
      sc("Your category is physical power, and you're writing a one-year goal.", "Which goal is strongest?", ["Increase my physical strength and flexibility by at least 25%, measured by an expert", "Get healthier", "Work out more often", "Be in better shape someday"], "“Clarity is power.” The goal has to be specific and measurable, otherwise you can't manage it.", [4, 14], "increased my physical strength and flexibility by at least 25%"),
      mc("What question does Tony ask when he looks at his roles for the week?", ["Who am I going to be this week?", "What do I need to do?", "What's overdue?", "Who needs something from me?"], "Roles turn the week into an identity question first, then an action question.", [4, 1], "Instead of saying, what do I need to do? I think, who am I going to be this week?"),
      open("In your own words: explain the Success Cycle and how a big vision breaks a downward cycle.", "Potential leads to action, then results, then belief, which feeds potential. Low belief leads to low action and low results, which seems to prove it. Vision breaks that by creating results in advance, with imagined emotion, so belief rises before the evidence does.", [4, 5]),
      open("In your own words: what is the difference between an ultimate vision and an ultimate purpose for a category?", "Vision is what it looks and feels like at your best. Purpose is why you want it, what it gives you and who it serves. Vision is the picture and purpose is the fuel.", [4, 8]),
    ],
  },
  {
    n: 5,
    title: "How to Get What You Really Want",
    qs: [
      mc("How does Tony separate a goal from an outcome?", ["A goal is an idea, maybe with a deadline. It becomes an outcome when you start developing a plan", "A goal is short-term and an outcome is long-term", "They mean the same thing", "An outcome is a goal someone else sets for you"], "It's the plan that makes the difference between wanting and committing.", [5, 1], "A goal is an idea, maybe with a deadline. When it becomes an outcome is when you begin to actually develop a plan."),
      tf("True or false: if you could get the outcome without carrying out the whole action plan, Tony says you'd happily take that.", true, "True. The outcome is not the to-do list, and the plan can change when it doesn't work.", [5, 1], "…your outcome is not your to do list"),
      mc("In the Six Flags story, what did the vision focus on?", ["Giving people one of the most fun and exciting days of their lives", "Building faster rides", "Cutting costs", "Beating the local fair on price"], "The aim was a day customers would value, not a ride. The staff had to know the Result and the Purpose, and also have a clear action plan.", [5, 2], "They don't want a ride. They want an incredible day."),
      mc("An ad won an award but car sales fell. What is Tony's lesson?", ["The ad team chased the wrong outcome. Being talked about isn't selling cars", "Advertising doesn't matter", "The sales team failed", "Awards are always a bad sign"], "Without a clear outcome you can be busy and noticed and still miss. It costs money in business and stress in life.", [5, 3], "That's not the outcome."),
      mc("How does Tony define chunking?", ["Turning more into less by grouping related actions under one outcome", "Breaking one big task into tiny steps", "Moving things to later", "Making the longest possible list"], "Related activities go together into one thought process, so a list of many things becomes a few chunks.", [5, 4], "chunking is simply the process of turning more into less"),
      sort("Chunk Tony's day. Which result does each item belong to?", ["Physical body", "Family", "Company"], [{ t: "Go running", c: 0 }, { t: "Lift weights", c: 0 }, { t: "Call your wife", c: 1 }, { t: "Call your daughter", c: 1 }, { t: "Prepare for the stockholders meeting", c: 2 }, { t: "Schedule a massage", c: 0 }], "Running, weights and the massage become one block about the body. The two calls become support for the family. The meeting prep belongs to the company.", [5, 5]),
      mc("In Tony's tested layout of an RPM Block, where does the Result go?", ["In the middle, as the target", "At the top", "On the far right", "At the bottom"], "Purpose goes to the right and the Massive Action Plan on the left. Putting the Result in the middle keeps your eye on the target.", [5, 7], "…your brain will always look to the target"),
      ord("Put these in the order Tony refines a result sentence.", ["Start with a general picture", "Make it even better", "It gets long, so tighten it up"], "Don't stall trying to get it perfect on the first pass. Draft it, improve it and cut it down.", [5, 5], "You start out with a general picture. You start to make it even better, and it gets a little long, and then you tighten it up."),
      mc("What makes an RPM Block different from a to-do list?", ["It pairs a Result and a Purpose with a set of actions", "It has fewer items", "It has priority letters", "It is written on paper"], "A to-do list is only actions. A block keeps the target and the reason on the page with them.", [5, 5], "a result, a purpose, and a set of actions, as opposed to a to-do list"),
      mc("In the 12-mile run story, why brainstorm several options (run, swim, bike, basketball)?", ["A clear direction with plenty of choices means you can switch if one fails", "More options always mean more discipline", "The first idea is never any good", "It makes the plan look thorough"], "The outcome stays fixed while the route stays flexible. That keeps drive high when a plan breaks.", [5, 8], "creating choices but having a clear direction"),
      open("In your own words: explain chunking using a messy list of your own.", "Take every item on the list and look for what relates. For instance, three body-related items become one physical-progress Result, and calls to family become one family Result. Then give each a Purpose. A list of many items turns into a few outcomes you can hold in your head.", [5, 4]),
      open("In your own words: why do the Result and Purpose come before the actions? Use the Nissan or Six Flags story.", "Without a clear Result and why, effort goes to the wrong thing. Nissan's ad team chased being talked about and sales dropped. Six Flags' crews only changed behaviour once they understood the vision and purpose, and then got a clear plan.", [5, 3]),
    ],
  },
  {
    n: 6,
    title: "The 5 Master Steps of RPM™ Planning",
    qs: [
      ord("Put the five master steps in order.", ["Capture", "Create your RPM plan", "Commit", "Schedule", "Complete, measure, celebrate"], "The step names follow the track titles. Tony is loose about whether fixed appointments or block time go on the calendar first, so treat that as a nuance and not a rule.", [6, 1]),
      mc("What do you commit to in Step 3?", ["Time, as block time, to get your results", "Each action item", "A deadline for every task", "A list of musts only"], "You commit time to a Result. The specific actions can change as long as the Result stays in front of you.", [6, 3], "You don't commit to action items."),
      mc("In Step 2, what question starts the plan?", ["What's the most important result of this day?", "What's on my list?", "What's overdue?", "What does my calendar say?"], "Start from the question and not from the list, because the best Results may not be on the list at all.", [6, 2], "What's the most important result of this day?"),
      mc("What happens to each item on a capture list?", ["It goes into an RPM plan, into a new plan of its own, or it's dropped", "It stays on the list until done", "It's scheduled in the calendar", "It's moved to next week"], "Every captured item gets resolved, so nothing is left to float around in your head.", [6, 5], "They fit into an RPM plan or we create a new one or we get rid of them."),
      mc("How does Tony separate leverage from delegation?", ["With leverage you're still responsible for the Result, working through someone else", "They are the same thing", "Leverage means doing it yourself faster", "Delegation involves checking in and leverage doesn't"], "Delegation is handing it off and forgetting it. With leverage you stay accountable for the Result.", [6, 5], "…leverage is not delegation"),
      tf("True or false: Tony says your list is your day.", false, "False. Your day is the Results you want, not a pile of lists.", [6, 5], "Your list is not your day."),
      sort("From the soccer-mom day: which are Results and which are Actions?", ["Result", "Action"], [{ t: "Create and maintain an environment where my family feels nurtured", c: 0 }, { t: "Do the laundry", c: 1 }, { t: "Connect with my kids at the deepest level and have fun with them", c: 0 }, { t: "Make pancakes with Mary", c: 1 }], "Results describe the outcome and how it should feel. The laundry and pancakes are actions that serve them.", [6, 5]),
      mc("How do you test whether a Result is strong enough?", ["Ask how you'd feel if that were all you did that day", "Count the words", "Check that it has a deadline", "Ask someone else to approve it"], "In the soccer-mom example she rewrote her Result until the answer was that nothing else would matter.", [6, 5], "how would you feel if that's all you did that day"),
      mc("What separates block time from a scheduled item?", ["Block time is scheduling with yourself and can move. A scheduled item involves others and is fixed", "Block time is for work and scheduled items are for home", "Scheduled items are optional", "There's no difference"], "Tony warns most people honour other people's schedules better than their own block time.", [6, 4], "block time is kind of scheduling with yourself"),
      mc("After a day is done, what does Tony tell you not to do?", ["Run off and make another to-do list, instead of writing down your magic moments", "Review your goals", "Cross things off", "Take a break"], "The last step is to complete, measure and celebrate. Skipping the celebration is why people stay stressed.", [6, 4], "…don't run off and just make another to-do list"),
      open("In your own words: walk through the five master steps using a day of your own.", "Capture everything. Create blocks by asking the three questions, turning a long list into four to six Results. Commit block time to the Results and mark the musts. Schedule the fixed items. Do the day, cross things off, and write down magic moments.", [6, 1]),
      open("In your own words: why does the Purpose matter most when you reopen a plan later?", "Coming back to a pile of to-dos in a different state kills the drive. The Purpose brings back the emotion, clarity and action you had when you planned, so you can focus quickly.", [6, 2], "it sparks the emotion it sparks the clarity it sparks the action"),
    ],
  },
  {
    n: 7,
    title: "Projects: Turning Dreams Into Reality",
    qs: [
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
    ],
  },
  {
    n: 8,
    title: "How to Get Started: The Weekly Planning Process",
    qs: [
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
    ],
  },
  {
    n: 9,
    title: "The Power of Effective Decision Making",
    qs: [
      mc("What are the three decisions Tony says you're constantly making?", ["What to focus on, what it means, and what to do", "Whom to trust, when to start, how much to spend", "What to eat, wear and say", "Which goals to drop"], "Focus, meaning and action. The meaning question is the one RPM's Purpose answers.", [9, 3]),
      mc("How does Tony say you build the decision-making muscle?", ["Make more decisions", "Wait for more information", "Ask others to decide", "Practise only on small choices"], "Good judgment comes from experience, and experience often comes from bad judgment.", [9, 4], "…make more of them"),
      ord("Put the six steps of OOC/EMR in order.", ["Outcome", "Options", "Consequences", "Evaluate", "Mitigate", "Resolve"], "The name splits as OOC (Outcome, Options, Consequences) and EMR (Evaluate, Mitigate, Resolve).", [9, 6]),
      mc("Where should important or difficult decisions be made?", ["On paper", "In your head, walking", "In a group meeting", "After sleeping on it"], "Writing it down stops the “looping” in your head that creates pressure.", [9, 5], "All important or difficult decisions must be made on paper"),
      mc("What is an “evidence procedure”?", ["How you'll know you are actually getting what you want", "The legal paperwork for a decision", "A pros and cons list", "A final vote"], "“More money” is vague. Being clear on what would show you have it makes the outcome real.", [9, 5], "…evidence procedure"),
      mc("What does Tony mean by “All decision-making is value clarification”?", ["Order your outcomes and use the whys to rank them", "Always choose the safest option", "Decide based on feelings alone", "Everyone shares the same values"], "Deciding means knowing what matters most, and Purpose gives you the basis for ranking.", [9, 5]),
      mc("What does Tony say two options give you?", ["A dilemma", "A real choice", "No choice", "A compromise"], "One option means no choice, two is a dilemma, and three or more is true choice.", [9, 6]),
      ord("Put the four Problem Solver steps in order (from the Gorbachev story).", ["Get resourceful", "Define the situation without emotion", "Get a clear vision of your ideal", "List your resources and constraints"], "Tony ran this before OOC/EMR. Resourcefulness means focusing on the solution, not the problem.", [9, 7], "…get resourceful"),
      sc("You're torn between two job offers.", "What does the model say to do first?", ["Clarify and rank what you actually want, on paper, before comparing options", "Go with the one that feels better", "Ask five friends to vote", "Sleep on it and flip a coin"], "Outcome comes before Options. Without a ranked outcome, you can't evaluate anything.", [9, 6]),
      mc("What does “resolve” do in OOC/EMR?", ["Once you decide, you cut off other possibilities, then visualize and set yourself up to win", "It reopens the options", "It postpones the decision", "It asks for a second opinion"], "Resolving is committing fully so you stop looping, then taking action.", [9, 14], "…cut off any other possibility"),
      tf("True or false: Tony recommends running OOC/EMR for everyday choices like what's for lunch.", false, "False. It's for important or difficult decisions.", [9, 15], "you don't do this when you're trying to decide what they have for lunch"),
      open("In your own words: describe OOC/EMR using a real decision of yours.", "Write the outcomes in order of importance, with a why for each. Brainstorm at least three options. Note upsides and downsides and weigh them by likelihood and size. Cut the weakest and mitigate the risks of what's left. Then resolve, visualize and set yourself up to win.", [9, 6]),
    ],
  },
  {
    n: 10,
    title: "The Ultimate Victory: Celebrating Your Life",
    qs: [
      ord("Put the three steps of the emotional flood in order.", ["Blow out the challenging times", "Flood yourself with great memories", "Step into the future"], "Clear the negative loop, stack your best memories, then pull in future experiences as if they were already memories.", [10, 1]),
      mc("Why does Tony say the emotional flood works?", ["Every emotion you want from your future you've already had in your past", "It distracts you from problems", "It replaces planning", "It only works with music"], "You already own the emotions you want, and the flood brings them back.", [10, 3], "Every emotion you want from your future you've already had in your past"),
      mc("How is a code of conduct different from a goal?", ["It's the emotional states you commit to being every day, written with “be”", "It's a deadline for personal growth", "It's a list of work rules", "It's a set of daily tasks"], "It describes who you'll be, not what you'll do. Tony's list starts “be fun, be playful, be loving…”", [10, 10], "write the word be in front of each of them"),
      mc("How do you use your code of conduct each day?", ["Ask “have I been this way today?” and do something to be that way if you haven't", "Read it once a month", "Share it with your team", "Use it only after setbacks"], "Tony keeps it next to his driving force and checks it daily.", [10, 8], "have I been this way today"),
      mc("What did Tony borrow from Ben Franklin?", ["Listing virtues and measuring himself on them every day", "A daily writing hour", "A morning routine", "A budget system"], "If you can't measure it, you can't manage it, and that includes how you show up.", [10, 8], "You can't manage what you don't measure"),
      mc("What did the book-signing day at the mall teach Tony?", ["He'd been so busy doing for others he'd stopped being himself, and that's the day he made a code of conduct", "Books don't sell without ads", "Stay home on launch day", "Never trust a promoter"], "He cried after giving a book to a single mother. It was the day he got his life back.", [10, 9], "…I wasn't being"),
      tf("True or false: Tony says feeling good takes care of itself if life is going well.", false, "False. Unless you make feeling good a must, gravity takes over and the default wins.", [10, 6], "unless you make feeling good a must, gravity is automatic"),
      mc("What is the point of the “magic moments” and time in the zone?", ["To pack in important-but-not-urgent moments, because you're a human being and not a human doing", "To reward yourself after work", "To avoid planning", "To impress others"], "Little acts of care, like a card or mentoring a child, are what Tony wants more of in your life.", [10, 5], "you're not a human doing, you're a human being"),
      tf("True or false: Tony says achievement matters more than direction.", false, "False. He says achievement is less important than direction.", [10, 10], "achievement is less important than direction"),
      sc("Your day is going badly. It's raining on your parade.", "What does the code of conduct say you can still control?", ["The states you choose to be in", "The weather", "Other people's reactions", "The outcome of every task"], "Tony calls his code of conduct a set of states he'll demand of himself every day, even in a bad one.", [10, 8]),
      open("In your own words: draft four to six “be” states for your own code of conduct and say why they matter to you.", "Examples might be be playful, be grateful, be focused, be loving, be strong. They should be emotional states you'd demand of yourself anywhere, not tasks. Keep the list short enough to check every day.", [10, 10]),
    ],
  },
];

const KEY = "toyl-quiz-v1";
function readStore(): { prog: Prog; ok: boolean } {
  try {
    const raw = localStorage.getItem(KEY);
    localStorage.setItem(KEY + "-t", "1");
    localStorage.removeItem(KEY + "-t");
    const parsed = raw ? JSON.parse(raw) : {};
    return { prog: typeof parsed === "object" && parsed ? (parsed as Prog) : {}, ok: true };
  } catch (e) {
    return { prog: {}, ok: false };
  }
}
function writeStore(p: Prog): boolean {
  try {
    localStorage.setItem(KEY, JSON.stringify(p));
    return true;
  } catch (e) {
    return false;
  }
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
  return "Day " + s[0] + " · " + TR[s[0] - 1][s[1] - 1];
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
function makeInst(q: Q): Inst {
  if (q.k === "mc" || q.k === "sc") return { q, ord: shuffle(q.o.map((_, i) => i)) };
  if (q.k === "tf") return { q, ord: [0, 1] };
  if (q.k === "ord") return { q, ord: shuffle(q.items.map((_, i) => i)) };
  if (q.k === "sort") return { q, ord: shuffle(q.items.map((_, i) => i)) };
  return { q, ord: [] };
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
  const [store] = useState(readStore);
  const [prog, setProg] = useState<Prog>(store.prog);
  const [persist, setPersist] = useState<boolean>(store.ok);
  const [view, setView] = useState<"home" | "quiz" | "done">("home");
  const [run, setRun] = useState<Run | null>(null);
  const [fin, setFin] = useState<boolean | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [placed, setPlaced] = useState<number[]>([]);
  const [assign, setAssign] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<boolean>(false);

  const resetQ = () => {
    setFin(null);
    setPick(null);
    setPlaced([]);
    setAssign([]);
    setRevealed(false);
  };

  const doneDays = DAYS.filter((d) => (prog[String(d.n)]?.attempts ?? 0) > 0);

  const start = (mode: "day" | "mix", day: number, shuffled: boolean) => {
    let qs: Q[] = [];
    if (mode === "day") {
      qs = DAYS[day - 1].qs.slice();
      if (shuffled) qs = shuffle(qs);
    } else {
      const pools = doneDays.map((d) => shuffle(d.qs));
      let r = 0;
      while (qs.length < 12 && pools.some((p) => p.length > r)) {
        for (const p of pools) {
          if (p.length > r && qs.length < 12) qs.push(p[r]);
        }
        r++;
      }
      qs = shuffle(qs);
    }
    setRun({ mode, day, items: qs.map(makeInst), i: 0, res: [] });
    resetQ();
    setView("quiz");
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
    const score = run.res.filter((x) => x).length;
    const pct = Math.round((100 * score) / run.items.length);
    const key = run.mode === "day" ? String(run.day) : "mix";
    const old = prog[key];
    const np: Prog = { ...prog, [key]: { best: Math.max(old ? old.best : 0, pct), attempts: (old ? old.attempts : 0) + 1, last: pct } };
    setProg(np);
    setPersist(writeStore(np));
    setView("done");
  };

  const home = () => {
    setView("home");
    setRun(null);
    resetQ();
  };

  const cur = run ? run.items[run.i] : null;
  const q = cur ? cur.q : null;
  const total = run ? run.items.length : 0;
  const score = run ? run.res.filter((x) => x).length : 0;
  const pct = total ? Math.round((100 * score) / total) : 0;
  const heading = run ? (run.mode === "day" ? "Day " + run.day + " · " + DAYS[run.day - 1].title : "Mixed review") : "";

  const missed: Inst[] = run ? run.items.filter((_, i) => run.res[i] === false) : [];

  const sortReady = q && q.k === "sort" && cur ? cur.ord.every((_, di) => assign[di] !== undefined && assign[di] !== "") : false;

  return (
    <Page title="TOYL Day Quiz" summary="Finish a day of the Time of Your Life main course, pick it below, and test what stuck. Every question comes from that day's tracks, and every answer names its source." width="column">
      {view === "home" && (
        <Section heading="Pick the day you just finished" caption={doneDays.length + " of 10 days taken"}>
          <div>
            {DAYS.map((d) => {
              const p = prog[String(d.n)];
              return (
                <div key={d.n} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, padding: "16px 0", borderTop: "1px solid " + t.border.subtle }}>
                  <div style={{ minWidth: 0 }}>
                    <Eyebrow>{"Day " + d.n + " · " + d.qs.length + " questions"}</Eyebrow>
                    <div style={{ ...t.font.body1, fontFamily: t.font.family, fontWeight: t.weight.semibold, color: t.text.primary, marginTop: 4 }}>{d.title}</div>
                    {p && <div style={{ ...t.font.subtext, fontFamily: t.font.family, color: t.text.secondary, marginTop: 4 }}>{"Best " + p.best + "% · last " + p.last + "% · " + p.attempts + (p.attempts === 1 ? " attempt" : " attempts")}</div>}
                  </div>
                  <Button label={p ? "Retake" : "Start"} variant={p ? "quiet" : "primary"} onClick={() => start("day", d.n, !!p)} />
                </div>
              );
            })}
          </div>
        </Section>
      )}

      {view === "home" && doneDays.length > 0 && (
        <Section heading="Mixed review" caption="Twelve questions drawn evenly from every day you've taken so far.">
          <Button label="Start mixed review" onClick={() => start("mix", 0, true)} />
        </Section>
      )}

      {view === "home" && !persist && (
        <Callout tone="info" lead="Scores aren't being saved">
          This window blocks local storage, so progress only lasts until you close the Page.
        </Callout>
      )}

      {view === "quiz" && run && q && cur && (
        <Section>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
            <Eyebrow>{heading}</Eyebrow>
            <Button label="All days" variant="quiet" onClick={home} />
          </div>
          <div style={{ height: 3, background: t.border.subtle, borderRadius: 2, margin: "12px 0 24px" }}>
            <div style={{ height: 3, width: Math.round((100 * run.i) / total) + "%", background: t.text.primary, borderRadius: 2 }} />
          </div>
          <Eyebrow>{"Question " + (run.i + 1) + " of " + total + " · " + typeLabel(q)}</Eyebrow>
          {(q.k === "sc") && q.ctx && (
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
        <Section heading={heading}>
          <Text>
            {pct >= 90 ? "A strong run. Retake it shuffled in a few days to keep it fresh." : pct >= 70 ? "Good grasp. A few ideas are worth another pass." : "Worth another listen to the tracks below, then retake it."}
          </Text>
          <Metrics metrics={[
            { value: score + " / " + total, label: "Score", detail: pct + "%" },
            { value: (prog[run.mode === "day" ? String(run.day) : "mix"]?.best ?? pct) + "%", label: "Best so far" },
          ]} />
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <Button label={run.mode === "day" ? "Retake, shuffled" : "New mixed set"} onClick={() => start(run.mode, run.day, true)} />
            <Button label="All days" variant="quiet" onClick={home} />
          </div>
        </Section>
      )}

      {view === "done" && run && missed.length > 0 && (
        <Section heading="Worth another listen" caption="Tracks to replay, in the order you missed them.">
          <Rows rows={missed.map((m) => ({ title: m.q.q, detail: answerText(m.q), meta: srcLabel(m.q.s) }))} />
        </Section>
      )}

      {view === "done" && !persist && (
        <Callout tone="info" lead="Scores aren't being saved">
          This window blocks local storage, so progress only lasts until you close the Page.
        </Callout>
      )}
    </Page>
  );
}
