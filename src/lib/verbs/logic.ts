// The 100-verb lesson's logic: groups, practice scopes, quiz builders, mastery and the
// review list, and the sentence checks for the sentence-building activity. No React here,
// so the tests can run it directly.

import { PERSON_SLOTS, VERBS, formOf, slotLabel, verb, type Slot, type Verb } from "./data.ts";
import { ASPECT_PAIRS } from "./aspect.ts";
import { normalizeRu, similarity } from "../ukrainian.ts";
import { check, type Fix } from "../roleplay/correct.ts";

// ---------------------------------------------------------------- randomness

let rand = Math.random;
/** Tests can make shuffles repeatable. */
export const setRandom = (r: () => number) => { rand = r; };

export function shuffle<T>(a: readonly T[]): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ---------------------------------------------------------------- groups and scopes

export type Group = { g: number; level: "A2" | "B1"; from: number; to: number; ids: number[] };
export const GROUPS: Group[] = Array.from({ length: 10 }, (_, k) => ({
  g: k + 1,
  level: k < 5 ? "A2" : "B1",
  from: k * 10 + 1,
  to: k * 10 + 10,
  ids: Array.from({ length: 10 }, (_, j) => k * 10 + j + 1),
}));
export const groupOf = (n: number) => Math.ceil(n / 10);

export type ScopeKey = "all" | "A2" | "B1" | "impf" | "pf" | "hard" | "review" | `g${number}`;

/** All the imperfectives together and all the perfectives together. A biaspectual verb (організувати) is in both. */
export const ASPECT_GROUPS: { key: "impf" | "pf"; title: string; ru: string; ids: number[] }[] = [
  { key: "impf", title: "Imperfective", ru: "Недоконаний вид", ids: VERBS.filter((v) => v.aspect !== "pf").map((v) => v.n) },
  { key: "pf", title: "Perfective", ru: "Доконаний вид", ids: VERBS.filter((v) => v.aspect !== "impf").map((v) => v.n) },
];

export function scopeLabel(s: ScopeKey): string {
  if (s === "all") return "All 100";
  if (s === "A2") return "A2 · 1–50";
  if (s === "B1") return "B1 · 51–100";
  if (s === "impf") return "All imperfectives";
  if (s === "pf") return "All perfectives";
  if (s === "hard") return "Marked difficult";
  if (s === "review") return "Review list";
  const g = GROUPS[Number(s.slice(1)) - 1];
  return `Group ${g.g} · ${g.from}–${g.to}`;
}

export function scopeIds(s: ScopeKey, save: Pick<VerbSave, "cards" | "review">): number[] {
  if (s === "all") return VERBS.map((v) => v.n);
  if (s === "A2") return VERBS.filter((v) => v.level === "A2").map((v) => v.n);
  if (s === "B1") return VERBS.filter((v) => v.level === "B1").map((v) => v.n);
  if (s === "impf") return ASPECT_GROUPS[0].ids;
  if (s === "pf") return ASPECT_GROUPS[1].ids;
  if (s === "hard") return Object.entries(save.cards).filter(([, m]) => m === "hard").map(([n]) => Number(n)).sort((a, b) => a - b);
  if (s === "review") return Object.keys(save.review).map(Number).sort((a, b) => a - b);
  const g = GROUPS[Number(s.slice(1)) - 1];
  return g ? g.ids : [];
}

// ---------------------------------------------------------------- telling meanings apart

const STOP = new Set(["to", "in", "be", "with", "a", "an", "the", "for", "of", "on", "once", "completely", "successfully", "fully", "regularly", "someone", "something", "specific", "situation"]);
const words = (en: string) => en.toLowerCase().replace(/[()/,]/g, " ").split(/\s+/).filter((w) => w && !STOP.has(w));

/** Two verbs mustn't be offered as alternatives to each other: same spelling, same meaning group or overlapping English. */
export function clash(a: Verb, b: Verb): boolean {
  if (a.n === b.n || a.inf === b.inf || a.sense === b.sense) return true;
  const wa = words(a.en);
  return words(b.en).some((w) => wa.includes(w));
}

/** Ukrainian label that tells same-spelled verbs apart: "відповідати (на)". */
export const ukLabel = (v: Verb) => (v.hint ? `${v.inf} (${v.hint})` : v.inf);
export const ukLabelStressed = (v: Verb) => (v.hint ? `${v.st} (${v.hint})` : v.st);

/** Three verbs that can't be confused with `v` or with each other, closest in level first. */
export function distractors(v: Verb, n = 3, prefer?: (x: Verb) => boolean): Verb[] {
  const ok = VERBS.filter((x) => !clash(v, x));
  const near = shuffle(ok.filter((x) => (prefer ? prefer(x) : x.level === v.level)));
  const far = shuffle(ok.filter((x) => !(prefer ? prefer(x) : x.level === v.level)));
  const out: Verb[] = [];
  for (const x of [...near, ...far]) {
    if (out.length >= n) break;
    if (out.some((y) => clash(x, y) || y.en === x.en)) continue;
    out.push(x);
  }
  return out;
}

// ---------------------------------------------------------------- multiple choice

export type McQ = { v: number; opts: number[] };

export function buildMC(ids: number[]): McQ[] {
  return shuffle(ids).map((n) => {
    const v = verb(n);
    return { v: n, opts: shuffle([n, ...distractors(v).map((x) => x.n)]) };
  });
}

/** Why the picked meaning is wrong, in plain English. */
export function explainMC(v: Verb, picked: Verb): string {
  const parts = [`You picked “${picked.en}” — that's «${ukLabel(picked)}». «${ukLabel(v)}» means “${v.en}”${v.nuance ? ` (${v.nuance})` : ""}.`];
  if (picked.inf.slice(0, 3) === v.inf.slice(0, 3)) parts.push(`They start the same way (${v.inf.slice(0, 3)}-), but the rest of the word changes the meaning.`);
  return parts.join(" ");
}

// ---------------------------------------------------------------- fill in the blank

export type FillQ = { v: number; opts: string[] };

const capitalize = (s: string) => s[0].toUpperCase() + s.slice(1);

/** The example sentence with the verb blanked out. */
export function blanked(v: Verb): string {
  const i = v.ex.uk.toLowerCase().indexOf(v.ex.form.toLowerCase());
  return v.ex.uk.slice(0, i) + "_____" + v.ex.uk.slice(i + v.ex.form.length);
}
const startsSentence = (v: Verb) => v.ex.uk.toLowerCase().indexOf(v.ex.form.toLowerCase()) === 0;

/** Four choices: the right form, the same verb in the wrong form, and two other verbs in the same form. */
export function fillOptions(v: Verb): string[] {
  const slot = v.ex.slot;
  const right = v.ex.form.toLowerCase();
  const sameVerb = slot === "inf" ? v.pres[0] : v.inf;
  const others = distractors(v, 6, (x) => x.aspect === v.aspect)
    .map((x) => formOf(x, slot))
    .filter((f) => f !== right && f !== sameVerb);
  const opts = [right, sameVerb, ...[...new Set(others)].slice(0, 2)];
  return shuffle(opts.map((o) => (startsSentence(v) ? capitalize(o) : o)));
}

export function buildFill(ids: number[]): FillQ[] {
  return shuffle(ids).map((n) => ({ v: n, opts: fillOptions(verb(n)) }));
}

/** Which verb a form belongs to (for explaining a wrong pick). */
export function ownerOf(form: string): { v: Verb; slot: Slot } | null {
  const f = form.toLowerCase();
  for (const v of VERBS) {
    if (v.inf === f) return { v, slot: "inf" };
    const i = v.pres.indexOf(f);
    if (i >= 0) return { v, slot: PERSON_SLOTS[i] };
    const j = v.past.indexOf(f);
    if (j >= 0) return { v, slot: (["pm", "pf", "pp"] as const)[j] };
  }
  return null;
}

/** Why a picked form doesn't fit the example. */
export function explainFill(v: Verb, picked: string): string {
  const p = picked.toLowerCase();
  const right = v.ex.form.toLowerCase();
  const label = slotLabel(v, v.ex.slot);
  if (p === v.inf && v.ex.slot !== "inf") return `«${v.inf}» is the infinitive — the dictionary form. This sentence needs the conjugated verb: «${right}» (${label}).`;
  const own = ownerOf(p);
  if (own && own.v.inf === v.inf && v.ex.slot === "inf") return `Here the verb depends on another word (like хочу, можна, треба, повинні), so it stays in the infinitive: «${v.inf}». «${p}» is the ${slotLabel(v, own.slot)} form.`;
  if (own) return `«${p}» comes from ${own.v.inf} — “${own.v.en}”. The sentence means “${v.ex.en}”, so you need «${right}» from ${v.inf}.`;
  return `The sentence means “${v.ex.en}”, so you need «${right}».`;
}

// ---------------------------------------------------------------- matching

/** Rounds of up to 10 pairs; verbs spelled the same never share a round. */
export function buildMatchRounds(ids: number[], size = 10): number[][] {
  for (let tries = 0; tries < 50; tries++) {
    const order = shuffle(ids);
    const rounds: number[][] = [];
    for (let i = 0; i < order.length; i += size) rounds.push(order.slice(i, i + size));
    const ok = rounds.every((r) => new Set(r.map((n) => verb(n).inf)).size === r.length);
    if (ok) return rounds;
  }
  const order = shuffle(ids);
  return Array.from({ length: Math.ceil(order.length / size) }, (_, k) => order.slice(k * size, k * size + size));
}

/** A Ukrainian card and an English card match when the English is the same (two verbs can both be "to try"). */
export const matches = (uk: number, en: number) => uk === en || verb(uk).en === verb(en).en;

// ---------------------------------------------------------------- perfective vs imperfective drill

export type AspectQ = { p: number; k: 0 | 1; opts: string[] };

export function aspectForm(p: number, k: 0 | 1): string {
  const item = ASPECT_PAIRS.find((x) => x.id === p)!.items[k];
  return item.uk.match(/\*([^*]+)\*/)![1];
}

export function buildAspect(pairIds?: number[]): AspectQ[] {
  const pairs = ASPECT_PAIRS.filter((x) => !pairIds || pairIds.includes(x.id));
  const qs: AspectQ[] = [];
  for (const pr of pairs)
    for (const k of [0, 1] as const) {
      const form = aspectForm(pr.id, k);
      const cap = /^[А-ЯЄІЇҐ]/.test(form);
      const alt = cap ? capitalize(pr.items[k].alt) : pr.items[k].alt;
      qs.push({ p: pr.id, k, opts: shuffle([form, alt]) });
    }
  return shuffle(qs);
}

/** Pairs that involve any of these verbs. */
export const pairsFor = (ids: number[]) => ASPECT_PAIRS.filter((p) => ids.includes(p.impf) || ids.includes(p.pf)).map((p) => p.id);

// ---------------------------------------------------------------- final assessment

export type ExamQ = { v: number; t: "mc" | "rev" | "fill"; opts: string[]; answer: string };
export const PASS_MARK = 80;

/** One question per verb: 40 Ukrainian → English, 25 English → Ukrainian, 35 fill in the blank. */
export function buildExam(): ExamQ[] {
  const types = shuffle([...Array(40).fill("mc"), ...Array(25).fill("rev"), ...Array(35).fill("fill")] as ExamQ["t"][]);
  return shuffle(VERBS.map((v, i) => {
    const t = types[i];
    if (t === "fill") return { v: v.n, t, opts: fillOptions(v), answer: startsSentence(v) ? capitalize(v.ex.form) : v.ex.form };
    const ds = distractors(v);
    if (t === "mc") return { v: v.n, t, opts: shuffle([v.en, ...ds.map((x) => x.en)]), answer: v.en };
    return { v: v.n, t, opts: shuffle([ukLabel(v), ...ds.map(ukLabel)]), answer: ukLabel(v) };
  }));
}

// ---------------------------------------------------------------- progress

export type Kind = "cards" | "mc" | "match" | "fill" | "build" | "aspect" | "grammar" | "exam";
export const KIND_LABEL: Record<Kind, string> = {
  cards: "Flashcards", mc: "Multiple choice", match: "Matching", fill: "Fill in the blank", build: "Sentence building", aspect: "Perfective vs imperfective", grammar: "Infinitive check", exam: "Final assessment",
};
const KIND_BIT: Record<Kind, number> = { cards: 1, mc: 2, match: 4, fill: 8, build: 16, aspect: 32, grammar: 64, exam: 128 };

/** r/w: right and wrong answers; s: current streak of right answers; ks: activities answered right (bits); t: last time. */
export type VStat = { r: number; w: number; s: number; ks: number; t: number };
export type ReviewItem = { at: number; kind: Kind; picked?: string; fixed: number };
export type Result = { kind: Kind; scope: string; right: number; total: number; at: number };
export type Badge = { at: number; score: number };

export type Run =
  | { kind: "cards"; scope: ScopeKey; queue: number[]; total: number; done: number; again: Record<number, number>; flipped: boolean; known: number; hard: number }
  | { kind: "mc"; scope: ScopeKey; qs: McQ[]; i: number; ans: (number | null)[] }
  | { kind: "match"; scope: ScopeKey; rounds: number[][]; r: number; left: number[]; right: number[]; doneL: number[]; doneR: number[]; missed: number[]; right1: number; misses: number }
  | { kind: "fill"; scope: ScopeKey; qs: FillQ[]; i: number; ans: (string | null)[] }
  | { kind: "build"; scope: ScopeKey; items: number[]; i: number; right: number; mode: "type" | "tiles" | "own" }
  | { kind: "aspect"; scope: ScopeKey; qs: AspectQ[]; i: number; ans: (string | null)[] }
  | { kind: "exam"; scope: ScopeKey; qs: ExamQ[]; i: number; ans: (string | null)[] };

export type VerbSave = {
  stats: Record<number, VStat>;
  cards: Record<number, "known" | "hard">;
  review: Record<number, ReviewItem>;
  results: Result[];
  run: Run | null;
  scope: ScopeKey;
  lastGroup: number | null;
  badge: Badge | null;
  best: number | null;
  /** grammar section read */
  grammarRead?: boolean;
  /** how the Groups tab is laid out */
  groupView?: "aspect" | "number";
};

export const emptySave = (): VerbSave => ({ stats: {}, cards: {}, review: {}, results: [], run: null, scope: "g1", lastGroup: null, badge: null, best: null });

export type Mastery = "new" | "learning" | "struggling" | "known" | "mastered";
export const MASTERY_LABEL: Record<Mastery, string> = { new: "New", learning: "Learning", struggling: "Needs work", known: "Known", mastered: "Mastered" };

/** Mastered: three right in a row, in at least two kinds of activity. */
export function mastery(st: VStat | undefined, card?: "known" | "hard"): Mastery {
  if (!st || st.r + st.w === 0) return card === "known" ? "learning" : "new";
  const kinds = st.ks.toString(2).split("").filter((b) => b === "1").length;
  if (st.s >= 3 && st.r >= 3 && kinds >= 2) return "mastered";
  if (st.s === 0 && st.w > 0) return "struggling";
  if (st.s >= 1 && st.r > st.w) return "known";
  return "learning";
}

export function applyMark(save: VerbSave, n: number, ok: boolean, kind: Kind, picked?: string, now = Date.now()): VerbSave {
  const cur = save.stats[n] ?? { r: 0, w: 0, s: 0, ks: 0, t: 0 };
  const stat: VStat = ok
    ? { r: cur.r + 1, w: cur.w, s: cur.s + 1, ks: cur.ks | KIND_BIT[kind], t: now }
    : { r: cur.r, w: cur.w + 1, s: 0, ks: cur.ks, t: now };
  const review = { ...save.review };
  // Flashcards you mark "difficult" go to their own list; the review list is for wrong answers.
  if (!ok && kind !== "cards") review[n] = { at: now, kind, picked, fixed: 0 };
  else if (ok && review[n]) {
    // Leaves the review list after two right answers in a row.
    const fixed = review[n].fixed + 1;
    if (fixed >= 2) delete review[n];
    else review[n] = { ...review[n], fixed };
  }
  return { ...save, stats: { ...save.stats, [n]: stat }, review, lastGroup: groupOf(n) };
}

export function addResult(save: VerbSave, r: Result): VerbSave {
  return { ...save, results: [r, ...save.results].slice(0, 40) };
}

export function groupSummary(save: VerbSave, ids: number[]) {
  const c = { new: 0, learning: 0, struggling: 0, known: 0, mastered: 0 } as Record<Mastery, number>;
  for (const n of ids) c[mastery(save.stats[n], save.cards[n])]++;
  const pct = Math.round((100 * (c.mastered + 0.6 * c.known + 0.25 * (c.learning + c.struggling))) / Math.max(1, ids.length));
  return { ...c, pct };
}

// ---------------------------------------------------------------- sentence building

/** Cyrillic-safe whole-word test (\\b only knows Latin letters). */
const wordRe = (alts: string) => new RegExp(`(?<![\\p{L}])(?:${alts})(?![\\p{L}])`, "u");
const tokens = (s: string) => normalizeRu(s.replace(/сь(?![\p{L}])/gu, "ся")).split(" ").filter(Boolean);
/** Every form of a verb, with the reflexive -сь spelling too. */
export function formsOf(v: Verb): { form: string; slot: Slot }[] {
  const out: { form: string; slot: Slot }[] = [{ form: v.inf, slot: "inf" }];
  v.pres.forEach((f, i) => out.push({ form: f, slot: PERSON_SLOTS[i] }));
  (["pm", "pf", "pp"] as const).forEach((s, i) => out.push({ form: v.past[i], slot: s }));
  return out.map((x) => ({ form: normalizeRu(x.form), slot: x.slot }));
}

export function findForm(text: string, v: Verb): { i: number; slot: Slot; word: string } | null {
  const ts = tokens(text);
  const fs = formsOf(v);
  for (let i = 0; i < ts.length; i++) {
    const hit = fs.find((f) => f.form === ts[i]);
    if (hit) return { i, slot: hit.slot, word: ts[i] };
  }
  return null;
}

/** `tip` notes are worth knowing but aren't mistakes. */
export type Note = { kind: "verb" | "agree" | "aspect" | "case" | "grammar" | "word" | "spelling" | "gender"; from?: string; to?: string; why: string; tip?: boolean };
export type Verdict = "correct" | "close" | "wrong";

const PRON: Record<string, Slot> = { я: "1s", ти: "2s", він: "3s", вона: "3s", воно: "3s", ми: "1p", ви: "2p", вони: "3p" };
const SKIP = new Set(["не", "вже", "ще", "часто", "завжди", "зараз", "теж", "також", "дуже", "справді", "обовязково", "вчора", "учора", "завтра", "сьогодні", "ніколи", "щодня", "зазвичай", "нарешті", "тільки", "просто", "майже", "постійно", "іноді", "інколи", "трохи", "швидко", "довго"]);
// Texts are normalized first (lower case, no apostrophes), so these are written that way.
const REPEAT = wordRe("щодня|щоранку|щовечора|щотижня|щомісяця|щороку|щопятниці|щосуботи|щонеділі|зазвичай|часто|постійно|регулярно|кожного|кожен|кожну|кожні|іноді|інколи");
const DONE_IN = wordRe("за (?:\\d+|одну|один|дві|два|три|чотири|пять|годину|хвилину|секунду|день|тиждень|місяць|рік|кілька|пару|пів)");
const NOW = wordRe("зараз");
const MODALS = new Set(["хочу", "хочеш", "хоче", "хочемо", "хочете", "хочуть", "хотів", "хотіла", "хотіли", "можу", "можеш", "може", "можемо", "можете", "можуть", "міг", "могла", "могли", "мушу", "мусиш", "мусить", "треба", "потрібно", "можна", "буду", "будеш", "буде", "будемо", "будете", "будуть", "люблю", "любиш", "любить", "вмію", "вмієш", "вміє", "повинен", "повинна", "повинні", "варто", "щоб", "почав", "почала", "почали", "починаю", "продовжую", "намагаюся", "намагаюсь", "планую", "плануємо", "вирішив", "вирішила", "вирішили", "збираюся", "збираюсь", "сподіваюся", "сподіваюсь"]);

/** The subject pronoun just before a verb (skipping не, вже, часто…), if there is one. */
function subjectBefore(ts: string[], i: number): string | null {
  for (let k = i - 1; k >= 0 && k >= i - 4; k--) {
    if (PRON[ts[k]]) return ts[k];
    if (!SKIP.has(ts[k])) return null;
  }
  return null;
}

const DAT: Record<string, string> = { мене: "мені", тебе: "тобі", нас: "нам", вас: "вам" };
const PAST_IDX = { pm: 0, pf: 1, pp: 2 } as const;

/** Checks how the target verb is used in a learner's sentence: is it there, does it agree, is the aspect plausible. */
export function verbNotes(text: string, v: Verb, forms?: "m" | "f"): { found: boolean; notes: Note[]; fixed: string } {
  const notes: Note[] = [];
  const ts = tokens(text);
  const hit = findForm(text, v);
  let fixed = text;
  const replaceWord = (from: string, to: string) => {
    // `from` is normalized (no apostrophe), so let one appear between any two letters
    const pat = [...from].map((c) => c.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("['’ʼ]?");
    const re = new RegExp(`(^|[^\\p{L}'’ʼ])(${pat})(?=$|[^\\p{L}'’ʼ])`, "iu");
    fixed = fixed.replace(re, (_m, pre: string, w: string) => pre + (/^[А-ЯЄІЇҐ]/.test(w) ? capitalize(to) : to));
  };
  if (!hit) {
    const partner = v.partnerN ? verb(v.partnerN) : null;
    const viaPartner = partner && findForm(text, partner);
    if (viaPartner) notes.push({ kind: "aspect", why: `You used «${viaPartner.word}» from ${partner!.inf} — the ${partner!.aspect === "pf" ? "perfective" : "imperfective"} partner. That's fine Ukrainian, but this exercise is about «${v.inf}».` });
    else notes.push({ kind: "verb", why: `I couldn't find «${v.inf}» in your sentence. Use one of its forms: ${v.inf}, ${v.pres[0]}, ${v.pres[2]}, ${v.past[0]}, ${v.past[1]}.` });
    return { found: false, notes, fixed };
  }
  const subj = subjectBefore(ts, hit.i);
  const prev = ts[hit.i - 1] ?? "";
  /** the verb as it stands after the fixes so far */
  let cur = hit.word;
  let curSlot: Slot = hit.slot;
  // «я вирішити» → «я вирішу»
  if (hit.slot === "inf" && subj && !MODALS.has(prev) && !ts.slice(Math.max(0, hit.i - 3), hit.i).some((w) => MODALS.has(w))) {
    const to = v.pres[PERSON_SLOTS.indexOf(PRON[subj] as (typeof PERSON_SLOTS)[number])];
    notes.push({ kind: "agree", from: hit.word, to, why: `After «${subj}» the verb has to be conjugated: «${subj} ${to}». The infinitive «${v.inf}» goes after words like хочу, можу, треба.` });
    replaceWord(hit.word, to);
    cur = normalizeRu(to);
    curSlot = PRON[subj];
  }
  // person agreement in the present / future
  const pi = PERSON_SLOTS.indexOf(hit.slot as (typeof PERSON_SLOTS)[number]);
  if (pi >= 0 && subj && PRON[subj] !== hit.slot) {
    const to = v.pres[PERSON_SLOTS.indexOf(PRON[subj] as (typeof PERSON_SLOTS)[number])];
    notes.push({ kind: "agree", from: hit.word, to, why: `«${hit.word}» is the ${slotLabel(v, hit.slot).split(" · ")[1]} form. With «${subj}» it's «${to}».` });
    replaceWord(hit.word, to);
    cur = normalizeRu(to);
    curSlot = PRON[subj];
  }
  // gender and number in the past
  if (hit.slot in PAST_IDX && subj) {
    const want = subj === "вона" ? "pf" : subj === "він" ? "pm" : ["ми", "ви", "вони"].includes(subj) ? "pp" : null;
    if (want && want !== hit.slot) {
      const to = v.past[PAST_IDX[want]];
      const what = want === "pp" ? "plural" : want === "pf" ? "feminine" : "masculine";
      notes.push({ kind: "agree", from: hit.word, to, why: `In the past tense the verb agrees with the subject: «${subj}» needs the ${what} form «${to}».` });
      replaceWord(hit.word, to);
    }
  }
  // «я» in the past follows the learner's own gender (from their settings)
  let pastSlot = hit.slot as Slot;
  if (forms && subj === "я" && (hit.slot === "pm" || hit.slot === "pf") && hit.slot !== (forms === "m" ? "pm" : "pf")) {
    pastSlot = forms === "m" ? "pm" : "pf";
    const to = v.past[PAST_IDX[pastSlot]];
    notes.push({ kind: "gender", from: hit.word, to, why: `${forms === "m" ? "As a man" : "As a woman"}, say «я ${to}» — «${hit.word}» is the ${forms === "m" ? "feminine" : "masculine"} form. (You can change this in Settings.)` });
    replaceWord(hit.word, to);
  }
  const low = normalizeRu(text);
  const ci = PERSON_SLOTS.indexOf(curSlot as (typeof PERSON_SLOTS)[number]);
  // a perfective with "every day" / "usually"
  if (v.aspect === "pf" && ci >= 0 && REPEAT.test(low)) {
    const partner = v.partnerN ? verb(v.partnerN) : null;
    const to = partner ? partner.pres[ci] : null;
    notes.push({ kind: "aspect", from: cur, to: to ?? undefined, why: `«${v.inf}» is perfective: «${cur}» means one time, in the future. For something you do again and again (щодня, часто, кожного дня…) use the imperfective${partner ? ` «${partner.inf}» → «${to}»` : ""}.` });
    if (to) replaceWord(cur, to);
  }
  // a perfective future with «зараз»: fine for "in a moment", not for "at this moment"
  if (v.aspect === "pf" && ci >= 0 && NOW.test(low) && !REPEAT.test(low)) {
    const partner = v.partnerN ? verb(v.partnerN) : null;
    notes.push({ kind: "aspect", tip: true, why: `Good to know: «${v.inf}» is perfective, so «${cur}» is future — 'I'll do it (in a moment)'. For something happening at this very moment, use the imperfective${partner ? ` «${partner.pres[ci]}»` : ""}.` });
  }
  // an imperfective past with «за годину» — finished in a time
  if (v.aspect === "impf" && hit.slot in PAST_IDX && DONE_IN.test(low) && v.partnerN) {
    const partner = verb(v.partnerN);
    const now = normalizeRu(v.past[PAST_IDX[pastSlot as "pm" | "pf" | "pp"]]);
    const to = partner.past[PAST_IDX[pastSlot as "pm" | "pf" | "pp"]];
    notes.push({ kind: "aspect", from: now, to, why: `«За» + a length of time says how long it took to finish — that needs the perfective: «${to}».` });
    replaceWord(now, to);
  }
  // the person in the dative: допомагати мені, not мене
  const after = ts[hit.i + 1];
  if (v.dat && after && DAT[after]) {
    notes.push({ kind: "case", from: after, to: DAT[after], why: `«${v.inf}» takes the person in the dative: «${hit.word} ${DAT[after]}», not «${after}».` });
    replaceWord(after, DAT[after]);
  }
  // обговорювати про → обговорювати (no preposition)
  if ((v.inf === "обговорювати") && after === "про") {
    notes.push({ kind: "case", from: "про", why: "«Обговорювати» takes a direct object, with no «про»: «обговорювати план»." });
    fixed = fixed.replace(new RegExp(`(${hit.word})\\s+про\\s+`, "iu"), "$1 ");
  }
  // впливати на, залежати від, займатися + instrumental: the preposition is required
  const needPrep = (prep: string, why: string) => {
    notes.push({ kind: "case", to: prep, why });
    fixed = fixed.replace(new RegExp(`(${[...hit.word].join("['’ʼ]?")})(\\s+)`, "iu"), `$1$2${prep} `);
  };
  if (v.inf === "впливати" && after && after !== "на" && !SKIP.has(after)) needPrep("на", "«Впливати» always takes «на» + accusative: «впливає на настрій».");
  if (v.inf === "залежати" && after && after !== "від" && !SKIP.has(after) && after !== "тільки") needPrep("від", "«Залежати» always takes «від» + genitive: «залежить від погоди».");
  return { found: true, notes, fixed };
}

/** Rule-based slips from the conversation checker (Russian words, «я є», misspellings…), minus the ones that don't apply here. */
function generalNotes(text: string, forms: "m" | "f", keepGender: boolean): { notes: Note[]; corrected: string } {
  const r = check(text, { forms, vy: false });
  const fixes = r.fixes.filter((f: Fix) => !f.soft && f.kind !== "formality" && (keepGender || f.kind !== "gender"));
  return { notes: fixes.map((f) => ({ kind: f.kind as Note["kind"], from: f.from, to: f.to, why: f.why })), corrected: r.corrected };
}

export type Checked = { verdict: Verdict; notes: Note[]; corrected: string; words?: { word: string; ok: boolean }[]; usedVerb: boolean };

/** English → Ukrainian: compare with the example sentence. */
export function checkTranslation(v: Verb, answer: string, forms: "m" | "f"): Checked {
  const model = v.ex.uk;
  // в/у and і/й alternate freely
  const alt = (w: string) => (w === "у" ? "в" : w === "й" ? "і" : w === "зі" || w === "із" ? "з" : w);
  const a = tokens(answer).map(alt);
  const m = tokens(model).map(alt);
  const pool = [...a];
  const wordsOk = m.map((w) => {
    const k = pool.findIndex((x) => x === w || similarity(x, w) >= 0.8);
    if (k >= 0) pool.splice(k, 1);
    return { word: w, ok: k >= 0 };
  });
  const share = wordsOk.filter((w) => w.ok).length / Math.max(1, m.length);
  const want = normalizeRu(v.ex.form);
  const hit = findForm(answer, v);
  const notes: Note[] = [];
  let verbOk = !!hit && hit.word === want;
  // the other gender's past form is right too when the subject is я or ти
  if (hit && !verbOk && (v.ex.slot === "pm" || v.ex.slot === "pf")) {
    const other = normalizeRu(v.past[v.ex.slot === "pm" ? 1 : 0]);
    if (hit.word === other && tokens(model).some((w) => w === "я" || w === "ти")) {
      verbOk = true;
      notes.push({ kind: "gender", why: `«${hit.word}» is the ${v.ex.slot === "pm" ? "feminine" : "masculine"} form — right when ${v.ex.slot === "pm" ? "a woman" : "a man"} is speaking.` });
    }
  }
  const partner = v.partnerN ? verb(v.partnerN) : null;
  const viaPartner = !hit && partner ? findForm(answer, partner) : null;
  if (viaPartner) {
    const need = v.aspect === "pf" ? "one finished action, so it needs the perfective" : "an ongoing, repeated or general action, so it needs the imperfective";
    notes.push({ kind: "aspect", from: viaPartner.word, to: v.ex.form, why: `«${viaPartner.word}» comes from ${partner!.inf}, the ${partner!.aspect === "pf" ? "perfective" : "imperfective"} partner. This sentence is about ${need}: «${v.ex.form}» from ${v.inf}.` });
  } else if (!hit) notes.push({ kind: "verb", why: `The sentence needs «${v.ex.form}» — the ${slotLabel(v, v.ex.slot)} form of ${v.inf}.` });
  else if (!verbOk) notes.push({ kind: "verb", from: hit.word, to: v.ex.form, why: `Right verb, wrong form: «${hit.word}» is the ${slotLabel(v, hit.slot)} form. Here you need «${v.ex.form}» (${slotLabel(v, v.ex.slot)}).` });
  const vn = verbNotes(answer, v);
  if (hit) for (const n of vn.notes) if (n.kind !== "verb" && n.kind !== "gender" && !notes.some((x) => x.from && x.from === n.from)) notes.push(n);
  const g = generalNotes(answer, forms, false);
  for (const n of g.notes) if (!notes.some((x) => x.from && n.from && normalizeRu(x.from) === normalizeRu(n.from))) notes.push(n);
  const close = similarity(normalizeRu(answer), normalizeRu(model));
  const verdict: Verdict = verbOk && (share >= 0.85 || close >= 0.85) ? "correct" : verbOk && share >= 0.6 ? "close" : share >= 0.7 ? "close" : "wrong";
  return { verdict, notes, corrected: model, words: wordsOk, usedVerb: !!hit };
}

/** The learner's own sentence: is the verb there, does it agree, any common slips. */
export function checkOwn(v: Verb, text: string, forms: "m" | "f"): Checked {
  const vn = verbNotes(text, v, forms);
  const g = generalNotes(vn.fixed, forms, false);
  const notes = [...vn.notes];
  for (const n of g.notes) if (!notes.some((x) => x.from && n.from && normalizeRu(x.from) === normalizeRu(n.from))) notes.push(n);
  const verdict: Verdict = !vn.found ? "wrong" : notes.some((n) => !n.tip) ? "close" : "correct";
  return { verdict, notes, corrected: g.corrected, usedVerb: vn.found };
}

/** A prompt for writing your own sentence, matched to the aspect. */
export function ownPrompt(v: Verb): string {
  if (v.aspect === "pf") return `Write about something you did once, or will do (вчора, завтра, нарешті…), using «${v.inf}».`;
  if (v.aspect === "bi") return `Write a sentence about your plans or your work using «${v.inf}».`;
  return `Write about something you do regularly, or are doing now (щодня, часто, зараз…), using «${v.inf}».`;
}

// ---------------------------------------------------------------- word tiles

export type Tiles = { tiles: string[]; answer: string[]; end: string };

/** The example sentence as shuffled word tiles, plus the infinitive (or a wrong person) as a trap. */
export function tilesFor(v: Verb): Tiles {
  const m = v.ex.uk.match(/^(.*?)([.!?…]*)$/)!;
  const answer = m[1].split(/\s+/).filter(Boolean);
  const trap = v.ex.slot === "inf" ? v.pres[0] : v.inf;
  const tiles = shuffle([...answer, trap]);
  return { tiles, answer, end: m[2] || "." };
}

/** Exact order, or the same words in another order (Ukrainian word order is flexible). */
export function checkTiles(t: Tiles, built: string[]): "exact" | "reordered" | "wrong" {
  const norm = (xs: string[]) => xs.map((w) => normalizeRu(w));
  const a = norm(built);
  const b = norm(t.answer);
  if (a.join(" ") === b.join(" ")) return "exact";
  if (a.length === b.length && [...a].sort().join(" ") === [...b].sort().join(" ")) return "reordered";
  return "wrong";
}
