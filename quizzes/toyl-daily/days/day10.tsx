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

const DAY = 10;
const TITLE = "The Ultimate Victory: Celebrating Your Life";
const TRK: string[] = ["Introduction to the Emotional Flood", "Step 1: \"Blow Out\" the Challenging Times", "Step 2: Flood Yourself with Great Memories", "Step 3: Step into the Future", "More Time in the Zone: Create Magic Moments", "How Will You Play the Game: Your Code of Conduct", "A Terrible Day in Milwaukee", "How Ben Franklin Turned My Life Around", "Signing Books at the Mall", "You Final Assignment: Make Your Code Of Conduct", "One Last Story"];
const RAWQ: Q[] = [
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
      mc("What led Tony to create the emotional flood?", ["He'd flooded himself with negative emotion after being blindsided, and wanted an antidote", "A seminar assignment", "A client request", "His planner design"], "He remembered great moments to flood his body with positive emotion, and three days later he was still vibrating.", [10, 1]),
      mc("What does it mean to “flood” yourself with an emotion?", ["Recall a memory and step in, feeling it as if you're there, so it fills your body", "Think about it from a distance", "Write about it", "Talk about it"], "He pulled the past into the present, with the feelings fully associated.", [10, 1]),
      mc("In Step 1, how do you “blow out” challenging times?", ["Imagine your problems coming at you and vaporising them, quickly and playfully, for about two minutes", "Analyse them", "Write them down", "Ignore them"], "It's a silly warm-up. Brains work on metaphors, and the momentum and smile change your state.", [10, 2]),
      mc("Why does a silly image help clear a negative feeling?", ["Brains work on metaphors, so you get the feeling and momentum even if you don't see it perfectly", "It distracts from stress", "It's a ritual", "It's logical"], "Tony compared how a symbol can have more power than a word.", [10, 2]),
      mc("How do you do Step 2, flooding with great memories?", ["Pick memories of different emotions, step into each, and speed up so they stack", "List them on paper", "Pick one big memory", "Describe them to someone"], "Pride, laughter, determination, excitement, peace, accomplishment, a spiritual moment, and love. Start slow, then faster and faster.", [10, 3]),
      mc("Why include a range of emotions in the memories?", ["Everything you want from your future you've already felt in your past, so it's all available", "To make the exercise longer", "Because variety is fun only", "To avoid sadness"], "The more you stack emotions, the more powerful you feel.", [10, 3]),
      mc("What state do you step into for Step 3?", ["Positive anticipation, like a child who feels something great is about to happen", "Calm", "Focus", "Determination only"], "You associate into images of your future and speed up, making it feel as if it's happening.", [10, 4]),
      mc("How often does Tony suggest doing an emotional flood?", ["A few minutes a day, and at least once a week; make it an outcome in an emotion category", "Once a year", "Only after bad news", "Only in the morning"], "He suggests a category such as emotional juice with an outcome to flood weekly or daily.", [10, 4]),
      mc("What does Tony say about being upset?", ["To be upset you have to forget all the great things in your life", "It's normal", "It can't be changed", "It's always someone else's fault"], "Flooding keeps those memories in your focus.", [10, 4], "in order to be upset, you have to forget all the great things in your life"),
      mc("What is an example of time in the zone?", ["Doing something important but not urgent, like writing someone a note for no reason", "Finishing your inbox", "Working late", "Solving a crisis"], "Tony wants you to pack more magic moments into your life and notice them.", [10, 5]),
      mc("What do the states you live in each day determine?", ["Whether you actually achieve your vision and purpose", "Your schedule", "Your income", "Your friends"], "A vision and purpose aren't enough if you don't ask what states you need to be in regularly.", [10, 6]),
      mc("What was the lesson of the Milwaukee day?", ["Without a set of committed emotional states, he was stressed and reactive, so he created a code of conduct", "Never accept free events", "Plan your travel better", "Hire an assistant"], "He had visions and values but no emotional states he'd demand in advance.", [10, 7]),
      mc("Why does Tony say a code of conduct matters even when things go badly?", ["It's the one thing you can control", "It changes others", "It guarantees success", "It replaces goals"], "Even if it rains on your parade or someone is mean, you can still be the way you've decided.", [10, 8], "that's the one thing I can control"),
      mc("What did Tony do with his list of “be” states over time?", ["Changed it many times for variety", "Never changed it", "Used the same ones as Franklin", "Reduced it to one"], "Examples: be fun, playful, loving, grateful, focused, passionate, disciplined, strong.", [10, 8]),
      mc("How many states should your code of conduct have, and where do you keep it?", ["About six to twelve at most, in front of your book next to your driving force", "One only", "Fifty", "Anywhere you like"], "You should be able to look at it every day and ask “have I been that way?”", [10, 10]),
      mc("What does Tony say shapes the next ten years of your life?", ["Your vision, not your reaction to the environment", "The economy", "Your boss", "Luck"], "You decide what to focus on, what to feel and what to spend your life on.", [10, 10], "It was your vision that shaped it"),
      mc("What does Tony hope you do at the end of the program?", ["Step up and make your life the masterpiece it deserves to be", "Take a long rest", "Listen once", "Share the system"], "He closes with “remember the gifts you've been given, and each day remember to live with passion.”", [10, 11]),
    mc("How does Tony describe what you've gained by Day 10?", ["The equivalent of a master's degree in managing your life, done on your own in 10 days", "A certificate", "A job offer", "A new planner"], "He says you're one of the few who do versus the many who talk.", [10, 1], "equivalent of a master's degree"),
    mc("Why did Tony originally invent the emotional flood?", ["He was blindsided by a partner's destructive actions and spent an hour getting madder, so he needed an antidote", "He read about it", "A client asked", "He was bored"], "He said things had gone so well he hadn't built emotional muscle.", [10, 1], "I need to do a positive emotional flood"),
    mc("How did Tony first 'blow out' the negative images?", ["Pretended to be Luke Skywalker, playfully vaporizing every image and feeling with Star Wars music", "Wrote them down", "Walked away", "Called a friend"], "He wanted to break his pattern like a playful child.", [10, 1], "I'm Luke Skywalker"),
    mc("What state does Tony put himself in before flooding with memories?", ["Positive anticipation, like a child expecting something great", "Calm", "Anger", "Determination"], "He shakes his body out, breathes and closes his eyes.", [10, 1], "state of positive anticipation"),
    mc("Which kinds of memories did Tony bring in during his own flood?", ["Times he felt proud, grateful, achieved something, with different emotions, sped up faster and faster", "Only business wins", "Only family", "Only travel"], "He did it for about 10 minutes and ended vibrating, teary-eyed and grateful.", [10, 1], "times I was really proud of"),
    mc("How long did the effect of Tony's first flood last?", ["Three days later he was still vibrating", "Ten minutes", "An hour", "A day"], "He says it works because it's based on real memories brought from past to present.", [10, 1], "Three days later, I was still vibrating"),
    mc("According to Tony, why do you already have what you want from your future?", ["You want future achievements to feel pride, love or excitement, which you've already felt and can trigger by their anchors", "You already own it", "You can buy it", "You deserve it"], "He says everything you want from the future you already have in your past.", [10, 1], "everything I want from my future I already have in my past"),
    mc("What was the idea for the third stage that Tony added after explaining it to his staff?", ["Step into the future and associate to images of it as if they were already memories", "Share with others", "Write them", "Repeat daily"], "One woman cried when she saw her future child's face.", [10, 1], "what if you stepped into the future"),
    mc("In the Day 10 exercise, what do you do first to get ready?", ["Get in a peak state: stand or sit tall, shake out, breathe and put on a look of excited certainty. If driving, pull over", "Lie down", "Sit quietly", "Take notes"], "Tony asks you to pull over if you're in your car because you'll close your eyes.", [10, 2], "Pull over right now"),
    mc("Why does Tony say 'silly' images work to clear a negative feeling?", ["The brain works on metaphors, like the swastika or the cross, so the image impacts your unconscious", "They are funny", "They are easy", "They are scientific"], "He asks for the word 'yes' with each blow-out.", [10, 2], "our brains work on metaphors"),
    mc("In Step 2, what does Tony ask you to do when each memory appears?", ["Imagine it coming from the distance into your chest, and feel it again: see, hear and feel as if you're there", "Describe it aloud", "Write it down", "Rank it"], "He says you don't have to visualize perfectly, just get the feel.", [10, 3], "Bring it in"),
    mc("Which memory types does Tony cue during the past flood?", ["Pride, laughter, sensual/intimate, gratitude, determination, excitement, peace, fun, accomplishment, friends, learning, spiritual, love and family", "Only success", "Only pain", "Only work"], "He speeds up near the end so you only feel flashes.", [10, 3], "where you felt so grateful"),
    mc("What should you do right after the past flood?", ["Write in a journal how you feel, favourite memories and what you got, because you get better each time", "Rest", "Share it", "Plan"], "Tony says you access parts of memory you haven't used.", [10, 3], "write in a journal"),
    mc("What does Tony say you lose when you're stressed?", ["Perspective: you don't think about the greatness in your life", "Money", "Time", "Friends"], "He recalled being one of the ten lords a-leaping in a first-grade Christmas play.", [10, 3], "You lose perspective"),
    mc("What does Tony say about the benefit of bringing up pride, love and joy?", ["You treat others better, and it's easy to build on success but hard on failure", "You earn more", "You sleep better", "You avoid conflict"], "Don't go looking outside for what's already inside.", [10, 3], "It's easy to build on success"),
    mc("In the future flood, how does Tony tell you to get playful?", ["Pretend you'll get a sneak peek at Christmas gifts, rub your hands, make noise, smile even if fake", "Sit still", "Be serious", "Close your eyes tightly"], "He says if you fake a smile long enough it'll become real.", [10, 4], "if you fake it long enough it'll become real"),
    mc("What does Tony say about the 'sneak peek' framing for the future flood?", ["Imagine your creator is giving you a peek at great moments ahead, little and big, and feel that anticipation now", "It's just a test", "It's only for goals", "It's a prediction"], "He asks for images of achievement, laughter, a romantic moment, friends, joy, family, gratitude and spiritual moments.", [10, 4], "a chance to look into your future"),
    mc("Which future image does Tony ask you to bring in first?", ["Something you're going to be proud of: your ultimate achievement", "A vacation", "A meal", "A purchase"], "Then laughter, a sensual moment, friends, joy, family, gratitude, spiritual connection and more.", [10, 4], "see an image of the future something that you're going to be proud of"),
    mc("What does Tony say would happen if you did the future flood four or five minutes a day?", ["You'd have a better chance of driving where you want instead of hitting the wall, and excitement getting up", "You'd earn more", "You'd sleep less", "You'd stop planning"], "It can get you through tough times.", [10, 4], "driving where you want to drive instead of hitting the wall"),
    mc("According to Tony, how long does an emotional flood effect last, and how do you make it last?", ["Maybe a day or two or three; keep flooding yourself with great memories", "A week", "An hour", "A month"], "He says to be upset you have to forget all the great things in your life.", [10, 4], "Maybe for a day, maybe for two or three"),
    mc("What does Tony suggest as a category outcome for emotional states?", ["Create a category like emotional juice with an outcome of an emotional flood at least weekly, if not daily", "Sleep eight hours", "Meditate on Sundays", "Read monthly"], "He says deciding what to focus on is how you take control of life.", [10, 4], "emotional juice"),
    mc("What does Tony mean by “the more you stack emotions”?", ["The more powerful you feel, and the more time you spend in the zone doing important but not urgent things", "The more tired you are", "The more you spend", "The more you remember"], "He gives the example of writing someone a card for no reason.", [10, 5], "The more you stack emotions"),
    mc("What does Tony suggest as a simple way to give: mentoring?", ["Commit an hour a week to a young person: care, be there, be honest and human, no need to be a genius", "Donate money", "Give a speech", "Hire an intern"], "He says kids today have the most choices and least direction.", [10, 5], "All you have to do is care"),
    mc("What does Tony suggest doing at a convalescent home?", ["Visit a lonely person for an hour with no agenda and help them flood with their great memories", "Donate", "Teach", "Hold a seminar"], "He asks what it would do for you to give without an agenda.", [10, 5], "give without an agenda"),
    mc("According to Tony, what's the point of the 10 days of life planning?", ["To pack more magic moments into your life and stop and celebrate them: be a human being, not a human doing", "To finish tasks faster", "To plan perfectly", "To earn more"], "He says the reason is to notice moments instead of being pressured by to-dos.", [10, 5], "you're not a human doing, you're a human being"),
    mc("What does Tony say makes the difference in whether you achieve your vision and purpose?", ["The states you live in each day, replacing frustration with certainty, focus, creativity and passion, since 'unless you make feeling good a must, gravity is automatic'", "Your skills", "Your money", "Your luck"], "He says contribution can be a category, even small acts that you don't tell anyone about.", [10, 6], "unless you make feeling good a must, gravity is automatic"),
    mc("What true story does Tony tell about why he wants to give back?", ["When his family had no food, someone he never learned the identity of delivered some, which made him believe in people", "A teacher helped him", "A mentor paid fees", "A stranger gave him a job"], "It gave him the desire to give back.", [10, 6], "somebody delivered some there"),
    mc("How does Tony frame the code of conduct question?", ["What state of emotion must I be in regularly, and what kind of person would it take to achieve all I want?", "What do I need to buy?", "What tasks are due?", "Who will help me?"], "He says you take with you who you become.", [10, 6], "What kind of person would it take to achieve all that I want"),
    mc("In the Milwaukee story, how did Tony end up in a seminar booking he didn't want?", ["He agreed to please a promoter, who kept adding a free guest event and radio shows", "He was hired by a company", "It was a favour for a friend", "He lost a bet"], "He wanted to please everybody because he wanted love.", [10, 7], "wanted to please everybody all the time because I wanted love"),
    mc("Which details of Tony's Milwaukee hotel stuck out?", ["Dead hunting trophies on the walls, a mildewed smell, a slow elevator and an orange shag-carpeted 'presidential suite'", "A luxury penthouse", "A pool", "A noisy bar"], "He arrived at 2 a.m. and found messages about a 7 a.m. radio show.", [10, 7], "orange shag"),
    mc("How did Tony behave the next morning, and why?", ["He was short with the promoter and snapped at a radio host, because he had no code of conduct for his states", "He stayed calm", "He cancelled", "He praised everyone"], "He admitted it was immature and felt terrible.", [10, 7], "I don't have any list of code of conduct at this point in my life"),
    mc("What did Tony do in the limousine while killing half an hour?", ["He asked the driver to take him somewhere pretty, realised he was being a jerk off the air, read his mission statement and decided he needed something else", "Slept", "Called his wife", "Went to the hotel"], "He said it wasn't how he wanted to live his life.", [10, 7], "I'm being a jerk off the air"),
    mc("What did Jim Rohn teach Tony about reading?", ["Read 30 minutes a day no matter what; miss a meal but don't miss reading", "Read only business books", "Read at night", "Read aloud"], "Tony carries a book everywhere. He found Ben Franklin's autobiography in a used bookstore.", [10, 8], "read 30 minutes a day no matter what"),
    mc("What did Ben Franklin do at 26 that gave Tony the idea?", ["He listed virtues to live by every day and measured himself, since you can't manage what you don't measure", "He started a business", "He wrote a book", "He joined a society"], "Franklin had about 12 virtues he'd keep no matter what happened.", [10, 8], "12 emotional states, 12 virtues"),
    mc("What does Tony say is the one thing he can control, unlike a promoter, the weather or others?", ["The state he's in each day, through what he focuses on, says to himself, and how he breathes and moves", "His schedule", "His income", "His audience"], "That's why he created a code of conduct.", [10, 8], "the state that I'm going to be in every single day"),
    mc("Which list did Tony write for his first code of conduct?", ["Be fun, playful, loving, nice, grateful, focused, flexible, passionate, disciplined, strong, healthy, smart, romantic, cheerful, an example", "Work, rest, play", "Win, lead, earn", "Think, plan, act"], "He asked how he is at his best, when he's just being himself.", [10, 8], "be fun, be playful, be loving"),
    mc("How did Tony use the code of conduct at day's end?", ["Ask 'have I been this way today?', and if he'd missed one, do something to be that way, such as call someone and be outrageous", "Rate himself", "Reward himself", "Report to others"], "He said he also changed his list many times for variety.", [10, 8], "have I been this way today"),
    mc("What happened to Tony's day after he adopted his new standards for the radio interviews?", ["He became playful and curious in each interview, and it went from a pain to a transformation", "It got worse", "Nothing changed", "He cancelled them"], "He developed a new outcome for how the day would be and knew why: this is who he is at his core.", [10, 8], "my day went from totally a pain to totally transform"),
    mc("What did the mall signing look like when Tony arrived, and what was the problem?", ["A throne and stacked books for his first book, Unlimited Power, but the store's ad hadn't run, so nobody knew", "A huge crowd", "A closed mall", "Wrong book"], "The manager asked him to still sign books to help sell them.", [10, 9], "the ad comes out tomorrow we screwed up"),
    mc("How did Tony draw a crowd at the signing?", ["He acted playfully, pretended to be on Wheel of Fortune, and raved about the author Tony Robbins until people gathered", "He paid people", "He gave a talk", "He used a microphone"], "He was living by his code of conduct: be playful, be outrageous.", [10, 9], "I pretended I was on Wheel of Fortune"),
    mc("How did the woman at the signing realize who Tony was?", ["He held the book's photo next to his own face after she called the author handsome", "He told her", "She saw his badge", "A friend told her"], "They all laughed and he signed many books.", [10, 9], "I put the picture next to my own face"),
    mc("What did Tony do for the woman with four kids whose husband left?", ["He signed the book as a gift and invited her to the free seminar, and later the three-day seminar as his guest", "He gave her money", "He sold her a program", "He called her husband"], "She cried, and he held her little boy on his lap.", [10, 9], "my husband left me, and I have these four kids"),
    mc("Why did Tony cry afterwards?", ["He realised he'd been so busy doing for others that he'd lost a part of himself and forgotten what his life was about", "He was exhausted", "He lost money", "He was embarrassed"], "He said he's never lost that feeling since.", [10, 9], "I'd lost a part of myself up until that day"),
    mc("What did Tony do on the elevator with Betty?", ["Spun around, joked 'you're probably wondering why I called this meeting', learned she saved to let her kids swim, walked her to her room and praised her as a mom", "Ignored her", "Gave her money", "Sold her a book"], "She was beaming.", [10, 9], "you're probably wondering why I called this meeting with you"),
    mc("What did Tony do back in the presidential suite, and what did he call that day?", ["He rolled in the shag carpet laughing and said it was the day he got his life back and created a code of conduct", "He slept", "He cried", "He called his wife"], "Tony says that day turned his life around.", [10, 9], "this is the day I got my life back"),
    mc("What does Tony say will happen to the next ten years if you don't shape them?", ["They'll pass in no time; he wants you to know your vision, not reaction to the environment, shaped them", "They will be easy", "They'll be long", "They'll repeat"], "He thanked you for spending the time.", [10, 10], "It was your vision that shaped it"),
    mc("What instructions does Tony give for your code of conduct list?", ["Write 'be' in front of each state, and keep only six, seven, eight, nine, or twelve at most, in the front of your book by your driving force", "Write 30 states", "Keep it secret", "Review it yearly"], "He says if you're in the right state, you'll do what's right without a strategy.", [10, 10], "write the word be in front of each of them"),
    mc("What did Tony say about achievement and direction in his closing?", ["Achievement is less important than direction: keep heading the right way and you'll get your dream or something better", "Achievement is everything", "Direction is luck", "Both are equal"], "He said the creator guides us to something better.", [10, 10], "achievement is less important than direction"),
    mc("What song did Tony hear at 17, and what did it spark?", ["Neil Diamond's 'I Am, I Said', which turned self-pity into determination to show who he is and figure out how to manage his life", "A Beatles song", "A hymn", "A radio ad"], "He said he found his courage after that.", [10, 11], "I Am, I said"),
    mc("What paraphrased quote does Tony close with?", ["Don't follow me for I am not your leader, and do not lead me because I will not follow you, but walk beside me and be my friend", "Carpe diem", "To thine own self be true", "Know thyself"], "He ends: 'You have all the time there is. Use it well. And each day, remember to live with passion.'", [10, 11], "walk beside me now and be my friend"),
    mc("According to Tony, what's your capacity for managing your life?", ["As you increase capacity you'll likely go for more and get stressed again, so keep getting better in a never-ending journey", "It's fixed", "It's tiny", "It shrinks"], "He urges listening again and again and applying it.", [10, 10], "increase your capacity again"),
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
