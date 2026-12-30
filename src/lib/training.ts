// What you train between moves, and which lesson you picked. Chosen on Play Solo or beside
// the board; both read and write the same choice, kept on this device.
import { pref, setPref } from "./format";
import type { Level } from "./types";

/** What the panel next to the board shows between moves: the tutor, a conversation, a lesson, or quick questions. */
export type BetweenMoves = "tutor" | "talk" | "lesson" | "mixed";

/** The tutor is the default; the old quick-question mode ("mixed") became the tutor. */
export function betweenMoves(): BetweenMoves {
  const m = pref<BetweenMoves>("betweenMoves3", "tutor");
  return m === "mixed" ? "tutor" : m;
}
export const setBetweenMoves = (m: BetweenMoves) => setPref("betweenMoves3", m);

export type ChosenLesson = { id: string; title: string; title_ru: string; level: Level };

const key = (uid: string) => `trainingLesson:${uid}`;

/** The lesson you picked for your games; null = carry on where you left off. */
export const chosenLesson = (uid: string | null | undefined): ChosenLesson | null => {
  const l = uid ? pref<ChosenLesson | null>(key(uid), null) : null;
  return l?.id ? l : null;
};
export function setChosenLesson(uid: string | null | undefined, l: ChosenLesson | null) {
  if (uid) setPref(key(uid), l && { id: l.id, title: l.title, title_ru: l.title_ru, level: l.level });
}
