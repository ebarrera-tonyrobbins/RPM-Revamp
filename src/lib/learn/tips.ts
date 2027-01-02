/*
 * One-minute answers, shown beside the thing they explain. Plain words, our own.
 * source says where the course teaches it, so anyone can check. "ours" marks product choices the course doesn't teach.
 */
export type Tip = { title: string; text: string[]; source: string };

export const TIPS = {
  capture: {
    title: "Get it out of your head",
    text: ["A thought you keep in your head goes round and round. Put it here and let it go.", "Most thoughts wait for your weekly plan. Only pick a day when it has to be that day."],
    source: "Time of Your Life, Day 6 track 2 and Day 8 track 5",
  },
  sorted: {
    title: "How these were sorted",
    text: ["Simple rules looked for words like “school” or “invoice” and put thoughts about the same part of life together. They don't understand what you mean. You do.", "Drag a thought to another group, or use its menu."],
    source: "Our own rules, not part of the course",
  },
  sortedByAi: {
    title: "How these were sorted",
    text: ["Claude, an AI, read your thoughts and put together what seems to lead to the same Result. It can be wrong. You know what you mean.", "Drag a thought to another group, or use its menu. You can turn AI off in Settings."],
    source: "Our own product choice, not part of the course",
  },
  group: {
    title: "Fewer things than it felt like",
    text: ["Your mind holds three things easily. After that, everything feels like too much.", "Ask which of these belong together, because they lead to the same Result."],
    source: "Time of Your Life, Day 5 tracks 4 and 5",
  },
  result: {
    title: "What do I really want?",
    text: ["A Result is what you're after, not what you have to do. “Call the school” is an action. “My son feels at home in his class” is a Result.", "Make it specific enough that you'd know you got it."],
    source: "Time of Your Life, Day 5 tracks 1 and 2",
  },
  purpose: {
    title: "Why is it a must?",
    text: ["The reason is what carries you when the day gets hard. Use words that move you, and say who it's for.", "One honest line beats three impressive ones."],
    source: "Time of Your Life, Day 1 tracks 8 and 10, and workbook page 60",
  },
  plan: {
    title: "A menu, not a list",
    text: ["List everything that could get you there. You don't have to do it all.", "If you get the Result with actions left over, you're done."],
    source: "Time of Your Life, Day 5 track 8, and workbook pages 60 and 65",
  },
  musts: {
    title: "The few that matter most",
    text: ["Star the few actions that make most of the difference. If the day falls apart, those are the ones you keep."],
    source: "Time of Your Life, Day 6 track 7, and workbook pages 65 and 67",
  },
  minutes: {
    title: "How long will it really take?",
    text: ["A guess is enough. Adding them up keeps you honest about what fits, and the musts alone often take less time than you'd think."],
    source: "Time of Your Life, Day 6 tracks 6 and 7",
  },
  blockTime: {
    title: "Time for a Result",
    text: ["Block Time belongs to a Result, not to one action. When the time comes, choose whatever moves it most.", "When something gets in the way, it moves to another time. It only goes when the Result doesn't need it."],
    source: "Time of Your Life, Day 6 tracks 3 and 4, and workbook page 67",
  },
  appointments: {
    title: "Appointments stay put",
    text: ["An appointment has a fixed time, usually with someone else. Block Time fits around it."],
    source: "Time of Your Life, Day 6 tracks 4 and 11",
  },
  thrive: {
    title: "3 to Thrive",
    text: ["If everything went wrong and you only got these, it would still be a great week. Pick three. Five at most."],
    source: "Time of Your Life, Day 8 track 8 and workbook page 113",
  },
  week: {
    title: "Why plan the week first?",
    text: ["Looking at the whole week lets you put time where it matters before the days fill up. Details wait until each morning."],
    source: "Time of Your Life, Day 8 tracks 5 and 8",
  },
  picture: {
    title: "Picture it done",
    text: ["Close your eyes and see this day finished, with these Results in your hands. It takes a few seconds, and you go that much further."],
    source: "Time of Your Life, Day 6 track 11",
  },
  close: {
    title: "Celebrate first",
    text: ["Stop before you make another list. What was great? What do you want to remember? Then settle what's left, so nothing follows you to bed."],
    source: "Time of Your Life, Day 6 tracks 4, 9 and 11. Celebrating before settling is our product choice.",
  },
  roughDay: {
    title: "When the day falls apart",
    text: ["Keep the musts, let the rest wait. Your Results stay the same, and the plan gets smaller."],
    source: "RPM Fast Track, sessions 2 and 3. The switch itself is our product choice.",
  },
  categories: {
    title: "The lasting parts of your life",
    text: ["Projects end. Categories stay: your health, your family, your work. Give each a name that makes you want to open it."],
    source: "Time of Your Life, Day 3 tracks 3 and 9, and Day 7 track 7",
  },
  vision: {
    title: "Start from the life you want",
    text: ["Your vision is what you want your life to be. Your purpose is why. Read them before you look at any list."],
    source: "Time of Your Life, Day 4 tracks 7 and 8, and Day 8 track 6",
  },
  roles: {
    title: "Who are you here?",
    text: ["Name who you are in this part of life, in words that lift you. In the course, a teacher becomes “a developer of the human spirit”."],
    source: "Time of Your Life, Day 3 tracks 10 and 11",
  },
  categoryThrive: {
    title: "Three places to focus",
    text: ["If you could only work on three things in this part of life, which would change the most?"],
    source: "Time of Your Life, Day 4 track 9 and workbook page 51",
  },
  resources: {
    title: "More to work with than you think",
    text: ["People who could help, a place, a tool, something you already know. Your pride or your determination counts too. Write down whatever could make this easier."],
    source: "Time of Your Life, Day 4 track 9",
  },
  outcomes: {
    title: "A year, and 90 days",
    text: ["Say what you want here a year from now, then what has to be true in the next 90 days. Each can become a project or a Result."],
    source: "Time of Your Life, Day 4 track 10 and Day 8 track 4",
  },
  project: {
    title: "When one Result isn't enough",
    text: ["A project is a big Result that takes weeks or months, and several smaller Results to reach."],
    source: "Time of Your Life, Day 7 track 2",
  },
  savedPlan: {
    title: "A plan worth using again",
    text: ["When a plan works, keep it. Next time you start from something that already got you there. The course calls it a Pathway to Power."],
    source: "Time of Your Life, Day 7 track 5 and workbook page 89",
  },
  leverage: {
    title: "You're still the one responsible",
    text: ["Hand over the Result and its why, not only the task. Let them find their own way there, and check in before it's due, not after it's late."],
    source: "Time of Your Life, Day 6 track 5 and Day 7 track 6, and RPM Fast Track, session 5",
  },
  moments: {
    title: "Wins and magic moments",
    text: ["A win is something you achieved. A magic moment is something you want to remember. Write both down, or the year turns into a blur."],
    source: "Time of Your Life, Day 6 tracks 4 and 9, and Day 10 track 5",
  },
  ahead: {
    title: "One plan isn't enough",
    text: ["What's likely to get in the way? Decide now what you'll do if it does."],
    source: "Time of Your Life, Day 8 track 9",
  },
} satisfies Record<string, Tip>;
export type TipId = keyof typeof TIPS;
