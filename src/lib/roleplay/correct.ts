// Gentle, rule-based corrections for a learner's Ukrainian answer: the mistakes
// English speakers actually make (я + infinitive, «мені N років», motion vs
// location, «грати в / на», gender in the past tense, ти/ви…), Russian words
// that slip in, common misspellings, and naturalness ("і ти?" → "а ти?").
// Each fix comes with a short explanation in plain English. Minor spelling is
// shown but never counted against the player.

import { low, sim } from "./understand.ts";

export type FixKind = "spelling" | "grammar" | "word" | "formality" | "gender";
export type Fix = { kind: FixKind; from: string; to: string; why: string; soft?: boolean };
export type Checked = { corrected: string; fixes: Fix[] };

type W = { raw: string; l: string; s: number; e: number };
type Edit = { s: number; e: number; to: string; fix: Fix };

// ---------------------------------------------------------------- word lists

const SPELL: Record<string, string> = {
  добрє: "добре", добри: "добре", дякуйу: "дякую", дякю: "дякую", дякуо: "дякую", дакую: "дякую", дьякую: "дякую",
  привит: "привіт", прівіт: "привіт", привт: "привіт", превіт: "привіт",
  сьогодн: "сьогодні", сегодні: "сьогодні", сьоводні: "сьогодні", сьодні: "сьогодні", сьогоднi: "сьогодні",
  нормалньо: "нормально", будьласка: "будь ласка", будласка: "будь ласка",
  цикаво: "цікаво", дужє: "дуже", тєж: "теж", тиж: "теж", вибачти: "вибачте", вибачьте: "вибачте",
  взагалi: "взагалі", вобщем: "загалом", завтро: "завтра", вчера: "вчора", учера: "учора", шчо: "що", щьо: "що",
  зарас: "зараз", тепєр: "тепер", тепрь: "тепер", чудого: "чудово",
};
const COLLOQ: Record<string, [string, string]> = {
  шо: ["що", "«Шо» is how it sounds in fast speech; written, it's «що»."],
  шось: ["щось", "«Шось» is how it sounds in fast speech; written, it's «щось»."],
  чо: ["що", "«Чо» is slang. «Що» works everywhere."],
  канєшно: ["звичайно", "«Канєшно» is surzhyk (from Russian «конечно»). In Ukrainian: «звичайно» or «звісно»."],
  щас: ["зараз", "«Щас» comes from Russian. In Ukrainian: «зараз»."],
  ваще: ["взагалі", "«Ваще» is slang from Russian. In Ukrainian: «взагалі»."],
};

/** Russian words that often slip in, and the Ukrainian ones to use instead. */
const RUSSISM: Record<string, string> = {
  что: "що", как: "як", хорошо: "добре", спасибо: "дякую", привет: "привіт", пока: "бувай", да: "так", нет: "ні", очень: "дуже",
  сейчас: "зараз", сегодня: "сьогодні", вчера: "учора", тоже: "теж", тогда: "тоді", когда: "коли", где: "де", почему: "чому", зачем: "навіщо",
  работаю: "працюю", работа: "робота", работе: "роботі", работу: "роботу", делаю: "роблю", делать: "робити", сделал: "зробив", сделала: "зробила",
  ещё: "ще", еще: "ще", всё: "все", тебя: "тебе", меня: "мене", мне: "мені", конечно: "звичайно", нужно: "треба", надо: "треба", пожалуйста: "будь ласка",
  здравствуйте: "добрий день", извините: "вибачте", извини: "вибач", хочешь: "хочеш", можешь: "можеш", знаешь: "знаєш",
  сколько: "скільки", много: "багато", немного: "трохи", может: "може", вообще: "взагалі", девушка: "дівчина", парень: "хлопець",
  дела: "справи", кто: "хто", его: "його", её: "її", ее: "її", они: "вони", было: "було", были: "були",
};

const INF: Record<string, string> = {
  працювати: "працюю", жити: "живу", любити: "люблю", грати: "граю", хотіти: "хочу", робити: "роблю", читати: "читаю",
  дивитися: "дивлюся", ходити: "ходжу", вчитися: "вчуся", говорити: "говорю", розмовляти: "розмовляю", знати: "знаю", розуміти: "розумію",
  думати: "думаю", їхати: "їду", іти: "іду", йти: "йду", пити: "п'ю", спати: "сплю", готувати: "готую", гуляти: "гуляю", відпочивати: "відпочиваю",
  займатися: "займаюся", тренуватися: "тренуюся", слухати: "слухаю", писати: "пишу", могти: "можу", бути: "буду",
  вивчати: "вивчаю", вчити: "вчу", відчувати: "відчуваю", їздити: "їжджу", бігати: "бігаю", плавати: "плаваю", співати: "співаю",
  танцювати: "танцюю", малювати: "малюю", дзвонити: "дзвоню", телефонувати: "телефоную", чекати: "чекаю", купувати: "купую", продавати: "продаю",
  допомагати: "допомагаю", сумувати: "сумую", сподіватися: "сподіваюся", намагатися: "намагаюся", починати: "починаю", вставати: "встаю",
};

/** Words describing yourself: [masculine, feminine]. */
const SELF_ADJ: [string, string][] = [
  ["радий", "рада"], ["зайнятий", "зайнята"], ["готовий", "готова"], ["вільний", "вільна"], ["повинен", "повинна"], ["впевнений", "впевнена"],
  ["хворий", "хвора"], ["згоден", "згодна"], ["задоволений", "задоволена"], ["щасливий", "щаслива"], ["голодний", "голодна"],
  ["закоханий", "закохана"], ["знайомий", "знайома"], ["самотній", "самотня"], ["незадоволений", "незадоволена"], ["здивований", "здивована"],
  ["засмучений", "засмучена"], ["ситий", "сита"], ["одружений", "заміжня"], ["здоровий", "здорова"], ["спокійний", "спокійна"], ["втомлений", "втомлена"],
  ["живий", "жива"], ["вдячний", "вдячна"],
];
const SPECIAL_PAST: [string, string][] = [
  ["йшов", "йшла"], ["ішов", "ішла"], ["пішов", "пішла"], ["прийшов", "прийшла"], ["знайшов", "знайшла"], ["зайшов", "зайшла"], ["вийшов", "вийшла"],
  ["міг", "могла"], ["зміг", "змогла"], ["допоміг", "допомогла"], ["ліг", "лягла"], ["звик", "звикла"], ["замерз", "замерзла"], ["приніс", "принесла"], ["ніс", "несла"], ["віз", "везла"], ["сів", "сіла"],
];
const SELF_START = /^(працював|працювала|відпочивав|відпочивала|гуляв|гуляла|спав|спала|читав|читала|дивився|дивилася|грав|грала|вчився|вчилася|займався|займалася|ходив|ходила|їздив|їздила|готував|готувала|втомився|втомилася|тренувався|тренувалася|сидів|сиділа|прокинувся|прокинулася|встав|встала|радий|рада|зайнятий|зайнята)$/;
const CLAUSE_STOP = /^(що|коли|якщо|який|яка|яке|які|де|тому|щоб|як|поки|бо|він|вона|воно|ми|ви|вони|ти|мама|тато|друг|подруга|брат|сестра|дружина|чоловік|дівчина|хлопець|всі|усі|хто|день|погода|фільм|гра|робота|начальник|колега|син|донька|дочка|бабуся|дідусь)$/;

const TY2VY: Record<string, string> = {
  ти: "ви", тебе: "вас", тобі: "вам", тобою: "вами", твій: "ваш", твоя: "ваша", твоє: "ваше", твої: "ваші",
  твого: "вашого", твоєї: "вашої", твоїм: "вашим", твоїх: "ваших", твоєму: "вашому", твою: "вашу",
};

/** place: [accusative after a motion verb, locative for location, preposition] */
const PLACES: Record<string, [string, string, "в" | "на"]> = {
  спортзал: ["спортзал", "спортзалі", "в"], зал: ["зал", "залі", "в"], магазин: ["магазин", "магазині", "в"], парк: ["парк", "парку", "в"],
  офіс: ["офіс", "офісі", "в"], університет: ["університет", "університеті", "в"], ресторан: ["ресторан", "ресторані", "в"],
  місто: ["місто", "місті", "в"], центр: ["центр", "центрі", "в"], школа: ["школу", "школі", "в"], бібліотека: ["бібліотеку", "бібліотеці", "в"],
  лікарня: ["лікарню", "лікарні", "в"], церква: ["церкву", "церкві", "в"], басейн: ["басейн", "басейні", "в"], клуб: ["клуб", "клубі", "в"],
  бар: ["бар", "барі", "в"], театр: ["театр", "театрі", "в"], музей: ["музей", "музеї", "в"], аеропорт: ["аеропорт", "аеропорту", "в"], кафе: ["кафе", "кафе", "в"],
  робота: ["роботу", "роботі", "на"], пляж: ["пляж", "пляжі", "на"], дача: ["дачу", "дачі", "на"], вечірка: ["вечірку", "вечірці", "на"],
  концерт: ["концерт", "концерті", "на"], ринок: ["ринок", "ринку", "на"], пошта: ["пошту", "пошті", "на"], озеро: ["озеро", "озері", "на"],
};
const PLACE_FORMS = new Map<string, string>();
for (const [k, [acc, loc]] of Object.entries(PLACES)) {
  PLACE_FORMS.set(acc, k);
  PLACE_FORMS.set(loc, k);
  PLACE_FORMS.set(k, k);
}
const MOTION = /^(іду|йду|іти|йти|пішов|пішла|піду|підемо|підеш|ходив|ходила|ходжу|ходити|ходимо|ходиш|їду|їхати|поїхав|поїхала|поїду|поїдемо|їздив|їздила|їжджу|їздимо|приїхав|приїхала|прийшов|прийшла|зайшов|зайшла|біжу|побіг|побігла|летимо|лечу|полетів|полетіла|вирушив|вирушила|повернувся|повернулася|переїхав|переїхала|сходити|з'їздити|запізнююся|поспішаю|їдеш|ідеш|йдеш|збираюся)$/;
const LOCATION = /^(був|була|були|буду|будемо|працюю|працював|працювала|працює|живу|жив|жила|живемо|вчуся|вчився|вчилася|сиджу|сидів|сиділа|перебуваю|відпочивав|відпочивала|відпочиваю|гуляв|гуляла|гуляю|тренуюся|тренувався|тренувалася|займаюся|займався|займалася|обідав|обідала|вечеряв|вечеряла|залишився|залишилася|залишаюся|зустрілися|познайомилися|провів|провела)$/;

const GAMES = new Set(["шахи", "футбол", "баскетбол", "теніс", "волейбол", "хокей", "карти", "ігри", "відеоігри", "покер", "більярд", "гольф", "бейсбол", "приставку", "шашки", "нарди", "боулінг"]);
const INSTR: Record<string, string> = { гітару: "гітарі", гітара: "гітарі", піаніно: "піаніно", фортепіано: "фортепіано", барабани: "барабанах", скрипку: "скрипці", скрипка: "скрипці", укулеле: "укулеле", саксофон: "саксофоні", флейту: "флейті", бандуру: "бандурі", бандура: "бандурі" };
const PLAY = /^(граю|грати|грав|грала|граємо|граєш|грає|грають|пограти|пограємо|зіграємо|зіграти|зіграв|зіграла|грали)$/;

const JOBS: Record<string, string> = {
  продавець: "продавцем", менеджер: "менеджером", вчитель: "вчителем", учитель: "учителем", програміст: "програмістом", лікар: "лікарем", інженер: "інженером",
  водій: "водієм", офіціант: "офіціантом", дизайнер: "дизайнером", юрист: "юристом", бухгалтер: "бухгалтером", консультант: "консультантом",
  кухар: "кухарем", медсестра: "медсестрою", вчителька: "вчителькою", продавчиня: "продавчинею", адміністратор: "адміністратором",
  механік: "механіком", будівельник: "будівельником", тренер: "тренером", касир: "касиром", охоронець: "охоронцем", фотограф: "фотографом",
  журналіст: "журналістом", перекладач: "перекладачем", архітектор: "архітектором", студент: "студентом", стажер: "стажером", сантехнік: "сантехніком",
};
const WORKV = /^(працюю|працював|працювала|працює|працюєш|працюємо)$/;

/** place name: [from (genitive), in (locative)] */
const NAMES: Record<string, [string, string | null]> = {
  америка: ["Америки", "Америці"], україна: ["України", "Україні"], флорида: ["Флориди", "Флориді"],
  канада: ["Канади", "Канаді"], англія: ["Англії", "Англії"], німеччина: ["Німеччини", "Німеччині"], франція: ["Франції", "Франції"],
  італія: ["Італії", "Італії"], іспанія: ["Іспанії", "Іспанії"], київ: ["Києва", "Києві"], львів: ["Львова", "Львові"], одеса: ["Одеси", "Одесі"],
  харків: ["Харкова", "Харкові"], дніпро: ["Дніпра", "Дніпрі"], "нью-йорк": ["Нью-Йорка", "Нью-Йорку"],
  джексонвілл: ["Джексонвілла", "Джексонвіллі"], техас: ["Техасу", "Техасі"], каліфорнія: ["Каліфорнії", "Каліфорнії"], лондон: ["Лондона", "Лондоні"],
  париж: ["Парижа", "Парижі"], мексика: ["Мексики", "Мексиці"], джорджія: ["Джорджії", "Джорджії"], огайо: ["Огайо", "Огайо"], польща: ["Польщі", "Польщі"],
  бостон: ["Бостона", "Бостоні"], атланта: ["Атланти", "Атланті"], європа: ["Європи", "Європі"], азія: ["Азії", "Азії"], японія: ["Японії", "Японії"], китай: ["Китаю", "Китаї"],
};
const LIVEV = /^(живу|жив|жила|живемо|живеш|працюю|працював|працювала|вчуся|вчився|вчилася|народився|народилася|виріс|виросла|був|була|були|перебуваю|відпочивав|відпочивала)$/;

const ADV2ADJ: Record<string, string> = { добре: "добрий", погано: "поганий", чудово: "чудовий", цікаво: "цікавий", нудно: "нудний", класно: "класний", нормально: "нормальний", жахливо: "жахливий", прекрасно: "прекрасний", важко: "важкий", довго: "довгий" };
const MASC_THINGS = /^(день|вечір|ранок|тиждень|фільм|вікенд|обід|сніданок|відпочинок|матч|урок|концерт|серіал|розмова)$/;

const LANG: Record<string, string> = {
  українська: "українською", український: "українською", українську: "українською", англійська: "англійською", англійський: "англійською", англійську: "англійською",
  російська: "російською", іспанська: "іспанською", німецька: "німецькою", французька: "французькою", китайська: "китайською", італійська: "італійською", польська: "польською",
};
const SPEAK = /^(говорю|говориш|говорить|говоримо|говорите|говорять|говорив|говорила|розмовляю|розмовляєш|розмовляє|розмовляємо|розмовляв|розмовляла)$/;

// ---------------------------------------------------------------- helpers

const yearWord = (n: number) => (n % 10 === 1 && n % 100 !== 11 ? "рік" : [2, 3, 4].includes(n % 10) && ![12, 13, 14].includes(n % 100) ? "роки" : "років");

/** Past-tense verbs in -ів (most -ів words are genitive plural nouns: років, друзів…). */
const IV_VERBS = new Set(["сидів", "посидів", "хотів", "захотів", "летів", "полетів", "прилетів", "вмів", "зумів", "горів", "терпів", "шумів", "кипів", "висів", "летів"]);
const regularPastM = (w: string) => (/[аиуя]в$/.test(w) && w.length >= 3) || IV_VERBS.has(w);

function m2f(w: string): string | null {
  for (const [m, f] of SELF_ADJ) if (w === m) return f;
  for (const [m, f] of SPECIAL_PAST) if (w === m) return f;
  if (/[аеиіоуя]вся$/.test(w)) return w.slice(0, -3) + "лася";
  if (regularPastM(w)) return w.slice(0, -1) + "ла";
  return null;
}
function f2m(w: string): string | null {
  for (const [m, f] of SELF_ADJ) if (w === f) return m;
  for (const [m, f] of SPECIAL_PAST) if (w === f) return m;
  if (/[аеиіоуя]лася$/.test(w)) return w.slice(0, -4) + "вся";
  if (/[аеиіоуя]лась$/.test(w)) return w.slice(0, -4) + "вся";
  if (/[аеиіоуя]ла$/.test(w) && w.length >= 4) return w.slice(0, -2) + "в";
  return null;
}
const isPastM = (w: string) => regularPastM(w) || /[аеиіоуя]вся$/.test(w) || SELF_ADJ.some(([m]) => m === w) || SPECIAL_PAST.some(([m]) => m === w);
const isPastF = (w: string) => /[аеиіоуя]ла(ся|сь)?$/.test(w) || SELF_ADJ.some(([, f]) => f === w) || SPECIAL_PAST.some(([, f]) => f === w);
/** Words that only look like past-tense verbs (-в, -ла): nouns, numbers, places. */
const NOT_VERB = new Set([
  "років", "днів", "друзів", "батьків", "студентів", "разів", "часів", "тижнів", "місяців", "слів", "хлопців", "братів", "синів", "лісів", "сусідів", "домів",
  "столів", "фільмів", "серіалів", "уроків", "матчів", "шахів", "чоловіків", "дідів", "клубів", "барів", "парків", "магазинів", "офісів", "ресторанів",
  "львів", "київ", "харків", "чернігів", "любов", "кров", "острів", "брів", "рів", "здоров", "готов", "нів", "рукав", "мотив", "залив", "приплив", "актив", "архів", "гнів", "спів", "улов", "слов", "дров", "тав",
  "школа", "сила", "бджола", "стріла", "скеля", "кола", "мала", "тепла", "світла", "весела", "смілива", "мила", "біла", "ціла", "гола", "земля", "села", "діла",
]);
const PREP = /^(в|у|во|на|з|із|зі|зо|до|від|біля|о|об|про|за|під|над|для|без|по|через|після|перед)$/;

function keepCase(orig: string, to: string) {
  return /^[A-ZА-ЯЄІЇҐ]/.test(orig) ? to[0].toUpperCase() + to.slice(1) : to;
}

// ---------------------------------------------------------------- the checker

export function check(text: string, o: { forms: "m" | "f"; vy: boolean; lex?: Set<string> }): Checked {
  const ws: W[] = [];
  for (const m of text.matchAll(/[\p{L}\p{N}'’ʼ-]+/gu)) {
    const raw = m[0].replace(/^['’ʼ-]+|['’ʼ-]+$/g, "");
    if (!raw) continue;
    const s = m.index! + m[0].indexOf(raw);
    ws.push({ raw, l: low(raw), s, e: s + raw.length });
  }
  const edits: Edit[] = [];
  const add = (i: number, j: number, to: string, fix: Omit<Fix, "from" | "to">) => {
    const s = ws[i].s;
    const e = ws[j].e;
    if (edits.some((x) => !(e <= x.s || s >= x.e))) return;
    const from = text.slice(s, e);
    const out = keepCase(ws[i].raw, to);
    if (low(from) === low(out)) return;
    edits.push({ s, e, to: out, fix: { ...fix, from, to: out } });
  };
  const L = (i: number) => ws[i]?.l ?? "";
  /** Sentence punctuation between word k-1 and word k. */
  const brk = (k: number) => k > 0 && !!ws[k] && /[.!?;:—]/.test(text.slice(ws[k - 1].e, ws[k].s));
  const isIn = (w: string) => w === "в" || w === "у";

  for (let i = 0; i < ws.length; i++) {
    const w = L(i);

    // --- phrases first (they span several words)

    // «я є студент» → «я студент»
    if (w === "я" && L(i + 1) === "є" && ws[i + 2] && !/^(хочу|буду|не|чи)$/.test(L(i + 2)))
      add(i, i + 1, "я", { kind: "grammar", why: "Ukrainian usually drops «am/is/are» in the present: «Я студент» — no «є» needed." });

    // «я подобається» → «мені подобається»
    if (w === "я" && /^(подобається|подобаються)$/.test(L(i + 1)))
      add(i, i + 1, `мені ${ws[i + 1].raw.toLowerCase()}`, { kind: "grammar", why: "«Подобається» works backwards: the thing you like is the subject, and you're «мені» — «Мені подобається…» (literally 'to me it is pleasing')." });

    // age: «я 25 років», «у мене 25 років» → «мені 25 років»; and рік/роки/років
    if ((w === "я" || (isIn(w) && L(i + 1) === "мене")) && ws[i + 1]) {
      const k = w === "я" ? i + 1 : L(i + 2) === "є" ? i + 3 : i + 2;
      const n = Number(L(k));
      if (Number.isInteger(n) && n > 0 && /^(років|рік|роки|року)$/.test(L(k + 1)))
        add(i, k + 1, `мені ${n} ${yearWord(n)}`, { kind: "grammar", why: "Age uses «мені» (to me): «Мені 25 років» — literally 'to me are 25 years'." });
    }
    if (/^\d+$/.test(w) && /^(років|рік|роки)$/.test(L(i + 1))) {
      const n = Number(w);
      if (L(i + 1) !== yearWord(n)) add(i + 1, i + 1, yearWord(n), { kind: "grammar", why: `After ${n}: «${yearWord(n)}». (1, 21, 31… → рік; 2–4 → роки; 5–20 and the rest → років.)` });
    }

    // «я працювати» → «я працюю»
    if (w === "я") {
      const k = L(i + 1) === "не" ? i + 2 : i + 1;
      const v = L(k);
      if (v in INF)
        add(k, k, INF[v], { kind: "grammar", why: `After «я» the verb needs its «I» form: «я ${INF[v]}». The «-ти» form is the dictionary form, used after words like «хочу» or «люблю».` });
    }

    // «люблю тобі» → «люблю тебе»
    if (/^(люблю|обожнюю|чекаю|бачу|знаю|розумію|чую)$/.test(w) && /^(тобі|ти)$/.test(L(i + 1)))
      add(i + 1, i + 1, "тебе", { kind: "grammar", why: `«${w}» takes «тебе»: «${w} тебе».` });

    // «сумую тебе» → «сумую за тобою»
    if (/^(сумую|сумував|сумувала|сумуємо)$/.test(w) && L(i + 1) !== "за" && L(i + 1) !== "по") {
      const MAP: Record<string, string> = { тебе: "за тобою", тобі: "за тобою", ти: "за тобою", вас: "за вами", вам: "за вами", його: "за ним", йому: "за ним", її: "за нею", їй: "за нею", маму: "за мамою", "сім'ю": "за сім'єю", дім: "за домом", україну: "за Україною" };
      if (MAP[L(i + 1)]) add(i + 1, i + 1, MAP[L(i + 1)], { kind: "grammar", why: "«Сумувати» needs «за» + instrumental: «Я сумую за тобою»." });
    }
    // «сумую по тобі» → «сумую за тобою» (a Russian pattern)
    if (/^(сумую|сумував|сумувала|сумуємо)$/.test(w) && L(i + 1) === "по" && /^(тобі|тебе|вам|вас)$/.test(L(i + 2)))
      add(i + 1, i + 2, /^(вам|вас)$/.test(L(i + 2)) ? "за вами" : "за тобою", { kind: "grammar", why: "In Ukrainian you miss someone with «за» + instrumental: «сумую за тобою». «По тобі» is the Russian pattern." });

    // «граю шахи» → «граю в шахи»; «граю гітару» → «граю на гітарі»
    if (PLAY.test(w) && ws[i + 1]) {
      const n1 = L(i + 1);
      if (GAMES.has(n1)) add(i + 1, i + 1, `в ${ws[i + 1].raw}`, { kind: "grammar", why: "Games and sports take «в» (or «у»): «грати в шахи», «грати у футбол»." });
      else if (n1 in INSTR) add(i + 1, i + 1, `на ${INSTR[n1]}`, { kind: "grammar", why: "Instruments take «на» + locative: «грати на гітарі»." });
      else if (isIn(n1) && L(i + 2) in INSTR) add(i + 1, i + 2, `на ${INSTR[L(i + 2)]}`, { kind: "grammar", why: "Instruments take «на», not «в»: «грати на гітарі». («В» is for games: «в шахи».)" });
    }

    // «працюю як продавець» / «працюю продавець» → «працюю продавцем»
    if (WORKV.test(w)) {
      const k = L(i + 1) === "як" ? i + 2 : i + 1;
      if (JOBS[L(k)]) add(i + 1, k, JOBS[L(k)], { kind: "grammar", why: `Jobs after «працювати» take the instrumental case, with no «як»: «працюю ${JOBS[L(k)]}».` });
    }

    // «говорю українська» → «говорю українською»
    if (SPEAK.test(w) && L(i + 1) in LANG)
      add(i + 1, i + 1, LANG[L(i + 1)], { kind: "grammar", why: `"Speak a language" is «${w} ${LANG[L(i + 1)]}» — the instrumental form, not the plain adjective.` });

    // motion vs location: «іду в спортзалі» → «в спортзал»; «був у спортзал» → «у спортзалі»; вдома/додому
    if (MOTION.test(w) || LOCATION.test(w)) {
      const motion = MOTION.test(w);
      for (let k = i + 1; k <= Math.min(i + 3, ws.length - 1); k++) {
        const p = L(k);
        if (brk(k) || MOTION.test(p) || LOCATION.test(p) || /ти(ся)?$/.test(p)) break;
        if ((p === "вдома" || p === "дома") && motion) { add(k, k, "додому", { kind: "grammar", why: "Going home is «додому» (to where?). «Вдома» means 'at home' (where?)." }); break; }
        if (p === "додому" && !motion) { add(k, k, "вдома", { kind: "grammar", why: "Being at home is «вдома» (where?). «Додому» means 'home' as a direction (to where?)." }); break; }
        if ((isIn(p) || p === "на") && ws[k + 1]) {
          const base = PLACE_FORMS.get(L(k + 1));
          if (!base) break;
          const [acc, loc, prep] = PLACES[base];
          const want = motion ? acc : loc;
          const prepOk = prep === "на" ? p === "на" : isIn(p);
          if (L(k + 1) !== want || !prepOk) {
            const use = prep === "в" && isIn(p) ? p : prep;
            const why = motion
              ? `With a verb of going (where to?), use the accusative: «${use} ${acc}».${!prepOk ? ` And it's «${prep}», not «${p}», for this place.` : ""}`
              : `Being somewhere (where?) takes the locative: «${use} ${loc}».${!prepOk ? ` And it's «${prep}», not «${p}», for this place.` : ""}`;
            add(k, k + 1, `${use} ${want}`, { kind: "grammar", why });
          }
          break;
        }
      }
    }

    // «з Америка» → «з Америки»; «живу в Флорида» → «у Флориді»
    if ((w === "з" || w === "із" || w === "зі" || isIn(w)) && ws[i + 1] && NAMES[L(i + 1)]) {
      const [gen, loc] = NAMES[L(i + 1)];
      const from = w === "з" || w === "із" || w === "зі";
      if (from && L(i + 1) !== low(gen)) add(i + 1, i + 1, gen, { kind: "grammar", why: `«З» (from) takes the genitive: «з ${gen}».` });
      if (!from && loc && L(i + 1) !== low(loc) && (LIVEV.test(L(i - 1)) || LIVEV.test(L(i - 2)))) {
        const v = /^[вф]/i.test(loc) ? "у" : w;
        add(i, i + 1, `${v} ${loc}`, { kind: "grammar", why: `Being in a place takes the locative: «${v} ${loc}».` });
      }
    }

    // «день був добре» → «день був добрий»
    if (MASC_THINGS.test(w) && L(i + 1) === "був" && ADV2ADJ[L(i + 2)])
      add(i + 2, i + 2, ADV2ADJ[L(i + 2)], { kind: "grammar", why: `Describing a thing needs an adjective: «${w} був ${ADV2ADJ[L(i + 2)]}» — or say «${w} минув ${L(i + 2)}».` });

    // «я відчуваю добре» → «я почуваюся добре»
    if (/^(відчуваю|відчував|відчувала|відчуваєш)$/.test(w) && /^(добре|погано|чудово|нормально|краще|гірше|прекрасно|жахливо|дивно|втомленим|втомленою|щасливим|щасливою)$/.test(L(i + 1))) {
      const TO: Record<string, string> = { відчуваю: "почуваюся", відчував: "почувався", відчувала: "почувалася", відчуваєш: "почуваєшся" };
      add(i, i, TO[w], { kind: "grammar", why: "To say how you feel, use «почуватися»: «Я почуваюся добре». «Відчувати» needs an object: «відчуваю біль»." });
    }

    // «мій ім'я» → «моє ім'я»
    if (/^(мій|моя|мої)$/.test(w) && L(i + 1) === "ім'я")
      add(i, i, "моє", { kind: "grammar", why: "«Ім'я» is neuter: «моє ім'я». (Even more natural: «Мене звати…».)" });

    // «як твій справи» → «як твої справи»
    if (/^(твій|твоя|твоє|ваш|ваша|ваше)$/.test(w) && L(i + 1) === "справи")
      add(i, i, w.startsWith("тв") ? "твої" : "ваші", { kind: "grammar", why: "«Справи» is plural: «як твої справи?» / «як ваші справи?»." });

    // greetings: «добрий ранку» → «доброго ранку», «добрий ніч» → «на добраніч»
    if (/^(добрий|доброго|добре|добра|доброї|добро)$/.test(w) && /^(ранок|ранку|день|дня|вечір|вечора|ніч|ночі)$/.test(L(i + 1))) {
      const want: Record<string, string> = { ранок: "добрий", ранку: "доброго", день: "добрий", дня: "доброго", вечір: "добрий", вечора: "доброго", ночі: "доброї" };
      const n2 = L(i + 1);
      if (n2 === "ніч") add(i, i + 1, "на добраніч", { kind: "grammar", why: "Good night is «На добраніч» (or «Доброї ночі»)." });
      else if (w !== want[n2]) add(i, i, want[n2], { kind: "grammar", why: `It's «${want[n2]} ${n2}»: the adjective has to match the noun's case and gender.` });
    }

    // «дуже спасибі» → «дуже дякую»
    if (w === "дуже" && L(i + 1) === "спасибі")
      add(i, i + 1, "дуже дякую", { kind: "word", why: "'Thanks a lot' is «дуже дякую» or «велике спасибі». «Дуже спасибі» mixes the two." });

    // «скільки ти років» → «скільки тобі років»
    if (w === "скільки" && L(i + 1) === "ти" && L(i + 2) === "років")
      add(i + 1, i + 1, "тобі", { kind: "grammar", why: "Age uses the dative: «Скільки тобі років?»." });

    // «як називається тебе» → «як тебе звати»
    if (w === "як" && L(i + 1) === "називається" && /^(тебе|вас)$/.test(L(i + 2)))
      add(i, i + 2, `як ${L(i + 2)} звати`, { kind: "word", why: "Ukrainians ask «Як тебе звати?» (literally 'how do they call you?')." });

    // «і ти?» at the end → «а ти?»
    if (w === "і" && i >= ws.length - 3 && ((/^(ти|ви)$/.test(L(i + 1)) && i + 1 === ws.length - 1) || (isIn(L(i + 1)) && /^(тебе|вас)$/.test(L(i + 2)) && i + 2 === ws.length - 1)))
      add(i, i, "а", { kind: "word", why: "To ask back, Ukrainians say «А ти?» / «А в тебе?». «І ти» sounds like 'you too'." });
  }

  // --- gender agreement for «я» (past tense, adjectives about yourself)
  const other = o.forms === "m" ? isPastF : isPastM;
  const conv = o.forms === "m" ? f2m : m2f;
  const genderFix = (k: number) => {
    const w = L(k);
    if (NOT_VERB.has(w) || !other(w)) return;
    const to = conv(w);
    if (!to) return;
    const why = o.forms === "m"
      ? `As a man, say «${to}». «${w}» is the feminine form.`
      : `As a woman, say «${to}». «${w}» is the masculine form.`;
    add(k, k, to, { kind: "gender", why: w === "одружений" || w === "заміжня" ? (o.forms === "f" ? "A woman is «заміжня» (married); «одружений» is for men." : "A man is «одружений» (married); «заміжня» is for women.") : why });
  };
  for (let i = 0; i < ws.length; i++) {
    if (L(i) !== "я") continue;
    // after a present-tense or infinitive verb, what follows is its object — until «і», «потім»…
    let object = false;
    for (let k = i + 1; k <= Math.min(i + 6, ws.length - 1); k++) {
      if (brk(k) || CLAUSE_STOP.test(L(k)) || /^[А-ЯЄІЇҐ]/.test(ws[k].raw)) break;
      if (/^(і|й|та|потім|а|але)$/.test(L(k))) {
        object = false;
        continue;
      }
      const selfAdj = SELF_ADJ.some(([m, f]) => L(k) === m || L(k) === f);
      if ((!object || selfAdj) && !PREP.test(L(k - 1))) genderFix(k);
      // after a verb, what follows is its object or place, not something about «я»
      if (/[ую]$|ти(ся)?$|юся$|уся$/.test(L(k)) && L(k).length > 2) object = true;
      else if (!selfAdj && (isPastM(L(k)) || isPastF(L(k))) && !NOT_VERB.has(L(k))) object = true;
    }
  }
  if (ws[0] && SELF_START.test(L(0)) && !ws.some((x) => x.l === "я")) genderFix(0);

  // --- ти/ви with the person you're talking to
  if (o.vy) {
    const why = "You're on «ви» with this person (polite/formal), so use ви-forms: «ви», «вас», «ваш» — and verbs in «-ете/-ите» (порадите, хочете).";
    for (let i = 0; i < ws.length; i++) {
      const w = L(i);
      if (w === "тебе" && L(i - 1) === "в") add(i - 1, i, "у вас", { kind: "formality", why });
      else if (TY2VY[w]) add(i, i, TY2VY[w], { kind: "formality", why });
      // ти-form verbs → ви-form: порадиш → порадите, працюєш → працюєте, займаєшся → займаєтеся
      else if (w.length > 4 && /(еш|єш|иш|їш)(ся)?$/.test(w) && !/^(малюкиш|кеш|леміш)$/.test(w)) {
        const vy = w.replace(/шся$/, "теся").replace(/ш$/, "те");
        add(i, i, vy, { kind: "formality", why });
      }
    }
    if (L(0) === "привіт") add(0, 0, "добрий день", { kind: "formality", why: "«Привіт» is for friends. With someone you call «ви», say «Добрий день» or «Вітаю»." });
  } else {
    const ix = ws.findIndex((x, i) => (x.l === "ви" || x.l === "вас") && (L(i - 1) === "а" || L(i - 2) === "а" || L(i - 1) === "як"));
    if (ix >= 0) add(ix, ix, ws[ix].l === "ви" ? "ти" : "тебе", { kind: "formality", soft: true, why: "You're on «ти» with this person — «А в тебе?» / «А ти?» sounds warmer than «ви»." });
  }

  // --- Russian words that slipped in (these count: they're a different language)
  for (let i = 0; i < ws.length; i++) {
    const w = L(i);
    if (RUSSISM[w]) add(i, i, RUSSISM[w], { kind: "word", why: `«${w}» is Russian. In Ukrainian: «${RUSSISM[w]}».` });
  }

  // --- spelling (never counted against you)
  for (let i = 0; i < ws.length; i++) {
    const w = L(i);
    if (SPELL[w] && SPELL[w] !== w) {
      add(i, i, SPELL[w], { kind: "spelling", soft: true, why: "Small spelling slip — still understood." });
      continue;
    }
    if (COLLOQ[w]) {
      add(i, i, COLLOQ[w][0], { kind: "spelling", soft: true, why: COLLOQ[w][1] });
      continue;
    }
    if (/шь$/.test(w) && w.length > 3) {
      add(i, i, w.slice(0, -1), { kind: "spelling", soft: true, why: "Ukrainian «ти»-forms of verbs end in «-ш» with no soft sign: «хочеш», «можеш», «знаєш»." });
      continue;
    }
    if (/[ыэъё]/.test(w)) {
      const to = w.replace(/ы/g, "и").replace(/э/g, "е").replace(/ъ/g, "'").replace(/ё/g, "ьо");
      add(i, i, to, { kind: "spelling", soft: true, why: "«ы», «э», «ё» and «ъ» are Russian letters. Ukrainian uses «и», «е», «ьо/йо» and the apostrophe." });
      continue;
    }
    if (o.lex && w.length >= 4 && /^[а-яєіїґ'-]+$/.test(w) && !o.lex.has(w)) {
      // a known word that's one slip away — but not just another ending of a known word
      const stem = w.slice(0, Math.max(3, w.length - 2));
      let inflection = false;
      for (const x of o.lex) if (x.startsWith(stem) && x.length >= stem.length) { inflection = true; break; }
      if (inflection) continue;
      let best = "";
      let bs = 0;
      for (const x of o.lex) {
        if (Math.abs(x.length - w.length) > 1) continue;
        if (x[0] !== w[0] && !(/[ао]/.test(x[0]) && /[ао]/.test(w[0])) && !(/[еиі]/.test(x[0]) && /[еиі]/.test(w[0]))) continue;
        const s = sim(x, w);
        if (s > bs) [bs, best] = [s, x];
      }
      if (best && bs >= 0.8) add(i, i, best, { kind: "spelling", soft: true, why: "Small spelling slip — still understood." });
    }
  }

  edits.sort((a, b) => b.s - a.s);
  let corrected = text;
  for (const x of edits) corrected = corrected.slice(0, x.s) + x.to + corrected.slice(x.e);
  edits.sort((a, b) => a.s - b.s);
  return { corrected, fixes: edits.map((x) => x.fix) };
}

/** Fixes that count as mistakes (spelling and tone notes don't). */
export const realFixes = (fixes: Fix[]) => fixes.filter((f) => !f.soft);
