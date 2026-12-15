// 100 essential Ukrainian infinitive verbs (A2–B1): 50 at A2 (1–50) and 50 at B1 (51–100).
//
// Each verb has its infinitive with the stressed vowel, an English meaning, its aspect and
// aspect partner, a note on how it's used, a natural example sentence and the forms you need
// to use it: present (imperfective) or simple future (perfective) for every person, and the
// past tense. The verb form in each example is wrapped in *asterisks*; the lesson works out
// which form it is from the tables below, and the tests check that every one is found.
//
// Stress is written as an upper-case vowel in `w` ("вирІшувати") and turned into an acute
// accent for display ("вирі́шувати").

export type Aspect = "impf" | "pf" | "bi";
export type VerbLevel = "A2" | "B1";
/** Which form a word is: the infinitive, a person of the present/future, or a past form. */
export type Slot = "inf" | "1s" | "2s" | "3s" | "1p" | "2p" | "3p" | "pm" | "pf" | "pp";
export const PERSON_SLOTS = ["1s", "2s", "3s", "1p", "2p", "3p"] as const;
export const PRONOUNS = ["я", "ти", "він / вона", "ми", "ви", "вони"] as const;

export type Verb = {
  /** 1–100 */
  n: number;
  level: VerbLevel;
  /** plain infinitive */
  inf: string;
  /** infinitive with a stress mark */
  st: string;
  en: string;
  /** Tells look-alike meanings apart ("make an effort" vs "have a go"). */
  nuance?: string;
  /** Meaning group: quiz distractors never share it. */
  sense: string;
  aspect: Aspect;
  /** aspect partner (stressed), which may be outside the 100 */
  partner?: string;
  /** the partner's number when it is one of the 100 */
  partnerN?: number;
  /** how the verb is used */
  use: string;
  /** short disambiguator for verbs spelled the same (відповідати на / за) */
  hint?: string;
  /** takes the person in the dative (допомагати мені) — used by the sentence checker */
  dat?: boolean;
  ex: { uk: string; en: string; form: string; slot: Slot };
  /** я, ти, він/вона, ми, ви, вони — present (imperfective) or simple future (perfective) */
  pres: [string, string, string, string, string, string];
  /** past: masculine, feminine, plural */
  past: [string, string, string];
};

type Conj = "A" | "U" | [string, string, string, string, string, string];
type Def = {
  w: string;
  en: string;
  a: Aspect;
  sense: string;
  p?: string;
  nu?: string;
  use: string;
  ex: [string, string];
  c: Conj;
  /** past masculine + feminine, when they don't follow the infinitive */
  past?: [string, string];
  hint?: string;
  dat?: boolean;
};

const VOWELS = "АЕЄИІЇОУЮЯ";
/** "вирІшувати" → "вирі́шувати" */
export const stressed = (w: string) => [...w].map((ch) => (VOWELS.includes(ch) ? ch.toLowerCase() + "́" : ch)).join("");

function reflexive(inf: string) {
  return inf.endsWith("ся") ? { base: inf.slice(0, -2), refl: true } : { base: inf, refl: false };
}

/** Adds -ся to present forms: намагаюся, намагаєшся, намагається, намагаємося, намагаєтеся, намагаються. */
function reflPres(forms: string[]): [string, string, string, string, string, string] {
  return forms.map((f, i) => (i === 2 ? (f.endsWith("ть") ? f + "ся" : f + "ться") : f + "ся")) as [string, string, string, string, string, string];
}

/** -ати / -яти verbs that keep the vowel: читаю, читаєш… */
function conjA(inf: string) {
  const { base, refl } = reflexive(inf);
  const stem = base.slice(0, -2);
  const forms = ["ю", "єш", "є", "ємо", "єте", "ють"].map((e) => stem + e);
  return refl ? reflPres(forms) : (forms as [string, string, string, string, string, string]);
}

/** -увати / -ювати verbs: вирішую, вирішуєш… */
function conjU(inf: string) {
  const { base, refl } = reflexive(inf);
  const stem = base.slice(0, -4);
  const forms = ["ю", "єш", "є", "ємо", "єте", "ють"].map((e) => stem + e);
  return refl ? reflPres(forms) : (forms as [string, string, string, string, string, string]);
}

/** Past tense from the infinitive: вирішити → вирішив, вирішила; повернутися → повернувся, повернулася. */
function pastOf(inf: string, given?: [string, string]): [string, string, string] {
  const { base, refl } = reflexive(inf);
  let m: string, f: string;
  if (given) [m, f] = given;
  else {
    const stem = base.slice(0, -2);
    m = stem + "в" + (refl ? "ся" : "");
    f = stem + "ла" + (refl ? "ся" : "");
  }
  const pl = f.endsWith("лася") ? f.slice(0, -4) + "лися" : f.slice(0, -1) + "и";
  return [m, f, pl];
}

// ---------------------------------------------------------------- A2 (1–50)

const A2: Def[] = [
  {
    w: "брАти", en: "to take", a: "impf", sense: "take", p: "взЯти", c: ["беру", "береш", "бере", "беремо", "берете", "беруть"],
    use: "Imperfective: habits and repeated actions («завжди беру»). The thing you take is a direct object in the accusative: брати книжку, брати таксі. It also means 'to borrow': брати книжку в бібліотеці.",
    ex: ["Я завжди *беру* з собою парасольку.", "I always take an umbrella with me."],
  },
  {
    w: "взЯти", en: "to take (once/completely)", a: "pf", sense: "take", p: "брАти", c: ["візьму", "візьмеш", "візьме", "візьмемо", "візьмете", "візьмуть"],
    use: "Perfective: one specific action with a result. Its future changes the stem to «візьм-»: візьму, візьмеш, візьме.",
    ex: ["Ти *взяв* ключі від квартири?", "Did you take the keys to the flat?"],
  },
  {
    w: "вирІшувати", en: "to decide", a: "impf", sense: "decide", p: "вирІшити", c: "U",
    use: "Imperfective: the process of deciding, or deciding again and again. It also means 'to solve': вирішувати проблему, вирішувати задачу.",
    ex: ["Ми зараз *вирішуємо*, куди поїхати влітку.", "We're deciding right now where to go in the summer."],
  },
  {
    w: "вирІшити", en: "to make a decision", a: "pf", sense: "decide", p: "вирІшувати", c: ["вирішу", "вирішиш", "вирішить", "вирішимо", "вирішите", "вирішать"],
    use: "Perfective: the decision is made. Very often followed by an infinitive: вирішив залишитися, вирішила купити. Also 'to solve' once: вирішити проблему.",
    ex: ["Я *вирішив* залишитися вдома.", "I decided to stay at home."],
  },
  {
    w: "намагАтися", en: "to try", nu: "make an effort, keep trying", a: "impf", sense: "try", c: "A",
    use: "Means 'to make an effort'. Always followed by an infinitive: намагаюся зрозуміти. It has no everyday perfective — for one attempt, use спробувати.",
    ex: ["Я *намагаюся* говорити українською щодня.", "I try to speak Ukrainian every day."],
  },
  {
    w: "спрОбувати", en: "to try", nu: "have a go, try once; also 'to taste'", a: "pf", sense: "try", p: "прОбувати", c: "U",
    use: "Perfective of пробувати: to have a go at something once, or to taste food. With an infinitive it means 'to try to do' once: Я спробую подзвонити.",
    ex: ["Ти хочеш *спробувати* український борщ?", "Do you want to try Ukrainian borscht?"],
  },
  {
    w: "поЯснювати", en: "to explain", a: "impf", sense: "explain", p: "пояснИти", c: "U", dat: true,
    use: "Imperfective: explaining regularly or while it's happening. The person you explain to is in the dative: пояснювати студентам, пояснювати мені.",
    ex: ["Вчителька завжди *пояснює* граматику на прикладах.", "The teacher always explains grammar with examples."],
  },
  {
    w: "пояснИти", en: "to explain completely", a: "pf", sense: "explain", p: "поЯснювати", c: ["поясню", "поясниш", "пояснить", "пояснимо", "поясните", "пояснять"], dat: true,
    use: "Perfective: explain once, to the end. «Поясніть, будь ласка…» is a polite way to ask. The person is in the dative: поясни мені.",
    ex: ["Можеш *пояснити*, як дійти до вокзалу?", "Can you explain how to get to the station?"],
  },
  {
    w: "розмовлЯти", en: "to talk", nu: "talk, have conversations", a: "impf", sense: "talk", c: "A",
    use: "Talk with someone: з + instrumental (з другом). Speak a language: розмовляти українською — the language is in the instrumental, with no preposition.",
    ex: ["Ми часто *розмовляємо* по телефону.", "We often talk on the phone."],
  },
  {
    w: "поговорИти", en: "to have a conversation", nu: "have a talk, once", a: "pf", sense: "talk", p: "говорИти", c: ["поговорю", "поговориш", "поговорить", "поговоримо", "поговорите", "поговорять"],
    use: "Perfective of говорити: to have one talk, often a short or a serious one. Поговорити з кимось про щось.",
    ex: ["Нам треба *поговорити*.", "We need to talk."],
  },
  {
    w: "зустрічАтися", en: "to meet regularly", nu: "meet up with each other; also 'to date'", a: "impf", sense: "meet", p: "зустрІтися", c: "A",
    use: "Reflexive: people meet each other. With someone: з + instrumental (з друзями). It also means 'to date': Вони зустрічаються вже рік.",
    ex: ["Ми *зустрічаємося* з друзями щоп'ятниці.", "We meet up with friends every Friday."],
  },
  {
    w: "зустрІтися", en: "to meet", nu: "meet up, one time", a: "pf", sense: "meet", p: "зустрічАтися", c: ["зустрінуся", "зустрінешся", "зустрінеться", "зустрінемося", "зустрінетеся", "зустрінуться"],
    use: "Perfective: one specific meeting. Future: зустрінуся, зустрінешся, зустрінемося… «Давай зустрінемося» means 'let's meet'.",
    ex: ["Давай *зустрінемося* біля метро о шостій.", "Let's meet by the metro at six."],
  },
  {
    w: "повертАтися", en: "to return", a: "impf", sense: "return", p: "повернУтися", c: "A",
    use: "Imperfective: coming back regularly or on the way back. Where to: додому, на роботу; where from: з роботи (genitive).",
    ex: ["Я зазвичай *повертаюся* додому о сьомій.", "I usually get home at seven."],
  },
  {
    w: "повернУтися", en: "to come back", a: "pf", sense: "return", p: "повертАтися", c: ["повернуся", "повернешся", "повернеться", "повернемося", "повернетеся", "повернуться"],
    use: "Perfective: come back once. Without -ся, повернути means 'to turn' or 'to give back': поверни ліворуч, поверни книжку.",
    ex: ["Коли ти *повернешся* з відпустки?", "When will you come back from vacation?"],
  },
  {
    w: "використОвувати", en: "to use", a: "impf", sense: "use", p: "використАти", c: "U",
    use: "Takes a direct object (accusative): використовувати телефон. The perfective is використати: Я використав усі гроші — I used up all the money.",
    ex: ["Я *використовую* цей застосунок, щоб вчити слова.", "I use this app to learn words."],
  },
  {
    w: "перевІряти", en: "to check", a: "impf", sense: "check", p: "перевІрити", c: "A",
    use: "Imperfective: checking regularly or while it's happening. Direct object: перевіряти пошту, перевіряти документи.",
    ex: ["Він *перевіряє* пошту кожні п'ять хвилин.", "He checks his email every five minutes."],
  },
  {
    w: "перевІрити", en: "to check completely", a: "pf", sense: "check", p: "перевІряти", c: ["перевірю", "перевіриш", "перевірить", "перевіримо", "перевірите", "перевірять"],
    use: "Perfective: check once and finish. Its future is common in promises: Я перевірю — I'll check.",
    ex: ["Я *перевірю* розклад і напишу тобі.", "I'll check the schedule and text you."],
  },
  {
    w: "готувАтися", en: "to prepare", nu: "get yourself ready", a: "impf", sense: "prepare", p: "підготувАтися", c: "U",
    use: "Reflexive: you prepare yourself. For what: до + genitive (до іспиту, до свята). Without -ся, готувати means 'to prepare something' or 'to cook'.",
    ex: ["Ми *готуємося* до іспиту вже місяць.", "We've been preparing for the exam for a month now."],
  },
  {
    w: "підготувАти", en: "to prepare completely", nu: "get something ready", a: "pf", sense: "prepare", p: "готувАти", c: "U",
    use: "Perfective: prepare something so it's ready. Direct object: підготувати звіт, презентацію. To prepare yourself: підготуватися до…",
    ex: ["Я вже *підготувала* презентацію на завтра.", "I've already prepared the presentation for tomorrow."],
  },
  {
    w: "відвІдувати", en: "to visit", a: "impf", sense: "visit", p: "відвІдати", c: "U",
    use: "Imperfective: visiting regularly. The person or place is a direct object (accusative): відвідувати бабусю, відвідувати музеї. Also 'to attend': відвідувати заняття.",
    ex: ["Я *відвідую* бабусю кожної неділі.", "I visit my grandma every Sunday."],
  },
  {
    w: "відвІдати", en: "to visit once", a: "pf", sense: "visit", p: "відвІдувати", c: "A",
    use: "Perfective: one visit. In everyday speech Ukrainians also say «поїхати до…» or «сходити в…».",
    ex: ["Наступного року ми хочемо *відвідати* Львів.", "Next year we want to visit Lviv."],
  },
  {
    w: "пропонувАти", en: "to offer", a: "impf", sense: "offer", p: "запропонувАти", c: "U", dat: true,
    use: "Also 'to suggest'. Who you offer something to is in the dative: пропонувати комусь щось. «Пропоную піти в кіно» — 'I suggest going to the cinema'.",
    ex: ["Офіціант *пропонує* нам десерт.", "The waiter is offering us dessert."],
  },
  {
    w: "відповідАти", en: "to answer", a: "impf", sense: "answer", p: "відповІсти", c: "A", hint: "на", dat: true,
    use: "What you answer takes на + accusative: відповідати на питання, на лист. Who you answer is in the dative: відповідати мамі. The same verb also means 'to be responsible for' — see verb 100.",
    ex: ["Чому ти не *відповідаєш* на мої повідомлення?", "Why aren't you answering my messages?"],
  },
  {
    w: "відповІсти", en: "to answer once", a: "pf", sense: "answer", p: "відповідАти", c: ["відповім", "відповіси", "відповість", "відповімо", "відповісте", "відповідять"], past: ["відповів", "відповіла"], dat: true,
    use: "Perfective: give one answer. Its future is irregular, like «дати»: відповім, відповіси, відповість. Past: відповів, відповіла.",
    ex: ["Вона *відповіла* на всі питання правильно.", "She answered all the questions correctly."],
  },
  {
    w: "сподівАтися", en: "to hope", a: "impf", sense: "hope", c: "A",
    use: "Followed by «що» + a clause, or by an infinitive: сподіваюся встигнути. Hoping for something: сподіватися на + accusative (на допомогу). Imperfective only.",
    ex: ["Я *сподіваюся*, що завтра буде сонячно.", "I hope it'll be sunny tomorrow."],
  },
  {
    w: "боЯтися", en: "to be afraid", a: "impf", sense: "fear", c: ["боюся", "боїшся", "боїться", "боїмося", "боїтеся", "бояться"],
    use: "What you're afraid of goes in the genitive: боятися собак, боятися темряви. With an infinitive: боюся запізнитися. The present has «ї»: боїшся, боїться.",
    ex: ["Моя донька *боїться* собак.", "My daughter is afraid of dogs."],
  },
  {
    w: "вІрити", en: "to believe", a: "impf", sense: "believe", p: "повІрити", c: ["вірю", "віриш", "вірить", "віримо", "вірите", "вірять"],
    use: "Believe a person: dative (вірити тобі). Believe in something: в + accusative (вірити в себе).",
    ex: ["Я тобі *вірю*.", "I believe you."],
  },
  {
    w: "пам'ятАти", en: "to remember", a: "impf", sense: "remember", c: "A",
    use: "Imperfective only: to keep something in memory. Direct object: пам'ятати день, пам'ятати ім'я. To memorize something new, use запам'ятати. The apostrophe keeps «м» hard: [пам-йа-тати].",
    ex: ["Ти *пам'ятаєш*, де ми залишили машину?", "Do you remember where we left the car?"],
  },
  {
    w: "забувАти", en: "to forget", a: "impf", sense: "forget", p: "забУти", c: "A",
    use: "Imperfective: forgetting again and again. One time is забути: Я забув телефон удома. With an infinitive: не забувай пити воду.",
    ex: ["Я завжди *забуваю* його ім'я.", "I always forget his name."],
  },
  {
    w: "знахОдити", en: "to find", a: "impf", sense: "find", p: "знайтИ", c: ["знаходжу", "знаходиш", "знаходить", "знаходимо", "знаходите", "знаходять"],
    use: "Imperfective: finding regularly. One find with a result is знайти: Я знайшов ключі! Note the я-form: знаходжу (д → дж).",
    ex: ["Він завжди *знаходить* час для спорту.", "He always finds time for sport."],
  },
  {
    w: "вИбрати", en: "to choose", nu: "pick one — the choice is made", a: "pf", sense: "choose", p: "вибирАти", c: ["виберу", "вибереш", "вибере", "виберемо", "виберете", "виберуть"],
    use: "Perfective: the choice is made. Future: виберу, вибереш… The stress stays on ви-: ви́брати, ви́брала. Synonym: обрати.",
    ex: ["Я нарешті *вибрала* сукню на весілля.", "I finally chose a dress for the wedding."],
  },
  {
    w: "вибирАти", en: "to choose", nu: "be choosing, choose regularly", a: "impf", sense: "choose", p: "вИбрати", c: "A",
    use: "Imperfective: the process of choosing, or choosing regularly. Direct object: вибирати подарунок.",
    ex: ["Ми довго *вибирали* ресторан.", "We spent a long time choosing a restaurant."],
  },
  {
    w: "збирАти", en: "to collect", a: "impf", sense: "collect", p: "зібрАти", c: "A",
    use: "To collect or gather things: збирати марки, збирати гриби. Also 'to pack': збирати валізу.",
    ex: ["Мій брат *збирає* старі монети.", "My brother collects old coins."],
  },
  {
    w: "збирАтися", en: "to get ready", nu: "also: be going to, plan to", a: "impf", sense: "getready", p: "зібрАтися", c: "A",
    use: "Get ready to go: збиратися на роботу, в дорогу. With an infinitive it means 'to be going to': Я збираюся вчити польську. Also 'to gather' (people): Ми збираємося в суботу.",
    ex: ["Вона *збирається* на роботу за п'ятнадцять хвилин.", "She gets ready for work in fifteen minutes."],
  },
  {
    w: "принОсити", en: "to bring", a: "impf", sense: "bring", p: "принестИ", c: ["приношу", "приносиш", "приносить", "приносимо", "приносите", "приносять"], dat: true,
    use: "Bring by carrying, on foot. Bringing by car or train is привозити. To whom: dative (приносити нам). Я-form: приношу (с → ш).",
    ex: ["Сусідка часто *приносить* нам яблука зі свого саду.", "Our neighbour often brings us apples from her garden."],
  },
  {
    w: "принестИ", en: "to bring once", a: "pf", sense: "bring", p: "принОсити", c: ["принесу", "принесеш", "принесе", "принесемо", "принесете", "принесуть"], past: ["приніс", "принесла"], dat: true,
    use: "Perfective: bring once. Irregular past: приніс (he), принесла (she), принесли (they). In a café: «Принесіть, будь ласка, рахунок» — 'The bill, please'.",
    ex: ["Я *принесу* вино, а ти — сир.", "I'll bring the wine, and you bring the cheese."],
  },
  {
    w: "заплатИти", en: "to pay", a: "pf", sense: "pay", p: "платИти", c: ["заплачу", "заплатиш", "заплатить", "заплатимо", "заплатите", "заплатять"],
    use: "Perfective: pay once. For what: за + accusative (за квитки). How: карткою, готівкою (instrumental). Я-form: заплачу (т → ч).",
    ex: ["Скільки ти *заплатив* за квитки?", "How much did you pay for the tickets?"],
  },
  {
    w: "купувАти", en: "to buy", a: "impf", sense: "buy", p: "купИти", c: "U",
    use: "Imperfective: buying regularly. One purchase with a result is купити: Я купив новий телефон.",
    ex: ["Ми *купуємо* хліб у пекарні біля дому.", "We buy bread at the bakery near our house."],
  },
  {
    w: "розповідАти", en: "to tell", a: "impf", sense: "tell", p: "розповІсти", c: "A", dat: true,
    use: "To tell a story or say what happened — not 'tell someone to do something' (that's сказати). Розповідати комусь про щось: розповідати мамі про роботу.",
    ex: ["Дідусь часто *розповідає* смішні історії.", "Grandpa often tells funny stories."],
  },
  {
    w: "розповІсти", en: "to tell completely", a: "pf", sense: "tell", p: "розповідАти", c: ["розповім", "розповіси", "розповість", "розповімо", "розповісте", "розповідять"], past: ["розповів", "розповіла"], dat: true,
    use: "Perfective: tell the whole story once. Its future is irregular, like відповісти: розповім, розповіси, розповість. In speech, розказати (розкажи!) is a common synonym.",
    ex: ["Вона *розповіла* нам про свою подорож до Японії.", "She told us about her trip to Japan."],
  },
  {
    w: "продОвжувати", en: "to continue", a: "impf", sense: "continue", p: "продОвжити", c: "U",
    use: "Followed by an imperfective infinitive (an ongoing activity): продовжую працювати. Also with a noun: продовжувати навчання. The perfective продовжити also means 'to extend': продовжити візу.",
    ex: ["Я *продовжую* вивчати українську.", "I continue learning Ukrainian."],
  },
  {
    w: "починАтися", en: "to begin", a: "impf", sense: "begin", p: "почАтися", c: "A",
    use: "Reflexive: something begins by itself — a film, a lesson, the summer — so it's mostly used in the 3rd person. When a person starts doing something, use починати + an imperfective infinitive: Я починаю працювати о дев'ятій.",
    ex: ["Фільм *починається* о восьмій вечора.", "The film starts at eight in the evening."],
  },
  {
    w: "закІнчуватися", en: "to end", a: "impf", sense: "end", p: "закІнчитися", c: "U",
    use: "Reflexive: something ends by itself — a lesson, a film, time. Mostly 3rd person: закінчується, закінчуються. Also 'to run out': У мене закінчуються гроші — I'm running out of money.",
    ex: ["Урок *закінчується* о пів на третю.", "The lesson ends at half past two."],
  },
  {
    w: "рУхатися", en: "to move", a: "impf", sense: "move", c: "A",
    use: "To move (yourself or by itself): машина рухається, треба більше рухатися. It has no everyday perfective partner. Moving house is a different verb: переїжджати.",
    ex: ["Черга *рухається* дуже повільно.", "The queue is moving very slowly."],
  },
  {
    w: "зустрічАти", en: "to meet someone", nu: "meet someone who arrives; to welcome", a: "impf", sense: "meet", p: "зустрІти", c: "A",
    use: "Takes a direct object: meet someone, for example when they arrive — зустрічати гостей, зустрічати в аеропорту. Also 'to celebrate': зустрічати Новий рік. Compare зустрічатися з кимось — to meet up with each other.",
    ex: ["Я *зустрічаю* сестру на вокзалі о десятій.", "I'm meeting my sister at the station at ten."],
  },
  {
    w: "будувАти", en: "to build", a: "impf", sense: "build", p: "побудувАти", c: "U",
    use: "Direct object: будувати дім; будувати плани — to make plans. The 3rd person plural without «вони» is how you say something is being built: будують міст.",
    ex: ["Біля нашого дому *будують* нову школу.", "They're building a new school near our house."],
  },
  {
    w: "відкривАти", en: "to open", a: "impf", sense: "open", p: "відкрИти", c: "A",
    use: "Imperfective: opening regularly or while it's happening. One time: відкрити (Відкрий двері!). For shops: магазин відкривається о дев'ятій — with -ся.",
    ex: ["Я щоранку *відкриваю* вікно, щоб провітрити кімнату.", "Every morning I open the window to air the room."],
  },
  {
    w: "закривАти", en: "to close", a: "impf", sense: "close", p: "закрИти", c: "A",
    use: "Close something (direct object): закривати двері, вікно, очі. For shops: магазин закривається — with -ся. For doors, зачиняти is a common synonym.",
    ex: ["Охоронець *закриває* двері о дев'ятій вечора.", "The guard closes the doors at nine in the evening."],
  },
  {
    w: "розвивАтися", en: "to develop", nu: "grow, develop by itself", a: "impf", sense: "develop", p: "розвИнутися", c: "A",
    use: "Reflexive: something develops by itself — a city, a child, technology. To develop something (a skill, a business) is розвивати, without -ся (verb 64).",
    ex: ["Місто швидко *розвивається*.", "The city is developing fast."],
  },
  {
    w: "займАтися", en: "to engage in / be occupied with", a: "impf", sense: "engage", p: "зайнЯтися", c: "A",
    use: "Takes the instrumental: займатися спортом, музикою, бізнесом. «Чим ти займаєшся?» means 'What do you do?' — for work or in your free time.",
    ex: ["Чим ти *займаєшся* у вільний час?", "What do you do in your free time?"],
  },
];

// ---------------------------------------------------------------- B1 (51–100)

const B1: Def[] = [
  {
    w: "вважАти", en: "to consider / believe", a: "impf", sense: "consider", c: "A",
    use: "For opinions: вважати, що… — 'to think that'. Consider someone something: вважати когось (accusative) кимось (instrumental) — Я вважаю його другом. Imperfective only in this sense.",
    ex: ["Я *вважаю*, що це хороша ідея.", "I think this is a good idea."],
  },
  {
    w: "повідОмити", en: "to inform", a: "pf", sense: "inform", p: "повідомлЯти", c: ["повідомлю", "повідомиш", "повідомить", "повідомимо", "повідомите", "повідомлять"], dat: true,
    use: "Perfective: let someone know, once. Who: dative (повідомити вам); what: accusative, or про + accusative (повідомити про зміни). Я-form: повідомлю (м → мл).",
    ex: ["Ми *повідомимо* вам результати в понеділок.", "We'll let you know the results on Monday."],
  },
  {
    w: "повідомлЯти", en: "to notify", a: "impf", sense: "inform", p: "повідОмити", c: "A", dat: true,
    use: "Imperfective: notify regularly, or for news: у новинах повідомляють, що… — 'the news says that…'. Structure: повідомляти комусь (dative) щось or про щось.",
    ex: ["Сайт авіакомпанії *повідомляє* про затримку рейсу.", "The airline's website is reporting a flight delay."],
  },
  {
    w: "нагадАти", en: "to remind", a: "pf", sense: "remind", p: "нагАдувати", c: "A", dat: true,
    use: "Who you remind is in the dative: нагадати мені; about what: про + accusative (про зустріч). The imperfective is нагадувати: Ти нагадуєш мені брата — You remind me of my brother.",
    ex: ["Можеш *нагадати* мені про зустріч завтра вранці?", "Can you remind me about the meeting tomorrow morning?"],
  },
  {
    w: "налЕжати", en: "to belong", a: "impf", sense: "belong", c: ["належу", "належиш", "належить", "належимо", "належите", "належать"],
    use: "Belong to a person: dative (належить мені, батькові). Be a member of: до + genitive (належати до клубу). Imperfective only.",
    ex: ["Ця машина *належить* моєму батькові.", "This car belongs to my father."],
  },
  {
    w: "існувАти", en: "to exist", a: "impf", sense: "exist", c: "U",
    use: "Imperfective only. Ukrainian uses the present with «вже» for something that started in the past and is still true: існує вже сотні років — has existed for centuries.",
    ex: ["Ця традиція *існує* вже сотні років.", "This tradition has existed for hundreds of years."],
  },
  {
    w: "вимагАти", en: "to demand / require", a: "impf", sense: "demand", c: "A",
    use: "What is demanded is usually in the genitive (вимагати уваги, терпіння); from whom: від + genitive (вимагати від дітей). Imperfective in everyday use.",
    ex: ["Ця робота *вимагає* багато терпіння.", "This job requires a lot of patience."],
  },
  {
    w: "дозвОлити", en: "to allow", a: "pf", sense: "allow", p: "дозволЯти", c: ["дозволю", "дозволиш", "дозволить", "дозволимо", "дозволите", "дозволять"], dat: true,
    use: "Who is allowed: dative (дозволити мені); what: an infinitive or a noun. «Дозвольте…» is a polite 'Allow me… / Excuse me…'. Imperfective: дозволяти.",
    ex: ["Батьки *дозволили* мені поїхати на концерт.", "My parents allowed me to go to the concert."],
  },
  {
    w: "заборонЯти", en: "to forbid", a: "impf", sense: "forbid", p: "заборонИти", c: "A", dat: true,
    use: "Same structure as дозволяти: who → dative, what → infinitive or noun. «Тут заборонено палити» — 'Smoking is forbidden here' — is a common sign.",
    ex: ["Лікар *забороняє* мені їсти солодке.", "The doctor won't let me eat sweets."],
  },
  {
    w: "досягАти", en: "to achieve", a: "impf", sense: "achieve", p: "досягнУти", c: "A",
    use: "What you achieve is in the genitive: досягати мети, успіху, результатів. Imperfective: achieving step by step, or again and again.",
    ex: ["Вона завжди *досягає* своєї мети.", "She always achieves her goal."],
  },
  {
    w: "досягнУти", en: "to achieve successfully", a: "pf", sense: "achieve", p: "досягАти", c: ["досягну", "досягнеш", "досягне", "досягнемо", "досягнете", "досягнуть"],
    use: "Perfective; досягти is the same verb (past: досяг, досягла). The object is in the genitive: досягнути успіху, згоди.",
    ex: ["Наша команда *досягнула* чудових результатів.", "Our team achieved excellent results."],
  },
  {
    w: "ствОрювати", en: "to create", a: "impf", sense: "create", p: "створИти", c: "U",
    use: "Direct object (accusative): створювати сайт, створювати проблеми — to cause problems.",
    ex: ["Ця компанія *створює* мобільні ігри.", "This company makes mobile games."],
  },
  {
    w: "створИти", en: "to create completely", a: "pf", sense: "create", p: "ствОрювати", c: ["створю", "створиш", "створить", "створимо", "створите", "створять"],
    use: "Perfective: create once, with a result. «За» + a time (за дві хвилини) says how long it took to finish — a typical perfective clue.",
    ex: ["Я *створила* акаунт за дві хвилини.", "I created an account in two minutes."],
  },
  {
    w: "розвивАти", en: "to develop", nu: "develop something", a: "impf", sense: "develop", p: "розвИнути", c: "A",
    use: "Develop something (accusative): розвивати навички, бізнес, пам'ять. Compare розвиватися (verb 49) — to develop by itself.",
    ex: ["Шахи *розвивають* логічне мислення.", "Chess develops logical thinking."],
  },
  {
    w: "покрАщувати", en: "to improve", a: "impf", sense: "improve", p: "покрАщити", c: "U",
    use: "Improve something (accusative). Getting better by itself: покращуватися (Погода покращується).",
    ex: ["Щоденна практика *покращує* вимову.", "Daily practice improves pronunciation."],
  },
  {
    w: "покрАщити", en: "to improve completely", a: "pf", sense: "improve", p: "покрАщувати", c: ["покращу", "покращиш", "покращить", "покращимо", "покращите", "покращать"],
    use: "Perfective: a finished improvement with a result. Future: покращу, покращиш…",
    ex: ["За рік я *покращив* свою українську.", "In a year I improved my Ukrainian."],
  },
  {
    w: "впливАти", en: "to influence", a: "impf", sense: "influence", p: "вплинУти", c: "A",
    use: "Always with на + accusative: впливати на настрій, на рішення. The noun is вплив — influence.",
    ex: ["Погода сильно *впливає* на мій настрій.", "The weather really affects my mood."],
  },
  {
    w: "порІвнювати", en: "to compare", a: "impf", sense: "compare", p: "порівнЯти", c: "U",
    use: "Compare something (accusative) with something: з + instrumental. Imperfective: regularly, or while it's happening.",
    ex: ["Я завжди *порівнюю* ціни в різних магазинах.", "I always compare prices in different shops."],
  },
  {
    w: "порівнЯти", en: "to compare once", a: "pf", sense: "compare", p: "порІвнювати", c: "A",
    use: "Perfective: one comparison with a conclusion. «Давай порівняємо» — 'let's compare'. «Порівняно з…» — 'compared with…'.",
    ex: ["Давай *порівняємо* ці два телефони.", "Let's compare these two phones."],
  },
  {
    w: "уявлЯти", en: "to imagine", a: "impf", sense: "imagine", p: "уявИти", c: "A",
    use: "«Не уявляю…» — 'I can't imagine…' (after a negative, the object often goes into the genitive: свого життя). «Уявляєш?» — 'Can you imagine?'",
    ex: ["Я не *уявляю* свого життя без музики.", "I can't imagine my life without music."],
  },
  {
    w: "уявИти", en: "to imagine a specific situation", a: "pf", sense: "imagine", p: "уявлЯти", c: ["уявлю", "уявиш", "уявить", "уявимо", "уявите", "уявлять"],
    use: "Perfective: picture one specific situation. «Уяви собі!» — 'Just imagine!' Я-form: уявлю (в → вл).",
    ex: ["Важко *уявити*, як тут було сто років тому.", "It's hard to imagine what it was like here a hundred years ago."],
  },
  {
    w: "вислОвлювати", en: "to express", a: "impf", sense: "express", p: "вИсловити", c: "U",
    use: "Express thoughts or feelings (accusative): висловлювати думку, вдячність, співчуття.",
    ex: ["На зборах кожен *висловлює* свою думку.", "At the meeting everyone gives their opinion."],
  },
  {
    w: "вИсловити", en: "to express a thought", a: "pf", sense: "express", p: "вислОвлювати", c: ["висловлю", "висловиш", "висловить", "висловимо", "висловите", "висловлять"],
    use: "Perfective: say it once, clearly. The stress stays on ви-: ви́словив, ви́словила.",
    ex: ["Він чітко *висловив* свою позицію.", "He stated his position clearly."],
  },
  {
    w: "припускАти", en: "to assume", a: "impf", sense: "assume", p: "припустИти", c: "A",
    use: "Followed by «що» + a clause. «Припустимо, що…» — 'Let's suppose that…' (from the perfective припустити).",
    ex: ["Я *припускаю*, що він просто забув.", "I assume he just forgot."],
  },
  {
    w: "довОдити", en: "to prove", a: "impf", sense: "prove", p: "довестИ", c: ["доводжу", "доводиш", "доводить", "доводимо", "доводите", "доводять"],
    use: "Prove that: доводити, що… Prove something to someone: доводити щось комусь. Perfective: довести (Я тобі доведу!). Я-form: доводжу (д → дж).",
    ex: ["Ці дані *доводять*, що план працює.", "This data proves that the plan works."],
  },
  {
    w: "погОджуватися", en: "to agree", a: "impf", sense: "agree", p: "погОдитися", c: "U",
    use: "Agree with a person: з + instrumental (з тобою). Agree to something: на + accusative (погоджуватися на умови). In speech you'll also hear погоджуюсь.",
    ex: ["Я повністю *погоджуюся* з тобою.", "I completely agree with you."],
  },
  {
    w: "відмовлЯтися", en: "to refuse", a: "impf", sense: "refuse", p: "відмОвитися", c: "A",
    use: "Refuse or give up something: від + genitive (відмовлятися від допомоги, від цукру). Refuse to do something: + infinitive (відмовляється говорити).",
    ex: ["Він ніколи не *відмовляється* від допомоги.", "He never refuses help."],
  },
  {
    w: "заперЕчувати", en: "to deny / object", a: "impf", sense: "deny", p: "заперЕчити", c: "U",
    use: "Deny a fact: заперечувати щось, or заперечувати, що… Object to something: проти + genitive. «Я не заперечую» — 'I don't mind / I have no objection'.",
    ex: ["Він *заперечує*, що розбив вазу.", "He denies that he broke the vase."],
  },
  {
    w: "перекОнувати", en: "to convince", nu: "try to convince", a: "impf", sense: "convince", p: "перекОнати", c: "U",
    use: "Imperfective: trying to convince — the result isn't guaranteed. Convince someone (accusative) + an infinitive, or у + locative: переконувати когось у чомусь.",
    ex: ["Я довго *переконувала* чоловіка купити собаку.", "I spent a long time trying to convince my husband to get a dog."],
  },
  {
    w: "перекОнати", en: "to convince successfully", a: "pf", sense: "convince", p: "перекОнувати", c: "A",
    use: "Perfective: the person is convinced. Compare: переконувала (tried) and переконала (succeeded). The adjective переконаний means 'convinced, sure'.",
    ex: ["Зрештою він *переконав* нас поїхати разом.", "In the end he convinced us to go together."],
  },
  {
    w: "підтрИмувати", en: "to support", a: "impf", sense: "support", p: "підтрИмати", c: "U",
    use: "Direct object (accusative): підтримувати друга, ідею, команду. Also 'to keep up': підтримувати форму, підтримувати зв'язок.",
    ex: ["Друзі завжди *підтримують* мене.", "My friends always support me."],
  },
  {
    w: "допомагАти", en: "to help", a: "impf", sense: "help", p: "допомогтИ", c: "A", dat: true,
    use: "The person you help is in the dative, not the accusative: допомагати мамі, допомагати тобі. With what: з + instrumental. Perfective: допомогти (Я можу допомогти).",
    ex: ["Я часто *допомагаю* сусідці з покупками.", "I often help my neighbour with her shopping."],
  },
  {
    w: "уникАти", en: "to avoid", a: "impf", sense: "avoid", p: "унИкнути", c: "A",
    use: "What you avoid is in the genitive: уникати кави, конфліктів, людей.",
    ex: ["Я *уникаю* кави після обіду.", "I avoid coffee after lunch."],
  },
  {
    w: "залЕжати", en: "to depend", a: "impf", sense: "depend", c: ["залежу", "залежиш", "залежить", "залежимо", "залежите", "залежать"],
    use: "Always від + genitive: залежати від погоди, від тебе. «Це залежить» — 'It depends'. Imperfective only.",
    ex: ["Усе *залежить* від погоди.", "It all depends on the weather."],
  },
  {
    w: "передбачАти", en: "to predict / foresee", a: "impf", sense: "predict", p: "передбАчити", c: "A",
    use: "Predict (accusative, or що + a clause). In documents it also means 'to provide for': договір передбачає… — 'the contract provides for…'.",
    ex: ["Синоптики *передбачають* сніг на вихідних.", "Forecasters are predicting snow at the weekend."],
  },
  {
    w: "планувАти", en: "to plan", a: "impf", sense: "plan", p: "запланувАти", c: "U",
    use: "Followed by an infinitive (планую поїхати) or a noun (планувати відпустку). Perfective: запланувати — to put it in the plan: Я вже запланував зустріч.",
    ex: ["Я *планую* подорожувати Європою.", "I'm planning to travel around Europe."],
  },
  {
    w: "організувАти", en: "to organize", a: "bi", sense: "organize", p: "організОвувати", c: "U",
    use: "Biaspectual: the same verb works as perfective and imperfective, and context decides. For clearly ongoing or repeated actions Ukrainians also use організовувати.",
    ex: ["Ми *організували* вечірку-сюрприз для мами.", "We organized a surprise party for Mum."],
  },
  {
    w: "забезпЕчувати", en: "to provide / ensure", a: "impf", sense: "provide", p: "забезпЕчити", c: "U",
    use: "Provide someone (accusative) with something (instrumental): забезпечувати когось чимось. Ensure: забезпечувати безпеку, якість.",
    ex: ["Компанія *забезпечує* працівників ноутбуками.", "The company provides employees with laptops."],
  },
  {
    w: "дослІджувати", en: "to research / investigate", a: "impf", sense: "research", p: "дослІдити", c: "U",
    use: "Direct object (accusative): досліджувати ринок, проблему. The noun is дослідження — research, a study.",
    ex: ["Учені *досліджують*, як сон впливає на пам'ять.", "Scientists are researching how sleep affects memory."],
  },
  {
    w: "аналізувАти", en: "to analyze", a: "impf", sense: "analyze", p: "проаналізувАти", c: "U",
    use: "Direct object (accusative): аналізувати дані, партію. Perfective: проаналізувати — once, to the end.",
    ex: ["Після кожної партії я *аналізую* свої помилки.", "After every game I analyze my mistakes."],
  },
  {
    w: "обговОрювати", en: "to discuss", a: "impf", sense: "discuss", p: "обговорИти", c: "U",
    use: "Takes a direct object — no preposition: обговорювати план, not «про план». Compare говорити про щось — to talk about something.",
    ex: ["Ми *обговорюємо* план на наступний тиждень.", "We're discussing the plan for next week."],
  },
  {
    w: "пристосОвуватися", en: "to adapt", a: "impf", sense: "adapt", p: "пристосувАтися", c: "U",
    use: "To what: до + genitive (до нової школи, до клімату). Perfective: пристосуватися.",
    ex: ["Діти швидко *пристосовуються* до нової школи.", "Children adapt quickly to a new school."],
  },
  {
    w: "впОратися", en: "to cope / manage", a: "pf", sense: "cope", c: "A",
    use: "Perfective: manage to deal with something — впоратися з + instrumental (з роботою, зі стресом). «Я впораюся» — 'I'll manage'. Also spelled упоратися. Its imperfective (впоруватися) is rare.",
    ex: ["Не хвилюйся, я *впораюся*.", "Don't worry, I'll manage."],
  },
  {
    w: "переживАти", en: "to worry / experience", a: "impf", sense: "worry", p: "пережИти", c: "A",
    use: "Worry about someone: за + accusative (за тебе). With a direct object it means 'to go through': переживати важкий час. The perfective пережити means 'to survive, live through'.",
    ex: ["Мама завжди *переживає*, коли я їду вночі.", "Mum always worries when I drive at night."],
  },
  {
    w: "усвідОмлювати", en: "to realize", nu: "be aware of", a: "impf", sense: "realize", p: "усвідОмити", c: "U",
    use: "Be aware of, understand fully (accusative, or що + a clause). Imperfective: an ongoing state of awareness.",
    ex: ["Ти *усвідомлюєш*, наскільки це важливо?", "Do you realize how important this is?"],
  },
  {
    w: "усвідОмити", en: "to realize fully", nu: "the moment it clicks", a: "pf", sense: "realize", p: "усвідОмлювати", c: ["усвідомлю", "усвідомиш", "усвідомить", "усвідомимо", "усвідомите", "усвідомлять"],
    use: "Perfective: the moment you understand. Often with «що» + a clause. Я-form: усвідомлю (м → мл).",
    ex: ["Тільки вдома я *усвідомила*, що загубила гаманець.", "Only when I got home did I realize I'd lost my wallet."],
  },
  {
    w: "дотрИмуватися", en: "to follow / adhere to", a: "impf", sense: "follow", p: "дотрИматися", c: "U",
    use: "Takes the genitive: дотримуватися правил, плану, слова (to keep your word). Perfective: дотриматися (слова, обіцянки).",
    ex: ["Усі учасники повинні *дотримуватися* правил.", "All participants must follow the rules."],
  },
  {
    w: "здійснЮвати", en: "to carry out", a: "impf", sense: "carryout", p: "здійснИти", c: "U",
    use: "Formal: здійснювати доставку, платежі, контроль. The perfective здійснити is common with dreams: здійснити мрію — to make a dream come true.",
    ex: ["Компанія *здійснює* доставку по всій Україні.", "The company delivers all over Ukraine."],
  },
  {
    w: "сприЯти", en: "to contribute to / facilitate", a: "impf", sense: "contribute", p: "посприЯти", c: "A",
    use: "Takes the dative, with no preposition: сприяти розвитку, здоров'ю. Formal; in everyday speech people often say допомагати.",
    ex: ["Регулярні тренування *сприяють* міцному здоров'ю.", "Regular exercise contributes to good health."],
  },
  {
    w: "відповідАти", en: "to be responsible for / correspond to", a: "impf", sense: "responsible", c: "A", hint: "за",
    use: "Same verb as 'to answer', different structure. Be responsible for: за + accusative (відповідати за безпеку). Correspond to, match: + dative (розмір не відповідає опису — the size doesn't match the description). Imperfective only in these senses.",
    ex: ["Хто *відповідає* за безпеку на заході?", "Who is responsible for security at the event?"],
  },
];

// ---------------------------------------------------------------- build

function slotOf(form: string, inf: string, pres: string[], past: string[]): Slot | null {
  const f = form.toLowerCase();
  if (f === inf) return "inf";
  const i = pres.indexOf(f);
  if (i >= 0) return PERSON_SLOTS[i];
  const j = past.indexOf(f);
  if (j >= 0) return (["pm", "pf", "pp"] as const)[j];
  return null;
}

function build(defs: Def[], level: VerbLevel, from: number): Verb[] {
  return defs.map((d, k) => {
    const inf = d.w.toLowerCase();
    const pres = d.c === "A" ? conjA(inf) : d.c === "U" ? conjU(inf) : d.c;
    const past = pastOf(inf, d.past);
    const m = d.ex[0].match(/\*([^*]+)\*/);
    const form = m ? m[1] : "";
    const slot = slotOf(form, inf, pres, past) ?? "inf";
    return {
      n: from + k,
      level,
      inf,
      st: stressed(d.w),
      en: d.en,
      nuance: d.nu,
      sense: d.sense,
      aspect: d.a,
      partner: d.p ? stressed(d.p) : undefined,
      use: d.use,
      hint: d.hint,
      dat: d.dat,
      ex: { uk: d.ex[0].replace(/\*/g, ""), en: d.ex[1], form, slot },
      pres,
      past,
    };
  });
}

export const VERBS: Verb[] = [...build(A2, "A2", 1), ...build(B1, "B1", 51)];

// Aspect partners that are also in the list (відповісти ↔ відповідати "to answer", not "be responsible").
for (const v of VERBS) {
  if (!v.partner) continue;
  const p = v.partner.replace(/́/g, "");
  v.partnerN = VERBS.find((x) => x.inf === p && x.sense === v.sense && x.n !== v.n)?.n;
}

export const verb = (n: number) => VERBS[n - 1];

/** Whether the form in a slot is present tense or simple future depends on the aspect. */
export function slotLabel(v: Verb, slot: Slot): string {
  const tense = v.aspect === "pf" ? "future" : v.aspect === "bi" ? "present / future" : "present";
  switch (slot) {
    case "inf": return "infinitive";
    case "1s": return `${tense} · я`;
    case "2s": return `${tense} · ти`;
    case "3s": return `${tense} · він / вона`;
    case "1p": return `${tense} · ми`;
    case "2p": return `${tense} · ви`;
    case "3p": return `${tense} · вони`;
    case "pm": return "past · masculine (він, or я/ти said by a man)";
    case "pf": return "past · feminine (вона, or я/ти said by a woman)";
    case "pp": return "past · plural (ми, ви, вони)";
  }
}

export function formOf(v: Verb, slot: Slot): string {
  if (slot === "inf") return v.inf;
  const i = PERSON_SLOTS.indexOf(slot as (typeof PERSON_SLOTS)[number]);
  if (i >= 0) return v.pres[i];
  return v.past[{ pm: 0, pf: 1, pp: 2 }[slot as "pm" | "pf" | "pp"]];
}

export const ASPECT_LABEL: Record<Aspect, string> = { impf: "Imperfective", pf: "Perfective", bi: "Both aspects" };
export const ASPECT_SHORT: Record<Aspect, string> = { impf: "impf.", pf: "pf.", bi: "impf. + pf." };
