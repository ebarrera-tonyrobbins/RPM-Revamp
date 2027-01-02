import type { LifeColor } from "@/lib/data/types";

/** The words in the opening sentence. Each has its own color, and an example that's only an example. */
export const PARTS: { word: string; name: string; area: "Personal" | "Professional"; color: LifeColor; like: string }[] = [
  { word: "family", name: "Family", area: "Personal", color: "coral", like: "My kids feel that I'm really here" },
  { word: "health", name: "Health", area: "Personal", color: "teal", like: "I wake up with energy to spare" },
  { word: "love", name: "Love", area: "Personal", color: "rose", like: "We laugh together again" },
  { word: "money", name: "Money", area: "Personal", color: "gold", like: "I decide with my heart, not my bank account" },
  { word: "work", name: "Work", area: "Professional", color: "blue", like: "I'm proud of what I make, and home for dinner" },
  { word: "mind", name: "Mind", area: "Personal", color: "violet", like: "My head is quiet when I go to bed" },
  { word: "friends", name: "Friends", area: "Personal", color: "sky", like: "I see my people, not only text them" },
];
export const likeOf = (name: string) => PARTS.find((part) => part.name === name)?.like;
