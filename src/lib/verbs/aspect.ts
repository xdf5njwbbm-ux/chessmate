// Perfective vs imperfective: the rules, the related pairs from the 100 verbs, and a contrast
// sentence for each side of every pair. In each sentence the verb is wrapped in *asterisks*;
// `alt` is the same form of the other verb in the pair, which is wrong in that sentence, and
// `why` names the clue that decides it.

export type AspectItem = { uk: string; en: string; alt: string; why: string };
export type AspectPair = {
  id: number;
  /** imperfective verb number */
  impf: number;
  /** perfective verb number */
  pf: number;
  /** "pair" — a true aspect pair; "related" — same idea, different verbs (намагатися / спробувати) */
  kind: "pair" | "related";
  note: string;
  /** [the imperfective is right, the perfective is right] */
  items: [AspectItem, AspectItem];
};

export const ASPECT_RULES: { title: string; body: string; impf: { uk: string; en: string }; pf: { uk: string; en: string } }[] = [
  {
    title: "Process or result",
    body: "The imperfective shows an action in progress or how long it went on. The perfective shows it was finished and got a result.",
    impf: { uk: "Я довго вирішувала, що робити.", en: "I spent a long time deciding what to do." },
    pf: { uk: "Я вирішила залишитися.", en: "I decided to stay." },
  },
  {
    title: "Again and again, or once",
    body: "Habits and repeated actions take the imperfective: щодня, часто, зазвичай, кожного тижня. One specific time takes the perfective.",
    impf: { uk: "Я щодня перевіряю пошту.", en: "I check my email every day." },
    pf: { uk: "Я перевірю пошту ввечері.", en: "I'll check my email this evening." },
  },
  {
    title: "Perfectives have no present tense",
    body: "Conjugate a perfective verb and you get the future: вирішу = I will decide. For 'right now', you need the imperfective: вирішую = I'm deciding.",
    impf: { uk: "Зараз я пояснюю правило.", en: "Right now I'm explaining the rule." },
    pf: { uk: "Зараз я поясню правило.", en: "I'll explain the rule now." },
  },
  {
    title: "Two ways to talk about the future",
    body: "Imperfective future: буду + infinitive (буду готуватися), meaning you'll be doing it. Perfective future: the simple form (підготую), meaning you'll get it done.",
    impf: { uk: "Завтра я буду готуватися до іспиту.", en: "Tomorrow I'll be preparing for the exam." },
    pf: { uk: "Завтра я підготую всі документи.", en: "Tomorrow I'll get all the documents ready." },
  },
  {
    title: "Start, continue, finish → imperfective",
    body: "After починати, продовжувати, закінчувати and перестати, the infinitive is always imperfective.",
    impf: { uk: "Я продовжую вивчати українську.", en: "I'm continuing to learn Ukrainian." },
    pf: { uk: "Я хочу вивчити сто дієслів.", en: "I want to learn a hundred verbs (and know them)." },
  },
  {
    title: "Clues for the perfective",
    body: "«За» + a length of time (за годину — in an hour), нарешті (finally), раптом (suddenly), and a chain of finished actions (took the keys and left) all point to the perfective.",
    impf: { uk: "Він пояснював правило пів години.", en: "He was explaining the rule for half an hour." },
    pf: { uk: "Він пояснив правило за дві хвилини.", en: "He explained the rule in two minutes." },
  },
];

export const ASPECT_PAIRS: AspectPair[] = [
  {
    id: 1, impf: 1, pf: 2, kind: "pair",
    note: "Completely different stems, but a true pair: брати for habits, взяти for one time. Future of взяти: візьму, візьмеш.",
    items: [
      { uk: "Я щоранку *беру* каву з собою на роботу.", en: "Every morning I take coffee with me to work.", alt: "візьму", why: "«Щоранку» (every morning) is a repeated action, so the imperfective. «Візьму» would mean one time, in the future." },
      { uk: "Я *взяв* ключі й вийшов з дому.", en: "I took the keys and left the house.", alt: "брав", why: "Two finished actions one after another (took → left), so the perfective." },
    ],
  },
  {
    id: 2, impf: 3, pf: 4, kind: "pair",
    note: "-увати is imperfective, -ити is perfective: a very common pattern.",
    items: [
      { uk: "Ми довго *вирішували*, куди поїхати.", en: "We spent a long time deciding where to go.", alt: "вирішили", why: "«Довго» (for a long time) describes the process, not the result, so the imperfective." },
      { uk: "Нарешті ми *вирішили* поїхати в Одесу.", en: "Finally we decided to go to Odesa.", alt: "вирішували", why: "«Нарешті» (finally) points to the result: the decision is made, so the perfective." },
    ],
  },
  {
    id: 3, impf: 7, pf: 8, kind: "pair",
    note: "The perfective пояснити drops the -юва- part.",
    items: [
      { uk: "Він *пояснював* правило пів години, але я так і не зрозумів.", en: "He spent half an hour explaining the rule, but I still didn't get it.", alt: "пояснив", why: "A length of time (пів години) and no result, so the imperfective." },
      { uk: "Вона *пояснила* правило за дві хвилини, і все стало зрозуміло.", en: "She explained the rule in two minutes, and it all became clear.", alt: "пояснювала", why: "«За дві хвилини» says how long it took to finish, so the perfective." },
    ],
  },
  {
    id: 4, impf: 11, pf: 12, kind: "pair",
    note: "-ча- in the imperfective, -ти- in the perfective. Future of зустрітися: зустрінуся, зустрінемося.",
    items: [
      { uk: "Ми *зустрічаємося* щосуботи в кафе.", en: "We meet at the café every Saturday.", alt: "зустрінемося", why: "«Щосуботи» (every Saturday) is a routine, so the imperfective." },
      { uk: "Давай *зустрінемося* завтра о шостій.", en: "Let's meet tomorrow at six.", alt: "зустрічаємося", why: "One specific meeting tomorrow, so the perfective. «Давай» + a perfective future = 'let's do it (once)'." },
    ],
  },
  {
    id: 5, impf: 13, pf: 14, kind: "pair",
    note: "-та- marks the imperfective; -ну- marks a single, completed action.",
    items: [
      { uk: "Тато зазвичай *повертається* з роботи о шостій.", en: "Dad usually gets back from work at six.", alt: "повернеться", why: "«Зазвичай» (usually) is a routine, so the imperfective." },
      { uk: "Учора я *повернулася* додому пізно й одразу лягла спати.", en: "Yesterday I got home late and went straight to bed.", alt: "поверталася", why: "One finished event followed by the next one (got home → went to bed), so the perfective." },
    ],
  },
  {
    id: 6, impf: 16, pf: 17, kind: "pair",
    note: "-яти (imperfective) → -ити (perfective), like many pairs.",
    items: [
      { uk: "Він *перевіряє* телефон кожні п'ять хвилин.", en: "He checks his phone every five minutes.", alt: "перевірить", why: "«Кожні п'ять хвилин» means again and again, so the imperfective." },
      { uk: "Я *перевірила* всі документи за годину.", en: "I checked all the documents in an hour.", alt: "перевіряла", why: "«За годину» (in an hour) says the job got finished, so the perfective." },
    ],
  },
  {
    id: 7, impf: 20, pf: 21, kind: "pair",
    note: "Add -ува- and you get the imperfective: відвідати → відвідувати.",
    items: [
      { uk: "Влітку ми часто *відвідуємо* бабусю в селі.", en: "In summer we often visit Grandma in the village.", alt: "відвідаємо", why: "«Часто» (often) means repeated visits, so the imperfective." },
      { uk: "Минулого року ми нарешті *відвідали* Карпати.", en: "Last year we finally visited the Carpathians.", alt: "відвідували", why: "«Нарешті» (finally) + one trip that happened, so the perfective." },
    ],
  },
  {
    id: 8, impf: 23, pf: 24, kind: "pair",
    note: "відповісти has an irregular future: відповім, відповіси, відповість.",
    items: [
      { uk: "Він *відповідав* на листи цілий вечір.", en: "He was answering emails all evening.", alt: "відповів", why: "«Цілий вечір» (all evening) is a duration, so the imperfective." },
      { uk: "Вона *відповіла* на лист за хвилину.", en: "She replied to the email in a minute.", alt: "відповідала", why: "«За хвилину» says how quickly it was done, so the perfective." },
    ],
  },
  {
    id: 9, impf: 32, pf: 31, kind: "pair",
    note: "In the perfective the stress moves to ви-: ви́брати. The imperfective keeps it at the end: вибира́ти.",
    items: [
      { uk: "Ми *вибирали* подарунок для мами цілу годину.", en: "We spent a whole hour choosing a present for Mum.", alt: "вибрали", why: "«Цілу годину» (a whole hour) is the process, so the imperfective." },
      { uk: "Зрештою ми *вибрали* шарф.", en: "In the end we chose a scarf.", alt: "вибирали", why: "«Зрештою» (in the end) gives the result, so the perfective." },
    ],
  },
  {
    id: 10, impf: 35, pf: 36, kind: "pair",
    note: "приносити → принести, with an irregular past: приніс, принесла.",
    items: [
      { uk: "Листоноша *приносить* газети щоранку.", en: "The postman brings the newspapers every morning.", alt: "принесе", why: "«Щоранку» (every morning) is a routine, so the imperfective." },
      { uk: "Офіціант *приніс* рахунок, і ми заплатили.", en: "The waiter brought the bill, and we paid.", alt: "приносив", why: "A finished action and then the next one (brought → paid), so the perfective." },
    ],
  },
  {
    id: 11, impf: 39, pf: 40, kind: "pair",
    note: "розповісти has the same irregular future as відповісти: розповім, розповіси.",
    items: [
      { uk: "Дідусь *розповідав* нам казки щовечора.", en: "Grandpa told us fairy tales every evening.", alt: "розповів", why: "«Щовечора» (every evening) is a habit in the past, so the imperfective." },
      { uk: "Вона *розповіла* мені все за п'ять хвилин.", en: "She told me everything in five minutes.", alt: "розповідала", why: "«За п'ять хвилин» says it was finished, so the perfective." },
    ],
  },
  {
    id: 12, impf: 53, pf: 52, kind: "pair",
    note: "-ля- in the imperfective; the perfective повідомити has я повідомлю.",
    items: [
      { uk: "Банк *повідомляє* про кожну оплату через SMS.", en: "The bank texts about every payment.", alt: "повідомить", why: "«Про кожну оплату» (about every payment) means again and again, so the imperfective." },
      { uk: "Нам щойно *повідомили*, що рейс скасовано.", en: "We've just been told that the flight is cancelled.", alt: "повідомляли", why: "«Щойно» (just now) and one piece of news, delivered, so the perfective." },
    ],
  },
  {
    id: 13, impf: 60, pf: 61, kind: "pair",
    note: "Both take the genitive: досягати мети, досягнути успіху.",
    items: [
      { uk: "Щороку команда *досягає* нових результатів.", en: "Every year the team achieves new results.", alt: "досягне", why: "«Щороку» (every year) is repeated, so the imperfective." },
      { uk: "За три роки вона *досягнула* великого успіху.", en: "In three years she achieved great success.", alt: "досягала", why: "«За три роки» says how long it took to get there, so the perfective." },
    ],
  },
  {
    id: 14, impf: 62, pf: 63, kind: "pair",
    note: "-юва- marks the imperfective: створювати → створити.",
    items: [
      { uk: "Цей дизайнер *створює* костюми для театру вже десять років.", en: "This designer has been making costumes for the theatre for ten years.", alt: "створить", why: "Something that's been going on for years (вже десять років) is in the present imperfective." },
      { uk: "Я *створила* сайт за один вечір.", en: "I made a website in one evening.", alt: "створювала", why: "«За один вечір» says it was finished, so the perfective." },
    ],
  },
  {
    id: 15, impf: 65, pf: 66, kind: "pair",
    note: "-ува- marks the imperfective: покращувати → покращити.",
    items: [
      { uk: "Кожного тижня ми трохи *покращуємо* застосунок.", en: "Every week we improve the app a little.", alt: "покращимо", why: "«Кожного тижня» (every week) is repeated, so the imperfective." },
      { uk: "За місяць я *покращив* свій час на п'ять секунд.", en: "In a month I cut my time by five seconds.", alt: "покращував", why: "«За місяць» + a result (five seconds better), so the perfective." },
    ],
  },
  {
    id: 16, impf: 68, pf: 69, kind: "pair",
    note: "-юва- → -я-: порівнювати → порівняти.",
    items: [
      { uk: "Перед кожною покупкою я *порівнюю* ціни.", en: "Before every purchase I compare prices.", alt: "порівняю", why: "«Перед кожною покупкою» (before every purchase) is a habit, so the imperfective." },
      { uk: "Ми *порівняли* два варіанти й вибрали дешевший.", en: "We compared the two options and chose the cheaper one.", alt: "порівнювали", why: "Finished, then the next step (compared → chose), so the perfective." },
    ],
  },
  {
    id: 17, impf: 70, pf: 71, kind: "pair",
    note: "-ля- in the imperfective, -ви- in the perfective; я уявлю.",
    items: [
      { uk: "У дитинстві я часто *уявляв* себе космонавтом.", en: "As a child I often imagined myself as an astronaut.", alt: "уявив", why: "«Часто» (often), so the imperfective." },
      { uk: "Я на секунду *уявив*, що виграв у лотерею.", en: "For a second I imagined I'd won the lottery.", alt: "уявляв", why: "«На секунду» (for a second): one short, complete moment, so the perfective." },
    ],
  },
  {
    id: 18, impf: 72, pf: 73, kind: "pair",
    note: "Stress: висло́влювати, but ви́словити.",
    items: [
      { uk: "На кожних зборах вона *висловлює* свою думку.", en: "At every meeting she gives her opinion.", alt: "висловить", why: "«На кожних зборах» (at every meeting) is repeated, so the imperfective." },
      { uk: "Він *висловив* свою думку й замовк.", en: "He said what he thought and fell silent.", alt: "висловлював", why: "Finished, then the next action (said → fell silent), so the perfective." },
    ],
  },
  {
    id: 19, impf: 79, pf: 80, kind: "pair",
    note: "The clearest pair for 'try' vs 'succeed': переконувала = tried to convince, переконала = convinced.",
    items: [
      { uk: "Я цілий вечір *переконувала* його, але він не погодився.", en: "I spent the whole evening trying to convince him, but he didn't agree.", alt: "переконала", why: "He didn't agree, so there was no result: only the attempt, which is the imperfective." },
      { uk: "Зрештою я *переконала* його, і він погодився.", en: "In the end I convinced him, and he agreed.", alt: "переконувала", why: "He agreed, so it worked: the result is the perfective." },
    ],
  },
  {
    id: 20, impf: 95, pf: 96, kind: "pair",
    note: "-юва- → -и-: усвідомлювати → усвідомити (я усвідомлю).",
    items: [
      { uk: "Він добре *усвідомлює* всі ризики.", en: "He's well aware of all the risks.", alt: "усвідомить", why: "A lasting state of awareness, so the imperfective." },
      { uk: "Раптом я *усвідомила*, що забула паспорт.", en: "Suddenly I realized I'd forgotten my passport.", alt: "усвідомлювала", why: "«Раптом» (suddenly): one moment, so the perfective." },
    ],
  },
  {
    id: 21, impf: 5, pf: 6, kind: "related",
    note: "Not a true pair, but they split 'to try' between them: намагатися = make an effort (ongoing), спробувати = have a go once (or taste something).",
    items: [
      { uk: "Я *намагаюся* щодня читати українською.", en: "I try to read in Ukrainian every day.", alt: "спробую", why: "An ongoing effort, every day (щодня): намагатися." },
      { uk: "Я *спробувала* вареники з вишнями — дуже смачно!", en: "I tried the cherry varenyky — delicious!", alt: "намагалася", why: "One go, and you can taste food with it: спробувати. Намагатися always needs an infinitive after it." },
    ],
  },
  {
    id: 22, impf: 9, pf: 10, kind: "related",
    note: "розмовляти = talk in general or regularly; поговорити (perfective of говорити) = have one talk.",
    items: [
      { uk: "Ми часто *розмовляємо* про книжки.", en: "We often talk about books.", alt: "поговоримо", why: "«Часто» (often), so the imperfective розмовляти." },
      { uk: "Нам треба серйозно *поговорити*.", en: "We need to have a serious talk.", alt: "розмовляти", why: "One specific talk, so the perfective поговорити." },
    ],
  },
];

// ---------------------------------------------------------------- how infinitives work

export const INFINITIVE_EXAMPLES: { uk: string; en: string; inf: string; note: string }[] = [
  { uk: "Я хочу працювати.", en: "I want to work.", inf: "працювати", note: "хотіти (to want) + infinitive. Хочу is conjugated; працювати stays in the dictionary form." },
  { uk: "Я можу допомогти.", en: "I can help.", inf: "допомогти", note: "могти (can) + infinitive. Допомогти is perfective: one concrete bit of help." },
  { uk: "Мені потрібно відпочити.", en: "I need to rest.", inf: "відпочити", note: "Потрібно / треба / можна / не можна + infinitive, and the person goes in the dative: мені, тобі, нам." },
  { uk: "Я намагаюся зрозуміти.", en: "I'm trying to understand.", inf: "зрозуміти", note: "намагатися (to try) always needs an infinitive after it." },
  { uk: "Я планую подорожувати.", en: "I plan to travel.", inf: "подорожувати", note: "планувати (to plan) + infinitive: what you're planning to do." },
  { uk: "Я продовжую вивчати українську.", en: "I continue learning Ukrainian.", inf: "вивчати", note: "After продовжувати / починати / закінчувати the infinitive is always imperfective." },
  { uk: "Я вирішив залишитися.", en: "I decided to stay.", inf: "залишитися", note: "вирішити + infinitive. A woman says: Я вирішила залишитися." },
  { uk: "Я сподіваюся зустрітися завтра.", en: "I hope to meet tomorrow.", inf: "зустрітися", note: "сподіватися + infinitive when it's the same person: I hope (that I'll) meet." },
];

export const INFINITIVE_POINTS: { title: string; body: string; ex?: { uk: string; en: string }[] }[] = [
  {
    title: "Infinitives end in -ти",
    body: "The infinitive is the dictionary form — 'to work'. Ukrainian infinitives end in -ти: працювати, допомогти, відпочити. Reflexive verbs add -ся after it: намагатися, зустрітися. In everyday speech you'll also hear -тись (зустрітись), which is correct too, and sometimes a short -ть (працювать), which is colloquial — write -ти.",
  },
  {
    title: "A sentence needs a conjugated verb",
    body: "The infinitive can't be the main verb on its own. «Я працювати» is wrong; say «Я працюю» (I work) or «Я хочу працювати» (I want to work). The first verb changes for the person; the infinitive after it never changes.",
    ex: [{ uk: "Я працюю. → Я хочу працювати.", en: "I work. → I want to work." }],
  },
  {
    title: "After хотіти, могти, вміти, мусити",
    body: "Want, can, know how to, must — the most common verbs that take an infinitive.",
    ex: [{ uk: "Ти вмієш плавати?", en: "Can you swim?" }, { uk: "Я мушу йти.", en: "I have to go." }],
  },
  {
    title: "After треба, потрібно, можна, не можна, варто",
    body: "These words don't change. The person goes in the dative: мені, тобі, йому, їй, нам, вам, їм.",
    ex: [{ uk: "Тобі варто спробувати.", en: "You should give it a try." }, { uk: "Тут не можна паркуватися.", en: "You can't park here." }],
  },
  {
    title: "After verbs of planning, trying and deciding",
    body: "намагатися, планувати, вирішити, сподіватися, збиратися (to be going to), забути, обіцяти, відмовлятися.",
    ex: [{ uk: "Я збираюся поїхати в Карпати.", en: "I'm going to go to the Carpathians." }, { uk: "Не забудь купити хліб.", en: "Don't forget to buy bread." }],
  },
  {
    title: "щоб + infinitive: 'in order to'",
    body: "When the person is the same in both parts, щоб takes an infinitive.",
    ex: [{ uk: "Я прийшов, щоб допомогти.", en: "I came to help." }],
  },
  {
    title: "буду + infinitive: the imperfective future",
    body: "Any imperfective verb can make a future with буду, будеш, буде, будемо, будете, будуть + infinitive. Perfective verbs never do this — they already have a simple future.",
    ex: [{ uk: "Завтра я буду працювати вдома.", en: "Tomorrow I'll be working from home." }],
  },
  {
    title: "Aspect lives in the infinitive too",
    body: "Pick a perfective infinitive for one concrete result, an imperfective one for an activity, a habit or a process.",
    ex: [{ uk: "Мені треба купити хліб.", en: "I need to buy bread (once, today)." }, { uk: "Я люблю купувати книжки.", en: "I love buying books (in general)." }],
  },
];

/** Quick check for the grammar section: infinitive or conjugated form? */
export const INFINITIVE_CHECK: { uk: string; en: string; answer: string; wrong: string; why: string }[] = [
  { uk: "Я хочу ___ українською.", en: "I want to speak Ukrainian.", answer: "говорити", wrong: "говорю", why: "After хочу the verb stays in the infinitive." },
  { uk: "Мені треба ___ мамі.", en: "I need to call Mum.", answer: "подзвонити", wrong: "подзвоню", why: "After треба you use the infinitive; the person (мені) is in the dative." },
  { uk: "Я ___ в банку.", en: "I work at a bank.", answer: "працюю", wrong: "працювати", why: "There's no other verb here, so the verb must be conjugated: я працюю." },
  { uk: "Ми продовжуємо ___ разом.", en: "We continue to work together.", answer: "працювати", wrong: "попрацювати", why: "After продовжувати the infinitive is always imperfective." },
  { uk: "Вона ___ залишитися.", en: "She decided to stay.", answer: "вирішила", wrong: "вирішити", why: "This is the main verb of the sentence, so it's conjugated — past, feminine." },
  { uk: "Ти можеш мені ___?", en: "Can you help me?", answer: "допомогти", wrong: "допомагаєш", why: "After можеш the verb stays in the infinitive." },
  { uk: "Я почав ___ українську минулого року.", en: "I started learning Ukrainian last year.", answer: "вивчати", wrong: "вивчити", why: "After почати / починати you need an imperfective infinitive." },
  { uk: "Завтра я буду ___ весь день.", en: "Tomorrow I'll be resting all day.", answer: "відпочивати", wrong: "відпочити", why: "буду + infinitive only works with imperfective verbs." },
];
