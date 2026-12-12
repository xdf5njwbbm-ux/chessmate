// Ways to answer the conversation partner besides typing: pick the right reply,
// build it from word tiles, fill in a missing word, listen without the text, or
// answer out loud. Everything here is pure (no React), so it can be tested.

import { BANK } from "./bank.ts";
import { hints, render, type Memory, type State } from "./engine.ts";
import { low, tokens } from "./understand.ts";
import { lvlRank, type Beat, type T } from "./types.ts";

export type Practice = "pick" | "build" | "fill" | "listen" | "say" | "type";

export const PRACTICES: { v: Practice; label: string; about: string }[] = [
  { v: "pick", label: "Pick the answer", about: "Choose the reply that fits the question." },
  { v: "build", label: "Build the answer", about: "Tap the words in the right order." },
  { v: "fill", label: "Fill the gap", about: "Choose the missing word." },
  { v: "listen", label: "Listen and answer", about: "Hear the question with the text hidden, then pick your reply." },
  { v: "say", label: "Say it out loud", about: "Answer with your voice." },
  { v: "type", label: "Type your answer", about: "Write your own answer in Ukrainian." },
];

/** The order questions rotate through, so no two in a row are answered the same way. */
export const PRACTICE_CYCLE: Practice[] = ["pick", "type", "build", "say", "fill", "listen"];

/** A small seeded random, so a question's options don't reshuffle on every render. */
export function seeded(seed: number): () => number {
  let s = Math.abs(Math.floor(seed)) % 4294967296 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffle<X>(a: X[], r: () => number): X[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Same words in the same order, ignoring case, apostrophes, stress marks and punctuation. */
export const sameWords = (a: string, b: string) => tokens(a).join(" ") === tokens(b).join(" ");

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean);

// ---------------------------------------------------------------- which practice

export type Can = { models: T[]; voice: boolean; structured: boolean };

/** Whether a kind of practice works for this question. */
export function possible(kind: Practice, can: Can): boolean {
  if (kind === "type") return true;
  if (kind === "say") return can.voice;
  if (!can.structured || !can.models.length) return false;
  if (kind === "build") return can.models.some(buildable);
  if (kind === "fill") return can.models.some((m) => blankable(m) != null);
  return true; // pick, listen
}

/**
 * The practice for the n-th answer: the next kind in the cycle that's switched
 * on and works here. Typing is the fallback.
 */
export function practiceFor(n: number, enabled: Practice[], can: Can): Practice {
  const on = PRACTICE_CYCLE.filter((k) => enabled.includes(k));
  for (let i = 0; i < on.length; i++) {
    const k = on[(n + i) % on.length];
    if (possible(k, can)) return k;
  }
  return "type";
}

/** The next kind after `kind` that works here ("Answer another way"). */
export function nextPractice(kind: Practice, enabled: Practice[], can: Can): Practice {
  const on = PRACTICE_CYCLE.filter((k) => enabled.includes(k) || k === "type");
  const at = Math.max(0, on.indexOf(kind));
  for (let i = 1; i <= on.length; i++) {
    const k = on[(at + i) % on.length];
    if (possible(k, can)) return k;
  }
  return "type";
}

// ---------------------------------------------------------------- the partner's example answers

/** Example answers for the current question, in the learner's forms (none for a note or an empty beat). */
export function modelsFor(st: State, mem: Memory, myName?: string | null): T[] {
  return hints(st, mem, myName)
    .map(({ ru, en }) => ({ ru: ru.trim(), en }))
    .filter((m) => m.ru && !/[{}[\]]/.test(m.ru));
}

// ---------------------------------------------------------------- pick (and listen)

export type PickOption = { ru: string; en: string; ok: boolean };

/** Every beat with the topic or scenario it belongs to (so wrong answers come from other conversations). */
let ALL: { beat: Beat; group: string }[] | null = null;
function allBeats() {
  ALL ??= [
    ...Object.entries(BANK.topics).flatMap(([id, t]) => t.beats.map((beat) => ({ beat, group: `t:${id}` }))),
    ...BANK.scenarios.flatMap((s) => s.beats.map((beat) => ({ beat, group: `s:${s.id}` }))),
    ...BANK.openers.map((beat) => ({ beat, group: "openers" })),
    ...BANK.quick.map((beat) => ({ beat, group: "quick" })),
  ];
  return ALL;
}

/**
 * One reply that fits and two that answer other questions. The wrong ones come
 * from other topics, have at least three words, and share few words with the
 * right one, so they're clearly about something else.
 */
export function pickTask(st: State, mem: Memory, myName: string | null | undefined, models: T[], seed: number): PickOption[] | null {
  if (!models.length) return null;
  const r = seeded(seed);
  const right = models[Math.floor(r() * models.length)];
  const curId = st.cur?.id ?? "";
  const group = allBeats().find((b) => b.beat.id === curId)?.group;
  const rank = lvlRank(st.level);
  const rightWords = new Set(models.flatMap((m) => tokens(m.ru)));
  const seen = new Set(models.map((m) => tokens(m.ru).join(" ")));
  const pool: T[] = [];
  for (const { beat, group: g } of allBeats()) {
    if (beat.id === curId || (group && g === group)) continue;
    if (beat.level && lvlRank(beat.level) > rank) continue;
    for (const m of beat.models) {
      const t = render(m, st, mem, myName);
      const toks = tokens(t.ru);
      if (toks.length < 3 || /[{}[\]]/.test(t.ru)) continue;
      const key = toks.join(" ");
      if (seen.has(key)) continue;
      const shared = toks.filter((w) => rightWords.has(w)).length;
      if (shared / toks.length > 0.4) continue;
      seen.add(key);
      pool.push({ ru: t.ru, en: t.en });
    }
  }
  if (pool.length < 2) return null;
  const wrong = shuffle(pool, r).slice(0, 2);
  return shuffle([{ ...right, ok: true }, ...wrong.map((w) => ({ ...w, ok: false }))], r);
}

// ---------------------------------------------------------------- build

const buildable = (m: T) => {
  const n = words(m.ru).length;
  return n >= 3 && n <= 10;
};

export type BuildTask = { target: T; tiles: string[] };

/** One example answer, its words shuffled (never in the right order already). */
export function buildTask(models: T[], seed: number): BuildTask | null {
  const ok = models.filter(buildable);
  if (!ok.length) return null;
  const r = seeded(seed);
  const target = ok[Math.floor(r() * ok.length)];
  const w = words(target.ru);
  let tiles = shuffle(w, r);
  if (sameWords(tiles.join(" "), target.ru)) tiles = [...w.slice(1), w[0]];
  if (sameWords(tiles.join(" "), target.ru)) tiles = [...w].reverse();
  return { target, tiles };
}

// ---------------------------------------------------------------- fill the gap

/** The word to leave out: the longest real word that isn't the first one (a capital would give it away). */
function blankable(m: T): number | null {
  const w = words(m.ru);
  if (w.length < 3) return null;
  let best: number | null = null;
  let bestLen = 2;
  for (let i = 1; i < w.length; i++) {
    const core = w[i].replace(/^[^\p{L}]+|[^\p{L}-]+$/gu, "");
    if (!/^[\p{L}-]+$/u.test(core)) continue;
    if (core.length > bestLen) {
      best = i;
      bestLen = core.length;
    }
  }
  return best;
}

export type FillTask = { target: T; before: string; after: string; answer: string; options: string[] };

/** Word pool for wrong options: every plain word in the example answers. */
let WORDS: string[] | null = null;
function wordPool() {
  WORDS ??= [...new Set(allBeats().flatMap(({ beat }) => beat.models.flatMap((m) => words(m.ru))).map((w) => w.replace(/^[^\p{L}]+|[^\p{L}-]+$/gu, "")).filter((w) => /^[а-яєіїґ'-]{3,}$/.test(w)))];
  return WORDS;
}

/** An example answer with one word missing, and three words to choose from. */
export function fillTask(models: T[], seed: number): FillTask | null {
  const ok = models.filter((m) => blankable(m) != null);
  if (!ok.length) return null;
  const r = seeded(seed);
  const target = ok[Math.floor(r() * ok.length)];
  const w = words(target.ru);
  const i = blankable(target)!;
  const tok = w[i];
  const lead = tok.match(/^[^\p{L}]*/u)![0];
  const trail = tok.match(/[^\p{L}-]*$/u)![0];
  const answer = tok.slice(lead.length, tok.length - trail.length);
  const inSentence = new Set(tokens(target.ru));
  const a = low(answer);
  const candidates = wordPool().filter((x) => !inSentence.has(low(x)) && Math.abs(x.length - answer.length) <= 3);
  // wrong words in the same form (same ending) make it about grammar and meaning, not just spotting
  const sameEnding = candidates.filter((x) => low(x).slice(-2) === a.slice(-2));
  const pick = shuffle(sameEnding.length >= 2 ? sameEnding : candidates, r).slice(0, 2);
  if (pick.length < 2) return null;
  return {
    target,
    before: [...w.slice(0, i), lead].join(" ").trimEnd(),
    after: trail + (i + 1 < w.length ? " " + w.slice(i + 1).join(" ") : ""),
    answer,
    options: shuffle([answer, ...pick], r),
  };
}
