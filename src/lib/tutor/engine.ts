// The chess tutor: between moves it teaches and tests one lesson topic at a time.
//
// - Topics are lessons (every lesson in the course, plus the verbs lesson). The tutor stays on
//   a topic for a block of at least five questions, and each question in a block is a step
//   harder than the last one you got right: recognise → recall → use in context → correct →
//   produce. A wrong answer keeps the level and comes back later in the same block.
// - Every question carries what the tutor needs to teach: the right answer, why a wrong one is
//   wrong, the lesson's rule and a short example.
// - Everything is tracked: the current topic and question number, right and wrong answers,
//   each word and phrase's record, mastered topics, struggling words and grammar, and a review
//   queue of missed questions that come back in a later block.
//
// No React here, so the tests can run it directly. The state is plain JSON, saved on the device.

import { bare, normalizeRu, plain, similarity } from "../ukrainian.ts";
import { VERBS, slotLabel, type Verb } from "../verbs/data.ts";
import { ASPECT_PAIRS } from "../verbs/aspect.ts";
import { blanked, explainFill, fillOptions } from "../verbs/logic.ts";
import { check } from "../roleplay/correct.ts";
import { script } from "../roleplay/understand.ts";

// ---------------------------------------------------------------- the bank (src/generated/tutor.json)

export type Level = "A1" | "A2" | "B1" | "B2";
export const LEVELS: Level[] = ["A1", "A2", "B1", "B2"];
const lvl = (l: string) => Math.max(0, LEVELS.indexOf(l as Level));
export type Forms = "m" | "f";

/** A sentence. Its words are ru.split(" ") (and f.split(" ") for the feminine form); g holds their glosses. */
export type BankLine = { ru: string; en: string; g: string[]; s: number; k: "dialogue" | "phrases" | "conversation"; f?: string; n?: string; sp?: string; tag?: string; r?: "q" | "a" };
export type BankDrill = { q: string; a: string; o: string[]; en: string; why: Record<string, string> };
export type BankVocab = { id: string; ru: string; st: string; en: string; pos: string };
export type BankGrammar = { t: string; p: string; ex: [string, string][] };
export type BankLesson = { id: string; level: Level; cat: string; title: string; uk: string; sort: number; grammar: BankGrammar[]; lines: BankLine[]; drills: BankDrill[]; vocab: BankVocab[] };
export type Bank = { lessons: BankLesson[] };

/** A topic is a lesson, or one part of the verbs lesson. */
export type Topic = BankLesson & { verbs?: number[]; aspect?: boolean };

const VERB_TOPICS: Topic[] = (["A2", "B1"] as const).map((level) => {
  const vs = VERBS.filter((v) => v.level === level);
  return {
    id: `verbs-${level.toLowerCase()}`, level, cat: "grammar", sort: 900 + lvl(level),
    title: `100 verbs: ${level} (${vs[0].n}–${vs.at(-1)!.n})`, uk: `Дієслова ${level}`,
    grammar: [{ t: "Using the verb", p: "Each verb changes its ending for the person (я, ти, він…) and the tense; the perfective has no present tense, its simple form is the future.", ex: [] }],
    lines: vs.map((v) => ({ ru: v.ex.uk, en: v.ex.en, g: [], s: 0, k: "phrases" as const })),
    drills: [],
    vocab: vs.map((v) => ({ id: `verb-${v.n}`, ru: v.inf, st: v.st, en: v.en, pos: "verb" })),
    verbs: vs.map((v) => v.n),
  };
});
const ASPECT_TOPIC: Topic = {
  id: "verbs-aspect", level: "A2", cat: "grammar", sort: 902,
  title: "Perfective or imperfective?", uk: "Доконаний чи недоконаний вид",
  grammar: [{ t: "Aspect", p: "The imperfective is for an action in progress, repeated or habitual; the perfective is for one complete action with a result.", ex: [] }],
  lines: [], drills: [], vocab: [], aspect: true,
};

/** Every lesson in the bank plus the verbs lesson. */
export function buildTopics(bank: Bank): Topic[] {
  return [...bank.lessons, ...VERB_TOPICS, ASPECT_TOPIC];
}

// ---------------------------------------------------------------- questions

export type Kind = "meaning" | "ua-en" | "recall" | "reply" | "gap" | "verb" | "aspect" | "complete" | "fix" | "build" | "write";
/** How hard each kind is: recognise (1) → recall (2) → use in context (3) → correct (4) → produce (5). */
export const TIER: Record<Kind, number> = { meaning: 1, "ua-en": 1, recall: 2, reply: 2, gap: 3, verb: 3, aspect: 3, complete: 4, fix: 4, build: 5, write: 5 };
const KINDS_BY_TIER: Kind[][] = [[], ["meaning", "ua-en"], ["recall", "reply"], ["gap", "verb", "aspect"], ["complete", "fix"], ["build", "write"]];

export type Question = {
  id: number;
  lesson: string;
  kind: Kind;
  tier: number;
  /** stats key of the word, phrase or drill: "v:<id>", "s:<n>", "d:<n>", "x:<n>", "vf:<n>", "a:<pair>:<k>" */
  item: string;
  input: "choice" | "tiles" | "type";
  /** The instruction, in English. */
  prompt: string;
  /** What you're asked about, and in which language. */
  ask: string;
  askLang: "uk" | "en";
  /** A line under it: the English of a gap sentence, who's asking… */
  sub?: string;
  /** In a correction: the wrong word. */
  mark?: string;
  options?: string[];
  tokens?: string[];
  answer: string;
  /** typed answers that also count */
  accept?: string[];
  /** typed answers: one word, or a whole sentence */
  shape: "word" | "sentence";
  /** what a typed answer would have been with choices (the "show choices" hint) */
  hintOptions?: string[];
  hint?: string;
  /** why each wrong choice is wrong */
  why?: Record<string, string>;
  /** the tutor's explanation when you get it wrong */
  explain: string;
  rule?: string;
  example?: { ru: string; en: string };
  /** the whole correct sentence, with word-by-word glosses */
  full?: { ru: string; en: string; gloss?: [string, string][] };
  /** a question you missed before */
  again?: "block" | "review";
  /** "New topic: …" when this question starts a block */
  intro?: string;
  ref: string;
};

export type Result = {
  ok: boolean;
  /** right apart from a spelling slip, or the hint was used */
  close?: boolean;
  hinted?: boolean;
  picked: string;
  /** the tutor's reply */
  say: string;
  /** Ukrainian typed in Latin letters, as the tutor read it */
  read?: string;
  /** a typed sentence word by word: which words were right */
  words?: { w: string; ok: boolean }[];
  /** extra notes on a typed sentence (from the sentence checker) */
  notes?: string[];
  harder?: boolean;
  /** the block finished with this answer */
  blockDone?: { title: string; right: number; total: number };
};

// ---------------------------------------------------------------- progress

export type ItemStat = { a: number; c: number; s: number; t: number };
export type TopicStat = { a: number; c: number; last: number[]; blocks: number; t: number };
export type Review = { lesson: string; kind: Kind; item: string; due: number; misses: number; since: number };
export type Block = { lesson: string; n: number; right: number; tier: number; wrongRow: number; used: string[]; retry: { kind: Kind; item: string; at: number }[]; results: number[]; since: number };

export type TutorState = {
  v: 1;
  /** questions asked so far — the tutor's clock */
  count: number;
  block: Block | null;
  current: Question | null;
  result: Result | null;
  items: Record<string, ItemStat>;
  topics: Record<string, TopicStat>;
  review: Review[];
  /** the last answers, newest last (1 right, 0 wrong) */
  recent: number[];
  /** vocabulary ids you've missed, with how often */
  words: Record<string, number>;
  /** lessons whose grammar questions you've missed, with how often */
  grammar: Record<string, number>;
  /** the last topics, newest last */
  past: string[];
};

export const MIN_BLOCK = 5;
const MAX_BLOCK = 8;
const REVIEW_AFTER = 12;

export function freshState(): TutorState {
  return { v: 1, count: 0, block: null, current: null, result: null, items: {}, topics: {}, review: [], recent: [], words: {}, grammar: {}, past: [] };
}
export function validState(s: unknown): s is TutorState {
  const x = s as TutorState;
  return !!x && x.v === 1 && typeof x.count === "number" && typeof x.items === "object" && Array.isArray(x.review) && Array.isArray(x.recent);
}

/** Who you are, for picking topics and how questions are asked. */
export type Ctx = {
  level: Level;
  forms: Forms;
  /** lessons you've completed */
  taught: string[];
  /** the lesson you're on now */
  current?: string | null;
  /** the levels your plan opens (all of them if not given) */
  levels?: Level[];
};

// ---------------------------------------------------------------- small text helpers

let rng = Math.random;
/** Tests make choices repeatable. */
export const setTutorRandom = (r: () => number) => { rng = r; };
const pick = <T,>(a: readonly T[]): T => a[Math.floor(rng() * a.length)];
function shuffle<T>(a: readonly T[]): T[] {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
}
const uniq = <T,>(a: T[]) => [...new Set(a)];
const words = (s: string) => s.split(" ").filter(Boolean);
const clean = (w: string) => bare(plain(w));
const norm = (s: string) => normalizeRu(s);
const normWords = (s: string) => words(norm(s));
const ruOf = (l: BankLine, f: Forms) => (f === "f" && l.f ? l.f : l.ru);
const glossOf = (l: BankLine, f: Forms): [string, string][] | undefined => (l.g.length ? words(ruOf(l, f)).map((w, i) => [w, (l.g[i] ?? "").replace(/_/g, " ")]) : undefined);
const capital = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const firstSentence = (p: string) => (p.match(/^.*?[.!?](\s|$)/)?.[0] ?? p).trim();
const PRONOUNS = new Set(["я", "ти", "він", "вона", "воно", "ми", "ви", "вони"]);
const FUNCTION = new Set([...PRONOUNS, "і", "й", "та", "а", "але", "в", "у", "на", "з", "із", "зі", "до", "по", "за", "для", "не", "це", "що", "як", "чи", "так", "ні", "б", "би", "же", "ж", "то", "мені", "тобі", "вам", "нам", "мене", "тебе", "вас", "нас", "його", "її", "їх", "мій", "моя", "моє", "мої", "твій", "твоя", "свій", "своя", "свої", "той", "ця", "цей", "ці", "тут", "там", "ще", "вже", "уже", "дуже", "теж", "тільки"]);

const SOFT = /common|also (possible|correct|fine|right|works)|in speech|colloquial|acceptable|informal|you'll hear/i;
const OK_SAY = ["Правильно!", "Саме так!", "Чудово!", "Молодець!", "Точно!", "Так і є!"];

// ---------------------------------------------------------------- the tutor

export class Tutor {
  readonly topics: Topic[];
  private byId: Map<string, Topic>;
  s: TutorState;
  ctx: Ctx;

  constructor(bank: Bank, ctx: Ctx, saved?: TutorState | null) {
    this.topics = buildTopics(bank);
    this.byId = new Map(this.topics.map((t) => [t.id, t]));
    this.ctx = ctx;
    this.s = saved && validState(saved) ? saved : freshState();
    // a saved block whose lesson no longer exists, or is above your level now
    if (this.s.block && !this.allowed(this.byId.get(this.s.block.lesson))) {
      this.s.block = null;
      this.s.current = null;
      this.s.result = null;
    }
  }

  topic(id: string): Topic | undefined {
    return this.byId.get(id);
  }

  private allowed(t: Topic | undefined): t is Topic {
    return !!t && lvl(t.level) <= lvl(this.ctx.level) && (!this.ctx.levels || this.ctx.levels.includes(t.level)) && this.kindsFor(t).length > 0;
  }

  /** Production (typing) from B1; before that, choices and word tiles. */
  private get typing() {
    return lvl(this.ctx.level) >= 2;
  }

  // ------------------------------------------------------------ what a topic can ask

  private exchanges(t: Topic): { q: BankLine; a: BankLine; i: number }[] {
    const out: { q: BankLine; a: BankLine; i: number }[] = [];
    t.lines.forEach((l, i) => {
      const a = t.lines[i + 1];
      if (!a || a.s !== l.s) return;
      if (l.r === "q" && a.r === "a") out.push({ q: l, a, i });
      else if (l.k === "dialogue" && l.sp && a.sp && l.sp !== a.sp && l.ru.trim().endsWith("?")) out.push({ q: l, a, i });
    });
    return out;
  }
  private sentenceLines(t: Topic, minWords: number, maxWords: number, needGloss = false): number[] {
    return t.lines.flatMap((l, i) => {
      const n = words(l.ru).filter((w) => /\p{L}/u.test(w)).length;
      return n >= minWords && n <= maxWords && (!needGloss || l.g.length) && !l.ru.includes("…") ? [i] : [];
    });
  }
  /** The word to blank out of a line: one of the lesson's own words if it's there, otherwise its longest content word. */
  private blankIndex(t: Topic, l: BankLine, f: Forms): number | null {
    if (!l.g.length) return null;
    const ws = words(ruOf(l, f));
    if (ws.length < 3) return null;
    const vocab = new Set(t.vocab.map((v) => norm(v.ru)));
    let best: number | null = null;
    let score = 0;
    ws.forEach((w, i) => {
      const raw = clean(w);
      const c = norm(raw);
      if (!c || c.length < 3 || FUNCTION.has(c) || /\d/.test(c) || /[a-z]/i.test(c) || c.includes(" ")) return;
      if (i > 0 && raw[0] !== raw[0].toLowerCase()) return; // a name: the choices would give it away
      const sc = (vocab.has(c) ? 10 : 0) + c.length;
      if (sc > score) { score = sc; best = i; }
    });
    return best;
  }

  kindsFor(t: Topic): Kind[] {
    const k: Kind[] = [];
    if (t.vocab.length >= 2) k.push("meaning", "recall");
    if (this.sentenceLines(t, 2, 12).length >= 2) k.push("ua-en");
    if (this.exchanges(t).length >= 3) k.push("reply");
    if (t.drills.length) k.push("gap", "fix");
    if (t.verbs?.length) k.push("verb");
    if (t.aspect) k.push("aspect");
    if (t.lines.some((l) => this.blankIndex(t, l, this.ctx.forms) != null)) k.push("complete");
    const prod = this.sentenceLines(t, 3, this.typing ? 14 : 9).length > 0;
    if (prod) k.push(this.typing ? "write" : "build");
    return k;
  }

  // ------------------------------------------------------------ choosing a topic

  /** What the tutor may ask about: lessons you've done, the one you're on, and every lesson below your level. */
  private taught(): Topic[] {
    const ok = this.topics.filter((t) => this.allowed(t));
    const me = lvl(this.ctx.level);
    const set = new Set(this.ctx.taught);
    if (this.ctx.current) set.add(this.ctx.current);
    const taught = ok.filter((t) => set.has(t.id) || lvl(t.level) < me || ((t.verbs || t.aspect) && me >= 1));
    const own = taught.filter((t) => t.level === this.ctx.level && !t.verbs && !t.aspect).length;
    if (own >= 3) return taught;
    // little done at your level yet: its first lessons too
    const early = ok.filter((t) => t.level === this.ctx.level && !t.verbs && !t.aspect).sort((a, b) => a.sort - b.sort).slice(0, 3);
    return uniq([...taught, ...early]);
  }

  mastered(id: string): boolean {
    const st = this.s.topics[id];
    if (!st || st.last.length < 8) return false;
    const acc = st.last.reduce((a, b) => a + b, 0) / st.last.length;
    return acc >= 0.9 && !this.s.review.some((r) => r.lesson === id && r.due <= this.s.count + REVIEW_AFTER);
  }

  /** The share of the last answers you got right (null until there are enough). */
  rolling(): number | null {
    const r = this.s.recent.slice(-20);
    return r.length >= 8 ? r.reduce((a, b) => a + b, 0) / r.length : null;
  }

  private chooseTopic(): Topic | null {
    const cands = this.taught();
    if (!cands.length) return null;
    const prev = this.byId.get(this.s.past.at(-1) ?? "");
    const recent = new Set(this.s.past.slice(-3));
    const lately = new Set(this.s.past.slice(-6));
    const acc = this.rolling();
    let best: Topic | null = null;
    let bestScore = -Infinity;
    for (const t of cands) {
      const due = this.s.review.filter((r) => r.lesson === t.id && r.due <= this.s.count).length;
      const st = this.s.topics[t.id];
      // missed questions waiting here, topics you haven't practised, or not for a while
      let sc = due ? 1.5 + 0.5 * Math.min(due - 1, 2) : 0;
      sc += this.mastered(t.id) ? -4 : 1;
      sc += st ? Math.min(this.s.count - st.t, 90) / 45 : 4;
      // your own level first; one below is fine for practice, further below only when it's hard going
      const below = lvl(this.ctx.level) - lvl(t.level);
      sc += below === 0 ? 2 : below === 1 ? 0.5 : -1.5 * below;
      if (prev && prev.id !== t.id) {
        if (prev.cat === t.cat && Math.abs(lvl(prev.level) - lvl(t.level)) <= 1) sc += 2;
        if (prev.level === t.level && Math.abs(prev.sort - t.sort) <= 2) sc += 1.5;
      }
      if (acc != null && acc >= 0.85 && t.level === this.ctx.level) sc += 2;
      if (acc != null && acc < 0.5 && below > 0) sc += 2 + 1.5 * below;
      if (t.id === this.ctx.current) sc += 1.5;
      if (recent.has(t.id)) sc -= 10;
      else if (lately.has(t.id)) sc -= 3;
      sc += rng() * 1.5;
      if (sc > bestScore) { bestScore = sc; best = t; }
    }
    return best;
  }

  private startBlock(): Block | null {
    const t = this.chooseTopic();
    if (!t) return null;
    const st = this.s.topics[t.id];
    const topicAcc = st && st.last.length >= 5 ? st.last.reduce((a, b) => a + b, 0) / st.last.length : null;
    const acc = this.rolling();
    let tier = this.typing ? 2 : 1;
    if (topicAcc != null && topicAcc >= 0.8) tier += 1;
    if (acc != null && acc >= 0.85) tier += 1;
    if (acc != null && acc < 0.5) tier = 1;
    tier = Math.min(tier, 3);
    this.s.past = [...this.s.past.filter((x) => x !== t.id), t.id].slice(-6);
    return { lesson: t.id, n: 0, right: 0, tier, wrongRow: 0, used: [], retry: [], results: [], since: this.s.count };
  }

  // ------------------------------------------------------------ the next question

  /** The question on screen: the current one, or a new one. */
  question(): Question | null {
    if (this.s.current && !this.s.result) return this.s.current;
    return this.next();
  }

  /** Move on: the next question in this topic, or a new topic after a finished block. */
  next(): Question | null {
    let intro: string | undefined;
    if (!this.s.block || this.blockFinished(this.s.block)) {
      const done = this.s.block;
      this.s.block = this.startBlock();
      if (!this.s.block) return (this.s.current = null);
      const t = this.byId.get(this.s.block.lesson)!;
      const g = t.grammar[0];
      const why = done && done.lesson !== t.id ? this.transition(this.byId.get(done.lesson), t) : "";
      intro = `New topic: ${t.title} (${t.level})${why}.${g ? ` Focus — ${g.t}: ${firstSentence(g.p)}` : ""}`;
    }
    const b = this.s.block!;
    const t = this.byId.get(b.lesson)!;
    const q = this.makeNext(t, b);
    if (!q) {
      // nothing more to ask in this topic: finish it early
      b.n = Math.max(b.n, MAX_BLOCK);
      b.retry = [];
      return this.next();
    }
    if (intro) q.intro = intro;
    this.s.count += 1;
    q.id = this.s.count;
    b.used.push(q.item);
    this.s.current = q;
    this.s.result = null;
    return q;
  }

  private transition(from: Topic | undefined, to: Topic): string {
    if (!from) return "";
    if (from.cat === to.cat) return " — the same theme, from another lesson";
    if (this.s.review.some((r) => r.lesson === to.id && r.due <= this.s.count)) return " — some questions you missed are waiting here";
    if (from.level === to.level && Math.abs(from.sort - to.sort) <= 2) return " — the next lesson along";
    return "";
  }

  blockFinished(b: Block): boolean {
    if (b.n >= MAX_BLOCK) return true;
    if (b.n < MIN_BLOCK) return false;
    return b.retry.length === 0;
  }

  private makeNext(t: Topic, b: Block): Question | null {
    // 1) a question you missed earlier in this block, two questions later
    const r = b.retry.find((x) => x.at <= b.n);
    if (r) {
      b.retry = b.retry.filter((x) => x !== r);
      const q = this.make(t, r.kind, r.item, b.tier);
      if (q) return { ...q, again: "block" };
    }
    // 2) one you missed in an earlier block (not as the very first question)
    if (b.n >= 1) {
      const due = this.s.review.find((x) => x.lesson === t.id && x.due <= this.s.count && x.since < b.since && !b.used.includes(x.item));
      if (due) {
        const q = this.make(t, due.kind, due.item, b.tier);
        if (q) return { ...q, again: "review" };
        this.s.review = this.s.review.filter((x) => x !== due);
      }
    }
    // 3) the next step up
    const avail = new Set(this.kindsFor(t));
    const lastKind = this.s.current?.lesson === t.id ? this.s.current.kind : null;
    for (const tier of [b.tier, b.tier - 1, b.tier + 1, b.tier - 2, b.tier - 3, b.tier + 2]) {
      if (tier < 1 || tier > 5) continue;
      // at the top, mix production with corrections so it isn't the same task five times
      let kinds = (tier === 5 ? [...KINDS_BY_TIER[5], ...KINDS_BY_TIER[4]] : KINDS_BY_TIER[tier]).filter((k) => avail.has(k));
      if (!kinds.length) continue;
      if (kinds.length > 1 && lastKind) kinds = kinds.filter((k) => k !== lastKind);
      for (const kind of shuffle(kinds)) {
        const q = this.make(t, kind, null, tier);
        if (q) return q;
      }
    }
    return null;
  }

  // ------------------------------------------------------------ picking an item

  private itemScore(lesson: string, item: string): number {
    const st = this.s.items[`${lesson}|${item}`];
    if (!st) return 3 + rng();
    const misses = st.a - st.c;
    const ago = this.s.count - st.t;
    return Math.min(misses, 3) * 1.5 - st.s * 1.2 + Math.min(ago, 30) / 15 + rng();
  }
  private pickItem<T>(lesson: string, items: { key: string; v: T }[], used: string[]): { key: string; v: T } | null {
    const free = items.filter((x) => !used.includes(x.key));
    const pool = free.length ? free : [];
    if (!pool.length) return null;
    let best = pool[0];
    let sc = -Infinity;
    for (const x of pool) {
      const s = this.itemScore(lesson, x.key);
      if (s > sc) { sc = s; best = x; }
    }
    return best;
  }

  /** Distractors: from the same topic first, then other topics at the same level. */
  private more<T>(own: T[], other: (t: Topic) => T[], want: number, t: Topic): T[] {
    if (own.length >= want) return own;
    const extra = this.topics.filter((x) => x.id !== t.id && x.level === t.level).flatMap(other);
    return [...own, ...shuffle(extra)];
  }
  private options(answer: string, pool: string[], n = 3): string[] {
    const seen = new Set([norm(answer)]);
    const out: string[] = [];
    for (const p of shuffle(pool)) {
      const k = norm(p);
      if (!p || seen.has(k)) continue;
      seen.add(k);
      out.push(p);
      if (out.length >= n) break;
    }
    return shuffle([answer, ...out]);
  }

  /** The lesson's rule that fits best (sharing the most words with `about`). */
  private rule(t: Topic, about: string): string | undefined {
    const ws = new Set(normWords(about).filter((w) => w.length > 3));
    let best: BankGrammar | null = null;
    let sc = 1; // at least two words in common, or it's probably another rule
    for (const g of t.grammar) {
      const s = new Set(normWords(g.p + " " + g.t + " " + g.ex.map((e) => e[0]).join(" ")).filter((w) => ws.has(w))).size;
      if (s > sc) { sc = s; best = g; }
    }
    return best ? `${best.t}: ${best.p}` : undefined;
  }
  /** A short example: another sentence of the lesson with this word, or one of its grammar examples. */
  private example(t: Topic, word: string | null, not?: string): { ru: string; en: string } | undefined {
    const f = this.ctx.forms;
    if (word) {
      const w = norm(word);
      const has = (l: BankLine) => ruOf(l, f) !== not && words(l.ru).length <= 14 && normWords(ruOf(l, f)).includes(w);
      const hit = shuffle(t.lines).find(has) ?? shuffle(this.topics.filter((x) => x.level === t.level && x.id !== t.id)).flatMap((x) => x.lines).find(has);
      if (hit) return { ru: ruOf(hit, f), en: hit.en };
      const g = t.grammar.flatMap((x) => x.ex).find((e) => e[0] !== not && normWords(e[0]).includes(w));
      if (g) return { ru: g[0], en: g[1] };
      return undefined;
    }
    const ex = t.grammar.flatMap((g) => g.ex).filter((e) => e[0] !== not);
    if (ex.length) {
      const e = pick(ex);
      return { ru: e[0], en: e[1] };
    }
    const l = t.lines.filter((x) => ruOf(x, f) !== not && words(x.ru).length <= 8);
    if (l.length) {
      const x = pick(l);
      return { ru: ruOf(x, f), en: x.en };
    }
    return undefined;
  }

  // ------------------------------------------------------------ building a question

  private make(t: Topic, kind: Kind, item: string | null, tier: number): Question | null {
    const f = this.ctx.forms;
    const used = this.s.block?.used ?? [];
    const base = { id: 0, lesson: t.id, kind, tier: Math.max(TIER[kind], Math.min(tier, 5)), ref: `tutor:${t.id}` };
    const choose = <T,>(items: { key: string; v: T }[]) => (item ? items.find((x) => x.key === item) ?? null : this.pickItem(t.id, items, used));

    switch (kind) {
      case "meaning":
      case "recall": {
        const x = choose(t.vocab.map((v) => ({ key: `v:${v.id}`, v })));
        if (!x) return null;
        const v = x.v;
        const pool = this.more(t.vocab.filter((o) => o.id !== v.id), (o) => o.vocab, 3, t);
        const ex = this.example(t, v.ru);
        if (kind === "meaning") {
          const options = this.options(v.en, pool.map((o) => o.en));
          const why: Record<string, string> = {};
          for (const o of options) {
            const w = pool.find((p) => p.en === o);
            if (o !== v.en && w) why[o] = `“${o}” is «${w.st}». «${v.st}» means “${v.en}”.`;
          }
          return { ...base, item: x.key, input: "choice", prompt: "What does this word mean?", ask: v.st, askLang: "uk", options, answer: v.en, why, shape: "word",
            explain: `«${v.st}» means “${v.en}”${v.pos ? ` (${v.pos})` : ""}.`, example: ex };
        }
        const typed = this.typing;
        const options = this.options(v.ru, pool.map((o) => o.ru));
        const why: Record<string, string> = {};
        for (const o of options) {
          const w = pool.find((p) => p.ru === o);
          if (o !== v.ru && w) why[o] = `«${w.st}» means “${w.en}”. “${v.en}” is «${v.st}».`;
        }
        return { ...base, item: x.key, input: typed ? "type" : "choice", prompt: typed ? "Write it in Ukrainian" : "How do you say this in Ukrainian?", ask: v.en, askLang: "en",
          options: typed ? undefined : options, hintOptions: typed ? options : undefined, hint: typed ? `Starts with «${v.ru[0]}» · ${words(v.ru).length > 1 ? `${words(v.ru).length} words` : `${v.ru.length} letters`}` : undefined,
          answer: v.ru, accept: [v.ru], why, shape: "word", explain: `“${v.en}” is «${v.st}».`, example: ex };
      }

      case "ua-en": {
        const idx = this.sentenceLines(t, 2, tier <= 1 ? 9 : 12);
        const x = choose(idx.map((i) => ({ key: `s:${i}`, v: t.lines[i] })));
        if (!x) return null;
        const l = x.v;
        const pool = this.more(t.lines.filter((o) => o !== l).map((o) => o.en), (o) => o.lines.map((y) => y.en), 3, t);
        const ru = ruOf(l, f);
        return { ...base, item: x.key, input: "choice", prompt: "What does this mean?", ask: ru, askLang: "uk", options: this.options(l.en, pool), answer: l.en, shape: "sentence",
          explain: `«${ru}» means “${l.en}”.${l.n ? ` ${l.n}` : ""}`, full: { ru, en: l.en, gloss: glossOf(l, f) }, rule: this.rule(t, ru) };
      }

      case "reply": {
        const ex = this.exchanges(t);
        const x = choose(ex.map((e) => ({ key: `x:${e.i}`, v: e })));
        if (!x) return null;
        const { q, a } = x.v;
        const answer = ruOf(a, f);
        const pool = ex.filter((e) => e !== x.v).map((e) => ruOf(e.a, f));
        return { ...base, item: x.key, input: "choice", prompt: "Choose the natural reply", ask: ruOf(q, f), askLang: "uk", sub: q.en, options: this.options(answer, pool), answer, shape: "sentence",
          explain: `A natural reply is «${answer}» — “${a.en}”.${a.n ? ` ${a.n}` : ""}`, full: { ru: answer, en: a.en, gloss: glossOf(a, f) } };
      }

      case "gap": {
        const x = choose(t.drills.map((d, i) => ({ key: `d:${i}`, v: d })));
        if (!x) return null;
        const d = x.v;
        const full = d.q.replace("___", d.a);
        const typed = this.typing;
        return { ...base, item: x.key, input: typed ? "type" : "choice", prompt: typed ? "Write the missing word" : "Choose the word that fits", ask: d.q, askLang: "uk", sub: d.en,
          options: typed ? undefined : shuffle(d.o), hintOptions: typed ? shuffle(d.o) : undefined, answer: d.a, accept: [d.a], why: d.why, shape: "word",
          explain: `The answer is «${d.a}».`, rule: this.rule(t, d.q + " " + Object.values(d.why).join(" ")), full: { ru: full, en: d.en }, example: this.example(t, d.a, full) };
      }

      case "fix": {
        // only options that are plainly wrong (not "common in speech") make a fair mistake to correct
        const hard = (d: BankDrill) => d.o.filter((o) => o !== d.a && !SOFT.test(d.why[o] ?? ""));
        const x = choose(t.drills.flatMap((d, i) => (hard(d).length ? [{ key: `d:${i}`, v: d }] : [])));
        if (!x) return null;
        const d = x.v;
        const wrongs = hard(d);
        if (!wrongs.length) return null;
        const w = pick(wrongs);
        const shown = d.q.replace("___", w);
        const full = d.q.replace("___", d.a);
        const reason = d.why[w] ?? `«${w}» doesn't fit here.`;
        if (this.typing) {
          return { ...base, item: x.key, input: "type", prompt: "This sentence has a mistake. Write it correctly", ask: shown, askLang: "uk", sub: d.en, mark: w, answer: full, accept: [full, d.a], shape: "sentence",
            hint: `One word is wrong: «${w}».`, explain: `«${w}» is the mistake. ${reason}`, rule: this.rule(t, d.q + " " + reason), full: { ru: full, en: d.en }, example: this.example(t, d.a, full) };
        }
        const options = shuffle(d.o.filter((o) => o !== w));
        const why: Record<string, string> = {};
        for (const o of options) if (o !== d.a && d.why[o]) why[o] = d.why[o];
        return { ...base, item: x.key, input: "choice", prompt: "Fix the mistake: which word should replace the highlighted one?", ask: shown, askLang: "uk", sub: d.en, mark: w, options, answer: d.a, why, shape: "word",
          explain: `«${w}» is the mistake. ${reason}`, rule: this.rule(t, d.q + " " + reason), full: { ru: full, en: d.en }, example: this.example(t, d.a, full) };
      }

      case "complete": {
        const items = t.lines.flatMap((l, i) => {
          const k = this.blankIndex(t, l, f);
          return k == null ? [] : [{ key: `s:${i}`, v: { l, k } }];
        });
        const x = choose(items);
        if (!x) return null;
        const { l, k } = x.v;
        const ws = words(ruOf(l, f));
        const target = clean(ws[k]);
        const shown = ws.map((w, i) => (i === k ? plain(w).replace(target, "___") : w)).join(" ");
        const gloss = (l.g[k] ?? "").replace(/_/g, " ");
        const typed = this.typing;
        const pool = this.more(t.lines.filter((o) => o !== l).flatMap((o) => words(ruOf(o, f)).map(clean)).filter((w) => w.length >= 3 && !FUNCTION.has(norm(w))), (o) => o.vocab.map((v) => v.ru), 3, t);
        const options = this.options(target, pool.map((w) => (k === 0 ? capital(w) : w.toLowerCase())));
        return { ...base, item: x.key, input: typed ? "type" : "choice", prompt: typed ? "Complete the sentence" : "Choose the missing word", ask: shown, askLang: "uk", sub: l.en,
          options: typed ? undefined : options, hintOptions: typed ? options : undefined, hint: gloss ? `The missing word means “${gloss}”.` : undefined, answer: target, accept: [target], shape: "word",
          explain: `The missing word is «${target}»${gloss ? ` — “${gloss}”` : ""}.${l.n ? ` ${l.n}` : ""}`, full: { ru: ruOf(l, f), en: l.en, gloss: glossOf(l, f) }, rule: this.rule(t, ruOf(l, f)), example: this.example(t, target, ruOf(l, f)) };
      }

      case "build":
      case "write": {
        const idx = this.sentenceLines(t, 3, kind === "build" ? 9 : 14);
        const x = choose(idx.map((i) => ({ key: `s:${i}`, v: t.lines[i] })));
        if (!x) return null;
        const l = x.v;
        const ru = ruOf(l, f);
        const accept = uniq([ru, l.ru, ...(l.f ? [l.f] : [])]);
        const fullQ = { ru, en: l.en, gloss: glossOf(l, f) };
        const rule = this.rule(t, ru);
        if (kind === "build") {
          const own = words(ru);
          const extra = shuffle(t.lines.filter((o) => o !== l).flatMap((o) => words(o.ru))).filter((w) => !own.some((o) => norm(o) === norm(w))).slice(0, 2);
          return { ...base, item: x.key, input: "tiles", prompt: "Build the sentence in Ukrainian", ask: l.en, askLang: "en", tokens: shuffle([...own, ...extra]), answer: ru, accept, shape: "sentence",
            explain: `In Ukrainian: «${ru}».${l.n ? ` ${l.n}` : ""}`, full: fullQ, rule };
        }
        return { ...base, item: x.key, input: "type", prompt: "Translate into Ukrainian", ask: l.en, askLang: "en", sub: l.tag === "formal" ? "Use ви — it's formal." : undefined, answer: ru, accept, shape: "sentence",
          hint: `${words(ru).length} words · starts with «${words(ru)[0]}»`, explain: `In Ukrainian: «${ru}».${l.n ? ` ${l.n}` : ""}`, full: fullQ, rule };
      }

      case "verb": {
        const ns = t.verbs ?? [];
        const x = choose(ns.map((n) => ({ key: `vf:${n}`, v: VERBS[n - 1] })));
        if (!x) return null;
        const v: Verb = x.v;
        const options = fillOptions(v);
        const right = options.find((o) => o.toLowerCase() === v.ex.form.toLowerCase()) ?? v.ex.form;
        const why: Record<string, string> = {};
        for (const o of options) if (o !== right) why[o] = explainFill(v, o);
        const typed = this.typing;
        return { ...base, item: x.key, input: typed ? "type" : "choice", prompt: typed ? `Write the right form of «${v.inf}»` : "Choose the verb form that fits", ask: blanked(v).replace("_____", "___"), askLang: "uk", sub: v.ex.en,
          options: typed ? undefined : options, hintOptions: typed ? options : undefined, answer: right, accept: [v.ex.form], why, shape: "word",
          explain: `The answer is «${v.ex.form}» — the ${slotLabel(v, v.ex.slot)} form of ${v.inf} (“${v.en}”).`, rule: `${v.inf}: ${v.use}`, full: { ru: v.ex.uk, en: v.ex.en } };
      }

      case "aspect": {
        const items = ASPECT_PAIRS.flatMap((p) => p.items.map((it, k) => ({ key: `a:${p.id}:${k}`, v: { p, it } })));
        const x = choose(items);
        if (!x) return null;
        const { p, it } = x.v;
        const form = it.uk.match(/\*(.+?)\*/)?.[1] ?? "";
        const shown = it.uk.replace(/\*.+?\*/, "___");
        const full = it.uk.replace(/\*/g, "");
        return { ...base, item: x.key, input: "choice", prompt: "Perfective or imperfective? Choose the verb that fits", ask: shown, askLang: "uk", sub: it.en, options: shuffle([form, it.alt]), answer: form, why: { [it.alt]: it.why }, shape: "word",
          explain: it.why, rule: p.note, full: { ru: full, en: it.en } };
      }
    }
  }

  // ------------------------------------------------------------ checking an answer

  private lexSet?: Set<string>;
  /** Every Ukrainian word in the course, for reading answers typed in Latin letters. */
  private lex(): Set<string> {
    if (!this.lexSet) {
      const set = new Set<string>();
      const add = (s: string) => {
        for (const w of words(plain(s).toLowerCase())) {
          const b = bare(w).replace(/[’ʼ]/g, "'");
          if (/^[а-яєіїґ'-]+$/.test(b)) set.add(b);
        }
      };
      for (const t of this.topics) {
        for (const l of t.lines) { add(l.ru); if (l.f) add(l.f); }
        for (const v of t.vocab) add(v.ru);
        for (const d of t.drills) { add(d.q.replace("___", d.a)); d.o.forEach(add); }
      }
      this.lexSet = set;
    }
    return this.lexSet;
  }

  /** Checks your answer to the current question and teaches from it. */
  answer(typed: string, opts: { hinted?: boolean } = {}): Result | null {
    const q = this.s.current;
    const b = this.s.block;
    if (!q || !b || this.s.result) return this.s.result;
    let value = typed;
    let read: string | undefined;
    if (q.input === "type" && /[a-z]/i.test(typed) && !/[a-z]/i.test(q.answer)) {
      const sc = script(typed, this.lex());
      if (sc.translit) value = read = sc.text;
    }
    const g = grade(q, value);
    const ok = g.ok;
    const t = this.byId.get(q.lesson);
    const notes: string[] = [];
    if (!ok && q.input === "type" && q.shape === "sentence") {
      const vy = normWords(q.answer).some((w) => ["ви", "вас", "вам", "вами", "ваш", "ваша", "ваше", "ваші"].includes(w));
      for (const fx of check(value, { forms: this.ctx.forms, vy }).fixes.slice(0, 2)) notes.push(`«${fx.from}» → «${fx.to}»: ${fx.why}`);
    }
    // ---- the record
    const key = `${q.lesson}|${q.item}`;
    const it = (this.s.items[key] ??= { a: 0, c: 0, s: 0, t: 0 });
    it.a += 1;
    it.t = this.s.count;
    if (ok) { it.c += 1; it.s = opts.hinted ? it.s : it.s + 1; } else it.s = 0;
    const tp = (this.s.topics[q.lesson] ??= { a: 0, c: 0, last: [], blocks: 0, t: 0 });
    tp.a += 1;
    tp.c += ok ? 1 : 0;
    tp.last = [...tp.last, ok ? 1 : 0].slice(-12);
    tp.t = this.s.count;
    this.s.recent = [...this.s.recent, ok ? 1 : 0].slice(-40);
    if (!ok) {
      if (q.item.startsWith("v:")) { const id = q.item.slice(2); this.s.words[id] = (this.s.words[id] ?? 0) + 1; }
      if (["gap", "fix", "verb", "aspect", "complete", "write"].includes(q.kind)) this.s.grammar[q.lesson] = (this.s.grammar[q.lesson] ?? 0) + 1;
    }
    // ---- the review queue: a miss comes back in a later block; getting it right in a later block clears it
    const rev = this.s.review.find((r) => r.lesson === q.lesson && r.item === q.item);
    if (!ok) {
      if (rev) { rev.due = this.s.count + REVIEW_AFTER; rev.misses += 1; rev.since = b.since; rev.kind = q.kind; }
      else this.s.review.push({ lesson: q.lesson, kind: q.kind, item: q.item, due: this.s.count + REVIEW_AFTER, misses: 1, since: b.since });
      if (q.again !== "block") b.retry.push({ kind: q.kind, item: q.item, at: b.n + 3 });
    } else if (rev && rev.since < b.since) {
      this.s.review = this.s.review.filter((r) => r !== rev);
    }
    this.s.review = this.s.review.slice(-60);
    // ---- the block: right → a step harder; wrong → the same level (and easier after two misses in a row)
    b.n += 1;
    b.results.push(ok ? 1 : 0);
    const before = b.tier;
    if (ok) { b.right += 1; b.wrongRow = 0; b.tier = Math.min(5, Math.max(b.tier, q.tier) + 1); }
    else { b.wrongRow += 1; if (b.wrongRow >= 2) b.tier = Math.max(1, b.tier - 1); }
    const finished = this.blockFinished(b);
    if (finished) tp.blocks += 1;

    const say = ok
      ? `${pick(OK_SAY)}${g.close ? ` ${g.note ?? ""}` : ""}${opts.hinted ? " (with the choices — try it without them next time)" : ""}`.trim()
      : `Не зовсім. ${q.why?.[value] ?? q.explain}`;
    const result: Result = {
      ok, close: g.close, hinted: opts.hinted, picked: typed, read, say,
      words: g.words, notes: notes.length ? notes : undefined,
      harder: ok && b.tier > before && !finished,
      blockDone: finished && t ? { title: t.title, right: b.right, total: b.n } : undefined,
    };
    this.s.result = result;
    return result;
  }

  // ------------------------------------------------------------ what the tutor knows about you

  summary() {
    const b = this.s.block;
    const t = b ? this.byId.get(b.lesson) : undefined;
    const allTopics = this.topics.filter((x) => this.allowed(x));
    const vocab = new Map(this.topics.flatMap((x) => x.vocab.map((v) => [v.id, { v, lesson: x.id }] as const)));
    return {
      topic: t ? { id: t.id, title: t.title, uk: t.uk, level: t.level } : null,
      /** which question of the block is on screen (1-based) */
      n: b ? b.n + (this.s.current && !this.s.result ? 1 : 0) : 0,
      planned: b ? Math.min(MAX_BLOCK, Math.max(MIN_BLOCK, b.n + (this.s.current && !this.s.result ? 1 : 0) + b.retry.length)) : MIN_BLOCK,
      right: b?.right ?? 0,
      results: b?.results ?? [],
      rolling: this.rolling(),
      answered: this.s.recent.length,
      mastered: allTopics.filter((x) => this.mastered(x.id)).map((x) => x.title),
      practised: Object.keys(this.s.topics).length,
      words: Object.entries(this.s.words).sort((a, b2) => b2[1] - a[1]).flatMap(([id, n]) => {
        const hit = vocab.get(id);
        const st = hit && this.s.items[`${hit.lesson}|v:${id}`];
        return hit && !(st && st.s >= 2) ? [{ id, ru: hit.v.st, en: hit.v.en, misses: n }] : [];
      }).slice(0, 6),
      grammar: Object.entries(this.s.grammar).sort((a, b2) => b2[1] - a[1]).slice(0, 4).flatMap(([id, n]) => {
        const x = this.byId.get(id);
        return x ? [{ title: x.title, misses: n }] : [];
      }),
      toRepeat: this.s.review.length,
      itemsMastered: Object.values(this.s.items).filter((x) => x.s >= 2).length,
    };
  }
}

// ---------------------------------------------------------------- grading

export type Graded = { ok: boolean; close?: boolean; note?: string; words?: { w: string; ok: boolean }[] };

/** A spelling slip, not a grammar mistake: close enough, and the ending is right. */
function slip(a: string, b: string): boolean {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 5) return false;
  return a.slice(-2) === b.slice(-2) && similarity(a, b) >= 0.75;
}

/** Longest common subsequence of two word lists: which of `mine` line up with `target`. */
function align(mine: string[], target: string[]): boolean[] {
  const m = mine.length, n = target.length;
  const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) d[i][j] = mine[i] === target[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const ok = new Array(m).fill(false);
  let i = 0, j = 0;
  while (i < m && j < n) {
    if (mine[i] === target[j]) { ok[i] = true; i++; j++; }
    else if (d[i + 1][j] >= d[i][j + 1]) i++;
    else j++;
  }
  return ok;
}

export function grade(q: Question, value: string): Graded {
  if (q.input === "choice") return { ok: value === q.answer };
  const targets = (q.accept?.length ? q.accept : [q.answer]).map(norm);
  const v = norm(value);
  if (!v) return { ok: false };
  if (targets.includes(v)) return { ok: true };
  if (q.shape === "word") {
    const t = targets.find((x) => slip(v, x));
    if (t) return { ok: true, close: true, note: `Watch the spelling: «${q.answer}».` };
    return { ok: false };
  }
  // a sentence: the same words in another order, a left-out pronoun, or a small slip still count
  let best: Graded = { ok: false };
  let bestHits = -1;
  for (const target of targets) {
    const a = words(v), b = words(target);
    const sorted = (x: string[]) => [...x].sort().join(" ");
    if (sorted(a) === sorted(b)) return { ok: true, close: true, note: `A more usual word order: «${q.answer}».` };
    const dropP = (x: string[]) => x.filter((w) => !PRONOUNS.has(w));
    if (dropP(a).join(" ") === dropP(b).join(" ")) return { ok: true };
    if (a.length === b.length && a.every((w, i) => slip(w, b[i]))) return { ok: true, close: true, note: `Watch the spelling: «${q.answer}».` };
    const hits = align(a, b);
    const n = hits.filter(Boolean).length;
    if (n > bestHits) {
      bestHits = n;
      const shown = words(value.replace(/[.,!?;:«»"]/g, " "));
      best = { ok: false, words: shown.map((w, i) => ({ w, ok: !!hits[i] })) };
    }
  }
  return best;
}
