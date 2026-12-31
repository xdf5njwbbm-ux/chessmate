// The guided course's memory: what you can recall, when to ask again, and how a session is put
// together. Only producing the Ukrainian yourself, with no hint, counts as remembering.
// Matching, reading and listening never move a sentence forward. No React here.

import { addSentences, canonWord, checkAnswer, words, type Forms, type Result } from "../expressions/logic.ts";
import { sayAs, type Sentence } from "../expressions/data.ts";
import { COURSE_ORDER, EXTRA, UNITS, item, type Extra } from "./content.ts";
import { MORE } from "./more.ts";
import { sim } from "../roleplay/understand.ts";

addSentences(MORE);

// ---------------------------------------------------------------- state

export type Mem = {
  /** Step on the interval ladder: 0 = not recalled yet. */
  box: number;
  /** When to ask again (ms). */
  due: number;
  /** Times it still has to be recalled, in separate sessions, after a miss. */
  need: number;
  /** Unaided recalls from English, typed or spoken: right and wrong. */
  r: number;
  w: number;
  last: 0 | 1 | null;
  lapses: number;
  /** Times said aloud and understood. */
  said: number;
  /** Session of the last miss: fixing it straight away doesn't count as remembering. */
  miss: string | null;
  seen: number;
  t: number;
};
export type Day = { r: number; w: number; said: number };
export type StepKind = "learn" | "match" | "recall" | "speak" | "fill" | "talk" | "review";
export type Q = { n: number; twist?: boolean; again?: boolean; seed: number };
export type Run = {
  id: string;
  kind: "lesson" | "review";
  unit: number | null;
  ids: number[];
  old: number[];
  steps: StepKind[];
  step: number;
  queue: Q[];
  i: number;
  missed: number[];
  /** Unaided first tries this session. */
  right: number;
  total: number;
  at: number;
};
export type Course = {
  v: 1;
  items: Record<number, Mem>;
  units: Record<number, number>;
  days: Record<string, Day>;
  reviews: number;
  said: number;
  /** The last unaided recalls, newest last. Sets the difficulty. */
  recent: (0 | 1)[];
  run: Run | null;
  t: number;
};
export const emptyCourse = (): Course => ({ v: 1, items: {}, units: {}, days: {}, reviews: 0, said: 0, recent: [], run: null, t: 0 });

export const LESSON_STEPS: StepKind[] = ["learn", "match", "recall", "speak", "fill", "talk", "review"];
export const REVIEW_STEPS: StepKind[] = ["recall", "speak", "fill"];
export const STEP_LABEL: Record<StepKind, string> = { learn: "Learn", match: "Match", recall: "Recall", speak: "Speak", fill: "Fill in", talk: "Conversation", review: "Review" };

// ---------------------------------------------------------------- time

export const dayKey = (now: number) => {
  const d = new Date(now);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
/** The start of the day `n` days from now, so "tomorrow" means tomorrow morning, not 24 hours. */
export const inDays = (now: number, n: number) => {
  const d = new Date(now);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n).getTime();
};
/** Days before the next check at each step of the ladder. */
export const LADDER = [0, 1, 3, 7, 14, 30, 60];
const TOP = LADDER.length - 1;
export const MASTER_BOX = 5;

export function streak(days: Course["days"], now: number): number {
  let n = 0;
  let k = days[dayKey(now)] ? 0 : 1; // not practised yet today: yesterday's streak still stands
  while (days[dayKey(inDays(now, -k))]) { n++; k++; }
  return n;
}

// ---------------------------------------------------------------- status

export type Status = "new" | "learning" | "review" | "almost" | "mastered";
export const STATUS_LABEL: Record<Status, string> = { new: "New", learning: "Learning", review: "Needs Review", almost: "Almost Mastered", mastered: "Mastered" };
export function statusOf(m: Mem | undefined, now: number): Status {
  if (!m) return "new";
  if (m.need > 0) return "review";
  if (m.box >= MASTER_BOX) return "mastered";
  if (m.box > 0 && m.due <= now) return "review";
  return m.box >= 3 ? "almost" : "learning";
}

export type Skill = "support" | "steady" | "stretch";
/** How you're doing lately decides how much help and how much challenge you get. */
export function skillOf(c: Pick<Course, "recent">): Skill {
  const xs = c.recent;
  if (xs.length < 8) return "steady";
  const share = xs.reduce<number>((a, b) => a + b, 0) / xs.length;
  return share < 0.6 ? "support" : share >= 0.85 && xs.length >= 12 ? "stretch" : "steady";
}

// ---------------------------------------------------------------- recording an answer

/** recall: from English, typed. say: from English, aloud. fill: a gap in a sentence. talk: a reply in a conversation. */
export type How = "recall" | "say" | "fill" | "talk";
export type Answer = { ok: boolean; how: How; aided?: boolean; twist?: boolean; now: number; sid: string };

const newMem = (now: number): Mem => ({ box: 0, due: now, need: 0, r: 0, w: 0, last: null, lapses: 0, said: 0, miss: null, seen: now, t: now });
export const introduce = (c: Course, n: number, now: number): Course => (c.items[n] ? c : { ...c, items: { ...c.items, [n]: newMem(now) }, t: now });

export function record(c: Course, n: number, a: Answer): Course {
  const m = { ...(c.items[n] ?? newMem(a.now)), t: a.now };
  const producing = a.how !== "fill";
  const evidence = producing && !a.aided;
  if (evidence) {
    if (a.ok) m.r++;
    else m.w++;
    if (!a.twist) m.last = a.ok ? 1 : 0;
  }
  if (a.how === "say" && a.ok) m.said++;

  if (!a.ok) {
    m.miss = a.sid;
    m.due = a.now; // back in the queue: later today, and in the next session
    if (producing && !a.twist) {
      m.box = Math.max(0, m.box - 2);
      m.need = 2;
      m.lapses++;
    } else m.need = Math.max(m.need, 1); // a gap or a brand-new sentence: worth another look, not a step back
  } else if (evidence && m.miss !== a.sid) {
    if (m.need > 0) {
      m.need--;
      m.miss = a.sid; // one success per session
      m.box = Math.max(m.box, 1);
      m.due = inDays(a.now, 1);
    } else if (m.box === 0 || m.due <= a.now) {
      m.box = Math.min(TOP, m.box + 1);
      const ease = m.lapses >= 3 ? 0.7 : skillOf(c) === "stretch" && m.lapses === 0 ? 1.3 : 1;
      m.due = inDays(a.now, Math.max(1, Math.round(LADDER[m.box] * ease)));
    }
  } else if (a.ok && a.aided && m.box === 0 && !m.need) m.due = inDays(a.now, 1);

  const k = dayKey(a.now);
  const d = c.days[k] ?? { r: 0, w: 0, said: 0 };
  return {
    ...c,
    items: { ...c.items, [n]: m },
    days: { ...c.days, [k]: { r: d.r + (evidence && a.ok ? 1 : 0), w: d.w + (evidence && !a.ok ? 1 : 0), said: d.said + (a.how === "say" ? 1 : 0) } },
    said: c.said + (a.how === "say" ? 1 : 0),
    recent: evidence ? [...c.recent, (a.ok ? 1 : 0) as 0 | 1].slice(-20) : c.recent,
    t: a.now,
  };
}

/** What's waiting: misses first, then whatever is most overdue. */
export function dueList(c: Course, now: number): number[] {
  return Object.entries(c.items)
    .filter(([, m]) => m.due <= now && (m.need > 0 || m.box > 0 || m.w > 0 || inDays(m.seen, 1) <= now))
    .sort(([, a], [, b]) => Number(b.need > 0) - Number(a.need > 0) || a.due - b.due)
    .map(([n]) => Number(n));
}
export const nextDue = (c: Course) => Math.min(...Object.values(c.items).map((m) => m.due));

// ---------------------------------------------------------------- putting a session together

export function shuffle<T>(a: readonly T[], rand: () => number = Math.random): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
export const nextUnit = (c: Course) => UNITS.find((u) => !c.units[u.id]) ?? null;
const seed = (rand: () => number) => Math.floor(rand() * 1e9);

/** Sentences you know well enough to meet again inside a new sentence. */
const ready = (c: Course, n: number) => {
  const m = c.items[n];
  return !!m && !m.need && m.last === 1 && m.box >= (skillOf(c) === "stretch" ? 1 : 2);
};

/** The questions for one step. Built when the step starts, so it reflects how the session is going. */
export function build(step: StepKind, r: Pick<Run, "kind" | "ids" | "old" | "missed">, c: Course, rand: () => number = Math.random): Q[] {
  const q = (n: number, twist = false): Q => ({ n, seed: seed(rand), ...(twist ? { twist: true } : {}) });
  const skill = skillOf(c);
  const mix = (fresh: number[], old: number[]) => {
    const out = shuffle(fresh, rand);
    // earlier sentences turn up in between, never first
    old.forEach((n, k) => out.splice(Math.min(out.length, 1 + k * 2 + Math.floor(rand() * 2)), 0, n));
    return out;
  };
  const weak = (ns: number[]) => [...ns].sort((a, b) => Number(r.missed.includes(b)) - Number(r.missed.includes(a)));
  if (r.kind === "review") {
    if (step === "recall") return r.old.map((n) => q(n, ready(c, n)));
    const some = weak(shuffle(r.old, rand)).slice(0, 5);
    return some.map((n) => q(n));
  }
  switch (step) {
    case "learn": return r.ids.map((n) => q(n));
    case "match": return [{ n: r.ids[0], seed: seed(rand) }];
    case "recall": return mix(r.ids, r.old.slice(0, skill === "support" ? 1 : 2)).map((n) => q(n));
    case "speak": return mix(r.ids, r.old.slice(2, 3)).map((n) => q(n));
    case "fill": return mix(r.ids, r.old.slice(0, skill === "support" ? 1 : 2)).map((n) => q(n));
    case "talk": return [...weak(shuffle(r.ids, rand)).slice(0, 3), ...shuffle(r.old, rand).slice(0, 1)].map((n) => q(n));
    case "review": {
      const cap = skill === "support" ? 5 : skill === "stretch" ? 9 : 7;
      const old = r.old.slice(0, cap).map((n) => q(n, ready(c, n)));
      const again = weak(shuffle(r.ids, rand)).filter((n, k) => r.missed.includes(n) || old.length + k < 5);
      // today's sentences once more, with a new sentence when the first one has clearly stuck
      return shuffle([...old, ...again.map((n) => q(n, skill === "stretch" && !r.missed.includes(n)))], rand);
    }
  }
}

export function startLesson(c: Course, now: number, rand: () => number = Math.random): Course {
  const u = nextUnit(c);
  if (!u) return startReview(c, now, rand);
  const due = dueList(c, now).filter((n) => !u.ids.includes(n));
  // nothing due? Still bring back a few, the longest unseen first
  const others = Object.keys(c.items).map(Number).filter((n) => !due.includes(n) && !u.ids.includes(n)).sort((a, b) => c.items[a].t - c.items[b].t);
  const old = [...due, ...others].slice(0, Math.max(3, Math.min(10, due.length)));
  return begin(c, { kind: "lesson", unit: u.id, ids: u.ids, old, steps: LESSON_STEPS }, now, rand);
}
export function startReview(c: Course, now: number, rand: () => number = Math.random): Course {
  const cap = { support: 8, steady: 12, stretch: 15 }[skillOf(c)];
  const due = dueList(c, now);
  const others = Object.keys(c.items).map(Number).filter((n) => !due.includes(n)).sort((a, b) => c.items[a].box - c.items[b].box || c.items[a].t - c.items[b].t);
  const old = [...due, ...others].slice(0, due.length ? Math.min(cap, Math.max(5, due.length)) : 8);
  return begin(c, { kind: "review", unit: null, ids: [], old, steps: REVIEW_STEPS }, now, rand);
}
function begin(c: Course, o: Pick<Run, "kind" | "unit" | "ids" | "old" | "steps">, now: number, rand: () => number): Course {
  const run: Run = { ...o, id: `${now.toString(36)}${seed(rand).toString(36)}`, step: 0, queue: [], i: 0, missed: [], right: 0, total: 0, at: now };
  run.queue = build(run.steps[0], run, c, rand);
  return { ...c, run, t: now };
}

/** How many times a miss comes back within the same step. */
const REPEATS: Record<Skill, number> = { support: 3, steady: 2, stretch: 2 };

/** Notes one answer in the running session, and queues a miss to come round again a few questions later. */
export function answered(c: Course, a: Omit<Answer, "sid">): Course {
  const run = c.run;
  if (!run) return c;
  const q = run.queue[run.i];
  const next = record(c, q.n, { ...a, sid: run.id, twist: q.twist });
  const missed = a.ok || run.missed.includes(q.n) ? run.missed : [...run.missed, q.n];
  const queue = [...run.queue];
  const times = queue.slice(0, run.i + 1).filter((x) => x.n === q.n && !!x.twist === !!q.twist).length;
  if (!a.ok && a.how !== "talk" && times <= REPEATS[skillOf(c)] && !queue.slice(run.i + 1).some((x) => x.n === q.n)) {
    // never straight after its answer was on screen: at the end of a step, others go in between
    const near = queue.slice(run.i + 1, run.i + 3).map((x) => x.n);
    const others = [...new Set(queue.map((x) => x.n))].filter((n) => n !== q.n && !near.includes(n)).reverse();
    while (near.length < 2 && others.length) {
      const n = others.shift()!;
      near.push(n);
      queue.push({ n, again: true, seed: q.seed + n });
    }
    queue.splice(run.i + 3, 0, { ...q, again: true, seed: q.seed + 1 });
  }
  const counts = a.how !== "fill" && !a.aided && !q.again;
  return { ...next, run: { ...run, missed, queue, right: run.right + (counts && a.ok ? 1 : 0), total: run.total + (counts ? 1 : 0) } };
}

/** On to the next question, the next step, or the end. */
export function advance(c: Course, now: number, rand: () => number = Math.random): { c: Course; finished: Run | null } {
  const run = c.run;
  if (!run) return { c, finished: null };
  if (run.i < run.queue.length - 1) return { c: { ...c, run: { ...run, i: run.i + 1 }, t: now }, finished: null };
  for (let step = run.step + 1; step < run.steps.length; step++) {
    const queue = build(run.steps[step], run, c, rand);
    if (queue.length) return { c: { ...c, run: { ...run, step, queue, i: 0 }, t: now }, finished: null };
  }
  return {
    c: { ...c, run: null, units: run.unit ? { ...c.units, [run.unit]: c.units[run.unit] ?? now } : c.units, reviews: c.reviews + 1, t: now },
    finished: run,
  };
}

// ---------------------------------------------------------------- new sentences from known pieces

export function twistOf(n: number): Sentence {
  const e = item(n);
  const t = EXTRA[n].twist;
  const reg = t.accept[0].reg;
  return { n: 1000 + n, uk: t.uk, ukF: t.ukF, en: t.en, reg, vocab: [t.hint], words: e.words, accept: t.accept, blanks: [] };
}
export const promptOf = (q: Pick<Q, "n" | "twist">): Sentence => (q.twist ? twistOf(q.n) : item(q.n));

/** "{e}" in a dialogue → the sentence itself. An unfinished one («…») runs on into the rest of the line. */
export function fillIn(line: string, e: Sentence, forms: Forms, lang: "uk" | "en"): string {
  const s = lang === "uk" ? sayAs(e, forms) : e.en.replace(/ \(formal\)$/, "");
  return line.replace("{e}", e.open && !line.endsWith("{e}") ? s.replace(/…$/, "") : s);
}
export const say = (x: Extra["ex"]["a"], e: Sentence, forms: Forms): { uk: string; en: string } => ({ uk: fillIn(x[0], e, forms, "uk"), en: fillIn(x[1], e, forms, "en") });
/** Is the other person in this conversation someone you call «ви»? */
export function formalTalk(n: number): boolean {
  const e = item(n);
  if (e.reg !== "any" || EXTRA[n].topic === "work") return e.reg !== "ty";
  const [q, a] = [EXTRA[n].qa.q[0], EXTRA[n].qa.a[0]];
  return /(^|\s)(ви|вас|вам|ваш\p{L}*)(?=[\s,.!?]|$)|(йте|іть|їте|ете)(ся)?(?=[\s,.!?]|$)|добр(ий|ого) (день|дня)|служба|пан[іе]?\s/iu.test(`${q} ${a}`);
}

// ---------------------------------------------------------------- fill in the missing words

export type Gap = { at: number; word: string };
/** Harder as you go: one key word, then any word at all, then two. */
export function blanksFor(n: number, m: Mem | undefined, skill: Skill, s: number, forms: Forms): { tokens: string[]; gaps: Gap[] } {
  const e = item(n);
  const tokens = sayAs(e, forms).split(" ");
  const spots = tokens.map((t, at) => ({ at, word: t.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, "") })).filter((x) => x.word && !/^(будь|ласка|на жаль|жаль)$/i.test(x.word));
  const rand = (k: number) => (((s >>> (k * 5)) % 997) + s * (k + 1)) % 9973 / 9973;
  const pick = <T,>(xs: T[], k: number) => xs[Math.floor(rand(k) * xs.length) % xs.length];
  const key = spots.filter((x) => e.blanks.some((b) => canonWord(b.w) === canonWord(x.word) || (b.wF && canonWord(b.wF) === canonWord(x.word))));
  const box = m?.box ?? 0;
  const level = skill === "support" || box < 1 ? 1 : box >= 3 || skill === "stretch" ? 3 : 2;
  const first = pick(level === 1 && key.length ? key : spots, 0);
  const far = spots.filter((x) => Math.abs(x.at - first.at) >= 2);
  const gaps = level === 3 && spots.length >= 5 && far.length ? [first, pick(far, 1)].sort((a, b) => a.at - b.at) : [first];
  return { tokens, gaps };
}
/** Checks typed gaps. Any word that makes an accepted sentence is right, not only the one we took out. */
export function checkGaps(n: number, tokens: string[], gaps: Gap[], typed: string[], forms: Forms): { ok: boolean; each: { ok: boolean; why: string; to: string; from: string }[]; whole: Result } {
  const e = item(n);
  const put = (vals: string[]) => tokens.map((t, i) => { const k = gaps.findIndex((g) => g.at === i); return k < 0 ? t : t.replace(gaps[k].word, vals[k].trim() || "___"); }).join(" ");
  const whole = checkAnswer(e, put(typed), forms);
  const each = gaps.map((g, k) => {
    const alone = checkAnswer(e, put(gaps.map((x, j) => (j === k ? typed[k] : x.word))), forms);
    const w = canonWord(g.word);
    const b = e.blanks.find((x) => canonWord(x.w) === w || (x.wF && canonWord(x.wF) === w));
    const x = e.words.find(([f]) => f.split("/").some((y) => canonWord(y) === w));
    const slip = alone.notes.find((y) => y.kind === "spelling" || y.kind === "russian");
    return { ok: !!typed[k].trim() && alone.verdict === "correct", from: typed[k].trim(), to: g.word, why: [slip?.why, b?.why ?? (x ? `«${g.word}» (${x[1]}): ${x[2]}.` : "")].filter(Boolean).join(" ") };
  });
  return { ok: each.every((x) => x.ok), each, whole };
}

// ---------------------------------------------------------------- what the recogniser heard

/** Which words of the target came through. A near miss is probably pronunciation; a missing one wasn't said. */
export function heardWords(target: string, heard: string): { word: string; state: "ok" | "unclear" | "missing"; as?: string }[] {
  const pool = words(heard);
  const show = target.split(/\s+/).filter((t) => /\p{L}/u.test(t));
  return show.map((t) => {
    const w = words(t)[0];
    const i = pool.indexOf(w);
    if (i >= 0) { pool.splice(i, 1); return { word: t, state: "ok" as const }; }
    const near = pool.map((x, k) => ({ x, k, s: sim(x, w) })).filter((x) => x.s >= 0.5).sort((a, b) => b.s - a.s)[0];
    if (near) { pool.splice(near.k, 1); return { word: t, state: "unclear" as const, as: near.x }; }
    return { word: t, state: "missing" as const };
  });
}

// ---------------------------------------------------------------- numbers for the dashboard

export function stats(c: Course, now: number) {
  const ms = COURSE_ORDER.map((n) => ({ n, m: c.items[n] })).map((x) => ({ ...x, s: statusOf(x.m, now) }));
  const count = (s: Status) => ms.filter((x) => x.s === s).length;
  const r = ms.reduce((a, x) => a + (x.m?.r ?? 0), 0);
  const w = ms.reduce((a, x) => a + (x.m?.w ?? 0), 0);
  return {
    total: ms.length,
    met: ms.filter((x) => x.m).length,
    /** Learned: the last time you were asked, you produced it from English with no help. */
    learned: ms.filter((x) => x.m?.last === 1).length,
    mastered: count("mastered"), almost: count("almost"), learning: count("learning"), review: count("review"), fresh: count("new"),
    due: dueList(c, now).length,
    pct: r + w ? Math.round((100 * r) / (r + w)) : null,
    tries: r + w,
    streak: streak(c.days, now),
    said: c.said,
    reviews: c.reviews,
    lessons: Object.keys(c.units).length,
  };
}

// ---------------------------------------------------------------- two devices, one memory

/** Joins progress from two devices: for every sentence, whichever was practised last. */
export function merge(a: Course, b: Course): Course {
  const [old, cur] = a.t <= b.t ? [a, b] : [b, a];
  const items = { ...old.items };
  for (const [k, m] of Object.entries(cur.items)) { const n = Number(k); if (!items[n] || m.t >= items[n].t) items[n] = m; }
  const days = { ...old.days };
  for (const [k, d] of Object.entries(cur.days)) { const o = days[k]; days[k] = o ? { r: Math.max(o.r, d.r), w: Math.max(o.w, d.w), said: Math.max(o.said, d.said) } : d; }
  return { ...cur, items, days, units: { ...cur.units, ...old.units }, reviews: Math.max(a.reviews, b.reviews), said: Math.max(a.said, b.said) };
}
export const isCourse = (x: unknown): x is Course => !!x && typeof x === "object" && (x as Course).v === 1 && typeof (x as Course).items === "object";
