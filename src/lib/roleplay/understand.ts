// What did the player mean? Turns a typed or spoken answer into a Meaning:
// mood, yes/no, questions (and which ones), topics, numbers, a name, likes…
// Also: Latin-letter Ukrainian ("pryvit, yak spravy") → Cyrillic, and English detection.

import type { Topic } from "./types.ts";

/** Lower case, no stress marks, one kind of apostrophe (п’ять → п'ять). */
export const low = (s: string) => s.toLowerCase().replace(/́/g, "").replace(/[’ʼ`]/g, "'");
/** Words, keeping the apostrophe inside Ukrainian words (п'ять, сім'я). */
export const tokens = (s: string) => (low(s).match(/[\p{L}\p{N}'-]+/gu) ?? []).map((w) => w.replace(/^['-]+|['-]+$/g, "")).filter(Boolean);

// ---------------------------------------------------------------- script fixes

const HOMO: Record<string, string> = { a: "а", e: "е", o: "о", p: "р", c: "с", x: "х", y: "у", k: "к", m: "м", t: "т", h: "н", b: "в", i: "і", "ï": "ї", A: "А", E: "Е", O: "О", P: "Р", C: "С", X: "Х", K: "К", M: "М", T: "Т", H: "Н", B: "В", I: "І", "Ï": "Ї" };

/** Latin look-alike letters inside Cyrillic words (a phone keyboard slip, a Latin «i») → Cyrillic. */
export function fixHomoglyphs(s: string): string {
  return s.replace(/[\p{L}]+/gu, (w) => (/[а-яєіїґ]/i.test(w) && /[a-zï]/i.test(w) ? [...w].map((c) => HOMO[c] ?? c).join("") : w));
}

// Ukrainian typed with Latin letters, close to the official romanization ("pryvit, yak spravy").
const MULTI: [string, string][] = [
  ["shch", "щ"], ["sch", "щ"], ["'ya", "'я"], ["'yu", "'ю"], ["'ye", "'є"], ["'yi", "'ї"], ["zh", "ж"], ["kh", "х"], ["ch", "ч"], ["sh", "ш"], ["ts", "ц"],
  ["yu", "ю"], ["ya", "я"], ["ye", "є"], ["yi", "ї"], ["ju", "ю"], ["ja", "я"], ["je", "є"], ["ji", "ї"], ["ia", "я"], ["iu", "ю"], ["ie", "є"],
];
const ONE: Record<string, string> = { a: "а", b: "б", v: "в", g: "г", h: "г", d: "д", e: "е", z: "з", i: "і", j: "й", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", r: "р", s: "с", t: "т", u: "у", f: "ф", c: "ц", w: "в", q: "к", "'": "ь" };

/** One Latin-letter word → its most likely Cyrillic spelling ("dobre" → "добре", "pryvit" → "привіт"). */
export function latinWord(w: string): string {
  const s = w.toLowerCase();
  let out = "";
  for (let i = 0; i < s.length; ) {
    const m = MULTI.find(([l]) => s.startsWith(l, i));
    if (m) {
      out += m[1];
      i += m[0].length;
      continue;
    }
    const ch = s[i];
    if (ch === "y") out += /[aeiouy]/.test(s[i - 1] ?? "") ? "й" : "и";
    else if (ch === "x") out += "кс";
    else out += ONE[ch] ?? ch;
    i++;
  }
  return out;
}

/** Closest known word, if one is close enough (for translit, which loses ь, і/и…). */
export function nearest(w: string, lex: Set<string>, min = 0.78): string | null {
  if (lex.has(w)) return w;
  let best: string | null = null;
  let bs = 0;
  for (const x of lex) {
    if (Math.abs(x.length - w.length) > 2 || x[0] !== w[0]) continue;
    const s = sim(x, w);
    if (s > bs) [bs, best] = [s, x];
  }
  return bs >= min ? best : null;
}

export function sim(a: string, b: string): number {
  if (a === b) return 1;
  const m = a.length;
  const n = b.length;
  if (!m || !n) return 0;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return 1 - prev[n] / Math.max(m, n);
}

const EN_COMMON = new Set("i you he she it we they am is are was were be been the a an and or but to of in on at for with my your his her our their me him us them this that what how why who where when do does did not no yes yeah ok okay good great fine thanks thank hi hello hey well very so too also like love have has had go went going today work tired bad sorry please just really".split(" "));

/** Latin text → Cyrillic when it's transliterated Ukrainian; flags English. */
export function script(text: string, lex: Set<string>): { text: string; translit: boolean; english: boolean } {
  const t = fixHomoglyphs(text.trim());
  const latin = t.match(/[a-z']+/gi) ?? [];
  const cyr = t.match(/[а-яєіїґ']+/gi) ?? [];
  if (!latin.length) return { text: t, translit: false, english: false };
  let ru = 0;
  let en = 0;
  const conv = new Map<string, string>();
  for (const w of latin) {
    const c = latinWord(w);
    const k = nearest(low(c), lex, 0.8);
    const isEn = EN_COMMON.has(w.toLowerCase());
    if (k && !isEn) {
      ru++;
      conv.set(w, k === low(c) ? c : k);
    } else en++;
  }
  // mostly English words → English; otherwise it's Ukrainian typed with Latin letters
  if (en > ru) return { text: t, translit: false, english: cyr.length < latin.length };
  const out = t.replace(/[a-z']+/gi, (w) => {
    const c = conv.get(w) ?? latinWord(w);
    return /^[A-Z]/.test(w) ? c[0].toUpperCase() + c.slice(1) : c;
  });
  return { text: out, translit: true, english: false };
}

// ---------------------------------------------------------------- meaning

export type Meaning = {
  text: string;
  norm: string;
  words: string[];
  english: boolean;
  translit: boolean;
  good: boolean; bad: boolean; ok: boolean; tired: boolean; sick: boolean; busy: boolean;
  yes: boolean; no: boolean; q: boolean; askback: boolean; dontknow: boolean;
  like: boolean; dislike: boolean; agree: boolean; disagree: boolean; thanks: boolean;
  number: boolean;
  numbers: number[];
  topics: string[];
  likes: string[];
  dislikes: string[];
  name?: string;
  /** Which questions the player asked (keys of a character's answers). */
  asks: string[];
  short: boolean;
  long: boolean;
};

const has = (n: string, re: RegExp) => re.test(n);
/** A word that isn't negated right before ("не добре", "не дуже добре"). */
function positive(words: string[], set: RegExp): boolean {
  return words.some((w, i) => set.test(w) && words[i - 1] !== "не" && !(words[i - 1] === "дуже" && words[i - 2] === "не"));
}

const GOOD = /^(добре|чудово|прекрасно|чудесно|пречудово|супер|клас|класно|відмінно|шикарно|непогано|ок|окей|потрясно|прекрасний|чудовий|хороший|гарний|гарно|бадьорий|бадьора|щасливий|щаслива|весело|радісно|кайф|вогонь|круто|файно)$/;
const BAD = /^(погано|жахливо|сумно|печально|важко|кепсько|паршиво|відстій|нудно|самотньо|засмучений|засмучена|нервую|переживаю|стрес|сумний|сумна|гірше|кошмар|жах)$/;
const OK = /^(нормально|норм|нічого|потихеньку|помаленьку|середньо|терпимо|звичайно)$/;

const NUMW: Record<string, number> = {
  нуль: 0, один: 1, одна: 1, одне: 1, два: 2, дві: 2, три: 3, чотири: 4, "п'ять": 5, шість: 6, сім: 7, вісім: 8, "дев'ять": 9, десять: 10,
  одинадцять: 11, дванадцять: 12, тринадцять: 13, чотирнадцять: 14, "п'ятнадцять": 15, шістнадцять: 16, сімнадцять: 17, вісімнадцять: 18, "дев'ятнадцять": 19,
  двадцять: 20, тридцять: 30, сорок: 40, "п'ятдесят": 50, шістдесят: 60, сімдесят: 70, вісімдесят: 80, "дев'яносто": 90, сто: 100, півтора: 1.5,
};

export function numbers(words: string[]): number[] {
  const out: number[] = [];
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    if (/^\d+([.,]\d+)?$/.test(w)) out.push(Number(w.replace(",", ".")));
    else if (w in NUMW) {
      let v = NUMW[w];
      if (v >= 20 && v % 10 === 0 && v < 100 && words[i + 1] in NUMW && NUMW[words[i + 1]] < 10) v += NUMW[words[++i]];
      out.push(v);
    }
  }
  return out;
}

// Word edges for Cyrillic (\b only knows ASCII letters).
const E = "(?![\\p{L}'])";
const re = (src: string) => new RegExp(src.replace(/\\E/g, E), "u");

const NOT_Q = /^(як завжди|як звичайно|якось|щось|десь|колись|хтось|якраз|ніби|як сказати)/;
const QW = /^(як|що|де|коли|чому|навіщо|хто|скільки|який|яка|яке|які|чим|звідки|куди|чий|чия|чиє|правда|серйозно|можна|хочеш|хочете|любиш|любите|ти|ви|у|в|чи)$/;
const YOU = /^(ти|ви|тебе|вас|тобі|вам|твій|твоя|твоє|твої|ваш|ваша|ваше|ваші|у|в|сам|сама|себе|тобою|вами|минув|минула|справи|любиш|любите|хочеш|хочете|часто|зараз|улюблений|улюблена|улюблене|давно|коли|там|ще)$/;

/** Questions the player can ask a partner, and the answer key each one gets. */
const ASKS: [string, RegExp][] = [
  ["myname", re("як (тебе|вас) (звати|звуть)|як твоє ім'я|як ваше ім'я")],
  ["age", re("скільки (тобі|вам) років")],
  ["from", re("звідки (ти|ви)\\E|(ти|ви) звідки")],
  ["live", re("де (ти|ви) (живеш|живете)|(ти|ви) де (живеш|живете)")],
  ["job", re("ким (ти|ви) (працюєш|працюєте)|де (ти|ви) (працюєш|працюєте)|чим (ти|ви) (займаєшся|займаєтеся|займаєтесь)|яка (у|в) (тебе|вас) робота|(ти|ви) (працюєш|працюєте)")],
  ["feel", re("як (ти|ви) (себе )?почува")],
  ["day", re("що (ти|ви) (сьогодні )?(робив|робила|робили)|чим (ти|ви) (сьогодні )?(займався|займалася|займалися)|як (минув|минула|пройшов|пройшла) (твій|ваш|твоя|ваша|у тебе|у вас|в тебе|в вас) (день|тиждень)|як (твій|ваш) день|як день")],
  ["new", re("що нового|що (у|в) (тебе|вас) нового")],
  ["weekend", re("(плани|що (ти|ви) (будеш|будете) робити|куди (ти|ви) (підеш|підете)|чим (займешся|займетеся)).*(вихідн|вечір|вечора|завтра|сьогодні)|на вихідних|які (у тебе |в тебе |у вас )?плани")],
  ["hobby", re("хобі|що (ти|ви) (любиш|любите) робити|чим (ти|ви) (захоплюєшся|захоплюєтеся|захоплюєтесь)|вільн(ий|ого) час")],
  ["chess", re("шах[иіа]|шахмат|(ти|ви) (часто )?(граєш|граєте)|давно (граєш|граєте)|улюблений дебют")],
  ["family", re("сім'|родин|брат|сестр|батьк|діти|дітей|мама|тато")],
  ["food", re("улюблена їжа|(любиш|любите) (їсти|готувати)|яка кухня|що (ти|ви) (їси|їсте|їв|їла)|готуєш")],
  ["film", re("фільм|серіал|кіно")],
  ["music", re("музик|пісн|слухаєш")],
  ["pets", re("собак|кішк|кіт\\E|кота|тварин|улюбленц")],
  ["travel", re("подорож|(ти|ви) (був|була|були) (в|у)\\E|їздив|їздила|у відпустк|в відпустк|де (ти|ви) (був|була|бував|бувала)")],
  ["love", re("(у|в) (тебе|вас) є (хлопець|дівчина|чоловік|дружина)|(ти|ви) (одружений|одружена|заміжня|неодружений)")],
  ["sport", re("спорт|спортзал|тренуєш|тренуван|бігаєш|(в|у) зал\\E")],
  ["work_how", re("як (на|у тебе на|в тебе на|у вас на) роботі|як робота")],
  ["hay", re("як (у |в )?(тебе|вас) справи|як справи (у|в) (тебе|вас)|як твої справи|як ваші справи|як (ти|ви)\\E(?! (себе|почува))|^а (у |в )?(тебе|вас)\\E|^а (ти|ви)\\E|як сам\\E|як сама\\E|як життя|як настрій|(у|в) (тебе|вас) як|як ся маєш|як ся маєте")],
];

export function understand(text: string, topics: Record<string, Topic>, lex: Set<string>): Meaning {
  const sc = script(text, lex);
  const t = sc.text;
  const norm = low(t).replace(/[^\p{L}\p{N}\s?'-]/gu, " ").replace(/\s+/g, " ").trim();
  const words = tokens(t);
  const first = words[0] ?? "";
  const plainNorm = norm.replace(/\?/g, "").trim();

  // what they asked the partner — only when it's a question (a topic word alone isn't)
  const qish = t.includes("?") || QW.test(first) || /^а\s/.test(plainNorm) || words.includes("чи");
  const asks: string[] = [];
  for (const [k, rx] of ASKS) if ((k === "hay" || qish) && rx.test(plainNorm)) asks.push(k);
  const askback = asks.includes("hay") || /(^|\s)а (у |в )?(тебе|вас)( як)?\s*\??$/.test(norm) || /(^|\s)а (ти|ви)( як)?\s*\??$/.test(norm);
  if (askback && !asks.includes("hay")) asks.push("hay");
  const q = t.includes("?") || askback || asks.length > 0 || (QW.test(first) && YOU.test(words[1] ?? "") && !NOT_Q.test(plainNorm)) || words.includes("чи");

  const tired = has(norm, /втомив|втомил|втомлен|вимотав|вимотал|виснажен|сонн|не виспав|не виспал|хочу спати|без сил|нема сил|немає сил/);
  const sick = has(norm, /хворію|захворів|захворіла|болить|застуд|температур|кашля|кашель|грип|погано почуваюся|погано себе почуваю|приболів|приболіла/);
  const busy = has(norm, /зайнят|багато роботи|багато справ|завал|немає часу|нема часу|завантажен|роботи багато|справ багато/);
  const negOK = /не дуже|так собі|бувало (й |і )?краще|буває (й |і )?краще|могло бути краще|не дуже добре|не добре|не супер|не чудово/.test(norm);
  const good = !negOK && (positive(words, GOOD) || /(все|усе) (добре|чудово|супер|ок|гаразд|прекрасно|класно)|гаразд|(в|у) порядку|краще за всіх|набагато краще|значно краще|не скаржуся|не можу скаржитися|не погано/.test(norm));
  const bad = !good && (negOK || positive(words, BAD) || tired || sick || /не дуже|не супер/.test(norm));
  const ok = !good && !bad && (positive(words, OK) || /як завжди|як звичайно|по-старому|по старому|так собі|нічого особливого|жити можна|потихеньку|нормально/.test(norm));

  const yes = (/^(так|ага|угу|звичайно|звісно|аякже|точно|обов'язково|давай|давайте|мабуть|авжеж|безумовно|буває|іноді|часом|yes)$/.test(first) && !/^так (собі|само|от)/.test(norm))
    || /^(ще б пак|із задоволенням|з задоволенням|саме так)/.test(norm) || words.slice(0, 4).some((w) => w === "звичайно" || w === "звісно");
  const no = /^(ні|неа|ніколи|навряд|нема|немає)$/.test(first) || /^(жодного разу|зовсім ні|ні-ні)/.test(norm);
  const dontknow = /не знаю|без поняття|складно сказати|важко сказати|гадки не маю|не впевнений|не впевнена|хз|не пам'ятаю/.test(norm);
  const dislike = /не (дуже )?(люблю|подобається|подобаються|любив|любила)|ненавиджу|терпіти не можу|не фанат|не моє|не особливо/.test(norm);
  const like = !dislike && /(люблю|подобається|подобаються|обожнюю|кайфую|фанат|(у|в) захваті|любив|любила|захоплююся|захоплююсь|улюблений|улюблена|улюблене)/.test(norm);
  const disagree = /не (зовсім )?згоден|не (зовсім )?згодна|не думаю|не зовсім|по-моєму,? ні|я так не думаю|навпаки|не впевнений|не впевнена|не правий|не права|сумніваюся|сумніваюсь/.test(norm);
  const agree = !disagree && /згоден|згодна|ти правий|ти права|ви праві|точно|вірно|саме так|так і є|абсолютно|повністю|погоджуюся|погоджуюсь|правда/.test(norm);
  const thanks = /дякую|дякуємо|спасибі|вдячний|вдячна|сенкс/.test(norm);
  const nums = numbers(words);

  const found: string[] = [];
  for (const tp of Object.values(topics)) {
    if (tp.stems.some((s) => (s.startsWith("=") ? words.includes(s.slice(1)) : s.includes(" ") ? norm.includes(s) : words.some((w) => w.startsWith(s))))) found.push(tp.id);
  }

  let name: string | undefined;
  const nm = t.match(/мене (?:звати|звуть)\s+([А-ЯЄІЇҐA-Z]?[а-яєіїґa-z'’-]{2,})/iu) ?? t.match(/моє ім['’]я\s*[-—:]?\s*([А-ЯЄІЇҐ][а-яєіїґ'’-]{2,})/iu) ?? t.match(/(?:^|[\s,.!])я\s*[-—]?\s*([А-ЯЄІЇҐ][а-яєіїґ'’-]{2,})(?:[\s,.!]|$)/u);
  if (nm) {
    const cand = nm[1];
    if (!lex.has(low(cand)) || /мене (звати|звуть)|ім['’]я/i.test(nm[0])) name = cand[0].toUpperCase() + cand.slice(1).toLowerCase();
  }

  return {
    text: t, norm, words, english: sc.english, translit: sc.translit,
    good, bad, ok, tired, sick, busy, yes, no, q, askback, dontknow, like, dislike, agree, disagree, thanks,
    number: nums.length > 0, numbers: nums,
    topics: found, likes: like ? found : [], dislikes: dislike ? found : [],
    name, asks, short: words.length <= 2, long: words.length >= 7,
  };
}
