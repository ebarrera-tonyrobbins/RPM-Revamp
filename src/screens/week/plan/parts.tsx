import type { ReactNode } from "react";
import { blockMinutesOn, categoriesOf, nameOfBlock, weekPlan, weekThoughts } from "@/lib/data/select";
import type { Data, Day } from "@/lib/data/types";
import { addDays, clock, duration, mondayOf, today, weekOf } from "@/lib/dates";
import type { TipId } from "@/lib/learn/tips";
import { Gather } from "../gather";
import { Hours } from "../hours";
import { weekday } from "../hours/moves";
import { WeekAgain } from "../hours/week-again";
import { Three } from "../three";
import { Categories } from "./categories";
import { thriveOf, timesOf } from "./first-hour";
import { LookBack } from "./look-back";
import { openProjects, Projects } from "./projects";
import { weekWords } from "./which-week";
import { inWeek, resultsOf } from "./week-results";
import { ThisFar } from "./this-far";
import { SetUpToWin } from "./win";

export type PartId = "force" | "categories" | "back" | "projects" | "gather" | "hours" | "three" | "win";
export type PartProps = {
  week: Day;
  go: (id: PartId) => void;
};
type Part = {
  id: PartId;
  /** Its stage, in the words of the course (workbook page 113, TOYL Day 8 tracks 6 to 9). Three stages have only one part. */
  stage: string;
  /** In the folded line, and while it's still ahead */
  name: string;
  /** While it's open */
  title: (week: Day) => string;
  tip?: TipId;
  sub?: (week: Day, data: Data) => string;
  /** The folded line, in the person's own words */
  line: (data: Data, week: Day) => string;
  /** The why that belongs to it, right under it */
  why?: (data: Data) => string;
  /** When there are no words of theirs yet */
  none: string;
  show?: (data: Data) => boolean;
  /** The first part draws itself on the light */
  View?: (props: PartProps) => ReactNode;
};

const PLAN = "Create the plan";
const list = (words: string[]) => words.filter((word) => word.trim()).join(", ");

export const PARTS: Part[] = [
  {
    id: "force",
    stage: "Connect to your driving force",
    name: "Driving force",
    title: () => "Connect to your driving force",
    line: (data) => data.vision || data.purpose,
    why: (data) => (data.vision ? data.purpose : ""),
    none: "Still to write",
  },
  {
    id: "categories",
    stage: "Own your categories",
    name: "Categories",
    title: () => "Own your categories",
    tip: "categories",
    sub: (week, data) => (categoriesOf(data).length ? `How am I doing here? Who do I want to be ${weekWords(week, today())}? What needs to happen now?` : ""),
    line: (data) => list(categoriesOf(data).map((one) => one.name)),
    none: "None yet",
    View: Categories,
  },
  {
    id: "back",
    stage: PLAN,
    name: "Look back",
    title: (week) => (addDays(week, -7) === mondayOf(today()) ? "Look back at this week" : "Look back at last week"),
    line: (data, week) => {
      const days = weekOf(addDays(week, -7));
      return list(data.wins.filter((win) => days.includes(win.day)).map((win) => win.text)) || weekPlan(data, week).missed;
    },
    none: "Nothing written down",
    View: LookBack,
  },
  {
    id: "projects",
    stage: PLAN,
    name: "Projects",
    title: (week) => `What do your projects need ${weekWords(week, today())}?`,
    tip: "project",
    line: (data, week) => list(data.blocks.filter((block) => block.projectId && !block.achievedOn && inWeek(data, week, block.id)).map(nameOfBlock)),
    none: "Nothing this time",
    show: (data) => openProjects(data).length > 0,
    View: Projects,
  },
  {
    id: "gather",
    stage: PLAN,
    name: "Gather",
    title: () => "Gather it into Results",
    line: (data, week) => {
      const results = resultsOf(data, week).length;
      const thoughts = weekThoughts(data, today()).length;
      return [results ? `${results} ${results === 1 ? "Result" : "Results"}` : "", thoughts ? `${thoughts} ${thoughts === 1 ? "thought" : "thoughts"} waiting` : ""].filter(Boolean).join(", ");
    },
    none: "Nothing yet",
    View: ({ week }) => (
      <>
        <ThisFar week={week} />
        <Gather week={week} />
      </>
    ),
  },
  {
    id: "hours",
    stage: PLAN,
    name: "Block Time",
    title: () => "Block Time",
    tip: "blockTime",
    sub: () => "How many hours does each Result get, and on which days? The clock comes later.",
    line: (data, week) => {
      const days = weekOf(week).filter((day) => blockMinutesOn(data, day));
      if (!days.length) return "";
      return `${duration(days.reduce((sum, day) => sum + blockMinutesOn(data, day), 0))} ${days.length === 1 ? `on ${weekday(days[0])}` : `over ${days.length} days`}`;
    },
    none: "No hours yet",
    View: ({ week }) => (
      <>
        <WeekAgain week={week} />
        <Hours week={week} />
      </>
    ),
  },
  {
    id: "three",
    stage: PLAN,
    name: "3 to Thrive",
    title: () => "3 to Thrive",
    tip: "thrive",
    line: (data, week) => list(thriveOf(data, week).map(nameOfBlock)),
    none: "Not chosen yet",
    View: ({ week }) => <Three week={week} titled={false} />,
  },
  {
    id: "win",
    stage: "Set yourself up to win",
    name: "Set up to win",
    title: () => "Set yourself up to win",
    sub: () => "What matters most gets its time first, and a plan for when something gets in the way.",
    line: (data, week) =>
      list(
        thriveOf(data, week).flatMap((block) => {
          const slot = timesOf(data, block, week).find((one) => one.start !== null);
          return slot ? `${weekday(slot.day!)} at ${clock(slot.start!)}` : [];
        }),
      ),
    none: "No times yet",
    View: SetUpToWin,
  },
];
