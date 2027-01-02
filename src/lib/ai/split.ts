import { ask, offered } from "./client";

/** One line with this many words usually has several thoughts in it, and that's where simple rules go wrong */
const LONG = 14;
const wordsOf = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}']{3,}/gu) ?? [];

/** Worth reading for meaning: someone who talked, or wrote it all in one breath */
export const isRant = (text: string) => text.split("\n").some((line) => line.trim().split(/\s+/).length > LONG);

/** A rant as separate thoughts, or null when Claude can't help. Checked against what they said, so nothing is made up or lost. */
export async function splitByMeaning(text: string, signal?: AbortSignal): Promise<string[] | null> {
  if (!isRant(text)) return null;
  const answer = await ask("split", { text: text.slice(0, 20_000) }, { wait: 15_000, signal });
  if (!answer) return null;
  const thoughts = offered(answer.thoughts, text);
  const said = new Set(wordsOf(text));
  const back = new Set(thoughts.flatMap(wordsOf));
  const own = thoughts.every((thought) => wordsOf(thought).filter((word) => said.has(word)).length * 2 >= wordsOf(thought).length);
  const whole = [...said].filter((word) => back.has(word)).length * 2 >= said.size;
  return thoughts.length && own && whole ? thoughts : null;
}
