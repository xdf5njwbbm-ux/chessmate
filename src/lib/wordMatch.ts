// Word Match · Подбери пару — four English words, four Russian words, match the pairs.
//
// This file is the game's word bank and rules, with no React or browser imports so the
// tests can run it in Node: the A1–B2 word list, how a round is chosen, adaptive
// difficulty, scoring, and per-word progress (kept on the device, per account, like the
// "Как дела?" progress).

export type WmLevel = "A1" | "A2" | "B1" | "B2";
export const WM_LEVELS: WmLevel[] = ["A1", "A2", "B1", "B2"];

/** One pair. `ru` carries stress marks (U+0301) on words of more than one syllable. */
export type WmWord = { id: string; ru: string; en: string; level: WmLevel };

/** Auto adapts to how you're doing; a level plays only that level; tricky replays your misses; mine uses your lesson words. */
export type WmMode = "auto" | WmLevel | "tricky" | "mine";

// ---------------------------------------------------------------- word bank
// "english = russian", one pair per line. English glosses are unique across the whole bank
// and no two entries share a Russian word, so a round never has two right answers.

const BANK: Record<WmLevel, string> = {
  A1: `
mom = ма́ма
dad = па́па
brother = брат
sister = сестра́
son = сын
daughter = дочь
friend = друг
man = мужчи́на
woman = же́нщина
child = ребёнок
boy = ма́льчик
girl = де́вочка
family = семья́
name = и́мя
house = дом
room = ко́мната
door = дверь
window = окно́
table = стол
chair = стул
bed = крова́ть
book = кни́га
pen = ру́чка
phone = телефо́н
key = ключ
bag = су́мка
car = маши́на
dog = соба́ка
cat = ко́шка
bird = пти́ца
fish = ры́ба
horse = ло́шадь
water = вода́
bread = хлеб
milk = молоко́
coffee = ко́фе
tea = чай
apple = я́блоко
egg = яйцо́
cheese = сыр
meat = мя́со
soup = суп
sugar = са́хар
juice = сок
city = го́род
street = у́лица
shop = магази́н
school = шко́ла
work = рабо́та
park = парк
day = день
night = ночь
morning = у́тро
evening = ве́чер
today = сего́дня
tomorrow = за́втра
yesterday = вчера́
week = неде́ля
year = год
time = вре́мя
now = сейча́с
sun = со́лнце
sea = мо́ре
tree = де́рево
flower = цвето́к
snow = снег
rain = дождь
red = кра́сный
blue = си́ний
green = зелёный
white = бе́лый
black = чёрный
yellow = жёлтый
big = большо́й
small = ма́ленький
good = хоро́ший
bad = плохо́й
new = но́вый
old = ста́рый
hot = горя́чий
cold = холо́дный
to read = чита́ть
to write = писа́ть
to speak = говори́ть
to know = знать
to love = люби́ть
to live = жить
to eat = есть
to drink = пить
to go (on foot) = идти́
to sleep = спать
to work = рабо́тать
to see = ви́деть
to want = хоте́ть
one = оди́н
two = два
three = три
four = четы́ре
five = пять
ten = де́сять
yes = да
no = нет
hi = приве́т
thank you = спаси́бо
please = пожа́луйста
goodbye = до свида́ния
where = где
what = что
who = кто
here = здесь
very = о́чень
chess = ша́хматы
king = коро́ль
queen = ферзь
`,
  A2: `
grandmother = ба́бушка
grandfather = де́душка
husband = муж
wife = жена́
parents = роди́тели
neighbour = сосе́д
doctor = врач
teacher = учи́тель
student = студе́нт
kitchen = ку́хня
apartment = кварти́ра
mirror = зе́ркало
clock = часы́
money = де́ньги
ticket = биле́т
letter = письмо́
newspaper = газе́та
painting = карти́на
shirt = руба́шка
dress = пла́тье
coat = пальто́
winter hat = ша́пка
train = по́езд
airplane = самолёт
bus = авто́бус
train station = вокза́л
airport = аэропо́рт
hospital = больни́ца
pharmacy = апте́ка
library = библиоте́ка
restaurant = рестора́н
market = ры́нок
church = це́рковь
river = река́
forest = лес
mountain = гора́
lake = о́зеро
sky = не́бо
wind = ве́тер
weather = пого́да
spring = весна́
summer = ле́то
autumn = о́сень
winter = зима́
Monday = понеде́льник
Friday = пя́тница
Sunday = воскресе́нье
hour = час
minute = мину́та
month = ме́сяц
holiday = пра́здник
birthday = день рожде́ния
gift = пода́рок
head = голова́
hand = рука́
eye = глаз
heart = се́рдце
leg = нога́
potatoes = карто́шка
vegetables = о́вощи
salt = соль
butter = ма́сло
chicken = ку́рица
breakfast = за́втрак
lunch = обе́д
dinner = у́жин
question = вопро́с
language = язы́к
cheap = дешёвый
expensive = дорого́й
fast = бы́стрый
slow = ме́дленный
happy = счастли́вый
tired = уста́лый
hungry = голо́дный
interesting = интере́сный
beautiful = краси́вый
difficult = тру́дный
easy = лёгкий
to buy = покупа́ть
to sell = продава́ть
to open = открыва́ть
to close = закрыва́ть
to wait = ждать
to help = помога́ть
to understand = понима́ть
to remember = по́мнить
to forget = забыва́ть
to begin = начина́ть
to ask = спра́шивать
to answer = отвеча́ть
to play = игра́ть
to win = выи́грывать
to lose = прои́грывать
to sing = петь
to dance = танцева́ть
to cook = гото́вить
always = всегда́
never = никогда́
often = ча́сто
sometimes = иногда́
already = уже́
because = потому́ что
why = почему́
pawn = пе́шка
rook = ладья́
knight = конь
bishop = слон
a move (in chess) = ход
board = доска́
check = шах
checkmate = мат
`,
  B1: `
experience = о́пыт
opinion = мне́ние
advice = сове́т
reason = причи́на
result = результа́т
decision = реше́ние
problem = пробле́ма
goal = цель
success = успе́х
mistake = оши́бка
the future = бу́дущее
the past = про́шлое
memory = па́мять
dream (wish) = мечта́
journey = путеше́ствие
the environment = окружа́ющая среда́
health = здоро́вье
illness = боле́знь
medicine = лека́рство
salary = зарпла́та
employee = сотру́дник
boss = нача́льник
meeting = встре́ча
job interview = собесе́дование
career = карье́ра
colleague = колле́га
skill = на́вык
knowledge = зна́ние
education = образова́ние
university = университе́т
exam = экза́мен
truth = пра́вда
lie = ложь
fear = страх
joy = ра́дость
patience = терпе́ние
friendship = дру́жба
love = любо́вь
wedding = сва́дьба
district = райо́н
traffic jam = про́бка
crossroads = перекрёсток
the news = но́вости
advertising = рекла́ма
price = цена́
discount = ски́дка
change (money back) = сда́ча
luggage = бага́ж
passport = па́спорт
border = грани́ца
to decide = реша́ть
to explain = объясня́ть
to compare = сра́внивать
to agree = соглаша́ться
to refuse = отка́зываться
to hope = наде́яться
to believe = ве́рить
to try = пыта́ться
to achieve = достига́ть
to choose = выбира́ть
to change = меня́ть
to arrive = приезжа́ть
to leave = уезжа́ть
to return = возвраща́ться
to invite = приглаша́ть
to argue = спо́рить
to worry = волнова́ться
to complain = жа́ловаться
to earn = зараба́тывать
to spend = тра́тить
to apologise = извиня́ться
to rest = отдыха́ть
to grow = расти́
to notice = замеча́ть
to promise = обеща́ть
to feel = чу́вствовать
dangerous = опа́сный
safe = безопа́сный
necessary = ну́жный
possible = возмо́жный
important = ва́жный
famous = изве́стный
serious = серьёзный
honest = че́стный
polite = ве́жливый
lazy = лени́вый
brave = хра́брый
calm = споко́йный
strange = стра́нный
comfortable = удо́бный
empty = пусто́й
full = по́лный
narrow = у́зкий
wide = широ́кий
deep = глубо́кий
loud = гро́мкий
quiet = ти́хий
probably = наве́рное
suddenly = вдруг
finally = наконе́ц
especially = осо́бенно
together = вме́сте
however = одна́ко
draw (in chess) = ничья́
castling = рокиро́вка
opening (in chess) = дебю́т
endgame = э́ндшпиль
tournament = турни́р
opponent = сопе́рник
attack = ата́ка
defence = защи́та
sacrifice = же́ртва
`,
  B2: `
responsibility = отве́тственность
achievement = достиже́ние
development = разви́тие
society = о́бщество
government = прави́тельство
economy = эконо́мика
research = иссле́дование
influence = влия́ние
consequence = после́дствие
condition = усло́вие
requirement = тре́бование
opportunity = возмо́жность
advantage = преиму́щество
drawback = недоста́ток
evidence = доказа́тельство
attitude = отноше́ние
behaviour = поведе́ние
inequality = нера́венство
freedom = свобо́да
justice = справедли́вость
law = зако́н
rights = права́
elections = вы́боры
argument (dispute) = спор
agreement = соглаше́ние
negotiations = перегово́ры
threat = угро́за
crisis = кри́зис
growth = рост
decline = упа́док
investments = инвести́ции
tax = нало́г
loan = креди́т
debt = долг
income = дохо́д
expenses = расхо́ды
consumer demand = спрос
competition = конкуре́нция
pollution = загрязне́ние
climate = кли́мат
resources = ресу́рсы
population = населе́ние
survey = опро́с
conclusion = вы́вод
assumption = предположе́ние
approach = подхо́д
imagination = воображе́ние
confidence = уве́ренность
doubt = сомне́ние
regret = сожале́ние
gratitude = благода́рность
jealousy = ре́вность
envy = за́висть
loneliness = одино́чество
to influence = влия́ть
to avoid = избега́ть
to emphasise = подчёркивать
to convince = убежда́ть
to doubt = сомнева́ться
to admit = признава́ть
to deny = отрица́ть
to demand = тре́бовать
to provide = предоставля́ть
to reduce = сокраща́ть
to increase = увели́чивать
to improve = улучша́ть
to develop = развива́ть
to predict = предска́зывать
to evaluate = оце́нивать
to observe = наблюда́ть
to overcome = преодолева́ть
to hesitate = колеба́ться
to accuse = обвиня́ть
to forgive = проща́ть
to depend = зави́сеть
to deserve = заслу́живать
to rely on = полага́ться
reliable = надёжный
obvious = очеви́дный
significant = значи́тельный
sufficient = доста́точный
temporary = вре́менный
permanent = постоя́нный
independent = незави́симый
reasonable = разу́мный
generous = ще́дрый
stubborn = упря́мый
ambitious = амбицио́зный
curious = любопы́тный
grateful = благода́рный
inevitable = неизбе́жный
nevertheless = тем не ме́нее
apparently = по-ви́димому
gradually = постепе́нно
immediately = неме́дленно
zugzwang = цугцва́нг
initiative = инициати́ва
fork (in chess) = ви́лка
pin (in chess) = свя́зка
stalemate = пат
time trouble = цейтно́т
blunder = зево́к
`,
};

/** Removes stress marks. */
export const plainRu = (s: string) => s.replace(/́/g, "");
const ruKey = (s: string) => plainRu(s).toLowerCase().replace(/ё/g, "е").replace(/\s+/g, " ").trim();
const enKey = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

export const WORDS: WmWord[] = WM_LEVELS.flatMap((level) =>
  BANK[level]
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [en, ru] = l.split(" = ").map((s) => s.trim());
      return { id: `${level.toLowerCase()}:${plainRu(ru)}`, ru, en, level };
    }),
);
const BY_ID = new Map(WORDS.map((w) => [w.id, w]));
export const wordById = (id: string) => BY_ID.get(id);

// ---------------------------------------------------------------- progress

/** r = clean matches, w = rounds it was missed, last = 1 if last seen without a miss. */
export type WordStat = { r: number; w: number; last: 0 | 1; t: number; ru: string; en: string; lv: WmLevel };

/** Where progress is kept (per account, on this device). */
export const WM_SLOT = "wordmatch";

export type WmSave = {
  v: 1;
  /** Adaptive difficulty for Auto: 0 = start of A1 … 3.99 = top of B2. */
  diff: number;
  score: number;
  /** Correct matches in a row, across rounds. A wrong pair resets it. */
  streak: number;
  bestStreak: number;
  rounds: number;
  perfect: number;
  correct: number;
  mistakes: number;
  bestMs: number | null;
  totalMs: number;
  words: Record<string, WordStat>;
};

export const freshSave = (): WmSave => ({
  v: 1, diff: 0, score: 0, streak: 0, bestStreak: 0, rounds: 0, perfect: 0, correct: 0, mistakes: 0, bestMs: null, totalMs: 0, words: {},
});

/** Missed and not yet got right more often than wrong. */
export const struggling = (s?: WordStat) => !!s && s.w > 0 && (s.last === 0 || s.w >= s.r);
/** Matched cleanly at least twice, including the last time. */
export const mastered = (s?: WordStat) => !!s && s.last === 1 && s.r >= 2 && s.r > s.w;

export function trickyWords(save: WmSave): (WmWord & { stat: WordStat })[] {
  return Object.entries(save.words)
    .filter(([, s]) => struggling(s))
    .map(([id, s]) => ({ ...(wordById(id) ?? { id, ru: s.ru, en: s.en, level: s.lv }), stat: s }))
    .sort((a, b) => b.stat.w - b.stat.r - (a.stat.w - a.stat.r) || b.stat.t - a.stat.t);
}

// ---------------------------------------------------------------- difficulty

export const MAX_DIFF = WM_LEVELS.length - 0.01;
export const levelAt = (diff: number): WmLevel => WM_LEVELS[Math.min(WM_LEVELS.length - 1, Math.max(0, Math.floor(diff)))];

/**
 * Auto mode after a round. Clean rounds push toward the next level (its words start appearing
 * more and more often); rounds with several mistakes ease off. You never drop back below a level
 * you've reached — only your progress within it.
 */
export function nextDiff(diff: number, mistakes: number, ms: number): number {
  const delta = mistakes === 0 ? (ms < 15_000 ? 0.2 : 0.15) : mistakes === 1 ? 0.05 : mistakes === 2 ? -0.04 : -0.12;
  return Math.round(Math.min(MAX_DIFF, Math.max(Math.floor(diff), diff + delta)) * 100) / 100;
}

// ---------------------------------------------------------------- scoring

export const LEVEL_MULT: Record<WmLevel, number> = { A1: 1, A2: 1.25, B1: 1.5, B2: 2 };

/** Points for one correct match. `streak` is the streak including this match; each extra in a row adds 10 (up to +100). */
export const matchPoints = (level: WmLevel, streak: number) => Math.round((100 + Math.min(Math.max(streak - 1, 0), 10) * 10) * LEVEL_MULT[level]);

/** End of round: +200 for no mistakes, and up to +300 for speed (nothing after 20 seconds). */
export function roundBonus(mistakes: number, ms: number) {
  const perfect = mistakes === 0 ? 200 : 0;
  const speed = Math.max(0, 300 - Math.floor(ms / 1000) * 15);
  return { perfect, speed, total: perfect + speed };
}

export const accuracy = (correct: number, mistakes: number) => (correct + mistakes ? Math.round((100 * correct) / (correct + mistakes)) : 0);

export function fmtTime(ms: number) {
  const s = Math.floor(ms / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

/** Folds a finished round into the save. `missed` holds the ids of words you paired wrongly. */
export function recordRound(
  save: WmSave,
  r: { words: WmWord[]; missed: Set<string>; mistakes: number; ms: number; points: number; streak: number; bestStreak: number; auto: boolean },
  now = Date.now(),
): WmSave {
  const words = { ...save.words };
  for (const w of r.words) {
    const cur = words[w.id] ?? { r: 0, w: 0, last: 0 as const, t: 0, ru: w.ru, en: w.en, lv: w.level };
    const ok = !r.missed.has(w.id);
    words[w.id] = { ...cur, r: cur.r + (ok ? 1 : 0), w: cur.w + (ok ? 0 : 1), last: ok ? 1 : 0, t: now, ru: w.ru, en: w.en, lv: w.level };
  }
  return {
    ...save,
    diff: r.auto ? nextDiff(save.diff, r.mistakes, r.ms) : save.diff,
    score: save.score + r.points,
    streak: r.streak,
    bestStreak: Math.max(save.bestStreak, r.bestStreak),
    rounds: save.rounds + 1,
    perfect: save.perfect + (r.mistakes === 0 ? 1 : 0),
    correct: save.correct + r.words.length,
    mistakes: save.mistakes + r.mistakes,
    bestMs: save.bestMs == null ? r.ms : Math.min(save.bestMs, r.ms),
    totalMs: save.totalMs + r.ms,
    words,
  };
}

// ---------------------------------------------------------------- choosing a round

export const ROUND_SIZE = 4;
type Rng = () => number;

export function shuffled<T>(a: readonly T[], rng: Rng = Math.random): T[] {
  const out = [...a];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Order for the Russian column: shuffled so that no Russian word sits next to its English. */
export function russianOrder(n: number, rng: Rng = Math.random): number[] {
  const base = Array.from({ length: n }, (_, k) => k);
  if (n < 2) return base;
  for (let tries = 0; tries < 100; tries++) {
    const o = shuffled(base, rng);
    if (o.every((v, k) => v !== k)) return o;
  }
  return base.map((_, k) => (k + 1) % n); // a rotation is always a derangement
}

function weight(s: WordStat | undefined) {
  if (!s) return 1.6; // new words come up a little more often
  if (struggling(s)) return 3;
  if (mastered(s)) return 0.35;
  return 1;
}

export type RoundInput = {
  mode: WmMode;
  save: WmSave;
  /** Ids from the last couple of rounds, kept out when there's enough else to choose from. */
  recent?: string[];
  /** Words from the learner's lessons (mode "mine"). */
  mine?: WmWord[];
  rng?: Rng;
};

/** Four pairs with no repeated English or Russian, or null if there aren't four to be had. */
export function buildRound({ mode, save, recent = [], mine = [], rng = Math.random }: RoundInput): WmWord[] | null {
  const chosen: WmWord[] = [];
  const ens = new Set<string>();
  const rus = new Set<string>();
  const avoid = new Set(recent);
  const fits = (w: WmWord) => !ens.has(enKey(w.en)) && !rus.has(ruKey(w.ru)) && !chosen.some((c) => c.id === w.id);
  const take = (w: WmWord) => {
    chosen.push(w);
    ens.add(enKey(w.en));
    rus.add(ruKey(w.ru));
  };
  /** Weighted pick from a pool, keeping recent words out if possible. */
  const pickFrom = (pool: WmWord[]) => {
    let cands = pool.filter((w) => fits(w) && !avoid.has(w.id));
    if (!cands.length) cands = pool.filter(fits);
    if (!cands.length) return false;
    const ws = cands.map((w) => weight(save.words[w.id]));
    let x = rng() * ws.reduce((a, b) => a + b, 0);
    let k = 0;
    for (; k < cands.length - 1; k++) {
      x -= ws[k];
      if (x < 0) break;
    }
    take(cands[k]);
    return true;
  };
  const level = (l: WmLevel) => WORDS.filter((w) => w.level === l);
  const tricky = trickyWords(save).map(({ stat: _stat, ...w }) => w as WmWord);

  if (mode === "mine") {
    while (chosen.length < ROUND_SIZE && pickFrom(mine));
  } else if (mode === "tricky") {
    while (chosen.length < ROUND_SIZE && pickFrom(tricky));
    // fewer than four tricky words: fill from the same levels
    const lvls = new Set(chosen.map((w) => w.level));
    const fill = WORDS.filter((w) => lvls.has(w.level));
    while (chosen.length < ROUND_SIZE && pickFrom(fill.length ? fill : level("A1")));
  } else {
    const base = mode === "auto" ? levelAt(save.diff) : mode;
    const bi = WM_LEVELS.indexOf(base);
    const next = mode === "auto" ? WM_LEVELS[bi + 1] : undefined;
    const frac = mode === "auto" ? save.diff - Math.floor(save.diff) : 0;
    const reach = new Set(WM_LEVELS.slice(0, (next ? bi + 1 : bi) + 1));
    // one slot often goes to a word you've been missing (from this level, or below in Auto)
    const mineTricky = tricky.filter((w) => (mode === "auto" ? reach.has(w.level) : w.level === base));
    if (mineTricky.length && rng() < 0.5) pickFrom(mineTricky);
    while (chosen.length < ROUND_SIZE) {
      const fromNext = next && rng() < frac * 0.6;
      if (!pickFrom(level(fromNext ? next! : base)) && !pickFrom(level(base))) break;
    }
  }
  return chosen.length === ROUND_SIZE ? shuffled(chosen, rng) : null;
}

/** Turns lesson vocabulary into pairs (keeps the first gloss, drops duplicates and long phrases). */
export function wordsFromVocab(v: { id: string; ru: string; stressed: string; en: string; level: string }[]): WmWord[] {
  const out: WmWord[] = [];
  const ens = new Set<string>();
  const rus = new Set<string>();
  for (const x of v) {
    const ru = (x.stressed || x.ru).trim();
    const en = x.en.split(/[;,]/)[0].trim();
    if (!ru || !en || ru.length > 22 || en.length > 28 || !WM_LEVELS.includes(x.level as WmLevel)) continue;
    if (ens.has(enKey(en)) || rus.has(ruKey(ru))) continue;
    ens.add(enKey(en));
    rus.add(ruKey(ru));
    out.push({ id: `v:${x.id}`, ru, en, level: x.level as WmLevel });
  }
  return out;
}
