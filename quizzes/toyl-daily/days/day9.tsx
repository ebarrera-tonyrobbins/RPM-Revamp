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

const DAY = 9;
const TITLE = "The Power of Effective Decision Making";
const TRK: string[] = ["The Decision Making Model", "The Power of Decisions", "3 Decisions You're Constantly Making", "Why People Avoid Making Decisions", "4 Rules for Decision Making", "OOC/EMR: The 6 Step Process for Making Decisions", "How RPM Helped Me Be in Two Places at Once", "The Decision Making Process", "What Are the Options?", "Determine the Consequences & Evaluate Each Option", "Eliminate Options That Won't Work", "Mitigate the Downsides of the Remaining Options", "Evaluate Your Alternative Solutions", "Resolve What You'll Do: Visualize the Results & Set Yourself up to Win", "A Happy Ending", "Your Assignment: Use OOC/EMR to Make a Decision"];
const RAWQ: Q[] = [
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
      mc("Why does Tony say problems often turn out to be great opportunities?", ["Because you're being strategic in your thinking, not because you're a positive thinker", "Because problems go away", "Because positive thinking works", "Because others solve them"], "He describes the model as a way to make the best possible decision and reduce the downside.", [9, 1]),
      mc("What does every decision carry with it?", ["Consequences, which may be rewards, negatives, or neutral", "Only rewards", "Only risks", "Nothing, until you act"], "Your current results in your body, finances, relationships and career all came from decisions.", [9, 1]),
      mc("What does Tony say changing something in your life starts with?", ["Making a decision, then converting it into specific daily actions with RPM", "Waiting for motivation", "Getting advice", "Setting a deadline"], "“Our creator has given us an amazing power called choice.” A real decision shows up as a plan.", [9, 2]),
      sc("Two people receive the same critical email.", "According to Tony's second decision, what makes their responses differ?", ["The meaning each one decides it has, for example “taken advantage of” versus “trying to help”", "Their personalities", "Their jobs", "Luck"], "The second decision is what something means. The Purpose question in RPM puts you in charge of that.", [9, 3]),
      mc("What does Tony say is the number one reason people avoid decisions?", ["Fear of making the wrong one", "Lack of time", "Too many options", "Not caring"], "“If you make the wrong decision, at least you'll find out quicker.” Perfection in decision-making is insane.", [9, 4]),
      mc("Why can't you wait for absolute certainty before deciding?", ["You may never get it. Decide on the greatest probability", "You can always get certainty", "Certainty doesn't matter", "Others will decide for you"], "Set a time limit for evaluation, then go with the greatest probability.", [9, 4]),
      mc("Which rule says you'll almost never be certain?", ["Decisions are based on probability", "Make it on paper", "Order your outcomes", "State what you want"], "The six-step process gives immense certainty, but it's still probability.", [9, 5]),
      mc("In the Evaluate step, what do you weigh for each option?", ["Upside and downside, how big each is and how likely", "Cost only", "What others think", "The easiest path"], "Tony rates importance and probability, and keeps his estimates conservative so he isn't disappointed.", [9, 6]),
      mc("What does Mitigate mean?", ["Find an addition, alternative or strategy that removes the downsides of your remaining options", "Cancel the decision", "Make the decision smaller", "Get a second opinion"], "The aim is a decision with all upside and little downside.", [9, 6]),
      mc("Tony's Problem Solver starts with “get resourceful.” What does this mean?", ["Focus on the solution, not the problem, and recall a time you pulled off the impossible", "Gather money", "Ask others", "Wait"], "If you believe there's a way, you have a better chance of finding it.", [9, 7], "get determined to focus on a solution"),
      mc("Why define the situation “without emotion”?", ["So you can see it clearly as it is, not worse than it is", "To suppress feelings", "To make the decision faster", "To avoid conflict"], "Tony simply wrote “conflicting desires” and called it a challenge, not a problem.", [9, 7]),
      mc("In the Gorbachev story, what was the conflict?", ["Two rich experiences he wanted at the same time: the leaders' event and a Fiji infomercial", "A broken plane", "A lost contract", "A disagreement with his wife"], "His partners said there was no way to move the shoot. He believes there's always a way if you're committed.", [9, 7], "there's always a way if you're committed"),
      mc("How did Tony treat a constraint such as “I don't want to upset Lisa”?", ["He turned it into a positive outcome: make sure she feels supported and respected", "He ignored it", "He listed it as a downside only", "He asked her permission"], "He combined his vision and his constraints into six outcomes in order of importance.", [9, 8]),
      mc("Why write a “why” for each outcome?", ["It helps you choose between options later", "It makes the list longer", "To tell others", "It isn't needed"], "Remember your whys when you're trying to figure out the best option.", [9, 8], "remember your why later on"),
      mc("What belief should you hold when you can't find an option that meets all your outcomes?", ["There are always options", "Sometimes there's no way", "Ask someone else", "Lower the outcomes"], "Aim for at least three, and the decision-maker can help you combine the best parts into a hybrid.", [9, 9], "There are always options"),
      mc("When Tony evaluated the four options, why did he write the summary of each?", ["It showed how each option fit his outcomes and his emotions about it", "It was for his team", "It was for the record", "To shorten the list"], "He rated upsides and downsides with probabilities, and said the confusion phase is normal. Stay with it.", [9, 10]),
      mc("What do you do after evaluating the consequences?", ["Eliminate the options that won't get your outcomes, leaving one or two", "Pick the first", "Vote", "Delay"], "The best options remain, and you then work on their downsides.", [9, 11]),
      mc("What was the video idea Tony used for mitigation?", ["Ask Gorbachev for a short video message for the kids Tony sponsors", "Skip the event", "Send a gift", "Record himself"], "It was an addition that kept a major upside and cost him almost nothing.", [9, 12]),
      mc("Why does Tony mitigate every remaining option, not just his favourite?", ["Mitigating the other option led to the plan he finally chose", "To waste time", "To please his partners", "It's required"], "Mitigations behave like new options, and the final hybrid came from option three.", [9, 13]),
      mc("When things go wrong on the plane, what does Tony tell himself?", ["Set yourself up to win: it's a win just to have pulled this off. Change your state and get resourceful", "Blame others", "Give up", "Cancel the interview"], "He changed his state, then talked with Mrs. Gorbachev to draw her husband in.", [9, 15]),
      mc("What does the Day 9 assignment ask you to do?", ["Use the Problem Solver and OOC/EMR on a real decision or problem", "Review your categories", "Plan next week", "Write your vision"], "Resolve that no matter what happens, you'll learn from it. Next comes the emotional flood.", [9, 16]),
    mc("Why did Tony replace the planned Day 9 walk-through of the paper planner with a decision-making model?", ["Whether you use your organizing skills is affected by your emotions, so he wanted you to leave with a simple system for hard decisions and problems", "The planner was outdated", "Time ran out", "Listeners asked for it"], "He says problems usually turn out to be opportunities, not from positive thinking but strategic thinking.", [9, 1], "I decided that I wanted to change it"),
    mc("Which of these does Tony say about the results in your life, good or bad?", ["They all came from decisions, and a different decision would have made your life radically different", "They came from luck", "They came from others", "They came from fate alone"], "He asks you to think of the last 10 years.", [9, 1], "they've all come from decisions"),
    mc("According to Tony, how do destiny and choice relate?", ["Some things may be meant to happen, but the creator gave us the power of choice, which means decision", "Destiny rules everything", "Choice is an illusion", "They are the same"], "He says people may be meant to meet, but what you do with it is your choice.", [9, 2], "our creator has given us an amazing power, and that is called choice"),
    mc("What does Tony say to someone asking how to change something in their life?", ["Decide", "Wait", "Ask a friend", "Plan more"], "He says that's the one power given to you, since you can't control events, environment or people.", [9, 2], "the answer is decide"),
    mc("According to Tony, how does RPM make a decision real?", ["It converts a decision into specific actions that show up daily and turn into your daily reality", "It records it", "It delays it", "It shares it"], "He says without a plan it's just excitement in the moment.", [9, 2], "convert that decision into specific actions"),
    mc("What are the three decisions Tony says you make every moment?", ["What to focus on, what it means, and what to do about it", "Who to call, where to go, what to eat", "Whether to act, wait or quit", "What to buy, sell or hold"], "Without a conscious decision about focus, fears, outside demands or short-term pleasures grab you.", [9, 3], "you're making these three decisions"),
    mc("In the second decision, how can two people react differently to the same event?", ["One decides it means someone took advantage of them, the other that the person is trying to help", "One is smarter", "One has more money", "One is angry"], "The decision about meaning drives the response.", [9, 3], "someone has taken advantage of you"),
    mc("What does Tony say RPM is, in relation to the brain?", ["A model of what your brain already does, but done consciously", "A new method", "A therapy", "A technology"], "He says it's about living consciously.", [9, 4], "RPM is nothing but a model of what your brain is already doing"),
    mc("According to Tony, what makes a decision “bigger”?", ["You think it has greater consequences that could affect your whole life", "It's urgent", "It's expensive", "Others are involved"], "Examples: relationships, career, kids, finances. We tend to put these off.", [9, 4], "what makes it bigger is you think it has greater consequences"),
    mc("According to Tony, what's the only real failure when it comes to decisions?", ["Failing to decide", "Deciding wrong", "Deciding late", "Deciding alone"], "If you decide wrong, at least you find out quicker. Sitting on the fence tells you nothing.", [9, 4], "The only failure is failing to decide"),
    mc("According to Tony, what's the hardest part of a decision?", ["Making the decision itself. After that it's easy, and the fence makes you crazy", "Carrying it out", "Explaining it", "Choosing the date"], "He says step out of fear and put yourself in a courageous state.", [9, 4], "The hardest part almost always is making the decision"),
    mc("What does Tony say is the second reason people don't decide, and the illusion behind it?", ["Uncertainty. The illusion is that you decide when absolutely certain, but really you decide on the greatest probability", "Money. The illusion is that decisions cost", "Time. The illusion is that you have time", "Fear. The illusion is that you can wait"], "He says the 'what if' must have a limit: five minutes, an hour or a day.", [9, 4], "you have to make decisions based on the greatest probability"),
    mc("Why does Tony say leaders make tough decisions?", ["Leaders are paid to make the decisions nobody else will, and each tough decision builds a decision-making muscle", "They enjoy risk", "They have power", "They have fear"], "He says the next decision is easier after you've lifted something harder.", [9, 4], "leaders are paid to make the tough decisions"),
    mc("What's the old phrase Tony uses about judgment?", ["Success comes from good judgment, good judgment from experience, and experience often from bad judgment", "Look before you leap", "Haste makes waste", "The early bird gets the worm"], "So get out and make decisions.", [9, 4], "experience is often the result of bad judgment"),
    mc("What's the fourth reason people avoid deciding, according to Tony?", ["They're overwhelmed by information and conflicting outcomes, like wanting to sleep till noon and earn a million", "They're tired", "They're lazy", "They're angry"], "He says you need a system for decision making.", [9, 4], "they just feel overwhelmed"),
    mc("What does Tony call mentally running through “what ifs” in your head, and what does it do?", ["Looping, which adds stress and pressure and robs relaxation", "Planning", "Brainstorming", "Meditating"], "That's why important decisions must be made on paper (Rule 1).", [9, 5], "looping"),
    mc("According to Rule 2, what do you need to know besides what you want and why?", ["How you'll know you're getting it: your evidence procedure", "Who else wants it", "How much it costs", "When others will approve"], "He says 'have more money' could mean one more dollar, so be specific.", [9, 5], "what's your evidence procedure"),
    mc("According to Rule 4, why is the 'why' behind outcomes useful when outcomes conflict, like earning money versus sleeping till noon?", ["Knowing the why makes it easier to see which outcome is more important", "It makes them match", "It makes them cheaper", "It removes the conflict"], "Decision-making is value clarification: you may achieve your top three, or one, three, four and five.", [9, 5], "by knowing the why, it's easier to clarify which is more important"),
    mc("Which is the correct list of Tony's four rules for decision making?", ["Decide on paper; be clear on what, why and evidence; go with probability; order your outcomes", "Decide fast; ask others; go with gut; wait", "Sleep on it; list pros; vote; act", "Write; delay; ask; guess"], "He repeats them: paper, clarity, probability, order of importance.", [9, 5]),
    mc("How does Tony frame the use of OOC/EMR relative to problems?", ["You don't need a problem; you can use it proactively for any significant decision, like a new option or career choice", "Only for crises", "Only for work", "Only for money"], "He says to use it for any important, significant decision.", [9, 6], "you don't have to have a problem to go and make a decision"),
    mc("What does Tony say about the word 'outcome' in the OOC step?", ["It's interchangeable with result, and a little broader initially", "It means a goal", "It means a plan", "It means a budget"], "He suggests thinking in outcomes when making a decision.", [9, 6], "it's a little broader initially"),
    mc("Tony says one option gives no choice. What do two options give, and what do three give?", ["Two: a dilemma. Three or more: a choice", "Two: a choice. Three: a dilemma", "Two: a plan. Three: a project", "Two: chaos. Three: order"], "Both options often 'equal pain', so you need a third, maybe a fourth. He calls it the power principle.", [9, 6], "If you have two options, you have a dilemma"),
    mc("According to Tony, what happens when you list the consequences of each option?", ["You get clearer but also more confused, which is why you need paper", "You get a decision", "You get tired", "You get bored"], "C means upsides and downsides of each choice.", [9, 6], "you also will be more confused"),
    mc("What does Tony mean by 'evaluate' in EMR?", ["Weigh the consequences: does this get my outcome, how probable is it, and how big is the good or bad on a 0–10 scale, then eliminate options", "Rate yourself", "Ask a friend", "Research more"], "You end with one or two options.", [9, 6], "to weigh the consequences"),
    mc("What do you do with the one or two options left after evaluating?", ["Mitigate: add something or find an alternative or strategy that removes the downsides", "Flip a coin", "Delay", "Drop both"], "The aim is to make the decision easy by getting only upside.", [9, 6], "Is there an addition we can make?"),
    mc("What does 'resolve' include?", ["Deciding that's it, no going back, visualizing how you'll apply it, and setting yourself up to win with immediate action", "Asking others again", "Waiting a week", "Writing a report"], "Tony says take immediate action.", [9, 6], "I'm not going back"),
    mc("How did Tony's decision-making story start?", ["Past President George Bush called to invite him as one of about 100 world leaders at a conference with Thatcher, Mitterrand and Gorbachev, and asked him to fly Gorbachev on his plane", "A friend recommended a book", "He read about it", "A client asked"], "Tony agreed on the spot, then realised the dates clashed with his Fiji infomercial shoot.", [9, 7], "President Bush"),
    mc("Why couldn't Tony's partners move the Fiji infomercial shoot?", ["Money was already spent on flights and film crews, the host's time was hard to get, and missing the dates would cost months of airtime", "They didn't like him", "They didn't know", "They were on holiday"], "He held the belief that there's always a way if you're committed, but they said there was no way.", [9, 7], "we've already spent all the money on flights"),
    mc("Which of these was NOT one of Tony's reasons for choosing Fiji?", ["To avoid taxes", "Beautiful backgrounds for the show", "Meeting the host, Lisa Gibbons", "A break and time with his wife"], "He also needed to shoot Monday to Friday to cover rain.", [9, 7]),
    mc("What does Tony call the 'problem' of having two rich experiences he wants at once?", ["A quality challenge", "A crisis", "A failure", "A trap"], "Then he took out the problem solver and decision maker.", [9, 7], "a really quality challenge"),
    mc("In Step 3 of the Problem Solver, what does Tony ask?", ["What's my vision: what would be ideal, what do I want?", "Who's to blame?", "What's the budget?", "Who can help?"], "His ideal included attending, flying with Gorbachev, learning leadership skills, an outstanding infomercial, health and connecting with Lisa.", [9, 7], "What's my vision? What would be my ideal?"),
    mc("In Step 4, which of these did Tony list as resources?", ["Creativity, time, influence, his private plane, ownership of the Fiji resort, and his determination", "Only money", "Only contacts", "Only his team"], "He also asked about constraints.", [9, 7], "My private plane is definitely a resource"),
    mc("Which of these were constraints in Tony's situation?", ["The Bush event couldn't move, he couldn't upset Lisa or his partners, and he'd given his word to fly Gorbachev", "The weather", "His health", "His budget"], "Later he turned them into outcomes.", [9, 7], "I can't upset my partners"),
    mc("Which of these was Tony's top outcome in the decision?", ["Spend time with the world leaders and be part of that history", "Finish the infomercial", "Rest", "Make his partners happy"], "Next: an outstanding infomercial, Lisa feeling supported, partners happy, wife happy, and rest.", [9, 8], "my number one outcome is I'd really love to spend time with President Bush"),
    mc("How many outcomes did Tony list in the decision, and where did they come from?", ["Six, from reading his vision and turning his constraints into positive outcomes", "Three, from his partners", "Ten, from a template", "Two, from the host"], "Instead of 'don't upset Lisa,' he wrote that she feels supported and respected.", [9, 8], "there's six"),
    mc("Why was the infomercial an important outcome for Tony?", ["It's a primary tool to impact millions of lives, expands his identity, and gives income while he sleeps", "He enjoys it", "It's required", "It's his hobby"], "He said he sold 30 million audio tapes.", [9, 8], "30 million"),
    mc("Why does it matter that Lisa feels supported, in Tony's outcomes?", ["Her state is everything: if they don't connect it feels artificial on camera, and if she's unhappy it could run the whole show", "She's his boss", "She's his friend", "She's paid more"], "Each outcome had a 'why' to use later.", [9, 8], "her state is everything"),
    mc("Why does Tony say to list options you don't like?", ["Don't evaluate them yet; get all options down, with at least three", "To fill the page", "To impress", "To ask others"], "He said his brain's first answer was that no option meets all six outcomes.", [9, 9], "Don't evaluate it yet"),
    mc("Which of these were among Tony's options for the conflict?", ["Attend the Bush event and cancel the shoot; do the shoot and cancel the event; attend and shoot in one day; do the shoot and still send Gorbachev on the plane", "Skip both", "Hire a replacement", "Postpone the year"], "He noted the date line means a day is lost flying to Fiji.", [9, 9], "do the Gorbachev and Bush event and shoot the infomercial in one day"),
    mc("What does Tony say about wanting something badly while listing options?", ["You start rationalizing a little", "You become clear", "You become fearful", "You become lazy"], "He said he'd shot an infomercial in a day and a half years before.", [9, 9], "when you really want something, you start rationalizing"),
    mc("What does Tony say the decision-maker can do with options that look poor?", ["Find the best of each and put it together into a hybrid solution better than any one alone", "Pick the best", "Pick the worst", "Drop all"], "That's what the following steps show.", [9, 9], "hybrid solution"),
    mc("How does Tony score consequences and probability when evaluating an option?", ["Consequence from about minus 10 to plus 10, and probability from 0 (impossible) to 10 (certain)", "Consequence 1–5, probability percent", "Pass or fail", "Gut feeling only"], "He decides conservatively, not overly optimistically, so he isn't disappointed.", [9, 10], "zero to ten scale"),
    mc("What was Tony's summary of option one (attend the Bush event, cancel the infomercial)?", ["I make everybody upset and I experience history", "I make everyone happy", "I lose history and money", "I save $30,000"], "He scored the downside of everybody unhappy about a nine in probability and minus nine in consequence.", [9, 10], "I make everybody upset and I experience history"),
    mc("Why did Tony's Learjet matter in the story?", ["Gorbachev's entourage was 12 people, and Tony's plane held about six, so he'd need a charter Gulfstream at about $30,000 round trip", "It broke down", "It was too slow", "It was borrowed"], "His CFO saw cancelling as a way to save money, but Tony said he really wanted to go.", [9, 10], "I'm fortunate enough to have a small plane, but it's a Learjet"),
    mc("What was the upside of option two (do the infomercial, skip the event)?", ["A great infomercial, Lisa and partners happy, rest, and saving $30,000. The downside was missing history, scored minus nine", "History and a tan", "Networking", "A new partner"], "Tony said he'd be king of the infomercials but wouldn't do what really matters.", [9, 10], "I save $30,000"),
    mc("Why did Tony rate the one-day shoot (option three) a probability of only 3 or 4?", ["He was honest with himself: a great infomercial in one day was unlikely, with Lisa unhappy, partners unhappy, burnout and possible rain", "He was pessimistic", "He lacked experience", "It was a trick"], "He said you get optimistic when you want something badly enough.", [9, 10], "getting a great infomercial in one day, the probability that happening is like a three or a four"),
    mc("What does Tony say to people who feel confused while writing out consequences?", ["You'll hate me and feel as confused as when you started, but stay with it, magic comes from it", "Stop", "Ask a friend", "Start over"], "He says you have to go through that phase.", [9, 10], "Robbins, I hate you"),
    mc("In option four (do the infomercial, send a plane for Gorbachev), what was the main upside and how probable was it?", ["Keeping his word and maybe a future connection, but only about a 4 in probability", "A free flight", "Great publicity, 9", "Money, 10"], "Tony felt excited, then more realistic once he wrote it down.", [9, 10], "The probability is probably really low, like a four"),
    mc("What was the main downside of option four?", ["Missing history and connections, and spending $30,000 for possibly nothing", "A bad show", "A delay", "A lawsuit"], "He summarized it as honor for $30,000.", [9, 10], "$30,000 with the honor"),
    mc("Which two options remained after Tony evaluated all four?", ["Attend the event then shoot in one day, or do the infomercial and send the plane without attending", "Options one and two", "Options two and three", "All four"], "He crossed off option one, which upset everyone, and option two, which gave up history.", [9, 11], "I'm left with two options"),
    mc("When mitigating the $30,000 downside, what did Tony ask himself?", ["What could he get from Gorbachev for that cost that's easy for him, not a trade", "Where to cut costs", "Who else could pay", "How to refuse"], "He thought of a short video for the Houston kids he sponsors.", [9, 12], "what could I get for that $30,000"),
    mc("Who were the Houston kids in Tony's mitigation idea?", ["Kids whose college he sponsors and mentors on leadership, who must keep a B average", "His own children", "Employees", "Neighbours"], "A cameraman could film Gorbachev at the plane in four or five minutes.", [9, 12], "I sponsor their college educations"),
    mc("What did Tony plan to tell President Bush to mitigate missing history?", ["The truth: he'd move heaven and earth but can't dishonor partners, he'd send a Gulfstream, and hoped for a future lunch with both", "That he was sick", "That he'd come late", "That he'd send his CFO"], "He asked in return only for a chance to meet in the future.", [9, 12], "I'd really appreciate it"),
    mc("Why did Tony decide not to ask President Bush to fix the schedule for him?", ["He wanted to do something for Bush, not have Bush do something for him", "Bush was busy", "It's against rules", "He was embarrassed"], "He'd resolve to send the plane and let Bush find out later.", [9, 13], "I want to do something for him"),
    mc("How did Tony mitigate the one-day-shoot option, and how many days did he decide he needed?", ["He worked out he needed about two and a half days, and a midnight Monday flight would get him to Fiji on Wednesday afternoon", "He needed seven days", "He needed one day", "He needed a month"], "He could still attend the Monday-evening start of the event and fly Gorbachev.", [9, 13], "two and a half days"),
    mc("What did President Bush say when Tony called to explain the plan?", ["He was enthralled; no one expected a Gulfstream, and he'd arrange a brief time with all four leaders", "He was angry", "He cancelled", "He refused"], "Tony says it was phenomenal.", [9, 13], "President Bush was totally enthralled"),
    mc("How did Tony handle his outcome about Lisa given he'd have no time with her in Fiji?", ["He flew to Los Angeles to spend time with her weeks before, explained why, and made sure she'd have time to relax in Fiji", "He ignored it", "He cancelled", "He sent a gift"], "He said to think outside the nine dots.", [9, 13], "think outside the nine dots"),
    mc("How did Tony make his partners comfortable about rain risk?", ["Choose indoor locations that open to the ocean, do all lighting and B-roll before he arrived, and add B-roll of the Gorbachev meeting", "Offer more money", "Move the date", "Cut the show"], "They then had a reason to say yes.", [9, 13], "do all the lighting before I get there"),
    mc("How long was Tony's total trip, and what solved the jet lag?", ["27 hours; he slept on the plane and went for a run in New Zealand on the layover", "12 hours; coffee", "40 hours; medicine", "20 hours; a hotel"], "He carried a bag with running gear, ran, showered and was ready in Fiji.", [9, 13], "27 hours"),
    mc("Tony says there's always a way when you're what?", ["Committed", "Rich", "Lucky", "Patient"], "He applies it to the 27-hour trip, saying 'there is always a way when you're committed'.", [9, 13], "There is always a way when you're committed"),
    mc("What does Tony say about people who change their decision constantly?", ["Successful people stay by a decision once resolved, while unsuccessful ones change constantly and never achieve anything", "They're flexible", "They're wise", "They're cautious"], "Be flexible while deciding, but once resolved, cut off other possibilities.", [9, 14], "All successful people, once they decide, stay by their decision"),
    mc("In 'set yourself up to win', what presupposition did Tony test?", ["That Gorbachev would be nice and want to talk. He decided that it's a win even if he doesn't", "That the plane would work", "That Bush would come", "That the weather would be good"], "He listed the wins: pulling it off, serving Bush, meeting leaders, finding a solution and the videotape.", [9, 14], "What if he's not a nice guy"),
    mc("According to Tony, how is a decision most likely to go wrong if you only plan for the best case?", ["Expectations that don't come together make you feel it wasn't worth it, so build a belief that wins either way", "Lack of money", "Lack of effort", "Lack of time"], "He asks: what's my belief so I win no matter what?", [9, 14], "I win no matter what"),
    mc("How did Tony's first Gorbachev meeting on the tarmac go?", ["Gorbachev was reluctant and cut the interview short, throwing the microphone down", "He was warm and talkative", "He didn't show up", "He refused to fly"], "Tony changed his own state and told himself he'd set himself up to win.", [9, 15], "he throws the microphone on the ground"),
    mc("How did Tony get Gorbachev talking on the plane after he closed his eyes?", ["He asked Gorbachev's wife questions about her life, hoping Gorbachev would jump in", "He told jokes", "He played music", "He offered food"], "Gorbachev opened his eyes and joined, and they became 'best buddies'.", [9, 15], "I'll ask her some questions"),
    mc("In Gorbachev's Pope story, what did he tell Tony about the police officer?", ["The officer let him through only after seeing him, and Gorbachev was struck by how one kind act affects everyone, even a president", "The officer arrested him", "The Pope intervened", "He walked instead"], "Tony says everyday kindness matters.", [9, 15], "one kind act"),
    mc("What did Tony say he wanted to know from Gorbachev?", ["The little moment or pivot point that ended the Cold War", "His favourite book", "His business plan", "His secret"], "Tony believes big things are only possible because of a little thing.", [9, 15], "I want to know what ended the Cold War"),
    mc("What did Tony do when Gorbachev gave a rehearsed answer?", ["He said thanks, then asked him to think anew and tell what really happened, teasing him until he laughed", "He ended the interview", "He accepted it", "He changed the subject"], "He said Gorbachev's first answer was what he'd told everybody.", [9, 15], "think anew"),
    mc("According to Gorbachev, what really ended the Cold War?", ["The end of demonization: both sides stopped seeing the other as evil and saw each other as human beings", "Economic pressure", "A treaty", "A military defeat"], "He said it happened through the relationship between Reagan and himself.", [9, 15], "the end of demonization"),
    mc("What was the pivotal moment Gorbachev recalled?", ["Reagan stood as if leaving, turned back with a smile and said 'let's start fresh, shall we? My name is Ron. May I call you Michael?'", "A speech", "A letter", "A summit gift"], "Tony says two people become friends and tell each other the truth, and one man broke his own and the other's pattern.", [9, 15], "let's start fresh, shall we"),
    mc("What happened on Tony's New Zealand layover?", ["He changed, ran in the rain, saw a rainbow, showered and flew to Fiji, then shot what he called his best infomercial", "He slept", "He worked", "He missed the flight"], "He says it came together because of OOC/EMR.", [9, 15], "the best infomercial I've ever done"),
    mc("According to Tony, what bigger good came from the Gorbachev decision?", ["The following year Gorbachev invited him to speak at his world leadership conference, leading to political clients worldwide", "A new plane", "A TV show", "A book deal"], "He also expanded his capabilities.", [9, 15], "the very next year Mr. Gorbachev contacted me"),
    mc("What does Tony say 'ready, aim, fire' (instead of 'ready, fire, aim') gives you?", ["Time to intelligently respond rather than react, which the decision-maker supports", "Speed", "Luck", "Fear"], "He also says not to use it for what to have for lunch.", [9, 15], "ready, aim fire"),
    mc("Which Day 9 assignment steps come before OOC/EMR for a problem?", ["Get resourceful, describe the situation without emotion, describe your ultimate vision, list resources and constraints", "Call a friend, sleep, decide, act", "List goals, rank, pick, share", "Plan, do, check, act"], "Then outcomes in order with whys, at least three options, consequences, evaluate, mitigate, resolve and set up to win.", [9, 16], "get resourceful"),
    mc("What does Tony say you do when you resolve in the assignment?", ["Based on the greatest probability, cut off other possibilities, commit and set yourself up to win: whatever happens you'll learn", "Ask again", "Postpone", "Poll friends"], "He says to take action now.", [9, 16], "cut off any other possibility"),
    mc("What does Tony preview as a 'great gift' for Session 10?", ["The emotional flood", "A free book", "A new planner", "A yearly review"], "A way to flood yourself with good emotion and get rid of frustration or overwhelm.", [9, 16], "emotional flood"),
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
