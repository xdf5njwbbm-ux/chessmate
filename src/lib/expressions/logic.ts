// The expressions lesson's logic: comparing answers with every accepted translation and
// explaining the differences, progress, scopes and practice runs. No React here, so the
// tests can run it directly.

import { CATEGORIES, EXPRESSIONS, sayAs, type CatId, type Reg, type Sentence } from "./data.ts";
import type { SceneTurn } from "./scenarios.ts";
import { check, type Fix } from "../roleplay/correct.ts";
import { low, script, sim, tokens } from "../roleplay/understand.ts";

export type Forms = "m" | "f";

// ---------------------------------------------------------------- patterns

/** "{a|b {c|}} d" → every sentence it stands for. Groups can nest. */
export function expand(p: string): string[] {
  const parseSeq = (i: number, stop: boolean): [string[], number] => {
    let out = [""];
    while (i < p.length) {
      const ch = p[i];
      if (stop && (ch === "|" || ch === "}")) break;
      if (ch === "{") {
        const opts: string[] = [];
        i++;
        for (;;) {
          const [o, j] = parseSeq(i, true);
          opts.push(...o);
          i = j + 1;
          if (p[j] !== "|") break;
        }
        out = out.flatMap((a) => opts.map((b) => a + b));
      } else {
        out = out.map((a) => a + ch);
        i++;
      }
    }
    return [out, i];
  };
  return [...new Set(parseSeq(0, false)[0].map((s) => s.replace(/\s+/g, " ").trim()))];
}

/** Spellings that alternate freely count as the same word: у/в, і/й, з/із/зі, усе/все, би/б, -ся/-сь. */
const SAME: Record<string, string> = { у: "в", й: "і", із: "з", зі: "з", усе: "все", усі: "всі", усього: "всього", б: "би", щоби: "щоб", увечері: "ввечері", учора: "вчора", удома: "вдома", кожний: "кожен" };
const canon = (w: string) => {
  const x = SAME[w] ?? w;
  return x.length > 4 && /(те|ю|мо|ла|ли|ло)сь$/.test(x) ? x.slice(0, -2) + "ся" : x;
};
/** One word, ready to compare. */
export const canonWord = (w: string) => canon(low(w));
/** Words for comparing: no case, punctuation or free spelling variants. */
export const words = (s: string) => tokens(s).map(canon);

type Variant = { w: string[]; reg: Reg; note?: string };
const cache = new Map<number, Variant[]>();

/** Every accepted way to say an expression, the lesson's own sentences first. */
export function variants(e: Sentence): Variant[] {
  let v = cache.get(e.n);
  if (!v) {
    const seen = new Set<string>();
    v = [];
    const add = (s: string, reg: Reg, note?: string) => {
      const w = words(s);
      const k = w.join(" ");
      if (seen.has(k)) return;
      seen.add(k);
      v!.push({ w, reg, note });
    };
    add(e.uk, e.reg);
    if (e.ukF) add(e.ukF, e.reg);
    for (const a of e.accept) for (const s of expand(a.p)) add(s, a.reg, a.note);
    cache.set(e.n, v);
  }
  return v;
}

// ---------------------------------------------------------------- what each word is

/** Little words that show up in alternative translations, for explaining a slip. */
const GLOSS: Record<string, [string, string]> = {
  ти: ["you", "nominative, the subject"], ви: ["you (formal)", "nominative, the subject"],
  тебе: ["you", "genitive or accusative of «ти»"], вас: ["you (formal)", "genitive or accusative of «ви»"],
  тобі: ["to you", "dative of «ти»"], вам: ["to you (formal)", "dative of «ви»"],
  мене: ["me", "genitive or accusative of «я»"], мені: ["to me", "dative of «я»"], я: ["I", "nominative, the subject"],
  твою: ["your", "feminine accusative of «твій»"], вашу: ["your (formal)", "feminine accusative of «ваш»"],
  твої: ["your", "plural of «твій»"], ваші: ["your (formal)", "plural of «ваш»"], твоє: ["your", "neuter of «твій»"], ваше: ["your (formal)", "neuter of «ваш»"],
  дай: ["give, let", "«ти» command"], дайте: ["give, let", "«ви» command"], напишіть: ["write", "«ви» command"], напиши: ["write", "«ти» command"],
  запитуйте: ["ask", "«ви» command"], звертайся: ["reach out", "«ти» command"], звертайтеся: ["reach out", "«ви» command"],
  би: ["would", "goes right after the past-tense form"], що: ["that, what", "joins the two parts"], якщо: ["if", "starts the condition"],
  не: ["not", "goes right before the word it negates"], на: ["on, to", "check which preposition the verb takes"], до: ["to", "takes the genitive"], за: ["for", "takes the accusative here"],
  в: ["in, at", "«у/в» + genitive means “someone has”"], є: ["there is", "used in «у тебе є»"], буде: ["will be", "future of «бути»"],
};

/** Words from Russian (or a mix) that learners reach for in these sentences. */
const RUSSIAN: Record<string, string> = {
  если: "якщо", вопросы: "запитання", вопрос: "запитання", вопросов: "запитань", время: "час", понял: "зрозумів", поняла: "зрозуміла", всегда: "завжди", помочь: "допомогти",
  помощь: "допомога", ответ: "відповідь", мнение: "думку", знать: "знати", что: "що", чтобы: "щоб", дай: "дай", ситуация: "ситуація", ситуацию: "ситуацію", ценю: "ціную",
  смысла: "сенсу", детали: "деталі", деталей: "деталей", любой: "будь-який", позвони: "подзвони", думаешь: "думаєш", можешь: "можеш", хотел: "хотів", хотела: "хотіла", рад: "радий",
  внимание: "увагу", путь: "шлях", каждый: "кожен", немного: "трохи", меня: "мене", тебя: "тебе", мне: "мені", надеюсь: "сподіваюся", спасибо: "дякую", заранее: "заздалегідь",
  терпение: "терпіння", честность: "чесність", торопись: "поспішай", волнуйся: "хвилюйся", интересно: "цікаво", но: "але", могу: "можу", может: "може", понимаю: "розумію", понимаешь: "розумієш", хочешь: "хочеш", сделать: "зробити", нужно: "потрібно", обращайся: "звертайся", обращайтесь: "звертайтеся",
};
const isRussian = (w: string) => w in RUSSIAN && RUSSIAN[w] !== w;

const TY = new Set("ти тебе тобі тобою твій твоя твоє твої твого твоєї твою твоєму дай скажи напиши повідом запитуй питай запитай спитай звертайся звернися соромся вагайся хвилюйся переживай турбуйся поспішай квапся почувайся розкажи можеш маєш матимеш думаєш гадаєш".split(" "));
const VY = new Set("ви вас вам вами ваш ваша ваше ваші вашого вашої вашу вашому дайте скажіть напишіть повідомте запитуйте питайте запитайте спитайте звертайтеся зверніться соромтеся вагайтеся хвилюйтеся переживайте турбуйтеся поспішайте квапиться почувайтеся розкажіть можете маєте матимете думаєте гадаєте".split(" "));
/** Whether a sentence speaks to a friend (ти), politely (ви), both (a mix-up) or neither. */
export function register(ws: string[]): Reg | "mixed" {
  const t = ws.some((w) => TY.has(w));
  const v = ws.some((w) => VY.has(w));
  return t && v ? "mixed" : t ? "ty" : v ? "vy" : "any";
}

const GENDER: [m: string, f: string][] = [["готовий", "готова"], ["радий", "рада"], ["вдячний", "вдячна"], ["хотів", "хотіла"], ["зрозумів", "зрозуміла"], ["загубив", "загубила"], ["втратив", "втратила"], ["помилився", "помилилася"], ["запізнився", "запізнилася"]];

/** The wrong forms from the exercises: real words, so never "just a typo". */
let realForms: Set<string> | null = null;
/** Sentences beyond the 32 expressions (the course adds its own), so the checker knows their words too. */
const extra = new Map<number, Sentence>();
export function addSentences(list: readonly Sentence[]) {
  for (const s of list) extra.set(s.n, s);
  lex = null;
  realForms = null;
}
const sentence = (n: number): Sentence => EXPRESSIONS[n - 1] ?? extra.get(n)!;

/** Every word in the lesson, for reading Latin-letter answers ("dai meni znaty"). */
let lex: Set<string> | null = null;
export function lexicon(): Set<string> {
  if (!lex) {
    lex = new Set();
    for (const e of [...EXPRESSIONS, ...extra.values()]) for (const v of variants(e)) for (const w of v.w) lex.add(w);
    for (const w of ["у", "усе", "і", "й", "привіт", "вітаю", "добрий", "день", "доброго", "дня", "так", "звичайно", "дякую", "будь", "ласка", "вибач", "вибачте", "прошу", "добре", "завтра", "сьогодні"]) lex.add(w);
  }
  return lex;
}

// ---------------------------------------------------------------- comparing

type Op = { t: "ok" | "sub" | "miss" | "extra"; m?: string; a?: string; cost: number };

/** Cheapest way to turn the answer into the model, word by word. */
function align(model: string[], ans: string[]): { ops: Op[]; cost: number } {
  const M = model.length;
  const A = ans.length;
  const sub = (i: number, j: number) => {
    if (model[i] === ans[j]) return 0;
    const s = sameFamily(model[i], ans[j]) ? 0.7 : sim(model[i], ans[j]);
    // two short words ("на"/"до") only look alike by accident; still cheaper than drop + add
    return s >= 0.5 ? (1 - s) * 1.1 + 0.1 : 1.15;
  };
  const d: number[][] = Array.from({ length: M + 1 }, (_, i) => Array.from({ length: A + 1 }, (_, j) => (i ? (j ? 0 : i) : j * 0.8)));
  for (let i = 1; i <= M; i++) for (let j = 1; j <= A; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 0.8, d[i - 1][j - 1] + sub(i - 1, j - 1));
  const ops: Op[] = [];
  let i = M;
  let j = A;
  const near = (x: number, y: number) => Math.abs(x - y) < 1e-9;
  while (i || j) {
    if (i && j && near(d[i][j], d[i - 1][j - 1] + sub(i - 1, j - 1))) {
      const c = sub(i - 1, j - 1);
      ops.push({ t: c ? "sub" : "ok", m: model[i - 1], a: ans[j - 1], cost: c });
      i--; j--;
    } else if (i && near(d[i][j], d[i - 1][j] + 1)) ops.push({ t: "miss", m: model[--i], cost: 1 });
    else ops.push({ t: "extra", a: ans[--j], cost: 0.8 });
  }
  return { ops: ops.reverse(), cost: d[M][A] };
}

const bag = (w: string[]) => [...w].sort().join(" ");
function lcs(a: string[], b: string[]): number {
  let prev = new Array(b.length + 1).fill(0);
  for (const x of a) {
    const cur = [0];
    for (let j = 1; j <= b.length; j++) cur[j] = x === b[j - 1] ? prev[j - 1] + 1 : Math.max(prev[j], cur[j - 1]);
    prev = cur;
  }
  return prev[b.length];
}

export type NoteKind = "tip" | "spelling" | "form" | "word" | "missing" | "extra" | "order" | "register" | "russian" | "grammar";
export type Note = { kind: NoteKind; from?: string; to?: string; why: string };
export type Verdict = "correct" | "almost" | "wrong" | "english" | "empty";
export type Result = {
  verdict: Verdict;
  notes: Note[];
  /** The accepted sentence closest to the answer. */
  target: string;
  /** What we compared (Latin letters turned into Cyrillic). */
  read: string;
  translit: boolean;
};

/** "готовий/готова" and "я" → the entry that explains this exact word. */
export function explainWord(e: Sentence, w: string): [string, string] | null {
  for (const [form, en, g] of e.words) if (form.split("/").some((f) => canon(low(f)) === w)) return [en, g];
  return GLOSS[w] ?? null;
}

/** Same word with another ending ("допоможу"/"допомогти")? Otherwise it's a typo or another word. */
function endingOnly(m: string, a: string): boolean {
  let k = 0;
  while (k < m.length && k < a.length && m[k] === a[k]) k++;
  return k >= Math.max(2, Math.min(m.length, a.length) - 4) && k >= Math.ceil(Math.min(m.length, a.length) * 0.4) && (k >= m.length - 3 || k >= a.length - 3);
}
/** A slip inside the word that leaves its ending alone: a typo, not grammar. */
function typo(m: string, a: string): boolean {
  realForms ??= new Set([...EXPRESSIONS, ...extra.values()].flatMap((e) => e.blanks.flatMap((b) => b.no.map((w) => canon(low(w))))));
  // the ending of a reflexive verb sits before -ся: знадоб-ить-ся / знадобл-ять-ся
  const core = (w: string) => w.replace(/ся$/, "");
  const [x, y] = [core(m), core(a)];
  return m.length >= 5 && m.endsWith("ся") === a.endsWith("ся") && Math.abs(m.length - a.length) <= 1 && sim(m, a) >= 0.75 && x.slice(-3) === y.slice(-3) && !lexicon().has(a) && !realForms.has(a);
}

/** Forms of one word that don't look alike. */
const FAMILY = ["я мене мені мною", "ти тебе тобі тобою", "ви вас вам вами", "твій твоя твоє твої твого твоєї твою твоєму твоїй", "ваш ваша ваше ваші вашу вашого вашої вашим", "свій своя своє свої свою своїм", "є був була було були буду будеш буде будете", "час часу часом"].map((x) => new Set(x.split(" ")));
const sameFamily = (a: string, b: string) => FAMILY.some((f) => f.has(a) && f.has(b));

function noteFor(e: Sentence, op: Op): Note {
  const g = op.m ? explainWord(e, op.m) : null;
  const m = op.m ?? "";
  const a = op.a ?? "";
  if (op.t === "extra") return isRussian(a) ? { kind: "russian", from: a, to: RUSSIAN[a], why: `«${a}» is Russian. In Ukrainian: «${RUSSIAN[a]}».` } : { kind: "extra", from: a, why: `«${a}» isn't needed here.` };
  if (op.t === "miss") return { kind: "missing", to: m, why: g ? `You left out «${m}» (${g[0]}): ${g[1]}.` : `You left out «${m}».` };
  if (isRussian(a)) return { kind: "russian", from: a, to: m, why: `«${a}» is Russian. In Ukrainian: «${m}»${g ? ` (${g[0]})` : ""}.` };
  if (typo(m, a)) return { kind: "spelling", from: a, to: m, why: `Small spelling slip: «${m}».` };
  if (sameFamily(m, a) || endingOnly(m, a))
    return { kind: "form", from: a, to: m, why: g ? `Right word, wrong form. You need «${m}»: ${g[1]}.` : `Right word, wrong form. You need «${m}» here.` };
  return { kind: "word", from: a, to: m, why: g ? `Use «${m}» here (${g[0]}): ${g[1]}.` : `Use «${m}» here.` };
}

/** Joins words the learner split ("не зрозуміло" → "незрозуміло"), when the model has them as one. */
function joinSplit(ans: string[], known: Set<string>): { w: string[]; joined: string | null } {
  for (let i = 0; i < ans.length - 1; i++) {
    const j = ans[i] + ans[i + 1];
    const hit = known.has(j) ? j : known.has(`${ans[i]}-${ans[i + 1]}`) ? `${ans[i]}-${ans[i + 1]}` : null;
    if (hit) return { w: [...ans.slice(0, i), hit, ...ans.slice(i + 2)], joined: hit };
  }
  return { w: ans, joined: null };
}

function sideNotes(e: Sentence, ans: string[], v: Variant, forms: Forms): Note[] {
  const out: Note[] = [];
  if (v.note) out.push({ kind: "tip", why: v.note });
  if (e.reg !== "any" && v.reg !== "any" && v.reg !== e.reg)
    out.push({ kind: "register", why: v.reg === "vy" ? "You used the formal «ви». That's right for customers, strangers and your boss. The lesson's version is on «ти», for friends." : "You used the informal «ти». That's right between friends. The lesson's version is on «ви», for work and strangers." });
  for (const [m, f] of GENDER) {
    if (forms === "m" && ans.includes(f)) out.push({ kind: "tip", why: `«${f}» is what a woman says. A man says «${m}».` });
    if (forms === "f" && ans.includes(m)) out.push({ kind: "tip", why: `«${m}» is what a man says. A woman says «${f}».` });
  }
  return out;
}

/**
 * Checks a Ukrainian answer against every accepted translation of an expression and explains
 * the differences. `need` insists on ти or ви when the situation calls for one of them.
 */
export function checkAnswer(e: Sentence, text: string, forms: Forms, need?: "ty" | "vy"): Result {
  const target0 = sayAs(e, forms);
  const s = script(text, lexicon());
  const base = { target: target0, read: s.text, translit: s.translit };
  if (!text.trim() || !/\p{L}/u.test(text)) return { ...base, verdict: "empty", notes: [] };
  if (s.english) return { ...base, verdict: "english", notes: [{ kind: "tip", why: "That's in English. Try it in Ukrainian — even part of the sentence helps." }] };

  const vs = variants(e);
  const known = new Set(vs.flatMap((v) => v.w));
  // Latin letters lose the soft sign: "shchos" can only mean «щось»
  const soft = new Map([...known].map((w) => [w.replace(/ь/g, ""), w]));
  const { w: ans, joined } = joinSplit(words(s.text).map((w) => (s.translit && !known.has(w) ? soft.get(w) ?? w : w)), known);
  const pre: Note[] = joined ? [{ kind: "spelling", to: joined, why: joined.includes("-") ? `«${joined}» takes a hyphen.` : `«${joined}» is written as one word.` }] : [];
  const wrongReg = (reg: Reg) => need && reg !== "any" && reg !== need;
  const regNote: Note = { kind: "register", why: need === "vy" ? "The words are right, but this person needs the polite «ви»." : "The words are right, but with this person you're on «ти», so «ви» sounds distant." };
  const done = (v: Variant, notes: Note[]): Result => (wrongReg(v.reg) ? { ...base, verdict: "almost", notes: [regNote, ...pre, ...notes] } : { ...base, verdict: "correct", notes: [...pre, ...notes, ...sideNotes(e, ans, v, forms).filter((n) => !need || n.kind !== "register")] });

  for (const v of vs) {
    if (v.w.join(" ") === ans.join(" ")) return done(v, []);
    if (e.open && ans.length > v.w.length && v.w.every((w, i) => ans[i] === w)) return done(v, [{ kind: "tip", why: "You finished the sentence yourself. The frame is right; check your own ending with the audio or a friend." }]);
  }
  // the right words in another order: Ukrainian allows a lot, but not everything
  const key = bag(ans);
  const same = vs.filter((v) => v.w.length === ans.length && bag(v.w) === key).map((v) => ({ v, k: lcs(v.w, ans) / ans.length })).sort((a, b) => b.k - a.k)[0];
  if (same) {
    const after = (ws: string[], x: string) => ws[ws.indexOf(x) + 1];
    const notOk = ans.includes("не") && after(ans, "не") !== after(same.v.w, "не");
    const usual = pretty(same.v.w, e);
    if (!notOk && same.k >= 0.7) return done(same.v, [{ kind: "order", why: `Understandable in this order too. The usual order is «${usual}».` }]);
    return { ...base, verdict: "almost", notes: [...pre, { kind: "order", why: notOk ? `All the right words. «Не» goes right before the word it negates: «${usual}».` : `All the right words, but in an unusual order. Say: «${usual}».` }] };
  }

  const reg = register(ans);
  let best: { v: Variant; ops: Op[]; score: number } | null = null;
  for (const v of vs) {
    if (Math.abs(v.w.length - ans.length) > 5 && !e.open) continue;
    const { ops, cost } = align(v.w, ans);
    // compare within the learner's own register, and prefer the lesson's sentence on a tie
    const score = cost + (reg !== "mixed" && reg !== "any" && v.reg !== "any" && v.reg !== reg ? 0.6 : 0) + (v.note ? 0.05 : 0);
    if (!best || score < best.score - 1e-9) best = { v, ops, score };
  }
  if (!best) return { ...base, verdict: "wrong", notes: [{ kind: "tip", why: "This doesn't match the sentence yet. Compare it with the correct answer and look at the word-by-word notes." }] };
  const bad = best.ops.filter((o) => o.t !== "ok");
  let notes = bad.map((o) => noteFor(e, o));
  // «я хочу» for "I'd like": one clear note instead of two about хотів and би
  if (ans.includes("хочу") && best.v.w.includes("би")) {
    notes = notes.filter((x) => !["хотів", "хотіла", "би"].includes(x.to ?? ""));
    notes.unshift({ kind: "word", from: "хочу", to: forms === "f" ? "хотіла б" : "хотів би", why: `«Хочу» is a plain “I want”. For the softer “I'd like”, use the conditional: «${forms === "f" ? "хотіла б" : "хотів би"}».` });
  }
  if (reg === "mixed" && !notes.some((n) => n.kind === "form")) notes.unshift({ kind: "register", why: "You mixed «ти» and «ви». Pick one and keep it for the whole sentence." });
  const target = pretty(best.v.w, e);
  const onlyTypos = notes.length > 0 && notes.length <= 2 && notes.every((n) => n.kind === "spelling");
  if (onlyTypos) return { ...done(best.v, notes), target };
  const okShare = best.ops.filter((o) => o.t === "ok").length / best.v.w.length;
  const cost = best.ops.reduce((x, o) => x + o.cost, 0) / Math.max(best.v.w.length, 1);
  const verdict: Verdict = okShare >= 0.5 && cost <= 0.45 ? "almost" : "wrong";
  // far off: a wall of word-by-word notes doesn't help
  const shown = verdict === "wrong" && okShare < 0.3 ? [{ kind: "tip" as const, why: "This says something different, or most of the words are missing. Read the correct answer aloud, then try again." }, ...notes.filter((n) => n.kind === "russian")] : notes.slice(0, 5);
  return { ...base, target: verdict === "wrong" ? target0 : target, verdict, notes: [...pre, ...shown] };
}

/** An accepted variant as a readable sentence. The lesson's own wording is returned untouched. */
export function pretty(w: string[], e: Sentence): string {
  const k = w.join(" ");
  if (k === words(e.uk).join(" ")) return e.uk;
  if (e.ukF && k === words(e.ukF).join(" ")) return e.ukF;
  let s = ` ${k} `
    .replace(/ (хотіла|хотілося|мені|я) би /g, " $1 б ")
    .replace(/([^аеєиіїоуюя]) в (?=\S)/g, "$1 у ")
    .replace(/ в (?=[вф])/g, " у ")
    .replace(/^ в /, " у ")
    .replace(/ з (?=[зсш])/g, " із ")
    .replace(/ (як|щоб) все /g, " $1 усе ")
    .trim();
  // commas: before a new clause…
  s = s.replace(/ (якщо|щоб|що|як|наскільки) /g, ", $1 ").replace(/ (не (?:соромся|соромтеся))$/, ", $1");
  // …after a clause that opened the sentence…
  if (/^якщо /.test(s)) s = s.replace(/ (дай|дайте|скажи|скажіть|повідом|повідомте|запитуй|запитуйте|питай|питайте|запитай|запитайте|спитай|спитайте|звертайся|звертайтеся|звернися|зверніться|напиши|напишіть|пиши|пишіть|подзвони|подзвоніть|зателефонуй|зателефонуйте|дзвони|дзвоніть|телефонуй|телефонуйте|будь ласка)(?= |$)/, ", $1").replace(/(зрозумі(?:в|ла)) /, "$1, ");
  s = s.replace(/^(наскільки (?:мені відомо|я знаю)) /, "$1, ").replace(/^(зрештою|врешті-решт|врешті|кінець кінцем|у кінцевому підсумку) /, "$1, ").replace(/^((?:я )?(?:сподіваюся|надіюся)) /, "$1, ");
  s = s.replace(/^(не (?:поспішай|поспішайте|квапся|кваптеся)) /, "$1, ").replace(/^(не (?:соромся|соромтеся|вагайся|вагайтеся)) (?=звертайся|звертайтеся)/, "$1, ");
  // …and around «будь ласка»
  s = s.replace(/,? будь ласка,? /g, ", будь ласка, ").replace(/^будь ласка,? /, "будь ласка, ").replace(/,? будь ласка$/, ", будь ласка");
  s = s.replace(/цікаво, (знати|дізнатися|почути)/g, "цікаво $1").replace(/,,+/g, ",").replace(/, ,/g, ",");
  s = s.replace(/^(алло|добрий день|вітаю|на жаль|може|можливо|вибач|вибачте|пробач|пробачте) (?!мені)/, "$1, ").replace(/^((?:вибач|пробач|вибачте|пробачте) мені) /, "$1, ")
    .replace(/^з одного боку (.*?) (а|але) з іншого( боку)? /, "з одного боку, $1, $2 з іншого$3 — ").replace(/ (в чому|яка|коли) (?=\S+)/, (m, w: string) => (/^(я )?не розумію$|^(дай|дайте|скажи|скажіть|напиши|напишіть|повідом|повідомте)( |$)/.test(s.slice(0, s.indexOf(m))) ? `, ${w} ` : m))
    .replace(/(пам'ятаю) /, "$1, ").replace(/ з мною/, " зі мною").replace(/львова/g, "Львова").replace(/києв(а|і)/g, "Києв$1");
  if (/^(?:я )?(?:тебе|вас|погано)[^,]* (?:чути|чую) (?=повтори|скажи|скажіть)/.test(s)) s = s.replace(/ (чути|чую) /, " $1, ");
  s = s.replace(/,,+/g, ",");
  return s[0].toUpperCase() + s.slice(1) + (e.open ? "…" : e.uk.endsWith("?") ? "?" : ".");
}

// ---------------------------------------------------------------- free replies (role-play)

export type ReplyCheck = {
  verdict: "natural" | "good" | "fix" | "english" | "empty";
  headline: string;
  notes: Note[];
  corrected: string | null;
  /** The lesson expression it matched, if any. */
  used: number | null;
  read: string;
};

function containsRun(hay: string[], needle: string[]): boolean {
  outer: for (let i = 0; i + needle.length <= hay.length; i++) {
    for (let j = 0; j < needle.length; j++) if (hay[i + j] !== needle[j]) continue outer;
    return true;
  }
  return false;
}

/** A clear slip in a lesson expression, not simply a different (and possibly fine) sentence. */
const isSlip = (n: Note) => ["form", "russian", "spelling", "register", "order"].includes(n.kind) || (n.kind === "missing" && /^(на|до|за|в|не|би|щоб|є)$/.test(n.to ?? ""));

/** The built-in tutor: is the learner's own reply correct, in the right register, and to the point? */
export function checkReply(turn: Pick<SceneTurn, "target" | "replies">, text: string, o: { forms: Forms; vy: boolean }): ReplyCheck {
  const s = script(text, lexicon());
  const base = { corrected: null, used: null, read: s.text };
  if (!text.trim() || !/\p{L}/u.test(text)) return { ...base, verdict: "empty", headline: "", notes: [] };
  if (s.english) return { ...base, verdict: "english", headline: "Try that in Ukrainian", notes: [{ kind: "tip", why: "Even a short Ukrainian reply is good practice. Look at the suggested replies if you're stuck." }] };
  const need = o.vy ? "vy" : "ty";
  const ans = words(s.text);

  // general mistakes: Russian words, «я» + infinitive, gender, ти/ви…
  const gen = check(s.text, { forms: o.forms, vy: o.vy });
  const general: Note[] = gen.fixes.filter((f: Fix) => !f.soft).map((f) => ({ kind: f.kind === "formality" ? "register" : f.kind === "word" ? "russian" : "grammar", from: f.from, to: f.to, why: f.why }));
  for (const w of ans) if (isRussian(w) && !general.some((n) => n.from && low(n.from) === w)) general.push({ kind: "russian", from: w, to: RUSSIAN[w], why: `«${w}» is Russian. In Ukrainian: «${RUSSIAN[w]}».` });
  if (!o.vy && register(ans) === "vy") general.unshift({ kind: "register", why: "You're on «ти» with this person, so the «ви» forms sound distant." });
  if (o.vy && register(ans) !== "vy" && register(ans) !== "any" && !general.some((n) => n.kind === "register")) general.unshift({ kind: "register", why: "Use the polite «ви» with this person: «дайте», «вам», «ваш»." });
  const fixed = gen.corrected.replace(/[\p{L}'’ʼ]+/gu, (w) => (isRussian(low(w)) ? RUSSIAN[low(w)] : w));
  const corrected = general.some((n) => n.to) && fixed !== s.text ? fixed : null;

  // did they use one of the lesson expressions that fit, whole and correct?
  for (const n of turn.target) {
    const hit = variants(sentence(n)).filter((v) => v.w.length >= 3 && (v.reg === "any" || v.reg === need)).find((v) => containsRun(ans, v.w));
    if (!hit) continue;
    if (general.length) return { ...base, used: n, corrected, verdict: "fix", headline: "Right expression, with something to fix", notes: general };
    return { ...base, used: n, verdict: "natural", headline: "Natural and correct", notes: sideNotes(sentence(n), ans, hit, o.forms).filter((x) => x.kind !== "register") };
  }
  // or the same words as a suggested reply?
  for (const r of turn.replies) for (const uk of [r.uk, r.ukF]) if (uk && words(uk).join(" ") === ans.join(" "))
    return r.q === "best" ? { ...base, verdict: "natural", headline: "Natural and correct", notes: [{ kind: "tip", why: r.why }] } : r.q === "ok" ? { ...base, verdict: "good", headline: "Correct, but there's a better fit", notes: [{ kind: "tip", why: r.why }] } : { ...base, verdict: "fix", headline: "Something to fix", notes: [{ kind: "grammar", why: r.why }] };

  // close to a target, sentence by sentence?
  const parts = [s.text, ...s.text.split(/(?<=[.!?])\s+/)].filter((x) => words(x).length >= 2);
  let near: { n: number; r: Result } | null = null;
  for (const n of turn.target) for (const p of parts) {
    const r = checkAnswer(sentence(n), p, o.forms, need);
    if (r.verdict === "correct") {
      if (general.length) return { ...base, used: n, corrected, verdict: "fix", headline: "Right expression, with something to fix", notes: general };
      return { ...base, used: n, verdict: "natural", headline: "Natural and correct", notes: r.notes };
    }
    if (r.verdict === "almost" && r.notes.every((x) => isSlip(x)) && (!near || r.notes.length < near.r.notes.length)) near = { n, r };
  }
  if (near) {
    const seen = new Set(near.r.notes.map((n) => n.from));
    const hasReg = near.r.notes.some((n) => n.kind === "register");
    const rest = general.filter((n) => (!n.from || !seen.has(low(n.from))) && !(hasReg && n.kind === "register"));
    const polite = variants(sentence(near.n)).find((v) => v.reg === "any" || v.reg === need);
    return { ...base, used: near.n, corrected: hasReg && polite ? pretty(polite.w, sentence(near.n)) : near.r.target, verdict: "fix", headline: "Close, with something to fix", notes: [...near.r.notes, ...rest].slice(0, 5) };
  }
  if (general.length) return { ...base, corrected, verdict: "fix", headline: "Something to fix", notes: general.slice(0, 5) };
  return {
    ...base, verdict: "good", headline: "No common mistakes found",
    notes: [{ kind: "tip", why: "The built-in tutor checks for typical learner mistakes and the wrong ти/ви, and found none. It can't fully judge a sentence of your own, so compare it with the natural reply below." }],
  };
}

// ---------------------------------------------------------------- progress

export type Kind = "cards" | "translate" | "fill" | "speak";
export const KINDS: Kind[] = ["cards", "translate", "fill", "speak"];
export const KIND_LABEL: Record<Kind, string> = { cards: "Flashcards", translate: "Translation practice", fill: "Fill in the blank", speak: "Speaking practice" };

export type Stat = { r: number; w: number; streak: number; need: boolean; known: boolean; t: number };
export type Tally = { r: number; w: number };
export type CardLog = { at: number; scope: Scope; known: number; practice: number };
export type Scope = "all" | "need" | `c${CatId}`;
export type Run = { kind: Kind; scope: Scope; queue: number[]; i: number; right: number; missed: number[]; total: number; rev?: boolean };
export type Save = {
  v: 1;
  /** Per expression: overall result. */
  s: Record<number, Stat>;
  /** Which activities each expression has been got right in, plus "read" (explanation opened). */
  did: Record<number, Partial<Record<Kind | "read", 1>>>;
  tally: Record<Kind, Tally>;
  /** How often each card has come up. */
  cards: Record<number, number>;
  log: CardLog[];
  structs: Record<string, number>;
  scenes: Record<string, { best: number; total: number; at: number }>;
  run: Run | null;
};
export const emptySave = (): Save => ({
  v: 1, s: {}, did: {}, tally: { cards: { r: 0, w: 0 }, translate: { r: 0, w: 0 }, fill: { r: 0, w: 0 }, speak: { r: 0, w: 0 } }, cards: {}, log: [], structs: {}, scenes: {}, run: null,
});

export type Status = "new" | "learning" | "practice" | "learned";
export const STATUS_LABEL: Record<Status, string> = { new: "Not started", learning: "Learning", practice: "Needs practice", learned: "Learned" };
/** Learned: you marked it known, or got it right twice in a row, and haven't missed it since. */
export function statusOf(s?: Stat): Status {
  if (!s || (!s.r && !s.w)) return "new";
  if (s.need) return "practice";
  return s.known || s.streak >= 2 ? "learned" : "learning";
}

/**
 * Records one answer. A miss puts the expression on the practice list; two in a row (or "Known")
 * clears it. `kind` null: it counts for the expression, but for no activity's accuracy.
 */
export function mark(save: Save, n: number, ok: boolean, kind: Kind | null): Save {
  const c = save.s[n] ?? { r: 0, w: 0, streak: 0, need: false, known: false, t: 0 };
  const streak = ok ? c.streak + 1 : 0;
  const known = kind === "cards" ? ok : ok && c.known;
  const next: Stat = { r: c.r + (ok ? 1 : 0), w: c.w + (ok ? 0 : 1), streak, known, need: ok ? c.need && !known && streak < 2 : true, t: Date.now() };
  const s = { ...save, s: { ...save.s, [n]: next } };
  if (!kind) return s;
  const t = save.tally[kind];
  return {
    ...s,
    tally: { ...save.tally, [kind]: { r: t.r + (ok ? 1 : 0), w: t.w + (ok ? 0 : 1) } },
    did: ok ? { ...save.did, [n]: { ...save.did[n], [kind]: 1 } } : save.did,
    cards: kind === "cards" ? { ...save.cards, [n]: (save.cards[n] ?? 0) + 1 } : save.cards,
  };
}

export const idsWith = (save: Save, st: Status) => EXPRESSIONS.filter((e) => statusOf(save.s[e.n]) === st).map((e) => e.n);
export function scopeIds(scope: Scope, save: Save): number[] {
  if (scope === "all") return EXPRESSIONS.map((e) => e.n);
  if (scope === "need") return idsWith(save, "practice");
  return EXPRESSIONS.filter((e) => e.cat === Number(scope[1])).map((e) => e.n);
}
export function scopeLabel(scope: Scope): string {
  if (scope === "all") return "All 32";
  if (scope === "need") return "Needs practice";
  return CATEGORIES[Number(scope[1]) - 1].title;
}

export type Part = { key: string; label: string; done: number; total: number };
/** What the lesson consists of. Speaking counts only on devices that can listen. */
export function parts(save: Save, canSpeak: boolean, structures: number, scenes: number): Part[] {
  const n = EXPRESSIONS.length;
  const did = (k: Kind | "read") => EXPRESSIONS.filter((e) => save.did[e.n]?.[k]).length;
  return [
    { key: "read", label: "Explanations read", done: did("read"), total: n },
    { key: "cards", label: "Flashcards known", done: did("cards"), total: n },
    { key: "translate", label: "Translated correctly", done: did("translate"), total: n },
    { key: "fill", label: "Blanks filled correctly", done: did("fill"), total: n },
    ...(canSpeak ? [{ key: "speak", label: "Said aloud", done: did("speak"), total: n }] : []),
    { key: "structs", label: "Sentence structures", done: Object.keys(save.structs).length, total: structures },
    { key: "scenes", label: "Role-plays", done: Object.keys(save.scenes).length, total: scenes },
  ];
}
export const completion = (ps: Part[]) => Math.round((100 * ps.reduce((x, p) => x + p.done / Math.max(1, p.total), 0)) / ps.length);
export const accuracy = (t: Tally) => (t.r + t.w ? Math.round((100 * t.r) / (t.r + t.w)) : null);

// ---------------------------------------------------------------- runs

export function shuffle<T>(a: readonly T[], rand = Math.random): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A new run: what you haven't got right in this activity yet comes first. */
export function makeRun(kind: Kind, scope: Scope, save: Save, ids = scopeIds(scope, save)): Run {
  const fresh = ids.filter((n) => !save.did[n]?.[kind]);
  const queue = [...shuffle(fresh), ...shuffle(ids.filter((n) => save.did[n]?.[kind]))];
  return { kind, scope, queue, i: 0, right: 0, missed: [], total: queue.length };
}

export type Gap = { before: string; answer: string; options: string[]; why: string };
/** The sentence cut at its blanks (in order), with the options for each and the text after the last one. */
export function gaps(e: Sentence, forms: Forms): { gaps: Gap[]; tail: string } {
  const text = sayAs(e, forms);
  const at = e.blanks
    .map((b) => {
      const w = forms === "f" && b.wF && e.ukF ? b.wF : b.w;
      const m = new RegExp(`(?<![\\p{L}'])${w}(?![\\p{L}'])`, "iu").exec(text);
      return { b, i: m ? m.index : -1, word: m ? m[0] : w };
    })
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i);
  let pos = 0;
  const out: Gap[] = [];
  for (const { b, i, word } of at) {
    out.push({ before: text.slice(pos, i), answer: word, options: [word, ...b.no], why: b.why });
    pos = i + word.length;
  }
  return { gaps: out, tail: text.slice(pos) };
}
