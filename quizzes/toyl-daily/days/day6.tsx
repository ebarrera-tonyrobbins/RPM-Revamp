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

const DAY = 6;
const TITLE = "The 5 Master Steps of RPM\u2122 Planning";
const TRK: string[] = ["5 Steps to an Outstanding Day", "Step 1: Capture, Step 2: Create Your RPM Plan", "Step 3: Commit", "Step 4: Schedule, Step 5: Complete, Measure, Celebrate!", "Example: A Soccer Mom Uses RPM", "The Soccer Mom Schedules Her Time", "5 Quick Tips to Enhance Your RPM Plan", "The Soccer Mom Creates New Results", "The Soccer Mom Utilizes Block Time", "This Will All Be Second Nature Soon", "Your Assignment: Plan Your Day"];
const RAWQ: Q[] = [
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
      mc("What do the five master steps give you, according to Tony?", ["A simple, consistent system that guarantees nothing drops out", "A faster calendar", "A longer to-do list", "A way to avoid planning"], "He says most people fail to plan because they have no system that is simple and consistent.", [6, 1]),
      ord("From the big picture to the day: put Tony's planning flow in order.", ["Categories, visions and purpose", "Yearly outcomes", "This month's outcomes", "This week's outcomes", "Today's outcomes"], "The same five steps work for a day, week, month or project, but you start upstream and pick the outcomes, then what to do each day follows.", [6, 1]),
      mc("What is Step 1, Capture?", ["Get everything out of your head: things to do, remember, call, or achieve", "Choose your top three results", "Block time", "Delete your to-do list"], "Planning in your head goes in circles. Dumping it onto the page makes the next steps possible.", [6, 2]),
      mc("In Tony's dots picture, what does Step 2 do with, say, 75 dots?", ["Circles related dots into a few targets, like four results", "Deletes dots", "Ranks all 75", "Schedules each dot"], "Instead of trying to hit every dot, you aim at the results. Even if you don't finish all the actions, you still get the most important result.", [6, 2]),
      mc("What is an RPM Block?", ["A mini RPM plan: a result, a purpose and an action plan", "A block of calendar time", "A list of actions", "A project"], "An RPM plan is a series of blocks, and a day might have five or six.", [6, 2], "An RPM block is like a mini RPM plan."),
      mc("Why book a block of time for a result?", ["Without it, something else will show up and interrupt you and you'll forget what you were doing", "It saves paper", "So others can see your calendar", "To fill the day"], "When interrupted, you can say you're committed to that time, or return and know exactly what you were doing.", [6, 3]),
      mc("What does Tony suggest doing with your journal of magic moments?", ["Keep a journal of a few magic moments or achievements each day, and take the list to your boss", "Keep it secret", "Rewrite it each night", "Compare it with your goals"], "Two or three achievements a day adds up over a week, and over a year it is hundreds. Celebrating keeps you building on success, not failure.", [6, 4]),
      mc("What does Tony say when you start to feel stressed?", ["“Time for the five steps”: what's the most important result for my family or my day?", "Take a break", "Make a longer list", "Ask for help"], "It's the cue to go back to results.", [6, 4]),
      mc("How did Tony reduce the soccer mom's list?", ["He grouped her many actions into two or three results, such as kids and household", "He cut the list in half", "He told her to hire help", "He moved items to next week"], "Instead of 11 things to do, a couple of results. It's amazing how we always think there's more.", [6, 5]),
      mc("According to Tony, why does attaching a result to your identity matter?", ["It gives you major drive, because it's who you are", "It looks better on paper", "It saves time", "It makes goals easier"], "The soccer mom's purpose was connected to her role, like super mom.", [6, 5], "if you can attach the results you have in your life to your identity"),
      mc("What do you mark with an asterisk when building a block?", ["The musts: the actions that, if time gets squeezed, still get you the result", "Everything urgent", "Actions for others", "Actions you dislike"], "It doesn't mean you won't do the rest. It means if pushed, you know what to do.", [6, 6]),
      mc("What does Tony say about estimating how long actions take?", ["Don't say you don't know; estimate, perhaps slightly high", "Skip durations", "Use only exact times", "Ask others"], "If you tell yourself you don't know, you frustrate yourself. You know, so estimate.", [6, 6], "Don't say you don't know"),
      mc("Why is it helpful to write the total time and the must time on a block, for example 4h35 and 1h30?", ["If you're stressed or short on time, you know the result is still possible in the must time", "It makes the block look neater", "It sets the deadline", "It tells others how busy you are"], "In her environment block it was four hours 35 minutes total and 1h30 must. That still gets the outcome.", [6, 6]),
      mc("In the soccer mom's block, why did leveraging the kids help twice?", ["It saved her time and also taught them responsibility and values", "It sped up cooking", "It made the house larger", "It hid her own work"], "Leverage meant the kids helped fold clothes, vacuum and do dishes. It served her first result, about their values.", [6, 6], "You just saved yourself two hours"),
      ord("Put the “5 quick tips” of an RPM block in the order Tony adds them.", ["Priority (and the musts)", "Duration", "Leverage", "Box the block", "Circle the result"], "Priority is the order, with an asterisk on the musts. Then estimate durations, look for leverage, put a box around the block and circle the result as the target. Skip a line before the next block.", [6, 7]),
      mc("Why does Tony box each block and skip a line?", ["So each block stands alone and your mind isn't overwhelmed by a wall of items", "To save paper", "It's a tradition", "To mark finished items"], "She has 25 action items that become four visible result commitments.", [6, 7]),
      mc("In the soccer mom's day, what did Tony ask after her capture list was done?", ["What else is important that isn't on the list or getting your focus?", "What did she forget?", "Who can help?", "When will she finish?"], "That led to results for her marriage and for herself. Neither was on her to-do list.", [6, 8]),
      mc("Why did Tony have her write “soulmate” and not “husband”?", ["Words that move you emotionally change what you do", "It's more formal", "It saves time", "It sounds neutral"], "He ties this back to the power of language.", [6, 8]),
      mc("The soccer mom put her kids first, then reconsidered. What did she realise?", ["Her own care came first or she'd have nothing to give; blocks are ordered by importance", "Her kids didn't matter", "Order doesn't matter", "She needs a bigger list"], "She ended with self first, husband second, kids third, and environment fourth. You can't give from empty.", [6, 8]),
      sc("It's evening and one block of your day (calling the bank) was only partly done.", "In Step 5, what does Tony do with unfinished but still important things?", ["Mark it, then transfer it to another day's capture list", "Ignore it", "Make a new list", "Delete it"], "Put a check for partial progress, an arrow for carry-over. If it no longer matters, you scribble it out. At the end everything is accounted for.", [6, 9]),
      sort("Block time or schedule?", ["Block time", "Schedule"], [{ t: "Work on my physical-body result for two hours sometime in the morning", c: 0 }, { t: "Pick up my daughter from flute at 5:00", c: 1 }, { t: "Result block for time with myself, 10 to 12", c: 0 }, { t: "Call with a client at 3:15", c: 1 }], "Scheduled items depend on others and don't move without negotiating. Block time is time you set for yourself.", [6, 9]),
      mc("What happens to a block you couldn't touch on a given day?", ["Put a big arrow through it and move it to another day, where you can copy the block", "Delete it", "Rewrite it", "Leave it"], "You've already built the block, so you can just copy it.", [6, 9]),
      mc("Why does Tony say RPM can seem harder than it is?", ["It takes ten times longer to explain than to do", "It's meant to be difficult", "It needs software", "It only works for experts"], "Like learning a stick shift. In 30 seconds he lists: capture, create blocks, commit, schedule, do and check, celebrate.", [6, 10]),
      mc("What does Tony tell you about your to-do planner at the end of Day 6?", ["Get rid of it and develop a system of thinking and organising", "Keep both", "Make it longer", "Buy a better one"], "A to-do planner isn't enough. The more you use the system the better you get.", [6, 10]),
      mc("When you plan your day, what happens to a long list of 15–30 items?", ["It turns into about four or five outcomes", "It stays the same", "It gets shorter by half", "It's split into days"], "You don't want to manage at the level of action items. It will make you crazy.", [6, 11]),
      mc("What's the “secret” about scheduling that Tony shares?", ["Imagine all the day's results done so you get the reward up front", "Schedule the hardest thing first", "Never schedule meetings", "Keep a buffer"], "Like the finger-turn exercise: picturing the result carries you further.", [6, 11]),
      mc("In Step 5, what do you measure?", ["Whether you got the result, not just whether you did the actions", "Hours worked", "Items crossed off", "Time saved"], "“Did I get the result I was after?” If not, handle it first tomorrow.", [6, 11], "did I get the result I was after"),
      mc("You're working a block and your calls go unanswered. What does Tony say?", ["Replace that time with another block on the fly; scheduled items don't move", "Give up on the result", "Wait", "Reschedule the meeting"], "Block time is flexible. Scheduled items are fixed.", [6, 11]),
    mc("Why does Tony say he starts planning at the weekly level, and even upstream of the week?", ["Starting with the outcomes you want this week makes it obvious what to work on each day, and your life plan sits upstream of that", "Weeks are easier", "Days don't matter", "Others plan that way"], "He uses a day to teach the five steps to keep it simple.", [6, 1], "if you start upstream and you say, what are the outcomes"),
    mc("According to Tony, why do most people fail to plan?", ["They lack a simple, consistent system that guarantees they don't drop things", "They lack time", "They lack motivation", "They lack goals"], "With a clear plan you get flexibility when interrupted, and the most important things get your time.", [6, 1], "most people fail to plan simply because they don't have a system for planning that's absolutely simple and consistent"),
    mc("What do you use to decide what to do this week, according to Tony?", ["Your categories, visions, purposes, yearly and quarterly outcomes, which then guide monthly, weekly and daily outcomes", "Your email", "Your calendar", "Your boss's list"], "That's why the life plan comes first.", [6, 1]),
    mc("Where is planning happening when you're not writing it down, and what's the problem with that?", ["In your head, where you go round in circles, repeating the same things in an endless loop", "On the phone", "In a meeting", "In a planner"], "Tony says that makes you nuts because things have no sequence and you feel incomplete.", [6, 2], "in our head is we tend to go round and round in circles"),
    mc("What does “capture” mean in Step 1?", ["Brain dump anything you have to do, remember, call or achieve onto paper so you can chunk and organize it", "Record a call", "Take a photo", "Write goals"], "On paper we can organize it so we're not overwhelmed.", [6, 2], "It's brain dumping"),
    mc("In Tony's dots picture, how do you go from 75 dots to a manageable plan?", ["Circle groups of related dots to make about four targets, which become the results for the day", "Cross out dots", "Number the dots", "Do them in order"], "Even if you don't finish every dot, you'll get the most important result.", [6, 2], "now you got four targets, four results you want for the day"),
    mc("In Step 2, what might you find that isn't on your to-do list?", ["Results or outcomes you want for the day that aren't on the list, but matter more", "Nothing", "Old tasks", "Other people's tasks"], "If you only fill your day from the to-do list you may miss the more important thing unless you first ask the question.", [6, 2]),
    mc("Why does each RPM block include its purpose, according to Tony?", ["So that when you come back later, it brings back the emotion you had when you planned, in case you forget", "It looks tidy", "It's for others to read", "It's required by the planner"], "A plan with a zillion to-dos can feel overwhelming a week later. The block triggers the result, the why and the next action.", [6, 2], "This will bring the emotion back"),
    mc("According to Tony, where is the real power of a Rapid Planning Method?", ["In using the plan after it's made: quickly seeing what matters, getting the emotion back and knowing what to do", "In making the plan quickly", "In writing neatly", "In sharing it"], "You instantly look at the result, remember why, and see what action to take.", [6, 2], "what makes it really powerful is your ability to use it after it's done"),
    mc("In Step 3, what do you commit to?", ["The results, by committing time to focus on them, not to the action items", "Every action item", "A deadline for each task", "Your boss"], "Without a specific time something else will show up and interrupt, and you'll forget what you were working on.", [6, 3], "You don't commit to action items"),
    mc("According to Tony, what happens to a result you've planned but not committed time for?", ["Something else shows up and you forget what you were working on", "It gets done by itself", "It gets easier", "It disappears"], "Dream it, envision it, plan it and it's possible. Commit and schedule it and it becomes real.", [6, 3]),
    mc("According to Tony, what's the difference between block time and a scheduled item?", ["Block time is a time you commit to a result and can flex within. A schedule is a fixed time with others, like a 4 o'clock meeting", "They're identical", "Block time is for meetings", "A schedule can always be moved"], "Block time is scheduling with yourself.", [6, 3]),
    mc("According to Tony, what's true of a scheduled item in Step 4?", ["It's locked into an exact spot, and can't move unless you negotiate with the other person", "It can move freely", "It's optional", "It's only for emails"], "He warns that most people are less committed to their own block time than to other people's schedule, so do both.", [6, 4], "most people are not as committed to your own block time"),
    mc("What does Step 5 ask you to do beyond completing the work?", ["Measure it, such as crossing things off, and celebrate", "Plan the next day", "Send a report", "Delegate it"], "Measuring stops you dropping things out. You can carry over some items to another day or week.", [6, 4]),
    mc("Tony says keeping a journal of two or three daily achievements adds up to how many in a year?", ["Over 700", "About 50", "About 100", "About 365"], "He suggests using the list to talk to your boss, or give yourself a raise. It's easy to build on success but hard on failure and frustration.", [6, 4], "you'd have over 700 accomplishments"),
    mc("Why does Tony say writing the capture list on paper helps a stressed person, as in the soccer mom story?", ["Writing slows the tempo, while looping in your head is fast and stressful", "It makes the list shorter", "It makes tasks go away", "It's required for step 2"], "She listed eight items quickly. Tony says there's always a feeling there's more, but it's the same things repeating.", [6, 5], "Just the tempo slows when you write things down"),
    mc("According to Tony, what did the soccer mom's capture list of eight action items have, in terms of results?", ["Only one result she was after, and she'd be fine even if she didn't do all eight", "Eight results", "No results", "Three results"], "He groups the kid-related items into one block and the household items into another.", [6, 5]),
    mc("What did the soccer mom decide was her result for the day?", ["Connect with her kids at the deepest level, have fun with them, and affect their values", "Finish the chores", "Clean the house", "Make dinner"], "Tony says the same driving tasks become a different conversation when your mind is on that result.", [6, 5], "connect with your kids at the deepest level, you have fun with them, and really affect their values"),
    mc("What was the soccer mom's purpose, and how did Tony link it to her identity?", ["“That's what I was made for,” and she saw herself as a super mom, which gave her major drive", "To avoid guilt", "To please her husband", "To be efficient"], "Tony says if you attach results to your identity, you get major drive.", [6, 5], "I'm made to be a mom"),
    mc("What action did the soccer mom come up with to affect her kids' values without extra time?", ["Brainstorm stories and topics to talk about in the car, which is net time", "Schedule a lecture", "Buy books", "Hire a tutor"], "Tony says brainstorming is itself an action item. She had said she never had time to do it.", [6, 5]),
    mc("What did Tony notice was missing from the soccer mom's capture list?", ["Taking care of herself", "Her husband's list", "Her exercise", "Her friends"], "Without caring for yourself you feel frustrated and resentful. She also added a minute or two to pray for guidance.", [6, 5], "You don't have anything on taking care of yourself on this to-do list"),
    mc("According to Tony, why does a result like “connect with my kids” become a ready-made drawer?", ["It will recur most days, so you only change the purpose and actions rather than starting from scratch", "It's a legal duty", "It's easy to forget", "It's the planner's rule"], "She already has an organizing principle to put action items into when she needs them.", [6, 5]),
    mc("How did the soccer mom turn making breakfast into something that served her result?", ["She would have fun and teach her daughter to make pancakes, linking it to responsibility and independence", "She skipped breakfast", "She let someone else do it", "She did it faster"], "Tony says she was achieving her real outcomes instead of just making breakfast every day.", [6, 5], "I'm going to make breakfast and have fun while we're doing it"),
    mc("According to Tony, how is traditional planning different from this process?", ["Traditional planning is “anal” stuff, while this is emotional: finding what you want for your life and making it happen", "It's faster", "It's more detailed", "It's more rigid"], "Suddenly people want to plan, because they get excited about the result.", [6, 5], "traditional planning is anal stuff"),
    mc("Even if someone else dresses the kids or picks up the daughter, why is the day still a success for the soccer mom?", ["She can still connect, have fun and affect their values, which is the result she's after", "The tasks are what matter", "The kids don't need her", "The plan is flexible only in theory"], "She isn't tied to a rigid schedule that causes stress and leaves no life.", [6, 5]),
    mc("After the kid-related items became one RPM block, how many items were left from the capture list of eight?", ["Four: pay the bills, prepare dinner, do the laundry, grocery shopping", "Eight", "None", "Two"], "Tony asked what result they all relate to, and she came up with creating a great environment for her family.", [6, 5]),
    mc("What did the soccer mom's second result become after rewriting it a few times?", ["Create and maintain an environment that supports me and my family and feeling totally nurtured", "Keep the house clean", "Finish the chores", "Cook dinner"], "Tony says it's worth practicing rewriting results: it may take longer at first but you move faster and get better results.", [6, 5], "create and maintain an environment that supports me and my family and feeling totally nurtured"),
    mc("What role did the soccer mom give herself for the household block?", ["Queen of the kingdom, the house master", "Cleaner", "Chef", "Manager"], "Her purpose included “clutter makes me crazy and order makes me happy.”", [6, 5], "I'm the queen of the kingdom"),
    mc("By the end of the capture example, how did Tony describe the change in the soccer mom's list?", ["From 16 action items to two results", "From two results to 16 items", "From 8 results to 4 items", "No change"], "No wonder she was stressed before, with 16 action items.", [6, 5], "She had 16 action items"),
    mc("In Step 2's refinement, what do PRI, DUR and LEV stand for?", ["Priority, duration, leverage", "Purpose, result, list", "Plan, review, learn", "Person, role, impact"], "Tony adds them to the three RPM questions to build the block completely.", [6, 6], "PRI, which stands for priority"),
    mc("According to Tony, why do you identify the must actions in a block?", ["Because 20% of what you do gives 80% of the results, so if things get pushed you know what must happen", "To avoid doing the others", "To make the list longer", "To tell others"], "He marked grocery shopping and making dinner with an asterisk.", [6, 6], "20% of things you do will give you 80% of the reward you want in life"),
    mc("What does Tony say when someone says they don't know how long a task takes?", ["“Sure you do. Don't say you don't know, estimate”, because saying that frustrates you", "Skip the duration", "Ask someone else", "Use the longest time"], "The soccer mom estimated 45 minutes of shopping, an hour of laundry, and so on.", [6, 6], "Don't say you don't know"),
    mc("Why does Tony say to estimate slightly more time but not a lot?", ["Slightly more covers things like travel, but too much will stress you", "Time isn't important", "More is always better", "To impress others"], "He totals the time, draws a slash and writes the must time (MT), circled.", [6, 7], "It's useful to estimate slightly more time than you think"),
    mc("How did Tony describe the soccer mom's day on paper after the blocks were built?", ["Four result commitments instead of about 25 action items", "One block", "Eight blocks", "A single list"], "Seeing four blocks makes it easy to see what she's trying to accomplish.", [6, 7], "she has 25 action items"),
    mc("Why does Tony circle the result in each block?", ["It's the target, so your eye goes right to it when you look at the page", "It marks done items", "To hide it", "It's a rule for software"], "It's a simple visual aid that they found very helpful.", [6, 7], "So it's like the target"),
    mc("After the capture list was fully crossed off, what new action did the soccer mom add to her kids block, and how did she mark it?", ["She'd meet with the kids to organize chores and show them how to earn money, and marked it as a must", "Take them to the zoo, as a should", "Hire a nanny, as a must", "Skip school, as a should"], "It wasn't on her list at all, but it got her closer to affecting their values.", [6, 7], "organize some chores and show them how they can earn money"),
    mc("What were the total and must times of the soccer mom's kids block?", ["Two hours two minutes in total, an hour two minutes for the musts", "Four hours, one hour", "30 minutes, 10 minutes", "Three hours, two hours"], "Tony notes that at worst she has six and a half hours of work, leaving about four hours for herself.", [6, 7], "The whole RPON block was two hours and two minutes"),
    mc("What did Tony ask after the capture list was done, to find what was missing?", ["What else is important that isn't on the list and isn't getting your focus", "What's overdue", "What's easy", "What do others want"], "It led her to the third result, her husband.", [6, 8]),
    mc("What was the soccer mom's third result in her day?", ["Connect with her soulmate, John, and find specific ways to make him feel special", "Plan a vacation", "Organise the garage", "Call friends"], "Her purposes included unconditional love, keeping the marriage passionate and a sense of surprise.", [6, 8], "I'm going to connect with my soulmate"),
    mc("Which actions did the soccer mom choose as the musts for the husband block?", ["Stop and think about how much he means to her, and tell him why she loves him. The bubble bath and note weren't musts", "The bubble bath and note", "Buy a gift", "Cook dinner"], "The block took an hour and 25 minutes in total, but only about 15 minutes for the musts.", [6, 8], "I got to really stop and think how much he means to me"),
    mc("What was the soccer mom's fourth result, and how long were the totals for it?", ["Give to herself and connect with her creator, about two hours total and 45 minutes for the musts", "Exercise, one hour", "Shopping, three hours", "Volunteer, four hours"], "Her musts were praying for guidance and reading for 30 minutes. A massage, a hospice visit and enlisting the kids were optional.", [6, 8], "to connect with my creator at the deepest level"),
    mc("Why did Tony ask the soccer mom to put herself in first place among the blocks?", ["Unless she gives to herself first she has nothing to give others, so self-care became block one", "She asked for it", "It's the shortest", "It's the cheapest"], "The order she ended with: herself, husband, kids, environment.", [6, 8], "I'm nothing to give to others"),
    mc("According to Tony, what's the total time of her day if she did absolutely everything versus only the musts?", ["About 10 hours versus about 3 to 4 hours", "2 hours versus 1", "16 hours versus 10", "6 hours versus 5"], "She had been working 16-hour days and feeling burnt out. Her musts were an hour with the kids, an hour and a half on the home, 45 minutes for herself and 15 for her husband.", [6, 8], "That's a total of 10 hours"),
    mc("What does Tony say about the first time you do this, and then later?", ["Once you've done it a few times it's like establishing drawers, so anything that comes up goes into one, and you see how long things really take", "It's hardest at the end", "It never gets easier", "You'll need a coach"], "He says there are a couple more steps, and that the next step is the hardest.", [6, 8], "it's like establishing your drawers"),
    mc("When blocking time in Step 3, what unusual thing does Tony have the soccer mom block first, and why?", ["Sleep, so she knows when it is", "Lunch", "Exercise", "Meetings"], "He says to block out things you don't normally block, like sleep.", [6, 9], "Let's block out some things you don't normally block out. Like sleep"),
    mc("How does the soccer mom mark a block on her calendar so she doesn't have to rewrite it?", ["With a bracket and R1, R2 and so on, the result number", "With a colour", "With a sticker", "With a long description"], "Looking at the schedule, she then checks the plan to see all she meant to do in that block.", [6, 9], "R2, which means result number two"),
    mc("In the soccer mom's day, which things were scheduled in Step 4 rather than blocked?", ["Kids up for breakfast at 7, driving to school at 8:30, soccer pickup at 3, flute pickup at 5", "Prayer", "Reading", "Laundry"], "Tony says those things are scheduled because they don't move.", [6, 9], "those things are scheduled because they don't move"),
    mc("In Step 5, what does Tony say to do with an action you partly did, such as paying the bills?", ["Put a check mark, and if it's still needed, carry it over to another day's capture list", "Delete it", "Ignore it", "Mark it done"], "Anything not done that still needs doing should be transferred to another day's or the week's capture list. A drawn arrow shows it was carried over, and a scribble shows it no longer matters.", [6, 9], "she puts a check"),
    mc("At the end of the day, what should be true of every item on the plan?", ["Everything is accounted for: done, dropped as irrelevant, or carried over", "Everything is completed", "Everything is rewritten", "Everything is delegated"], "Tony says anything planned for the day that's still important should still get done.", [6, 9]),
    mc("What did the soccer mom write in her celebration, and why does it matter?", ["Magic moments, like laughing with her son and connecting with her daughter, so the week isn't a blur", "A new to-do list", "A complaint list", "A list of bills"], "Two or three entries take a couple of minutes, and you realise what a fulfilling week you had.", [6, 9], "Everything won't be a blur"),
    mc("According to Tony, how long does the whole planning process really take once you know it?", ["About 10 to 15 minutes for him, and it takes ten times longer to explain than do", "Two hours", "A full day", "An hour"], "He says in the beginning, like driving a stick shift, it feels complex but is really simple.", [6, 10], "It takes 10 times longer to explain it than it does to do it"),
    mc("Why does Tony say planning gets faster as you practise?", ["There aren't that many outcomes: the categories of your life recur, and you only change the purpose and some action items", "You skip steps", "You use software", "You plan less"], "Certain results, like progress on his physical body, show up every day.", [6, 11], "there aren't that many results you're going after"),
    mc("Why does Tony say not to manage your day at the level of action items?", ["It'll make you crazy. 15 to 30 items usually become four or five outcomes that are far easier to manage", "Items are unimportant", "Actions can't be tracked", "It's too slow"], "In Step 2, ask the three questions, then add priority and the musts.", [6, 11], "you don't want to manage things at the level of action items"),
    mc("In Step 3 of the summary, what do you commit?", ["Block time for each RPM block, and which actions are your musts", "A deadline for others", "A budget", "A promise to a friend"], "Tony's example: from 6:30 to 7:30 a.m., block one, physical body.", [6, 11]),
    mc("If you block 9 to 10 to make calls and nobody answers, what does Tony say to do?", ["Replace that time with another block on the fly, while scheduled things stay locked", "Wait for them", "Stop work", "Move your schedule"], "Blocks are flexible, schedules are not.", [6, 11], "you're going to have to replace that time with another block"),
    mc("How do you stay on target when you're interrupted a million times, according to Tony?", ["Look back at your RPM plan: with only four outcomes, you see which one's next", "Ignore people", "Start again", "Delegate everything"], "He says that keeps you on target.", [6, 11], "I only have four outcomes"),
    mc("What does Tony ask you to do after you've committed and scheduled, to program your mind?", ["Close your eyes and imagine the day done, with all outcomes achieved, to give yourself the reward up front", "Read the plan again", "Tell a friend", "Make a second plan"], "He links it to the finger-pointing exercise: you go further when you envision it vividly.", [6, 11], "giving yourself the reward up front"),
    mc("In Step 5, what's the question to ask when you measure?", ["Did I get the outcome I was after, not just the action items?", "How many items did I finish?", "How many hours did I work?", "Who helped me?"], "Tony says you can't manage what you don't measure. For results you missed, decide what to do, maybe tomorrow first.", [6, 11], "can't manage what you don't measure"),
    mc("How does Tony suggest celebrating in Step 5?", ["Celebrate who you were today, like a great parent, businessperson or athlete", "Throw a party", "Buy a gift", "Post online"], "He says we can't build on failure, only on success. Being honest and measuring is still a win.", [6, 11], "Whoever you were today, celebrate that"),
    mc("What does Tony say the next day, Session 7, covers?", ["Planning a project, even a mega project, a division or a company", "Daily habits", "Health", "Finance"], "The same five steps apply.", [6, 11]),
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
