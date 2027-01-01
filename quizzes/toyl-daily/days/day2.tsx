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

const DAY = 2;
const TITLE = "Time Targets: The Secret to Fulfillment";
const TRK: string[] = ["Destroy Your Stress & Tap into the Power of Fulfillment", "The Power of the Zone", "Urgency: The Source of Stress", "The Time Target Symbol", "The Dimension of Distraction & Delusion", "The Dimension of Demand", "Hit the Bulls-Eye: Get in the Zone!", "Exercise: Do a Time Accounting", "The Trap of Unnecessary Urgency", "The Power of Leverage", "What Was Urgent & Important In Your Week?", "Pathways to Power", "When Are You in the Zone?", "Set Time Targets: Spend Time Where It Matters", "The Secret to Fulfillment", "The Control Model", "Your Assignment: Time Assessment"];
const RAWQ: Q[] = [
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
      mc("In the Day 2 recap, what is the key to “more time”?", ["More time for what matters to you, by dropping things that don't give you what you deserve", "A longer day", "A better planner", "Working faster"], "The assignment asked what you could stop doing so you'd have time for what you really want.", [2, 1], "The key is more time for what matters to you."),
      mc("What happens when everything feels like a must?", ["No matter how successful you are, you'll be stressed", "You get more done", "You build discipline", "You become more focused"], "Stress comes from feeling you have no choice. The first step is realizing you're at choice.", [2, 2], "…when you get too must, you're going to be stressed."),
      mc("Why do we make small things urgent, in Tony's view?", ["We need to feel significant, and urgent things feel important", "We're lazy", "Other people force us to", "We lack skills"], "One of the six human needs is significance, so we turn little stuff into urgencies and then feel important doing them.", [2, 3]),
      mc("What are Tony's two secrets to being out of stress?", ["Focus on what really matters, and change what things mean", "Work harder and sleep more", "Cut your commitments and avoid people", "Stay busy and keep lists"], "A good question when stressed: how will I feel about this ten years from now? You can change what it means now.", [2, 3]),
      mc("Why does Tony use a target instead of a four-square quadrant?", ["Outcomes are based on targets, and a target pulls focus to the bull's-eye", "Quadrants are copyrighted", "A target is easier to draw", "Four squares have too many labels"], "He says symbols affect us emotionally. Outer rings still pay off, just less than the center.", [2, 4], "A quadrant doesn't do that with four squares next to each other."),
      mc("How does Tony deal with the phone ringing during important work?", ["Set specific times to take and return calls, as block time", "Answer everything immediately", "Turn off all communication", "Delegate every call"], "Block time lets you give your whole focus to calls when you handle them, without interrupting what matters.", [2, 5], "There's ways to organize specific times in which you return calls and take calls"),
      mc("Why do many urgent-and-important demands arise?", ["They weren't handled when they were merely important", "People are careless", "Life is unfair", "Deadlines are random"], "Doing things upstream, like seeing the doctor early, means you don't face them as emergencies. Real emergencies, like a broken arm, are different.", [2, 6], "because they didn't do it when it was just important"),
      mc("Which of these belongs in the zone?", ["Planning, health, time with family and friends, skill development", "Answering every email at once", "Returning missed calls", "Watching hours of TV"], "The zone is important but not urgent. Tony suggests you can easily find three to twelve or even fifteen hours a week for it.", [2, 7], "You can easily find three to 12 or even 15 hours in your week."),
      mc("What is the time-accounting exercise?", ["Write what you did last week in each dimension, with hours", "Track every minute for a month", "List your goals for the week", "Schedule next week hour by hour"], "He asks you to list distraction, delusion, demand and zone time, estimate hours and percentages, and look for patterns.", [2, 8]),
      mc("Why do we go straight to voicemail on arriving home?", ["We want the feeling of completion so the to-do list doesn't grow", "It's always important", "It's polite", "We're expecting emergencies"], "Urgency often comes from wanting completion, not from importance.", [2, 8]),
      mc("Why is the “urgent but not important” list the hardest to write?", ["We make urgent things feel important", "There's nothing on it", "We don't track our time", "It overlaps with distraction"], "Tony says people make urgent things important, so little seems to fit the delusion category.", [2, 9], "you make urgent things important because you make things more important than they really are"),
      mc("How did Tony solve the dry-cleaning panic before flights?", ["He looked for system solutions: delivery, trades, someone to handle it", "He bought a hundred suits", "He stopped travelling", "He did it faster"], "Instead of racing around, he found ways to get others to handle that kind of urgent but unimportant item.", [2, 10]),
      mc("What does Tony say about “musts” and “get-tos”?", ["Stress comes from too many musts and not enough get-tos", "Musts are always good", "Get-tos are a distraction", "They are the same thing"], "Choice and opportunity reduce stress, while a sense of have-to increases it.", [2, 11], "stress comes from having too many must, not enough get-toes"),
      mc("Someone says they had to plan the Passover dinner. What does Tony ask?", ["What's my outcome for it, and who can leverage the rest", "How long will it take", "Who is coming", "How much will it cost"], "Asking for the outcome and the why turns busywork into something meaningful. Planning upstream also avoids urgency.", [2, 11]),
      mc("What are “pathways to power” in Day 2?", ["Noticing recurring patterns and standardizing the best way to handle them", "A list of shortcuts for cheating", "The path to promotions", "Personal habits"], "Tony notices patterns, like trips, and sets up one best way. His assistant handles a trip in a two-minute conversation.", [2, 12]),
      mc("Why does Tony number his suits and shirts?", ["So he doesn't spend time on little decisions: “give me one, three and five”", "He has too many suits", "To impress people", "For insurance"], "Standardizing recurring choices removes small decisions and saves hours.", [2, 12]),
      mc("What's Tony's point about the birthday card for “no good reason”?", ["Important things don't need a reminder date or urgency", "Cards are cheap", "Buy cards in bulk", "Everyone should send cards"], "He says we usually wait for a holiday to prompt us, but the zone means acting from what's important to you.", [2, 13]),
      tf("True or false: leaders tend to do things that are important, not just urgent.", true, "True. Managers and achievers get hooked on urgency, while leaders go first on what's important.", [2, 13], "People who are leaders tend to do things that are important, not just urgent"),
      mc("What does a stressed person's time usually look like?", ["A small share in the zone, and a large share in urgent and important", "Mostly in the zone", "Evenly spread", "Mostly distraction only"], "Tony says stressed people have perhaps 10–25% in the zone and 40–80% in urgent and important.", [2, 13]),
      mc("What is “net time”?", ["Doing something valuable at the same time as something you're already doing", "Time left after taxes", "Time online", "A kind of overtime"], "Examples: audiobooks while driving or doing dishes. It takes no extra time.", [2, 14], "…net time…"),
      mc("What does Tony say to do instead of giving reasons?", ["Find solutions", "Wait", "Ask permission", "Complain"], "Reasons won't give you the life you deserve, but there's always a way if you're really committed.", [2, 15], "It's time to find the solutions instead of the reasons"),
      mc("When Tony's wife brings a list of demands, how does he sort it?", ["Decide which are urgent and who will handle them, and which are important and for him to handle", "Do them all himself", "Ignore the list", "Postpone everything"], "That's leverage applied to a real list, and he appreciates the people who help.", [2, 15], "which of those things are really important, which of those are urgent"),
      tf("True or false: Tony says you can lead people lastingly by controlling them through fear.", false, "False. Fear never lasts. For people and teams, you influence rather than control.", [2, 16], "You can try and control everybody through fear, but it never lasts."),
      mc("In the Day 2 assignment, what shift can take you from urgent-and-important into the zone?", ["Saying why I want to do it instead of why I have to", "Doing it faster", "Doing it last", "Asking for a deadline"], "A task you love may just be important. The have-to feeling is what turns it into stress.", [2, 17], "why I want to do it, instead of why I have to do it"),
    mc("Tony says the zone is a “stress destroyer.” What does it give you besides getting rid of what makes your life miserable?", ["Freedom and fulfillment, with things flowing powerfully", "More deadlines", "More to-dos", "More demands from others"], "He compares it to being in flow while playing tennis or cracking jokes. He promises to cut the time you spend in stress, not remove stress entirely.", [2, 2], "the strong stress killer, the stress destroyer"),
    mc("Why did Tony say it's “stupid” to be stressed about opportunity and success?", ["Success brings more homes, businesses and people to manage, which creates more demands and stress unless you take control", "Success is always easy", "Opportunities are rare", "Money fixes stress"], "Most people accept that stress is part of life, especially achievers. Tony says it's possible to take control of the process.", [2, 2]),
    mc("According to Tony, most of our stress comes from feeling what?", ["That we have no choice, because everything is a must", "That we have too much money", "That we have too much time", "That we're always right"], "He means “musts” (have to, have to), not shoulds or get-tos.", [2, 2], "Most of our stress comes because we're in a position where we feel like we have no choice"),
    mc("According to Tony, what does it mean when you think you have only one choice or two?", ["With one you have no choice, and with two you have a dilemma", "One is enough to decide", "Two options is ideal", "You should decide fast"], "There are always at least three options. Don't even start a decision until you see three.", [2, 2], "When you think you have one choice, you got no choice"),
    mc("Why do Tony's six human needs matter to understanding urgency?", ["Whatever people do, they have a reason, which is meeting one of six needs, and one is to feel significant", "They explain how to budget", "They're about health", "They're about work only"], "Making small things feel urgent and important makes our life feel powerful and dramatic.", [2, 3], "Whatever people do, they have a reason"),
    mc("What does Tony say about spending a lot of your time in distraction, trying to escape?", ["Some is human, but 50% means you don't have much of a life, and even 20% costs you what's important", "It's always fine", "It helps you recharge fully", "It makes you more productive"], "He gives eating, drinking, smoking and watching a movie as examples of quick relief.", [2, 3], "if you spend 50% of your time there, you don't got much of a life"),
    mc("What do most people do unconsciously that makes them stressed, according to Tony?", ["Focus on things they can't control or that upset them, and make them bigger, brighter and closer", "Ignore their problems", "Plan too much", "Sleep too little"], "He links this to the image exercise from Day 1. So the secret is to choose what you focus on.", [2, 3]),
    sc("Two people have the same experience. One says “my life is over.” The other says “this is a great challenge, I can't wait to get in there.”", "What does Tony say makes the difference?", ["The meaning each attaches to it, in addition to where they focus", "Their luck", "Their income", "Their age"], "Meaning is what gives you the stress or the excitement.", [2, 3], "The meaning is what gives you the stress or that gives you the excitement"),
    mc("What question does Tony suggest when you start to get stressed?", ["How will I feel about this 10 years from now? Will it even matter?", "Who's to blame?", "Can I finish by tonight?", "What do others think?"], "He adds: if you can laugh in 10 years, why not laugh now? Change what you focus on and what it means.", [2, 3], "how will I feel about this 10 years from now"),
    mc("According to Tony, what's the fundamental way we create stress?", ["We make things more important than they really are", "We don't plan", "We sleep too little", "We take on too few tasks"], "He says don't sweat the small stuff or major in minor things. Time targets help you organize your thinking about time.", [2, 3], "We take things that make them more important than they really are"),
    mc("Why does Tony say a symbol like a target works better than a list?", ["Humans respond to symbols more than words, and symbols affect unconscious thinking, which builds new habits", "Symbols are easier to draw", "Lists are outdated", "Targets are more accurate"], "He gives the swastika and the cross as examples of symbols that change your emotions instantly.", [2, 4], "Human beings respond to symbols more than words"),
    mc("In the target, what happens if you hit an outer ring instead of the bull's-eye?", ["You still get rewarded, but not at the same level emotionally or psychologically", "You get nothing", "You lose points", "It counts the same"], "The bull's-eye is the ideal place to go.", [2, 4], "you'll still get rewarded, but not at the same level emotionally or psychologically"),
    mc("What is the outermost ring of the target, which is not urgent and not important?", ["Distraction, which is escaping", "Delusion", "Demand", "The Zone"], "You can't have self-esteem, certainty, power, identity or meaning from doing stuff that doesn't matter. Escaping 90% of the time becomes more stressful.", [2, 5], "I call that the dimension of distraction"),
    mc("Why does Tony call the urgent-but-not-important ring “delusion”?", ["You tell yourself something has to be done and you have no choice, but you do", "It's a great use of time", "Others are deluded", "It's rare"], "You can't allow yourself to be seduced by it. Learn to identify it.", [2, 5], "you're deluding yourself"),
    mc("Tony compares the bull's-eye with the outer ring using points. What does he say?", ["About a thousand points in the zone and only about five in distraction, like empty calories", "They're equal", "Distraction is worth more", "Neither is worth anything"], "Distraction feels OK for a second and then you feel bad afterward.", [2, 5], "empty calories"),
    mc("How did Tony handle the meeting when the phone rang five or six times?", ["He didn't answer, because the meeting was important and the call was only urgent", "He answered by the third ring", "He cut the meeting short", "He asked his partner to answer"], "The other man was stressed because he lives in reaction. Tony says he used to be the same way.", [2, 5], "you want me to do something that's urgent but not important"),
    mc("How does Tony deal with the flood of emails late at night?", ["He scans for important ones, and has someone else go through them and bring those to him, so he isn't hooked by urgencies", "He answers every one at once", "He deletes all", "He stops using email"], "Replying takes longer than talking. Only the important ones deserve a response.", [2, 5]),
    mc("A person says they need something done right now. What does Tony ask before taking it on?", ["The result they're after and why it matters, then what they think needs doing", "How long it will take", "Who else asked", "Why they waited"], "Often he can get them the result without all that. He doesn't want their to-do list and urgency in his life.", [2, 5], "Tell me the result you're after"),
    mc("What does it mean to refuse to let people “stick their monkeys on my back”?", ["Not taking on other people's urgencies and problems when there's a better way to get their result", "Being rude", "Ignoring everyone", "Doing less work"], "Tony says, “I choose not to do it today.” They often find another way without him, and over time people learn to do it themselves.", [2, 5], "I don't let people come and stick their monkeys on my back"),
    mc("How does Tony coach his children when they come with an urgent problem?", ["He asks what they really want, why, and how else they could get it", "He solves it right away", "He tells them to wait", "He sends them to a teacher"], "He wants children to become problem solvers. He says it's a thinking process, not a binder.", [2, 5]),
    mc("Which of these is a legitimate urgent-and-important demand?", ["A call that your child broke an arm", "A routine email", "A late TV show", "A magazine"], "Tony calls this ring the dimension of demand. Some demands are legitimate musts.", [2, 6], "you've got your child in the line and they broke their arm"),
    mc("How could you avoid having an urgent doctor's visit?", ["Handle things upstream with checkups and taking care of your health, before it becomes urgent", "Visit only in emergencies", "Never go", "Ask someone else to go"], "Tony says you have to handle things in advance. Many urgent-and-important things could have been handled differently.", [2, 6], "if you've done some things upstream"),
    mc("Why does Tony say demands aren't all bad?", ["Demands build capacity, like a muscle made stronger by huge demands repeated again and again", "They make life easier", "They never end", "They are always urgent"], "He says RPM will expand your capacity, and you'll likely take on ten new things.", [2, 6], "How do you build a muscle? You make huge demands on it"),
    mc("What comes next after this session, according to Tony, to organize your life and anticipate what to focus on?", ["Categories of improvement", "A list of habits", "A budget", "A strategy for work"], "He calls them a tool to help balance your life.", [2, 6]),
    mc("Besides health, which are examples of things in the zone?", ["Planning, time with family and friends, time for yourself and skill development", "Answering the phone", "Reading magazines", "Meetings called last minute"], "Tony says the zone is important but not urgent at this stage. Health is not urgent unless it's starting to break down.", [2, 7], "Planning, your health, time with friends, family, time for yourself, maybe skill development"),
    mc("According to Tony, who else is affected by the time you spend in stress?", ["Your friends, family, coworkers and children", "Only you", "Nobody", "Only coworkers"], "He asks if you've ever snapped at somebody who had nothing to do with it.", [2, 7]),
    mc("What does Tony say about the words we use when we're upset?", ["We expand the intensity out of a need for importance, such as “stabbed me in the back” when someone merely did something you didn't want", "Words don't matter", "We should use stronger words", "We should avoid talking"], "He says the real event feels different. He promises to cover the power of language in the next session.", [2, 7]),
    mc("According to Tony, what happens if you don't have a plan for your own life?", ["You fit into somebody else's plan for your life", "Things sort themselves out", "You become more creative", "You get more free time"], "Their plan doesn't have your best interests in mind. They just want their result.", [2, 7], "you're going to fit into somebody else's plan for your life"),
    mc("Why does Tony remind you of the fourth assignment question at this point?", ["Purpose creates the drive to follow through, so remember why you must master this", "To test your memory", "To avoid the zone", "To review the homework"], "He asks why it's a must and not a should.", [2, 7], "Purpose creates the drive to follow through"),
    mc("In the “extra hours” exercise, what does Tony ask you to imagine?", ["That you had two to four more non-stressful hours a week just for you, and what you'd learn or do", "Skipping work", "A holiday", "Winning money"], "People's faces change. He says you can easily find three to 12, or even 15, hours in your week.", [2, 7], "You can easily find three to 12 or even 15 hours in your week"),
    mc("Why does Tony say little things like singing lessons can matter?", ["Little things often make the biggest difference to how we feel about ourselves and our life, affecting everything else", "Singing is a business skill", "They save money", "They impress others"], "A part of you that isn't nurtured at some level is worth caring for.", [2, 7]),
    mc("In the mini time accounting, what does Tony ask you to write for the distraction dimension?", ["What you did last week to change how you felt or escape, and how many hours it took", "Your goals for next year", "Your best day", "What others did"], "Examples include eating when not hungry, TV, newspapers, phone chats, surfing the net and magazines. He warns people underestimate the time.", [2, 8], "How much time did you spend last week doing those things"),
    mc("In Tony's TV example, how much time does two hours a night, five nights a week, add up to?", ["10 hours a week, 480 hours a year", "2 hours a week", "100 hours a year", "20 hours a week"], "Tony says that's roughly two months of your life, and the time could go on a new skill.", [2, 8], "that's 480 hours a year"),
    mc("According to Tony, what's the pattern in what people do when they're stressed all day?", ["They come home to escape, in things that are urgent or not important, because they didn't take time to plan", "They plan every evening", "They exercise", "They call a coach"], "He adds that a day of to-dos without a sense of meaning is a drain to fulfillment.", [2, 8]),
    mc("What does listening to your voicemail the moment you arrive home show, according to Tony?", ["We seek urgency for a sense of completion, because we don't want our to-do list to grow", "We're being responsible", "We love our work", "We have nothing else to do"], "He says if it's really important, someone would have reached you earlier in the day. He had been the same.", [2, 8]),
    mc("Does Tony say it's bad to spend time in distraction or delusion?", ["No. What's destructive is a disproportionate amount of time there", "Yes, avoid completely", "Only distraction is bad", "Only delusion is bad"], "He says it isn't about making yourself wrong. It's about discovering where you are.", [2, 9], "What would be destructive to the quality of your life would be to spend a disproportionate amount of your time"),
    mc("Why does Tony say people struggle to name things that are urgent but not important?", ["They make urgent things important and want completion", "There aren't any", "It's too time-consuming", "They don't use calendars"], "He says if it were put off, many would just go away.", [2, 9], "you make things more important than they really are"),
    mc("What problem did Roger Love describe about coming home?", ["His home felt like a safe place but was full of someone else's to-do list", "He had no home", "He worked too much", "He disliked his family"], "Many people feel they have no safe place away from urgencies.", [2, 9]),
    mc("How did Tony get his dry-cleaning done when he had little money?", ["He thought of delivery, or traded with others by doing something he's good at in exchange", "He paid a service", "He bought many suits", "He stopped wearing suits"], "He found things he enjoyed and was good at and traded them for help with urgent stuff that didn't matter to him.", [2, 10], "I'd find things I enjoy doing that I'm good at and figure out to do that for somebody else as a trade"),
    mc("What belief did Tony operate from even when he had no money?", ["Spend most of your time on things that matter and are important, not just urgent", "Work harder than everyone", "Delegate everything", "Save every dollar"], "He says it's insane to spend time on things that don't matter to you that someone else could do.", [2, 10]),
    mc("What did Tony's assistant change about trip planning?", ["A two-minute conversation instead of four or five hours that week", "He travels less", "He packs himself", "He plans a month ahead"], "She figures flights and options and gives him choices.", [2, 12], "I have a two-minute conversation and every detail is handled"),
    mc("What does Tony say people who succeed and are fulfilled do?", ["Certain things over and over, in how they think and use their time, differently from frustrated people", "Work all hours", "Avoid planning", "Copy their parents"], "For 21 years he has looked for patterns. A pathway to power is noticing patterns.", [2, 12]),
    mc("Roger Love realized he spends hours each week calling people to set appointments for his singing lessons. What did he decide?", ["Hire someone to do it, so he can teach one or two more lessons, which he loves, and the extra income pays for the person", "Stop teaching", "Work longer hours", "Charge less"], "Tony's rule: do what you do best and get other people to do the rest, as much as possible.", [2, 11], "Do what you do best. Get other people to do the rest as much as possible"),
    mc("What does Tony mean by “my emotion is my time”?", ["Worry and thinking time spent on urgent things counts as time, and it's the most valuable part", "Time is money", "Feelings are a waste of time", "Emotion should be ignored"], "He says worrying is using up your lifeblood. So count the hours of thinking and worrying too.", [2, 11], "My emotion is my time"),
    mc("Why does Tony want you to look for patterns in your week's time accounting?", ["Awareness of patterns empowers you to know what to do to get the results and fulfillment you want", "To grade yourself", "To compare with others", "To find mistakes to feel bad about"], "He says you're not here to score yourself as good or bad.", [2, 11], "as you become aware of patterns, they empower you"),
    mc("According to Tony, which urgent-and-important situations are legitimate?", ["An upset family member, or a client who needs something at a specific time, because the outcome is very important in a short window", "Any email", "Any call", "Any request"], "He adds that spending more time in the zone with family often prevents the upsets from arising.", [2, 11]),
    mc("According to Tony, what might prevent a family upset from creating an urgent demand?", ["A category of constant improvement for those relationships, so the issue is handled up front", "Avoiding family", "Working longer", "Waiting"], "Handled upfront, the stuff that normally shows up as an upset doesn't show up at all.", [2, 11], "a category of constant improvement"),
    mc("In the Passover example, how did Tony rethink planning the dinner?", ["Start from the outcomes, like connection to your creator and sharing history with the kids meaningfully, and why, then choose how and leverage", "Start from the to-do list", "Hire a caterer only", "Skip the dinner"], "RPM puts you in the zone: it asks what's most important, why, then how.", [2, 11], "what's my outcome for Passover"),
    tf("True or false: Tony says urgency equals stress, so you'll have some of it anyway, but you shouldn't get addicted to it.", true, "True. Tony says that wanting everything to be urgent comes from wanting to feel important or in control.", [2, 11], "Urgency equals stress. You're going to have some of it anyway. Just don't get addicted to it"),
    mc("Should you spend all of your time in the zone, according to Tony?", ["No, a bit of demand is good because it makes you feel juiced, but don't add extra urgency since life provides it", "Yes, all of it", "Never touch demand", "Only on weekends"], "Spending more of your time there builds balance and anticipation, so you're not in demand mode as much.", [2, 13], "you don't need to add extra urgency and importance in your life"),
    mc("Which is an example of working on your body in the zone?", ["Doing it proactively because you want to take care of yourself, not because summer is coming and you need to fit an outfit", "Crash dieting", "Joining a gym for a deal", "Skipping workouts"], "Zone activity is done because it's important, with no deadline or demand.", [2, 13]),
    mc("What does Tony say about calendar prompts like Mother's Day or Valentine's Day?", ["We can come from what's important to us instead of reacting to the calendar", "They're essential", "They're always bad", "They're for card companies only"], "He suggests sending a card for no good reason, to nurture friends.", [2, 13], "Maybe we don't need to react to the calendar"),
    mc("What happens to someone who just keeps getting everything done and never plans?", ["They always start over, never notice pathways of power or leverage, and end up making a living instead of designing a life", "They get promoted", "They finish everything", "They rest more"], "Planning isn't urgent but it's important.", [2, 13], "making a living instead of designing a life"),
    mc("According to Tony, what makes someone a leader?", ["They go to the important places first, thinking up front", "They work the most hours", "They respond fastest", "They manage others"], "Managers and achievers get hooked into urgent. Leaders do things that are important, not just urgent.", [2, 13], "What makes you a leader is you go there first"),
    mc("Why did Tony take his friends to jump off a bridge into a salt river at night?", ["To do something important but not urgent that nurtured their souls and playfulness, not a to-do item", "For a business meeting", "To win a bet", "To test their courage"], "One friend said it was one of the most important nights of their life. He says think more creatively about important things.", [2, 13]),
    mc("Which lists does Tony say people write quickest?", ["Urgent and important, and the outer ring of escaping", "The zone", "Urgent but not important", "None"], "The zone and delusion lists are harder.", [2, 13]),
    mc("What range of time in the zone does Tony say stressed people usually have?", ["About 10 to 25%", "About 40 to 60%", "About 70%", "About 90%"], "Stressed people also tend to have 40 to 80% in urgent and important.", [2, 13], "somewhere between 10 and 20, maybe even 25% of their time in the zone"),
    mc("What range of time in the zone do fulfilled people usually spend?", ["About 40 to 70%", "About 10 to 20%", "About 90 to 100%", "Under 10%"], "Tony stays at about 50 to 60% and drops to about 40% only rarely. He likes 60 to 70%.", [2, 13], "People that are fulfilled spend 40, 50, 60, sometimes 70% of their time in the zone"),
    mc("What does Tony do when a huge demand he can't avoid shows up?", ["Remind himself he's choosing it, shift his focus to what he wants, and turn the demand into an opportunity that matters to him", "Complain", "Delegate it blindly", "Cancel it"], "He also tries to find a solution so he doesn't end up there again.", [2, 13], "I don't have to do anything. I'm choosing to do it"),
    mc("What can you always control, according to Tony?", ["What things mean to you and the state of mind you're in", "Other people", "The economy", "Your deadlines"], "You can make a new choice right now to move from urgent and important to the zone.", [2, 13], "the one thing you can control most is what things mean to you"),
    mc("In the Maui friend story, why did the friend lose his “juice” after spending nearly all his time in the zone?", ["He wasn't challenging himself, so his muscles got flabby, and he was using important things to escape his fear of failing", "He ran out of money", "He moved away from family", "He worked too hard"], "Tony says there is an extreme: even 90% in the zone can be unbalanced. We want some demands.", [2, 14]),
    mc("What does Tony say about the thought “I don't have time”?", ["It's a destructive incantation and your brain will never find the time", "It's an honest fact", "It's motivating", "It helps you decide"], "He says you do have the time.", [2, 14], "Stop that incantation. It's destructive"),
    mc("Which is an example of “net time” from Tony?", ["Listening to a book while driving for 45 minutes", "Working overtime", "Skipping sleep", "Waiting in a queue"], "It's doing something enjoyable or productive at the same time as something you already do, so it takes no extra time. For example, while doing dishes, thinking about your future or praying.", [2, 14]),
    mc("What does Tony say a minute can do?", ["Change your life: you can start something, come up with an idea or say I love you in a way someone never forgets", "Almost nothing", "Only waste time", "Only be measured"], "He says there's power in a minute.", [2, 14], "there is power in a minute"),
    mc("What is Tony's alternative incantation to “I don't have time”?", ["So much time, so little to do", "No time, no problem", "Time is money", "Do it now"], "He admits it'll make you laugh, but start looking for net time and power minutes.", [2, 14], "So much time, so little to do"),
    mc("Why does Tony tell you to write for just one minute on that manuscript?", ["Once you start you get hooked and build momentum, so you discover you have time", "It's the only time you have", "It's enough to finish", "To test your writing"], "Most people don't begin because they think about all the activity required instead of the result.", [2, 14]),
    mc("What does Tony say you should do instead of telling yourself “I can't” about leverage?", ["Find solutions and get other people to do the maintenance things in your life", "Give more reasons", "Wait until you're richer", "Do everything yourself"], "He says reasons won't give you the life you deserve. Leverage also gives employment, and possibly education, to the person you hire.", [2, 15], "It's time to find the solutions instead of the reasons"),
    mc("What does Tony say about the people who help you through leverage?", ["Let them know how much you appreciate them and never take them for granted", "They should be anonymous", "They must work for free", "They should be kept at a distance"], "He says it creates value both ways.", [2, 15], "Never take it for granted"),
    mc("How did Tony get a cook when he couldn't afford one?", ["He worked out what they were spending going out and had someone bring in two or three meals a week", "He learned to cook", "He borrowed money", "He gave up on it"], "He says there's always a way if you're really committed.", [2, 15], "there's always a way if you're really committed"),
    mc("What does Tony mean by being a strategist?", ["Not spending more time and energy on something than it deserves based on meeting your needs", "Planning every minute", "Doing everything yourself", "Avoiding every task"], "He says do what you want on your own terms, but be smart. Don't settle for being a doer.", [2, 15], "they don't spend more time and energy on something than it deserves"),
    mc("A friend told Tony he wasn't less driven than before, but more what?", ["More elegant, getting more done with less effort", "More relaxed and lazy", "More aggressive", "More cautious"], "Early on he was so busy doing he wasn't thinking things through and didn't know how to turn off.", [2, 15], "it's that you're now more elegant"),
    mc("What did Tony learn from the Colorado River trip with the powerful people?", ["He decided his outcome was to relax and enjoy, and people recognized and wanted that peace and passion of someone who lives in the zone", "He had to compete", "He needed to entertain others", "He should have worked more"], "They asked him for his secret after seeing him relax.", [2, 15]),
    mc("What does “ready, aim, fire” mean in Tony's closing of Day 2?", ["Take time to be sure what you really want, then fire everything you've got", "Act first, plan later", "Wait for the perfect time", "Delegate everything"], "He says most of his life was “ready, fire, aim,” and otherwise you wake up and say “is this all there is?”", [2, 15], "ready aim is this what I really want now fire everything you got"),
    mc("What does Tony say changes how much time you have, not your schedule?", ["Your level of fulfillment: when you love what you're doing time disappears", "Your calendar", "Your assistant", "Your commute"], "When you hate what's going on, a minute lasts an eternity.", [2, 16], "More time comes not by changing your schedule, but changing your level of fulfillment"),
    mc("What are the three circles in the Control Model, from the bull's-eye outward?", ["Things you control, things you can influence, and things you can't control or influence", "Urgent, important, neither", "Work, family, health", "Past, present, future"], "You want your time, emotion and focus on what you control, then on what you can influence.", [2, 16]),
    mc("Which of these does Tony say you can control completely?", ["Your attitude, your focus, what you feel, and what things mean to you", "The weather", "The past", "Your kids long term"], "You can't control all events. He says there's nothing you feel that you aren't creating, and you can change it in a heartbeat.", [2, 16], "You can control completely what things mean to you"),
    mc("What does Tony say about the weather and the past?", ["You can't control or influence them, so any time or emotion spent there is a waste of your lifeblood", "You can partially control them", "Worry helps", "They matter most"], "He used to stress about Fiji weather as if stressing could help. He called himself an idiot for it.", [2, 16], "As if I could control the weather"),
    mc("What does Tony say about trying to control people?", ["You can't control them long term, you influence them. Fear or incentives don't last", "Control works with incentives", "Control works with fear", "It's the job of a leader"], "A leader's job is to influence others to meet their needs at the deepest level, for a greater good.", [2, 16], "You can try and control everybody through fear, but it never lasts"),
    mc("What does Tony say about influence and your own mind?", ["The better you are at influencing yourself, the better you can help others with integrity and caring", "Self-influence is selfish", "Others don't need your help", "It's unrelated"], "You may be able to influence kids, your organization, even a company or country.", [2, 16]),
    mc("How did Tony handle the Fiji weather problem once he focused on what he could control?", ["He added things to do when it rains: water toys, a pool table, a waterfall hike under the rainforest canopy", "He moved the visit", "He canceled trips", "He complained to staff"], "He says that's what he could shape instead of worrying about the weather.", [2, 17]),
    mc("What are the four parts of the Day 2 assignment?", ["Things you can't control or influence; why it's silly to spend time on them; a new belief; and what's important that you don't do now, found by dropping things from last week's list", "Write your vision", "Plan your week", "List your goals"], "Tony says it takes about 10 minutes and he'd like you to do at least two.", [2, 17]),
    mc("Why does Tony say to write a new belief for things you can't control?", ["So you have a short phrase, like an incantation, that says this isn't worth your emotion any more, and a new standard", "To sound positive", "To impress others", "To list your goals"], "He gives examples: “I can't control that, let me focus on what I can control.”", [2, 17]),
    mc("What does Tony say to do whenever you set a goal?", ["Don't leave the sight of setting it without doing something toward it: call, write, schedule", "Wait a week", "Tell others", "Review it monthly"], "He says do it today, or tomorrow at the latest. His singing teacher is an example.", [2, 17], "don't leave the sight of setting that goal without doing something towards its attainment"),
    mc("What does Tony say about time compared with other resources?", ["It's the only commodity equal for everyone, so invest it to give you what you deserve", "It's unlimited", "It can be saved", "Rich people have more"], "He suggests cutting TV from two hours a night to two hours twice a week, so you free time for lessons or friends.", [2, 17], "That's the only thing that's equal for people"),
    mc("What does Tony mean by “don't treat things as absolutes”?", ["Something you think is urgent and important may be only important, or in the zone, if you change your belief or appreciate it", "Rules are never fixed", "All tasks are optional", "Never use time targets"], "Changing the language you use, from “I have to” to “I get to,” can move you from stress to fulfillment.", [2, 17], "don't treat things as absolutes"),
    mc("Tony says the difference in people's success or failure isn't what they do. What is it?", ["Their psychology about how they're thinking and feeling and what they're doing", "Their luck", "Their effort", "Their money"], "He says a little psychological shift can take you from stress to fulfillment.", [2, 17], "the difference in people's success or failure is not what they do"),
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
