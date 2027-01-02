/*
 * Product calls that are still open. Each has a default and can be changed here, in one place.
 * They're listed in docs/build-plan.md and in the pull request.
 */
export const CHOICES = {
  /** What does Today show during the day? "one": one Result at a time, the whole day one tap away. "all": the whole day. */
  todayShows: "one" as "one" | "all",
  /** Do groups show which category they belong to? */
  groupsShowCategory: true as boolean,
  /** Do people who know RPM get their own way in, straight to planning the week? */
  ownPathForRpmPeople: true as boolean,
  /** Are Projects a main page? If not, they're reached from This Week. */
  projectsIsMainPage: true as boolean,
  /** When do people create an account? */
  accountAsk: "afterFirstResult" as "afterFirstResult" | "before",

  /* Our product choices, where the course gives a range or no number */
  /** The course says top three, or five if you're aggressive (TOYL Day 8, track 8) */
  thriveUsual: 3,
  thriveMost: 5,
  /** Days away before someone gets a fresh start instead of an old pile */
  freshStartAfterDays: 21,
  /** Hours of Block Time in a day before we mention it, as plain information */
  fullDayMinutes: 10 * 60,
  /** The hours a calendar shows */
  dayStarts: 6 * 60,
  dayEnds: 22 * 60,
};
