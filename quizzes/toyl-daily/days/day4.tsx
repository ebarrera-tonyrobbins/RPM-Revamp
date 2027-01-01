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

const DAY = 4;
const TITLE = "The Power of Vision";
const TRK: string[] = ["Recap: What We've Learned so Far", "How to Create Your Vision", "Big Visions Move People", "The Success Cycle", "Only Vision Can Make a Difference", "Raise Your Standards from Good to Outstanding!", "Your Ultimate Vision", "Your Ultimate Purpose", "Roles, Resources & 3 to Thrive", "Make It Real by Creating Compelling Goals", "Capture Your Vision, Purpose & Roles", "Roger Love's Magnificent 7", "Have Fun in the Process by \"Scoring Your Life", "Clarity is Power: Be Specific.", "Your Assignment: Create Your Vision"];
const RAWQ: Q[] = [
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
      mc("If you can't say what your vision is for an area of life, what might that explain?", ["Why you aren't spending time there, with nothing to inspire you", "That the area doesn't matter", "That you're lazy", "That you need a coach"], "Tony says you have visions you aren't aware of, and without one you don't know why you'd do the work.", [4, 2]),
      mc("What are the two ways Tony suggests doing the vision work?", ["All at once, or two or three categories a day over a few days", "One category a week", "Only with a coach", "Only in a seminar"], "He did his in one sitting and felt a euphoria afterward. Most people have fewer than 15 or 16 categories.", [4, 2]),
      mc("What does Tony say about the vision he asks you to create?", ["It has to be big and also believable: strong reasons, visible resources and a plan", "It must be realistic and small", "It only needs to be exciting", "It should match what others expect"], "Small visions don't move people, but you also need to believe it can happen.", [4, 3]),
      mc("How does Tony define belief in the Success Cycle?", ["A sense of absolute certainty that if you do something, you'll produce a result", "A wish", "A religious conviction", "A positive attitude"], "Not necessarily the exact result, but the sense that you can make it happen.", [4, 4]),
      mc("What was the point of the 5'2\" slam-dunk story?", ["Realistic people don't rule the world; unrealistic people do", "Everyone can dunk", "Height doesn't matter in basketball", "Stay realistic"], "Just as Tony was writing a chapter telling people to be realistic, a 5'2\" player won the slam dunk championship.", [4, 4], "Realistic people don't rule the world. Unrealistic people do"),
      mc("What does Tony do when he gets close to a significant outcome?", ["He sets the next goals right away so he doesn't lose drive", "He takes a long break", "He celebrates for a month", "He changes categories"], "Success is an ongoing experience of becoming more. “The road to success is always under construction.”", [4, 5]),
      mc("What does the four-minute-mile story teach?", ["Break the barrier in your head first; belief spreads once someone does it", "Train harder", "Records are luck", "Only elites matter"], "Within three years, 27 others ran it. Each result strengthens belief.", [4, 6]),
      mc("What does Tony say separates outstanding from excellent?", ["Heart, not skill", "Better equipment", "More hours", "A coach"], "With enough heart, vision and reasons, he says, there is nothing you can't achieve. Outstanding people also show everyone else what's possible.", [4, 6]),
      mc("What do you need in hand before the guided ultimate-vision exercise?", ["Your list of categories", "Your budget", "A coach", "Your calendar"], "You do the vision for each category in turn, so you need the categories first.", [4, 7]),
      mc("In the vision exercise for your body, what do you picture?", ["What you'd be like at your best, whatever your age, and step into it", "Your current problems", "Your next workout", "Someone else's body"], "Focus on what you want to be, not the wall. The more vividly you feel it, the more real it becomes.", [4, 7]),
      mc("What question does the ultimate purpose answer?", ["Why do I want to look, feel and move this way, and what will it give me?", "How will I get there?", "When will I start?", "Who will help me?"], "Purpose is the why behind the vision.", [4, 8]),
      mc("What are resources in the Vision for Success?", ["Everything that could help make the vision real: people, places, tools, systems", "Money only", "Your skills only", "The list of goals"], "Seeing more resources than you thought makes the vision more believable.", [4, 9]),
      mc("What does Tony suggest doing with your vision each day?", ["Revisit it for a couple of minutes so your brain heads toward it", "Rewrite it", "Share it", "Forget it"], "Without that, you drift back toward the wall.", [4, 9]),
      mc("After vision and purpose, what are the goals you set?", ["A few one-year goals, then goals for the next 90 days", "A daily plan", "A budget", "A list of projects"], "They make the vision real. Later you turn a goal into an outcome with a plan.", [4, 10]),
      mc("Why does Tony say working on one area pays off in others?", ["The same momentum and discipline spill over into the other areas", "It frees up time", "Others copy you", "You learn new tools"], "Sculpting yourself in one area makes you believe it's possible elsewhere.", [4, 10]),
      mc("Roger's vision was “tone, strength, and a structurally sound body.” What did Tony say it needed?", ["More emotional juice in the wording", "More detail", "A number", "A deadline"], "He rewrote his own as an identity: health and fitness through lifestyle, with energy to burn.", [4, 12]),
      mc("Roger's one-year goals were things he'd do. What did Tony say they should be?", ["Specific, measurable outcomes: weight, body fat, a sport you play", "Daily actions", "More actions", "Vague wishes"], "“If you can't measure it, you can't manage it.” Roger listed actions instead of results.", [4, 12]),
      mc("How do the six human needs help you stick with a habit?", ["Pick activities that meet several needs so it isn't forced discipline", "They make habits harder", "They only help in business", "They replace goals"], "Variety, connection and growth are among the needs. An activity that meets several is easier to do regularly than one you force yourself through.", [4, 12]),
      mc("What does “scoring your life” mean?", ["Adding music, colour and environment to make an activity enjoyable, like a film score", "Rating your day out of ten", "Keeping a scoreboard", "Tracking results"], "A scary movie isn't scary without the music.", [4, 13]),
      mc("What does Tony say your purpose can sometimes be?", ["The picture you're going after, which can enhance your vision", "A list of reasons only", "A mission statement", "Your boss's goal"], "For Roger it was playing with his daughter's children.", [4, 14]),
      mc("If the vision assignment feels overwhelming, what does Tony suggest?", ["Do two or three categories at a time, as quickly as possible, without interruption", "Skip it", "Do one a month", "Ask others to write it"], "Next he'll show how to turn the vision into clear outcomes and chunk them.", [4, 15]),
    mc("Why does Tony say having a system you understand intellectually isn't enough to change you?", ["Change comes when you grab your emotions and see the ultimate picture and feeling of what's possible", "Systems don't work", "Intellect is unreliable", "You need more tools"], "That's why Day 4 is about going inside your head to find what will drive you to love spending time in each category.", [4, 1], "having a system you understand intellectually isn't going to change you"),
    mc("What does Tony mean by “without a vision, people perish”?", ["People lose enthusiasm and feel dead emotionally, without a picture of what's possible", "People die of hunger", "Vision is a religious matter", "People can't cope with change"], "He says nobody has accomplished anything meaningful without enthusiasm, whose Greek root means godlike.", [4, 1], "without a vision, people perish"),
    mc("In Tony's example of a great employee who works hard, what's missing?", ["Marketing yourself so people know the value you add, without bragging", "More hours", "A better product", "More training"], "Focus on what you're good at leaves something out that can come back to bite you. The same is true of a great product with no marketing.", [4, 1]),
    mc("How did Tony rewrite the vision for his foundation when it felt like “one more thing”?", ["He used roles that grab him emotionally, such as lover of mankind, philanthropist, a force for good", "He closed it", "He hired a director", "He changed its name"], "He printed them in his planner to see all his roles on one page.", [4, 1], "I'm a lover of mankind"),
    mc("In Tony's recap, what's the order you follow for each category?", ["Ultimate vision, then ultimate purpose, then goals, then a plan", "Goals, vision, plan", "Plan, goals, purpose", "Purpose, plan, vision"], "The following days take those goals and turn them into a plan that shows up tomorrow.", [4, 1]),
    mc("In the 70-year-old exercise, what does the picture you make show?", ["You already have a vision, whether conscious or not, and it guides you like a compass", "Aging is inevitable", "You need more exercise", "Photos are unreliable"], "Tony says whatever you focus on is what you get. The picture may not take you where you want to go.", [4, 2], "Whatever you focus on is what you're going to get"),
    mc("Why isn't “I want to feel strong and look good” enough for working out, according to Tony?", ["It's not enough reasons to follow through. A vision of the ultimate direction inspires you", "It's too vague to measure", "It's selfish", "It needs a deadline"], "If you have no vision for your physical life, that may be why you aren't spending time there.", [4, 2]),
    mc("What does Tony say about the $100,000 versus $50,000 example?", ["People will work about five times harder for twice the money when it excites them, so a big vision moves people", "Money is all that matters", "People are lazy", "Salary doesn't matter"], "He admits it's an imperfect metaphor, since money may not drive you.", [4, 3], "people will work five times harder to make $100,000 than they will to make $50,000"),
    mc("What does Tony say about doing more for others than for yourself?", ["We'll do more for those we care about, which is part of being human and a power to tap into", "It's martyrdom", "It's a weakness", "It's rare"], "He uses his children as an example.", [4, 3], "most of us will do more for others we care about than we'll ever do for ourselves"),
    mc("According to Tony, what must come with the vision besides it being big?", ["Your own big reasons for it. Reasons come first and answers second", "A deadline", "Approval", "A budget"], "Dig for your reasons, not somebody else's. When you find them the lights come on.", [4, 3], "Reasons come first. Answers come second"),
    mc("What does Tony mean by “real riches” in the success cycle?", ["Being rich emotionally, spiritually, in family, physically and financially, which comes from momentum", "Only money", "Only health", "Only time"], "He says people with lots of money can be very poor, and others very rich because they have everything in their life.", [4, 4], "I don't mean just rich financially"),
    mc("According to Tony, what does your potential rest on?", ["Anything another human being has ever pulled off, you have the nervous system for", "Your education", "Your age", "Your luck"], "He says people say “unlimited” without energy, and then wonder why they aren't tapping it.", [4, 4], "anything another human being has ever pulled off on their life, the basis of that you have within your own nervous system"),
    mc("Why does taking action without belief usually not work, as in the 100 calls example?", ["If you don't believe it will work, your actions won't be effective, and results follow belief", "Calls aren't effective", "You need more calls", "People don't answer"], "Massive action is invaluable, but it must be attached to belief.", [4, 4], "it's got to be attached to that box on the far left at the bottom belief"),
    mc("In the downward cycle, what does a poor result do?", ["It reinforces limited belief, so you tap less potential, take less action and get worse results", "It teaches you a lesson", "It motivates you", "It resets everything"], "You end up doing the least to get by. Tony calls that emotional and psychological death.", [4, 4]),
    mc("In the upward cycle, what happens after you get great results?", ["Belief grows, so you tap more potential, take more action and get even greater results", "You plateau", "You relax", "You lose focus"], "That's momentum, in every area of life.", [4, 4]),
    mc("According to Tony, can you be on a plateau in an area of life?", ["No, in each area you're moving in one direction or the other", "Yes, often", "Only in finances", "Only in relationships"], "He says to think about it area by area. Believing “we've been together five years, what can you expect?” sends a relationship downward.", [4, 4], "There's no plateau"),
    mc("According to Tony, how do you change your belief to get out of the cycle?", ["By getting results in advance, through vivid imagining", "By waiting for results", "By changing your potential", "By thinking positively"], "Your potential is already there, and action depends on belief.", [4, 5], "by getting results in advance"),
    mc("What does Tony mean by “emotion is created by motion”?", ["Changing how you breathe, move and gesture changes how you think, feel and behave", "Moving makes you tired", "Emotions are physical only", "Dance is therapy"], "Tony says the way you move determines the way you think and feel.", [4, 5], "emotion is created by motion"),
    mc("In the finger exercise, how much further did Tony expect you to turn the second time?", ["At least 20 to 25% further", "Twice as far", "No difference", "Half as far"], "You could have gone that far the first time. You had the potential but not the certainty.", [4, 5], "I'd be willing to bet you win at least 25% further"),
    mc("According to Tony, why do people with less talent and education sometimes become more effective?", ["They've developed a vision that drives them and enough reasons to figure it out", "They're luckier", "They work longer", "They have more money"], "He says it's vision and reasons that drive effectiveness.", [4, 5], "have less talent than you have, less skill, less ability"),
    mc("According to Tony, what is real success?", ["The ongoing experience of becoming more and maximizing your capabilities, living your own envisioned life, not a thing or amount of money", "A large amount of money", "A title", "Others' approval"], "He says the road to success is always under construction.", [4, 5], "the road to success is always under construction"),
    mc("What does Tony say about followers and leaders and vision?", ["A follower can be given a vision by someone else, but a leader has to create one", "Both need others' visions", "Vision isn't needed by leaders", "Followers create visions"], "That's why you shouldn't live by someone else's script.", [4, 5]),
    mc("According to Tony, what rewards do you get for a good job, and for an excellent one?", ["A good job gets poor rewards and an excellent job gets only good rewards", "Great rewards for both", "No rewards for either", "Excellent gets the best"], "He says it's “how life is wired.” A poor job gets you fired or outsourced.", [4, 6], "You do a good job. You get poor rewards"),
    mc("Where does Tony say all the rewards are?", ["In outstanding, a quarter inch above excellent", "Halfway between good and excellent", "At excellent", "At good"], "Many people give up a quarter inch away from where the rewards are.", [4, 6], "Outstanding is where all the rewards are"),
    mc("Why does Tony say outstanding people make it possible for the rest of us?", ["They show the result is possible and cause us to believe the world can be better", "They set rules", "They tell us what to do", "They lower prices"], "He gives Mandela, Mother Teresa and Princess Diana as examples. The same may be available in how you raise your kids.", [4, 6]),
    mc("In the Olympics example, what does Tony say about fourth place?", ["You get nothing but the memory, which is unfair, but your life is not a race", "A bronze", "Pride", "A sponsor"], "He says even in business we can both win, so don't get in limited metaphors.", [4, 6], "Your life is not a race"),
    mc("How does Tony say you become outstanding?", ["By changing your standards for yourself; it's based on heart, not a skill set", "Through talent", "Through luck", "Through money"], "Heart, vision and reasons, plus skills to plan and organize, can turn a dream into reality.", [4, 6], "It's really based on heart"),
    mc("What did Roger Bannister do differently to break the four-minute mile?", ["He decided he wouldn't break it unless he first broke it in his head, and visualized it over and over", "He ran more", "He used a bull on a rope", "He trained with Greeks"], "Within three years 27 others did it. The success cycle changed because people believed it was possible.", [4, 6], "he would never break that barrier unless he first broke it in his head"),
    mc("What phrase does Tony use about excellence?", ["“Excellent sucks”, meaning you should aim higher than excellent", "“Excellent is enough”", "“Excellent is best”", "“Excellent is rare”"], "He admits it isn't elegant, but he wants a higher standard.", [4, 6], "excellent sucks"),
    mc("What is RPM about, according to Tony's close of Track 6?", ["Vision turned into reality through understanding, emotion, heart and a bit of planning, not mechanics", "Mechanics and tools", "Rules and deadlines", "Systems only"], "He says that's what it's for.", [4, 6], "This is what RPM is about, not mechanics"),
    mc("In the vision exercise, why does Tony say not to make it perfect?", ["The aim is outstanding, not perfect. Skills may not be outstanding yet, but commitment, energy and attitude can be", "Perfect is too slow", "Perfect is impossible to write", "Others won't read it"], "He says the pursuit of a vision bigger than where you are creates growth and enjoyment even if you don't achieve it perfectly.", [4, 7], "your commitment, your energy, your attitude can be"),
    mc("What does the 10-degree shift example show?", ["Little changes accumulate to create big changes in your life", "Directions don't matter", "Small changes are useless", "You need a map"], "A small angle change takes you to a totally different place after a year.", [4, 7], "Little changes do not have small effects on your life"),
    mc("What state does Tony ask you to be in for the vision exercise?", ["Positive anticipation, as if something great could come from this, with breathing and body to match", "Relaxation", "Deep sleep", "Seriousness"], "He has you stand and shake your body out.", [4, 7], "a state of positive anticipation"),
    mc("In the vision for your body, what are “the love handles” compared to?", ["The wall: don't focus on what you don't want, but on where you want to go", "A goal", "A role", "A resource"], "Think of how you'd be at your very best, standing, breathing, and what words describe you.", [4, 7], "The love handles are the wall"),
    mc("Which questions does Tony ask to find your ultimate purpose for a vision?", ["What will it give you to be this person, what changes in your life, and who would you attract and inspire", "How will you do it", "Who will pay", "When will it end"], "He asks about confidence, the example you set for those you love, and how proud you'd feel.", [4, 8], "What will it give you to be this person"),
    mc("What does Tony suggest if you can't picture a perfect vision for yourself?", ["Pretend it's someone else's vision and imagine what it would be like, without trying to be perfect", "Skip it", "Ask a friend to do it", "Wait until tomorrow"], "He also says: “just enjoy it.”", [4, 8], "pretend it's somebody else's vision"),
    mc("Which of these is an example of a resource Tony names for a body vision?", ["A trainer, a program online, a workout partner, music, or your own determination", "More debt", "A better job", "A new car"], "Even pride is a resource. Seeing more resources makes the vision more believable.", [4, 9]),
    mc("What is Tony's Three to Thrive example for the family category?", ["Intimate relationship with his wife, relationship with his kids, relationship with his blood family", "Money, house, car", "Work, rest, play", "Past, present, future"], "For business: serving customers, empowered employees, and financial and marketing plans.", [4, 9], "my intimate relationship with my wife, there's the relationship with my kids, and then there's a relationship with my blood family"),
    mc("What does Tony say about how strict Three to Thrive is?", ["It's a simple tool, so don't wrestle with it. You don't even have to do it", "It's mandatory", "It's a legal rule", "It's the most important step"], "For a body: diet, exercise, structure or mindset about exercise.", [4, 9], "Don't wrestle with this"),
    mc("How does Tony suggest breaking a one-year goal into a 90-day goal?", ["For example, if you want to lose 30 pounds this year, perhaps lose about 8 in the next 90 days", "Repeat it daily", "Wait for the year to end", "Turn it into a dream"], "He says to break it down until you get a plan for this week and this month.", [4, 10], "maybe you can lose 8 pounds"),
    mc("What does Tony say about the stages of a dream becoming real?", ["Conversation is a dream. Visualize it and you'll be excited. Get a plan and it's possible. Schedule it and it's real", "Dream, then wait", "Talk, then forget", "Plan, then drop"], "He wants to make it real, not just a vision.", [4, 10], "Conversation is a dream"),
    mc("What does Tony say the next step is after your goals?", ["Turn each goal into an outcome with a clear, simple plan you can work on this week", "Wait a year", "Share them", "Delete them"], "He says to always return to the vision.", [4, 10]),
    mc("Why does Tony tell you to sit up and stay in a peak state when writing your vision?", ["Stooping and dropping your shoulders collapses the diaphragm and you stop breathing, which affects your state", "To be formal", "To save your back", "To keep writing neat"], "He says to capture the ultimate vision, purpose and roles for each category quickly.", [4, 11], "most people stoop over, drop their shoulders"),
    mc("According to Tony, what is the goal of reviewing Roger's vision?", ["To make the vision and purpose even more juicy and driving, not perfect", "To correct his spelling", "To compare with others", "To grade him"], "Madison playing with her grandchildren, healthy and without back pain, is a vision that excites him.", [4, 13]),
    mc("Which parts of Roger's physical-category plan did Tony say were strong and which needed work?", ["Strong: purpose, roles, three to thrive, resources. To strengthen: the vision's emotion and the one-year goals", "All were weak", "Only resources were strong", "Only goals were strong"], "The vision had little emotional juice in the wording, and his one-year goals were things he'd do, not measurable outcomes.", [4, 12]),
    mc("What did Tony say about his own ultimate vision for his physical area?", ["Health and fitness are his identity, expressed through lifestyle, with exercise, diet and sports part of everything he does", "Lose weight", "Run a marathon", "Look young"], "He says his physiology comes first, and he wants a sporting lifestyle. When he thinks about it, it juices him.", [4, 12], "health and fitness are my identity"),
    mc("According to Tony, how can you make a workout you don't love more enjoyable?", ["Add things like kick-butt music, a show, or visualizing your goals, so it meets more of your needs", "Do it faster", "Do it alone", "Do it without breaks"], "He says pick activities you love and that meet more needs, so you don't need forced discipline.", [4, 12]),
    mc("What does Tony ask you to figure out after setting a purpose?", ["What specific results you'd have to create and change today so the vision really happens, not just a pipe dream", "Who will approve it", "What others think", "When you'll retire"], "He suggests, for example, increasing strength and flexibility by at least 25%, measured by an expert.", [4, 14]),
    mc("According to Tony, what mantra should clarity become?", ["“Clarity is power”: the more specific your vision and goals, the easier to measure and plan", "“Less is more”", "“Plans change”", "“Keep moving”"], "If you're not clear about what you're after, keep making it more clear.", [4, 14], "Clarity is power"),
    mc("According to Tony, what was Roger's real vision beneath being toned and strong?", ["Seeing himself healthy with his daughter Madison, who has her own children", "Becoming an athlete", "Winning a competition", "Looking younger than his friends"], "Sometimes your purpose is really the picture you're going after and enhances your vision.", [4, 14]),
    mc("What does Tony say about the “reduce stress” goal Roger added?", ["Language it with intensity, such as “it'll kill you”, to get your attention, and set goals like quarterly trips", "Ignore stress", "Hire help", "Stress is good"], "Tony says maybe you can't afford not to if you want to be with Madison.", [4, 14]),
    mc("What is the minimum Tony asks you to do for each category?", ["Get your ultimate vision, purpose, resources and goals, using the same process, in peak state", "Write a report", "Interview someone", "Make a budget"], "It took Roger about five minutes and Tony 10 to 15 minutes per category.", [4, 15], "Go create some vision. Go create some purpose"),
    mc("What does Tony say the “grade” of your vision work is?", ["Whether it inspires you, reminds you of your resources, and gives you clarity for that area of life", "Others' approval", "Its length", "Its spelling"], "No one else will look at it. You can't fail at this.", [4, 15], "The grade is, does it inspire you"),
    mc("What does the Day 4 foundation life plan give you in the end?", ["Your areas, roles, vision, purpose, three to thrive, resources, one-year goals and 90-day goals for each, with flexibility", "A daily schedule", "A budget", "A to-do list"], "Tony says that's far more clarity than almost everyone has.", [4, 15], "a really awesome foundation life plan"),
    mc("What will the next two sessions cover, according to Tony?", ["Turning vision into clear outcomes and chunking it, and then the five steps to a master plan", "Time targets", "Roles", "Decision making"], "He says you can't have a day plan or project plan without a plan for your life.", [4, 15]),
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
