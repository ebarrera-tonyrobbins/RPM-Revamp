import type { TipId } from "./tips";
import { FIRST } from "./topics/first";
import { WEEKS } from "./topics/weeks";

/*
 * The method, in the order the course teaches it, in our own words.
 * Time of Your Life comes first. Every page says where its teaching is from, and a test checks that those tracks and pages exist.
 * Quotes are word for word from the transcript they name. A test checks that too.
 */
export type Topic = {
  id: string;
  title: string;
  /** The answer in one line. It's what the list and the search show. */
  answer: string;
  text: string[];
  /** Time of Your Life, as "day.track" */
  tracks: string[];
  /** Pages in the Time of Your Life workbook */
  pages?: number[];
  /** Another course, when it says something Time of Your Life doesn't */
  other?: string;
  quote?: { words: string; track: string };
  /** What this app decided by itself, and the course doesn't teach */
  ours?: string;
  /** Words people may look for instead */
  also: string;
  tips: TipId[];
};
export type Part = { name: string; topics: Topic[] };

export const PARTS: Part[] = [...FIRST, ...WEEKS];
export const TOPICS = PARTS.flatMap((part) => part.topics);
export const findTopic = (id: string) => TOPICS.find((topic) => topic.id === id);
/** The page that tells more than a tip does */
export const topicOfTip = (tip: TipId) => TOPICS.find((topic) => topic.tips.includes(tip));

const and = (list: (string | number)[]) => (list.length < 2 ? `${list[0]}` : `${list.slice(0, -1).join(", ")} and ${list.at(-1)}`);
/** "Time of Your Life, Day 1 tracks 8 and 10, and workbook page 60" */
export function sourceOf({ tracks, pages = [], other }: Pick<Topic, "tracks" | "pages" | "other">) {
  const days = [...new Set(tracks.map((track) => track.split(".")[0]))].map((day) => {
    const mine = tracks.filter((track) => track.startsWith(`${day}.`)).map((track) => track.split(".")[1]);
    return `Day ${day} track${mine.length > 1 ? "s" : ""} ${and(mine)}`;
  });
  const book = pages.length ? [`workbook page${pages.length > 1 ? "s" : ""} ${and(pages)}`] : [];
  const parts = [...days, ...book];
  return [`Time of Your Life, ${parts.length > 1 ? `${parts.slice(0, -1).join(", ")}, and ${parts.at(-1)}` : parts[0]}`, other].filter(Boolean).join(". Also ");
}
