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

const DAY = 1;
const TITLE = "An Extraordinary Life: The Power of Focus";
const TRK: string[] = ["Welcome to the Time of Your Life", "The RPM Life Management System", "How to Use This System", "What is Time?", "The Power of Focus", "3 Reactors: Pain, Pleasure, Other People's Demands", "3 Keys to Getting What You Want", "Questions Control Your Focus", "In-Can-tations & In-Can't-ations", "RPM's 3 Questions", "The Difference Between Work & Play", "Exercise: Focus on Results", "Exercise: Ask Yourself Empowering Questions", "Unreasonable People Shape the World", "Your Assignment: Focus Assessment"];
const RAWQ: Q[] = [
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
      mc("Tony says “I want to make some more money” isn't clear enough. What does he ask for instead?", ["A specific result you're committed to", "A bigger number", "A deadline only", "A list of ways to earn it"], "His metaphor: “I want to make some more money. Fine, here's $2.” Vague wants can be met without changing anything, so get specific about the result.", [1, 1], "What specific result are you committed to?"),
      mc("What does Tony say a midlife or identity crisis really is?", ["Realizing you've been living by everyone else's wants but your own", "A sign you've failed at your career", "A lack of discipline", "Getting older"], "People hit a point where they've done everyone else's wants and not theirs, and they don't have a method for getting clear on their own.", [1, 1]),
      mc("What is RPM, in Tony's words?", ["A results-focused, purpose-driven massive action plan: the Rapid Planning Method", "A time-tracking app", "A weekly calendar template", "A goal-setting seminar"], "R is the result, P is the purpose, M is the massive action plan. It's a system of thinking before it's a planner.", [1, 2], "RPM really stands for a results focused, purpose-driven, massive action plan."),
      mc("Why did Tony's earlier time-management systems stop working for him?", ["They all asked the same question, “what do I have to do?”, and he had no plan for managing his life", "They were too complicated", "They didn't include a calendar", "He didn't use them consistently"], "Franklin planners and Daytimers are fine tools, but he says asking “what do I have to do” was a giant mistake.", [1, 2], "I had plans for managing my time, but I had no plan for managing my life."),
      tf("True or false: Tony says a good plan should be fixed so you don't lose focus.", false, "False. If you come up with a perfect plan, it will have to change, so the plan has to be able to change rapidly.", [1, 2], "…your plan has to be able to change rapidly…"),
      ord("Put Tony's ladder from idea to reality in order.", ["If you talk about something, it's a dream", "If you envision it, it gets exciting", "When you plan it, it's possible", "When you schedule it, it's real"], "He repeats this throughout the course. Scheduling is what makes it real.", [1, 2], "If you talk about something, it's a dream."),
      mc("Instead of dozens of random items, what does Tony say you really have to deal with each day?", ["Four or five results you're committed to", "One big goal", "Exactly ten tasks", "Whatever others ask of you"], "Because the same outcomes recur, you know where to look and can organize quickly.", [1, 2]),
      mc("Why do the first four days come before planning your day or week?", ["You need to know what you're planning for before you plan your time", "They're easier", "Planning days is less important", "To build a habit of journaling"], "Days 1–4 build the foundation and life plan. From Day 5 on, the mechanics turn dreams into physical reality.", [1, 3], "…until you know what you're planning for?"),
      mc("What is time, according to Tony?", ["An emotion, a feeling", "A fixed resource to allocate", "The enemy of achievers", "Something you can save"], "Time flies when you're enthralled and drags when you're not. How you feel about the moment is your experience of time.", [1, 4], "…time is emotion…"),
      mc("How does Tony contrast drive with motivation?", ["Drive comes from your own reasons and lasts, while motivation is a momentary feeling like a warm bath", "Motivation is permanent and drive is temporary", "They are the same", "Drive comes from other people pushing you"], "RPM aims to give you a lasting sense of drive so you aren't waiting for someone else to motivate you.", [1, 6], "a lasting sense of drive instead of a momentary feeling of motivation"),
      tf("True or false: with no plan, we tend to think what's urgent must be important.", true, "True. Without a plan, demands are all that's in front of you, so urgent starts to feel important.", [1, 6], "what's urgent is important because we don't have a plan"),
      ord("Put Tony's three keys to getting what you want in order.", ["See it as it really is, not worse than it is", "See it better than it is: your ultimate vision", "Develop a plan to make it the way you now see it"], "Key 3 is introduced at the start of the next track. Tony says “outcome” or “result” is more specific than “what do I want.”", [1, 7]),
      mc("What is a “primary question,” in Tony's sense?", ["A question you ask yourself so often it sets the dominant focus of your life", "The first question on a form", "A question for your boss", "A question about money"], "Examples: “How do I help?” or “What's wrong with me?” His own is “How do I make it better?” Better questions steer focus.", [1, 8]),
      mc("What question did Bill Gates ask that directed his whole company?", ["“How do we become the intelligence that runs all computers?”", "“How do I create great software?”", "“How do I stay in college?”", "“How do I beat my competitors?”"], "He asked it instead of “how do I create great software,” kept his focus on what he wanted and why, and found the path.", [1, 8], "How do we become the intelligence that runs all computers?"),
      mc("Why does Tony ask for a “massive” action plan?", ["So you have more possibilities than you need, then choose the musts", "So it takes more effort", "So it includes everyone", "So it fills the whole day"], "Brainstorm everything, then prioritize. The three or four musts are the ones that will get you the result.", [1, 8], "…if 20 these things don't work, you're still going to achieve it"),
      tf("True or false: Tony says plenty of emotion is enough, even without a clear result.", false, "False. Emotion without a target doesn't work. That's why you know the result first.", [1, 8], "The more emotion you got, the more power you got, but you've got a clear target."),
      mc("What do “the dog bit Johnny” and “Johnny bit the dog” show about RPM's three questions?", ["The same elements in a different order give a different result, so order matters", "Grammar is important in planning", "Short sentences are better", "Questions should be asked out loud"], "Tony says order and sequence are everything: result, purpose, then plan.", [1, 8], "…order and sequence is everything."),
      mc("A strike team's purpose statement had no emotional juice. What did Tony push them to do?", ["Find an emotional reason that really moves them", "Use more formal language", "Shorten it", "Replace it with a mission statement"], "A 50-cent word won't drive anyone. When you find a purpose you're passionate about, it ignites your genius.", [1, 10], "Give me some juice here"),
      mc("Why not write one mission statement and be done?", ["Your purpose is different for each thing you do", "Mission statements are outdated", "They take too long", "Only companies need them"], "Each result needs its own reason, so you set purpose for each one, not once a year.", [1, 10], "your purpose is different for everything"),
      tf("True or false: Tony says 20% of your actions will give you 80% of the results, so you don't need to do the whole to-do list.", true, "True. That's why a massive plan with choices beats a rigid list.", [1, 10], "20% of your actions are going to give you 80% of the results"),
      mc("What did Tony's outcome for creating the program show?", ["An outcome can include how you want to enjoy the process", "Outcomes should be about money", "Products need long plans", "He wanted it done quickly"], "His outcome was to create the product and enjoy creating it, not just produce it.", [1, 11]),
      mc("In the guided exercise, why does Tony have you add the why to your chosen result?", ["A result has little juice unless you know why you want it", "To make the result bigger", "To check if it's realistic", "To list the actions"], "He has you picture the result, step into it and celebrate, then notice it feels better than a to-do list.", [1, 12], "…there's not a whole lot of juice in that unless you know why you want it"),
      mc("Which of these is NOT one of Tony's empowering questions?", ["“What am I afraid of?”", "“What am I happy or excited about?”", "“What am I proud of, or could be?”", "“What am I grateful for?”"], "He also asks who you love and who loves you. These shift focus to what's already good.", [1, 13]),
      mc("According to Tony's friend, gratitude is the ___ to fear.", ["Antidote", "Cause", "Cost", "Mirror"], "He said the secret to wealth and happiness is gratitude, and gratitude is the antidote to fear.", [1, 13], "gratitude is the antidote to fear"),
      mc("What does Tony say actually changes your life?", ["A change in psychology, a system of thinking", "A bigger budget", "A better planner", "More free time"], "A new system of thinking gives you emotion and lots of ways to get things done.", [1, 14], "The way your life changes is a change in psychology"),
      mc("Why does Tony start the assignment by asking what you focus on that doesn't serve you?", ["The first secret to change is awareness", "To make you feel bad", "To list your goals", "To pick a category"], "The color-blue exercise shows how we keep thinking about what we don't want.", [1, 15], "the first secret to creating a change is awareness"),
      mc("How should you split time between the problem and the solution?", ["5% on the problem, 95% on the solution", "50/50", "All on the problem", "95% on the problem"], "Your focus should be on the outcome you're after, not on what you fear.", [1, 15], "5% of your time should be spent on the problem. 95% of your time needs to be focused on the solution"),
      mc("What does Tony say gets you more time?", ["Getting rid of stuff that doesn't have a real purpose", "Waking up earlier", "A longer to-do list", "Working faster"], "Question 2 asks what you do regularly that you don't have to, like things done to look busy or that someone else could do.", [1, 15]),
      mc("Which assignment question does Tony say to answer even if you skip the others?", ["Why must you master RPM life management?", "What result do I want this week?", "What did I do yesterday?", "Who are my customers?"], "It's the one he says matters most. Take three to five minutes on it.", [1, 15]),
    mc("What can Tony say you change “in a heartbeat” by changing what you focus on, how you breathe and how you move?", ["Your biochemistry", "Your past", "Your income", "Other people's opinions"], "Your body isn't separate from you, and it starts with how you focus. Tony believes people aren't just lucky: there's a reason someone is happy or depressed.", [1, 5], "You can change your biochemistry in a heartbeat by changing what you focus on"),
    mc("Guests arrive at Tony's Fiji resort stressed and, a few days later, relaxed and warm. What does Tony say changed?", ["Their focus moved from their to-do lists to the birds, the ocean and what matters, and their feelings and life changed with it", "Their jobs got easier", "They finally had more money", "They slept more"], "A change in focus changes feelings. Tony says you can go from depressed to euphoric in a moment by changing it.", [1, 5]),
    mc("The woman at the spa with a brain tumor stayed joyful. What did she say was the reason?", ["It's all focus: she focuses on living fully each day, not on dying", "She had given up on treatment", "She was very wealthy", "She was in denial"], "She said it's not only how long she lives but how she lives. Tony believes success leaves clues, so he asked her how she did it.", [1, 5], "if I focus on living my life to the absolute fullest, every single day"),
    mc("What does Tony mean when he says “success leaves clues”?", ["When someone is happy despite huge challenges, or depressed despite great opportunity, there's a reason you can learn from", "Successful people are lucky", "Only the wealthy can be happy", "Clues are hidden from most people"], "Tony says he doesn't believe people are lucky. There is a reason behind both outcomes.", [1, 5], "I believe success leaves clues"),
    tf("True or false: Tony says getting more money will end the stress.", false, "False. With more money you then worry about the IRS, lawsuits and whether it's enough. It's a change in focus that matters.", [1, 5], "More money won't do it"),
    tf("True or false: Tony says that whether you're stressed or fulfilled depends mostly on where you put your focus, not just on what results you have.", true, "True. Some people get great results and are still unhappy, and others have little and feel great.", [1, 5]),
    mc("What does Tony say about the price of not consciously directing your focus?", ["Focus goes to one area, such as your job, at the expense of others, such as your body or personal life, and you pay a price", "Nothing, because focus is automatic", "You only lose money", "Others will direct it well"], "He gives examples: all focus going into work at the expense of personal life, or into spirituality while not taking care of your body.", [1, 5]),
    mc("Why does Tony say we live a life of reaction if we don't decide what we want?", ["We live in constant stimulation and react to it instead of consciously designing our life", "We lack willpower", "Our parents decided for us", "We don't have enough time"], "He says to put stakes in the ground and work out exactly what you want and how you want it. It's easier than you can imagine.", [1, 6]),
    mc("Why does Tony warn against going for short-term pleasure when you're stressed?", ["It comes at the expense of long-term joy, happiness and fulfillment", "Pleasure is always destructive", "It costs money", "It takes too long"], "Examples he gives are food, alcohol, a cigarette, the news or a movie. Some are destructive, some neutral, but they aren't fulfilling at the deepest level.", [1, 6], "at the expense of your long-term joy, happiness, fulfillment"),
    mc("Tony used to clean his desk when facing a huge project. What was that an example of?", ["Doing something you're good at to get a quick sense of completion and feel competent", "Good time management", "Planning ahead", "Delegating"], "It falls under the pull of immediate pleasure: a quick win that makes you feel better but doesn't move the real result.", [1, 6]),
    mc("In the race-car story, what's the one skill the instructor says a driver must learn above all?", ["How to come out of a spin", "How to go faster", "How to brake late", "How to pick a sponsor"], "Even if you do everything right, someone else's mistake or hidden oil can spin you. Tony says it's a metaphor for life.", [1, 6], "you must learn how to come out of a spin"),
    mc("In the spin car, what did the instructor say to focus on?", ["Where you want to go, not what you fear hitting", "The wall, so you know where it is", "The steering wheel", "The brake pedal"], "Drivers who lose control in the desert steer into the telephone pole because they look at it.", [1, 6], "Focus on where you want to go when you get caught in the spin"),
    mc("What is “lag time” in Tony's racing metaphor?", ["The time you're doing the right things but haven't done them long enough to see a result", "A delay caused by planning", "Time lost in traffic", "The pause before you start"], "He kept looking the right way and for a while nothing happened, then the wheels caught. Momentum takes time.", [1, 6], "you're doing the right things, but you haven't been doing long enough to get a result"),
    tf("True or false: Tony says that if you look in the right direction and do the right things, you're guaranteed success.", false, "False. It's no guarantee, but if you look at the wall you're guaranteed to hit it. If you focus on what you fear you'll feel it, experience it and drive into it.", [1, 6], "if you look in the right direction, if you do the right things, are you guaranteed success"),
    mc("How does Tony describe most people's lives using the motorcycle image?", ["They ride on the back, whipped around by their demands, fears and what others want", "They ride in front and steer", "They ride alone and enjoy it", "They don't ride at all"], "Someone driving the front is relatively comfortable. The point is to take the controls of your own life.", [1, 6]),
    mc("What does Tony say determines the direction of your life?", ["What you focus on, continually", "Your luck", "Your talent", "Your starting point"], "“What you continually focus on, you will get.”", [1, 6], "what you focus on determines the direction of your life"),
    mc("What was Coach John Wooden great at, according to Tony?", ["The fundamentals: getting people to do what they already knew but weren't doing", "Recruiting the best players", "Inventing new tactics", "Motivational speeches"], "He won 10 of 12 national championships. Tony adds that many times you know what to do but don't do what you know.", [1, 6], "Nobody wants to do what's necessary"),
    mc("What does Tony say about change versus progress?", ["Change is automatic, but progress happens only when you become conscious and decide the direction", "They're the same thing", "Progress is automatic, change is not", "Neither can be controlled"], "Progress means you decide where to put your time, energy and emotion.", [1, 7], "Change is automatic, but progress is not"),
    mc("Why do you need to see things “better than they are” (key 2)?", ["Otherwise you'll have no inspiration and no desire", "To avoid facing reality", "To impress others", "To avoid planning"], "Key 1 is to see it as it really is, not worse. Key 2 is your ultimate vision. Key 3 is the plan.", [1, 7], "otherwise, you'll have no inspiration, no desire"),
    ord("Put Tony's chain in order, from first to last.", ["The questions you ask yourself", "What you focus on", "What you feel (the state you're in)", "What you do"], "Questions control your thinking, thinking directs your focus, focus creates feeling, and the state you're in determines what you do.", [1, 8], "the state you're in determines what you do"),
    mc("What did Bill Gates keep constant and what did he keep changing?", ["He kept his result and his why, and changed his massive action plan when actions didn't work", "He changed his goal each year", "He kept the same actions throughout", "He changed his purpose"], "He kept focusing on what he wanted and why he wanted it. He didn't focus on what he feared.", [1, 8]),
    mc("What does Tony mean by “reasons come first, answers come second”?", ["Why you want something changes how you go about it", "Answers don't matter", "Reasons are easier to write", "You shouldn't plan"], "Purpose has power: the same action done with a different emotional reason gives a different result.", [1, 8], "Reasons come first, answers come second"),
    mc("Tony says he got weak results in math despite being capable. Why?", ["He had a reason why he had to do it, but no why he wanted to", "He disliked the teacher", "He had no time", "He lacked ability"], "It was no purpose, not no ability. “I have to” and “I really want to” create different emotions and different action.", [1, 8], "I had a reason why I had to do this"),
    mc("What do you need beyond a result and a purpose, according to Tony?", ["A map, which is your massive action plan", "More motivation", "A bigger goal", "A coach"], "He suggests a series of maps: for financial goals, relationships and your body. Without a map you won't get there.", [1, 8], "if you don't have a map, you're not going to get there"),
    mc("Tony says your massive action plan is “filtered through” what?", ["The state (emotion) you're in", "Your calendar", "Your budget", "Other people"], "The same actions taken in a frustrated state give a different result than in an excited, anticipating one. That's why you set your purpose in advance.", [1, 8], "your massive action plan is filtered through the state you're in"),
    mc("Why does Tony say planning by to-do list no longer fits our world?", ["Life is far more complex, with more roles, choices and demands, yet we still ask “what should I do?” like people 200 years ago", "Paper is outdated", "To-do lists are too short", "People are lazier"], "He says the fancy computer version is the same question on a different medium. A new way of thinking changes your life, not a planner.", [1, 8], "The worst question you can ask the plan your life is, what should I do"),
    mc("What does Tony say will happen to your productivity if you keep asking the three questions and writing down the answers?", ["It will jump at least 25 to 50%", "Nothing measurable", "It will double exactly", "It will fall at first"], "He calls this conservative. He also says it will make you feel different, because there's no feeling in a to-do list.", [1, 8], "your productivity, your effectiveness will jump 25 to 50% minimum"),
    mc("According to Tony, what does an incantation do when you use it unconsciously?", ["It shuts off your brain and turns you into a to-do list maker", "It energizes you", "It teaches you new skills", "It calms you"], "He says most of us hypnotize ourselves into blindness. You can use it deliberately to condition yourself with emotional intensity.", [1, 9], "shuts off their brain"),
    mc("Why does Tony give a mini lesson on incantations when you're starting RPM?", ["Because it feels challenging at first, like learning to drive a stick shift, and repetition with emotion conditions you", "To teach you magic", "To make you memorize quotes", "To end the session early"], "In time you won't think about it at all, as with driving a manual car.", [1, 9]),
    mc("How does Tony describe RPM in terms of speed?", ["The fastest way to get results by organizing your mind and emotions for peak performance", "A slow, careful system", "A way to do more tasks per hour", "A software package"], "It's three questions: what do you want, why do you want it, how will you achieve it.", [1, 10], "the fastest way to get results by organizing your mind and emotions for peak performance"),
    mc("Why does Tony say most planning is slow?", ["It asks “what do I have to do?” and has no juice or emotion in it, so there's no RPM", "It uses too many pages", "It's too detailed", "It's too flexible"], "He compares it to an engine: raising RPM raises the power. Emotion increases the revolutions inside you.", [1, 10]),
    mc("Which of these does Tony say is a wrong question compared with the RPM questions?", ["“Why am I so overwhelmed?”", "“What do I want?”", "“Why do I want it?”", "“How am I going to make it happen?”"], "Wrong examples he gives: “how come I have to do this?” and “how am I ever going to achieve this?”", [1, 10], "Why am I so overwhelmed"),
    mc("What is Tony's phrase linking passion and genius?", ["Passion is the genesis to genius", "Genius needs patience", "Passion fades", "Genius comes from habits"], "When you find a purpose you're passionate about, you seem to get smarter and ideas flow.", [1, 10], "passion is the genesis to genius"),
    mc("Why does Tony say not to rush from the outcome to your action items?", ["Take time on your purpose, where the passion, power and fuel are", "Actions don't matter", "You should skip the plan", "Purpose is optional"], "That emotional fuel is what gets you to follow through.", [1, 10]),
    mc("What does Tony say success without fulfillment is?", ["Failure", "Still success", "Rare", "Temporary"], "The most successful people, he says, love what they do and don't distinguish work from play.", [1, 11], "success without fulfillment is failure"),
    mc("What does Tony say is the only difference between work and play?", ["The emotion you associate to what you're doing", "The hours worked", "The pay", "The location"], "People often work harder at play than at work.", [1, 11], "the only difference. the emotion that you associate to what you're doing"),
    mc("What does Tony say activity without purpose is a drain on?", ["Your fulfillment, relationships, body, spirit and finances", "Only your time", "Only your energy", "Only your money"], "That's why it's “stupid” to manage your life by to-dos.", [1, 11], "Activity without purpose is a drain to your good fortune"),
    mc("What does Tony say about perfection?", ["It's the lowest standard, because you can't achieve it, so you have no standards. Aim to be outstanding", "It's the highest standard", "It's required for RPM", "It's easy with a planner"], "Outstanding is based on heart, emotion and commitment, and you'll figure out the how.", [1, 11], "perfection is the lowest standard in the world"),
    tf("True or false: Tony says if you don't use the paper planner or do the system perfectly, you can still use it to succeed and be fulfilled.", true, "True. You can still lay out what you want and ask the questions. The tools help but they aren't the point.", [1, 11]),
    mc("Why does Tony have you focus on just one result in the exercise?", ["Power comes when you focus on one thing that matters", "To save time", "It's the only result you can have", "Others are less important"], "He contrasts this with the whole to-do list, which doesn't make you feel vibrant.", [1, 12], "Power comes when you focus on one thing that matters"),
    mc("What happens to how you feel if you make the picture of your result dim, small and far away?", ["It feels worse, and you feel less inspired and less likely to take action", "It feels better", "Nothing changes", "You'll feel calmer"], "Tony says we often make the things we want dim and small, so they don't inspire us.", [1, 12]),
    mc("What does Tony have you do to the picture to make it more compelling?", ["Make it bigger, brighter and closer, in color, and step into it like a movie", "Write it down", "Describe it to a friend", "Make it more realistic"], "Then hear the sounds, say what you'd say and feel it in your body.", [1, 12], "Make it a movie. Bring it closer. Step in the movie"),
    mc("How does focusing on your outcome feel compared with focusing on your to-do list?", ["Better; it's what makes you want to take action", "Worse", "The same", "Boring"], "Tony says the process is called focusing on an outcome.", [1, 12], "This is called focusing on an outcome"),
    mc("If your brain answers “nothing” to “What are you excited about?”, what does Tony do?", ["Ask a new question: what could I be happy about if I really wanted to be?", "Skip the question", "Wait for a better mood", "Ask someone else"], "Don't look for the perfect thing. One thing is enough.", [1, 13], "What could I be happy about if I really wanted to be happy"),
    mc("What does Tony say you can and can't build on?", ["You can't build on failure. You can only build on success", "You can build on both", "You can build only on failure", "Neither"], "That's why he has you focus on things you're proud of, even small ones.", [1, 13], "You can't build on failure. You can only build on success"),
    mc("Why did the astronauts, and Tony's client who made half a billion in a day, get depressed afterward?", ["They had nothing to look forward to or focus on that excited them", "They lost their money", "They were exhausted", "They had too many goals"], "A big achievement without a next direction left them with no sense of direction.", [1, 13]),
    mc("What does Tony say precedes all human progress?", ["A new question", "A new tool", "A new law", "A new leader"], "He says leaders ask new questions: Martin Luther King, JFK. “Want to change your life? Change your questions.”", [1, 13], "all human progress is preceded by a new question"),
    mc("What does Tony mean by being “unreasonable”?", ["Unreasonable in your expectations of yourself and in what you're willing to do, for the greater good", "Being rude to others", "Being stubborn with people", "Ignoring advice"], "He cites Mandela and Mother Teresa. They're not unreasonable to others.", [1, 14], "They're unreasonable in their expectations of themselves"),
    mc("What does the “don't think of the color blue” exercise show?", ["You can't simply not focus on something. You have to focus on what you want instead", "Colors affect mood", "Memory is unreliable", "Visualization is hard"], "That's why you can't just say “I won't focus on what I'm afraid of.”", [1, 15]),
    tf("True or false: Tony expects you to spend five hours on the assignment.", false, "False. He says 10 minutes is enough, and even five. He doesn't expect you to do it perfectly.", [1, 15], "I don't expect you to spend five hours"),
    mc("What is the third assignment question?", ["What's something you really want: a result or outcome to achieve, experience, learn or master", "What did you do yesterday?", "Who's helping you?", "How much time do you have?"], "It can be for this week, this month or the next six months. You'll create a plan for it later.", [1, 15]),
    mc("Why is RPM faster even though it takes longer in the beginning?", ["The different emotions you feel", "It uses fewer steps", "It uses software", "It skips the planning"], "Taking massive action with juice speeds up results, and your joy starts to happen.", [1, 15], "What makes it faster is the different emotions you feel"),
    mc("What does Tony say turns dreams into reality for him?", ["Having a system and using it consistently", "Luck", "Dreaming bigger", "Waiting for inspiration"], "He says dreamers and good feelings are a dime a dozen. What counts is converting them into a plan you act on today.", [1, 15], "Dreamers and good feelings are a dime a dozen"),
    mc("What does Tony say RPM gives you regarding certainty and flexibility?", ["Certainty about where you're going and flexibility to change midstream", "Rigid rules", "Certainty only", "Flexibility only"], "He says “we're not looking for more rigidity.” It gives you your life back, not just getting things done but the right things.", [1, 15], "flexibility to change midstream"),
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
