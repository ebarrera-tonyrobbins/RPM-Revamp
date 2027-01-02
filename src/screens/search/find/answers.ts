import { TOPICS } from "@/lib/learn/topics";
import type { Thing } from "./things";

/** The pages of Learn RPM. The answer is right there in the list. */
export const answers = (): Thing[] =>
  TOPICS.map((topic) => ({ id: `learn-${topic.id}`, kind: "Learn RPM", icon: "book", title: topic.title, why: topic.answer, also: topic.also, line: topic.answer, pull: 0.4, act: { do: "go", path: `/learn/${topic.id}` } }));
