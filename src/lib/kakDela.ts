// "Як справи?" — 200 phrases in 20 categories, in two parts:
//   1. Answers (1–100): 100 ways to answer "How are you?".
//   2. In passing (101–200): quick lines for walking past someone — hellos,
//      "how are you?", "what's up?", "I'm great", "I'm good", "and you?",
//      bye, "gotta run".
// Every phrase has a level, a tone (who it's right for) and a note on when to
// use it. Gendered phrases say who says them and give the other form;
// ти/ви-specific phrases say which.

export type KdLevel = "A1" | "A2" | "B1" | "B2";
export type Tone = "formal" | "neutral" | "casual" | "romantic" | "funny";
/** What a line does in a conversation. */
export type Role = "answer" | "combo" | "hello" | "ask" | "back" | "bye";

export type KdPhrase = {
  n: number;
  cat: number;
  ru: string;
  en: string;
  level: KdLevel;
  tone: Tone;
  note: string;
  /** Who says it, when the form depends on the speaker. */
  speaker?: "m" | "f";
  /** The same phrase as the other gender would say it. */
  other?: string;
  /** Romantic phrases that change with the person you're talking to: the form for a man. */
  toMan?: string;
  /** Only for one register: true = the polite ви form, false = the ти form. Unset = fine with both. */
  vy?: boolean;
  /** Written to a man (сам); a woman is asked with «сама». */
  addressee?: "m";
};

export type Part = 1 | 2;
export type Category = { id: number; part: Part; role: Role; title: string; ru: string; blurb: string };

export const PARTS: { id: Part; title: string; ru: string; blurb: string }[] = [
  { id: 1, title: "Answers", ru: "Відповіді", blurb: "100 ways to answer «Як справи?» — from polite to romantic to funny." },
  { id: 2, title: "In passing", ru: "На ходу", blurb: "100 quick lines for walking past someone: hi, how are you, what's up, I'm great, I'm good, and you?, bye." },
];

export const CATEGORIES: Category[] = [
  { id: 1, part: 1, role: "answer", title: "I'm good", ru: "Усе добре", blurb: "The everyday answers — from a polite «добре, дякую» to an excited «краще не буває»." },
  { id: 2, part: 1, role: "answer", title: "I'm doing better", ru: "Уже краще", blurb: "After an illness or a hard time, when the other person knows something was wrong." },
  { id: 3, part: 1, role: "answer", title: "Average, nothing special", ru: "Нормально", blurb: "What Ukrainians really say most of the time. «Нормально» is not negative." },
  { id: 4, part: 1, role: "answer", title: "Tired or busy", ru: "Втомився", blurb: "Long day, lots of work. Many of these change with who's speaking." },
  { id: 5, part: 1, role: "answer", title: "Happy and excited", ru: "Я щасливий", blurb: "Good news, a great mood, a great day." },
  { id: 6, part: 1, role: "answer", title: "Not a great day", ru: "Не дуже", blurb: "Honest answers for people you trust — expect them to ask what happened." },
  { id: 7, part: 1, role: "answer", title: "Romantic", ru: "Для коханої людини", blurb: "For your partner only. Several change with who you're talking to." },
  { id: 8, part: 1, role: "answer", title: "Funny and playful", ru: "З гумором", blurb: "Jokes Ukrainians actually make — mostly for friends." },
  { id: 9, part: 1, role: "answer", title: "Natural, relaxed", ru: "Як у житті", blurb: "Short, real-life answers you'll hear every day." },
  { id: 10, part: 1, role: "answer", title: "More advanced", ru: "Складніше", blurb: "Longer B1–B2 answers that sound thoughtful and adult." },
  { id: 11, part: 2, role: "hello", title: "Quick hellos", ru: "Привіт!", blurb: "The first word as you pass someone. Pick it by ти or ви — and by the time of day." },
  { id: 12, part: 2, role: "ask", title: "How are you?", ru: "Як справи?", blurb: "Ten ways to ask. In Ukrainian it's a real question — expect (and give) a short real answer." },
  { id: 13, part: 2, role: "ask", title: "What's going on?", ru: "Що нового?", blurb: "What's new, what's up, what are you up to — when you have a few more seconds." },
  { id: 14, part: 2, role: "answer", title: "I'm great", ru: "Чудово!", blurb: "Upbeat one-liners for walking past — from a polite «Чудово, дякую!» to slangy «Вогонь!»." },
  { id: 15, part: 2, role: "answer", title: "I'm good", ru: "Добре", blurb: "Calm, everyday «I'm fine» — the answers you'll actually use most." },
  { id: 16, part: 2, role: "back", title: "How about you?", ru: "А ти?", blurb: "Always ask back. ти for friends, ви for anyone you're polite with." },
  { id: 17, part: 2, role: "combo", title: "Answer and ask back", ru: "Добре, а ти?", blurb: "The whole walking-by reply in one breath: answer, then turn it around." },
  { id: 18, part: 2, role: "hello", title: "Hi back", ru: "І тобі привіт!", blurb: "When they greet you first — echoes, «good to see you» and «long time no see»." },
  { id: 19, part: 2, role: "bye", title: "Bye on the move", ru: "Бувай!", blurb: "Quick goodbyes and wishes as you keep walking." },
  { id: 20, part: 2, role: "bye", title: "Gotta run", ru: "Біжу!", blurb: "Polite ways to keep moving when you can't stop to chat." },
];

const CAT_BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));
export const catOf = (x: KdPhrase) => CAT_BY_ID.get(x.cat)!;
export const roleOf = (x: KdPhrase) => catOf(x).role;
export const partOf = (x: KdPhrase) => catOf(x).part;
/** Answers to «Як справи?» — plain answers and answer-plus-ask-back. */
export const isAnswer = (x: KdPhrase) => roleOf(x) === "answer" || roleOf(x) === "combo";

export const TONES: Record<Tone, { label: string; who: string; cls: string }> = {
  formal: { label: "Polished", who: "Good with your boss, clients and anyone you call ви.", cls: "text-sky border-sky/30 bg-sky/10" },
  neutral: { label: "Everyday", who: "Safe with anyone — friends, coworkers, neighbours.", cls: "text-accent-soft border-accent/30 bg-accent/10" },
  casual: { label: "Casual", who: "Friends and family.", cls: "text-fog border-white/15 bg-white/[0.06]" },
  romantic: { label: "Romantic", who: "Your partner only.", cls: "text-[#ff9ec4] border-[#ff9ec4]/30 bg-[#ff9ec4]/10" },
  funny: { label: "Funny", who: "Friends and relaxed coworkers.", cls: "text-gold border-gold/30 bg-gold/10" },
};

/** Asking back is half the conversation. */
export const ASK_BACK = [
  { ru: "А в тебе?", en: "And you? (to a friend — ти)" },
  { ru: "А у вас?", en: "And you? (polite — ви)" },
  { ru: "А ти як?", en: "And how are you? (casual)" },
];

const p = (n: number, cat: number, ru: string, en: string, level: KdLevel, tone: Tone, note: string, extra: Partial<KdPhrase> = {}): KdPhrase => ({ n, cat, ru, en, level, tone, note, ...extra });
const TY = { vy: false };
const VY = { vy: true };

export const PHRASES: KdPhrase[] = [
  // 1 — I'm good
  p(1, 1, "Добре, дякую.", "Good, thank you.", "A1", "neutral", "The safe default — fine with anyone, from a friend to your boss. Then ask back: «А в тебе?» or «А у вас?»."),
  p(2, 1, "Усе добре.", "Everything's good.", "A1", "neutral", "Literally \"everything is good\": Ukrainians answer about life in general, not just today."),
  p(3, 1, "У мене все добре.", "Everything's good with me.", "A1", "neutral", "У мене (\"with me\") makes it a little fuller. It flows straight into «А в тебе?»."),
  p(4, 1, "Чудово!", "Great!", "A1", "neutral", "Short and upbeat. Sounds genuinely positive — fine with anyone."),
  p(5, 1, "Прекрасно!", "Wonderful!", "A1", "neutral", "A little warmer and more elegant than чудово."),
  p(6, 1, "Чудесно!", "Marvellous!", "A2", "neutral", "Enthusiastic and a touch old-fashioned — best when something good really happened."),
  p(7, 1, "Усе чудово.", "Everything's great.", "A1", "neutral", "Calm and confident: \"all's great\"."),
  p(8, 1, "Не скаржуся.", "Can't complain.", "A2", "neutral", "Modest and very Ukrainian: things are fine, no need to boast. Great with coworkers."),
  p(9, 1, "Усе супер!", "Everything's super!", "A1", "casual", "Young and casual. Fine with friends, a bit too informal for your boss."),
  p(10, 1, "Краще не буває.", "Couldn't be better.", "A2", "casual", "Enthusiastic — but said with a sigh it's ironic and means the opposite!"),

  // 2 — I'm doing better
  p(11, 2, "Уже краще.", "Better now.", "A1", "neutral", "Use it when the other person knows you were ill or having a hard time."),
  p(12, 2, "Мені вже краще.", "I'm feeling better now.", "A1", "neutral", "Мені краще = I feel better: the feeling \"happens to me\", so it's мені (dative), not я."),
  p(13, 2, "З кожним днем краще.", "Better every day.", "A2", "neutral", "A reassuring answer while you're recovering. Often «з кожним днем усе краще»."),
  p(14, 2, "Сьогодні набагато краще.", "Much better today.", "A2", "neutral", "Набагато = much, with comparatives: набагато краще, набагато легше."),
  p(15, 2, "Поступово стає краще.", "It's gradually getting better.", "B1", "neutral", "Поступово = gradually. Calm, slightly bookish."),
  p(16, 2, "Уже набагато краще, дякую.", "Much better now, thank you.", "A2", "formal", "The polite version with дякую — right for coworkers or your boss asking about your health."),
  p(17, 2, "Усе налагоджується.", "Things are getting better.", "B1", "neutral", "\"Things are sorting themselves out\" — after a problem, a breakup or a tough stretch."),
  p(18, 2, "Життя налагоджується.", "Life is getting back on track.", "B1", "casual", "Optimistic with a smile. With friends."),
  p(19, 2, "Не так погано, як раніше.", "Not as bad as before.", "A2", "neutral", "Honest and modest. Так… як = as… as."),
  p(20, 2, "Потихеньку оговтуюся.", "I'm slowly getting back to myself.", "B1", "casual", "Оговтуватися = to come round, to recover — after illness, a shock or a brutal week. Потихеньку = little by little."),

  // 3 — Average
  p(21, 3, "Нормально.", "Fine.", "A1", "neutral", "One of the most common real answers. It means \"fine\" — not \"meh\". Ukrainians don't oversell."),
  p(22, 3, "Усе нормально.", "Everything's okay.", "A1", "neutral", "Also used to reassure: «Усе нормально, не хвилюйся» — it's all fine, don't worry."),
  p(23, 3, "Нічого особливого.", "Nothing special.", "A2", "neutral", "When life is just ordinary. Also answers «Що нового?»."),
  p(24, 3, "Як завжди.", "As usual.", "A1", "neutral", "Short and natural."),
  p(25, 3, "Усе по-старому.", "Same as always.", "A2", "casual", "\"Same old\" — typical with a friend you haven't seen for a while."),
  p(26, 3, "Терпимо.", "It's bearable.", "A2", "casual", "Very casual \"it's tolerable\" with a shrug. With friends, not your boss."),
  p(27, 3, "Так собі.", "So-so.", "A1", "casual", "Honest \"so-so\". Expect the follow-up «А що сталося?»."),
  p(28, 3, "Не дуже.", "Not great.", "A1", "casual", "Invites them to ask why — say it to people you'd tell."),
  p(29, 3, "Буває й краще.", "Could be better.", "A2", "casual", "A light way to admit things aren't great."),
  p(30, 3, "Жити можна.", "It's livable.", "B1", "casual", "Wry and a bit funny: \"one can live\". With friends."),

  // 4 — Tired or busy
  p(31, 4, "Трохи втомився.", "I'm a little tired.", "A1", "neutral", "Said by a man. Втомився looks like past tense but means \"I'm tired\" now.", { speaker: "m", other: "Трохи втомилася." }),
  p(32, 4, "Трохи втомилася.", "I'm a little tired.", "A1", "neutral", "Said by a woman — the past-tense ending -лася.", { speaker: "f", other: "Трохи втомився." }),
  p(33, 4, "Дуже втомився.", "I'm very tired.", "A1", "neutral", "Said by a man. Really exhausted? Ukrainians also say «втомився як собака» — tired as a dog.", { speaker: "m", other: "Дуже втомилася." }),
  p(34, 4, "Дуже втомилася.", "I'm very tired.", "A1", "neutral", "Said by a woman — the -лася ending on втомилася shows it.", { speaker: "f", other: "Дуже втомився." }),
  p(35, 4, "Сьогодні був важкий день.", "Today was a hard day.", "A2", "neutral", "Важкий = heavy, hard. It invites sympathy — friends, family, your partner."),
  p(36, 4, "Багато роботи.", "Lots of work.", "A1", "neutral", "The classic busy answer — perfect with coworkers. Багато + genitive: роботи."),
  p(37, 4, "Дуже зайнятий.", "I'm very busy.", "A1", "neutral", "Said by a man. Careful: on its own it can sound like \"no time for you\" — add a smile or «але все добре».", { speaker: "m", other: "Дуже зайнята." }),
  p(38, 4, "Дуже зайнята.", "I'm very busy.", "A1", "neutral", "Said by a woman — the adjective ends in -а: зайнята.", { speaker: "f", other: "Дуже зайнятий." }),
  p(39, 4, "Трохи вимотався.", "I'm a little worn out.", "B1", "casual", "Said by a man. Вимотатися = to be worn out — stronger and more casual than втомитися.", { speaker: "m", other: "Трохи вимоталася." }),
  p(40, 4, "Хочу просто відпочити.", "I just want to rest.", "A2", "casual", "Honest and relaxed. Просто = just."),

  // 5 — Happy and excited
  p(41, 5, "Я щасливий!", "I'm happy!", "A2", "casual", "Said by a man. A strong word: real happiness, not just \"fine\".", { speaker: "m", other: "Я щаслива!" }),
  p(42, 5, "Я щаслива!", "I'm happy!", "A2", "casual", "Said by a woman — щаслива ends in -а.", { speaker: "f", other: "Я щасливий!" }),
  p(43, 5, "У мене чудовий настрій.", "I'm in a great mood.", "A2", "neutral", "У мене + nominative — literally \"with me is a great mood\". Fine with anyone."),
  p(44, 5, "Настрій чудовий!", "My mood is great!", "A2", "neutral", "The same idea, more spoken — настрій comes first."),
  p(45, 5, "Сьогодні прекрасний день.", "It's a wonderful day today.", "A1", "neutral", "Cheerful — about the day itself."),
  p(46, 5, "Не можу перестати усміхатися.", "I can't stop smiling.", "B1", "casual", "Warm and expressive — for sharing good news with friends or your partner."),
  p(47, 5, "Я дуже радий тебе чути.", "I'm really happy to hear from you.", "A2", "casual", "Said by a man, on the phone (чути = to hear). In person: «радий тебе бачити».", { speaker: "m", other: "Я дуже рада тебе чути." }),
  p(48, 5, "Я дуже рада тебе чути.", "I'm really happy to hear from you.", "A2", "casual", "Said by a woman, on the phone. In person: «рада тебе бачити».", { speaker: "f", other: "Я дуже радий тебе чути." }),
  p(49, 5, "Сьогодні все складається добре.", "Everything's going well today.", "B1", "neutral", "Складатися = to work out, to come together."),
  p(50, 5, "Я на сьомому небі від щастя.", "I'm over the moon.", "B1", "casual", "Literally \"in the seventh heaven\" — for big news: a new job, love."),

  // 6 — Not a great day
  p(51, 6, "Не дуже добре.", "Not very well.", "A1", "neutral", "Honest. The other person will usually ask what happened."),
  p(52, 6, "Сьогодні не найкращий день.", "Today isn't the best day.", "A2", "neutral", "Softer than \"bad\" — fine at work."),
  p(53, 6, "Трохи сумно.", "I'm a little sad.", "A2", "casual", "Сумно is impersonal (мені сумно). Share it with friends or your partner."),
  p(54, 6, "Я засмучений.", "I'm upset.", "A2", "casual", "Said by a man — upset about something specific.", { speaker: "m", other: "Я засмучена." }),
  p(55, 6, "Я засмучена.", "I'm upset.", "A2", "casual", "Said by a woman — upset or disappointed about something specific.", { speaker: "f", other: "Я засмучений." }),
  p(56, 6, "У мене був важкий день.", "I've had a hard day.", "A2", "neutral", "У мене був = I had. A natural opening to talk about your day."),
  p(57, 6, "Трохи нервую.", "I'm a little nervous.", "A2", "neutral", "Нервувати = to be nervous — before an exam, an interview, a date."),
  p(58, 6, "Я переживаю через роботу.", "I'm worried about work.", "B1", "neutral", "Переживати = to worry. Через + accusative = because of: через роботу."),
  p(59, 6, "Просто втомився від усього.", "I'm just tired of everything.", "B1", "casual", "Said by a man. It's heavy — only with people close to you. Втомитися від + genitive = to be tired of.", { speaker: "m", other: "Просто втомилася від усього." }),
  p(60, 6, "Сподіваюся, завтра буде краще.", "I hope tomorrow will be better.", "A2", "neutral", "A hopeful ending to a bad-day answer."),

  // 7 — Romantic
  p(61, 7, "Тепер набагато краще, бо ти написала.", "Much better now, because you texted me.", "B1", "romantic", "Said to a woman: написала agrees with her. To a man: «ти написав». Бо = because, shorter than тому що.", { toMan: "Тепер набагато краще, бо ти написав." }),
  p(62, 7, "Було добре, а тепер ще краще.", "It was good, and now it's even better.", "A2", "romantic", "Light and flirty — the \"because of you\" is understood."),
  p(63, 7, "Тепер, коли я говорю з тобою, усе прекрасно.", "Now that I'm talking to you, everything's wonderful.", "B1", "romantic", "Sweet and a little dramatic — perfect on a call."),
  p(64, 7, "Сумую за тобою.", "I miss you.", "A2", "romantic", "Сумувати за + instrumental: за тобою. Also fine with very close family."),
  p(65, 7, "Мені тебе не вистачає.", "I miss you (I miss having you around).", "B1", "romantic", "Literally \"you're not enough for me\" — deeper than сумую."),
  p(66, 7, "Було б краще, якби ти була поруч.", "It would be better if you were here.", "B1", "romantic", "\"Would\" = б + past; якби = if (for something unreal). Said to a woman (була); to a man: був.", { toMan: "Було б краще, якби ти був поруч." }),
  p(67, 7, "Я усміхаюся, бо думаю про тебе.", "I'm smiling because I'm thinking about you.", "A2", "romantic", "Думати про + accusative: про тебе. Sweet and simple."),
  p(68, 7, "Тепер у мене є привід усміхатися.", "Now I have a reason to smile.", "B1", "romantic", "Привід = a reason, an occasion. Playfully romantic."),
  p(69, 7, "Усе добре, особливо коли ти поруч.", "Everything's good, especially when you're around.", "A2", "romantic", "Особливо = especially. Warm — great in person."),
  p(70, 7, "А ти прикрасила мій день!", "And you've brightened my day!", "B1", "romantic", "Said to a woman (прикрасила); to a man: прикрасив. \"You made my day\" copied word for word («ти зробила мій день») is understood, but sounds translated.", { toMan: "А ти прикрасив мій день!" }),

  // 8 — Funny
  p(71, 8, "Живий, і це вже добре!", "Alive — and that's already something!", "A2", "funny", "Said by a man; a woman says «Жива». A joke for friends.", { speaker: "m", other: "Жива, і це вже добре!" }),
  p(72, 8, "Поки не скаржуся!", "Can't complain — yet!", "A2", "funny", "A playful twist on «не скаржуся»: поки = for now."),
  p(73, 8, "Краще, ніж учора!", "Better than yesterday!", "A2", "funny", "Light and positive — fine with coworkers too."),
  p(74, 8, "Як огірочок!", "Fit as a fiddle!", "B1", "funny", "Literally \"like a little cucumber\" — fresh and in great shape. Old-fashioned, and that's why it's funny."),
  p(75, 8, "Тримаюся!", "Hanging in there!", "A2", "funny", "Half a joke, half the truth. Very common."),
  p(76, 8, "Виживаю!", "Surviving!", "A2", "funny", "Dramatic joke about a busy week."),
  p(77, 8, "Як завжди, намагаюся підкорити світ.", "As usual, trying to conquer the world.", "B1", "funny", "Mock-serious ambition. With friends."),
  p(78, 8, "Усе під контролем. Майже.", "Everything's under control. Almost.", "A2", "funny", "The pause before «майже» is the joke."),
  p(79, 8, "Краще, ніж моя зарплата!", "Better than my paycheck!", "B1", "funny", "Funny with friends — never with your boss!"),
  p(80, 8, "Чекаю на вихідні!", "Waiting for the weekend!", "A1", "funny", "The universal office joke — safe with coworkers. Чекати на + accusative: на вихідні."),

  // 9 — Natural, relaxed
  p(81, 9, "Та все потихеньку.", "Oh, getting by.", "A2", "casual", "One of the most common real answers. Та here is a filler (\"oh, well\"), not \"and\"."),
  p(82, 9, "Працюю, живу, не скаржуся.", "Working, living, can't complain.", "A2", "casual", "Three short verbs in a row — relaxed and natural."),
  p(83, 9, "Займаюся своїми справами.", "Just doing my own thing.", "B1", "casual", "Свої справи = your own stuff. Займатися + instrumental: своїми справами."),
  p(84, 9, "Нічого нового.", "Nothing new.", "A1", "neutral", "Also the answer to «Що нового?» (What's new?)."),
  p(85, 9, "Усе йде своєю чергою.", "Everything's going as usual.", "B2", "neutral", "A set phrase: life is going the way it should."),
  p(86, 9, "Помаленьку.", "Little by little.", "A2", "casual", "Short and easy-going, like «потихеньку»."),
  p(87, 9, "Поки все спокійно.", "All quiet for now.", "A2", "neutral", "Calm, slightly cautious — поки = for now."),
  p(88, 9, "Є хороші новини!", "I have some good news!", "A2", "neutral", "Say it when you want them to ask «Які?» (What news?)."),
  p(89, 9, "Сьогодні багато планів.", "I have a lot of plans today.", "A2", "neutral", "Busy but positive. Багато + genitive plural: планів."),
  p(90, 9, "Просто насолоджуюся життям.", "Just enjoying life.", "B1", "casual", "Насолоджуватися + instrumental: життям."),

  // 10 — More advanced
  p(91, 10, "Загалом усе непогано.", "Overall, things aren't bad.", "B1", "neutral", "Загалом = overall; непогано (\"not bad\") means pretty good."),
  p(92, 10, "Не можу сказати, що все ідеально.", "I can't say everything's perfect.", "B1", "formal", "Honest but measured — good with colleagues."),
  p(93, 10, "Бувають злети й падіння.", "There are ups and downs.", "B2", "neutral", "Philosophical. Злет = take-off, падіння = fall. Between two vowel sounds і often becomes й."),
  p(94, 10, "Намагаюся зберігати позитивний настрій.", "I'm trying to stay positive.", "B2", "formal", "Позитивний настрій = a positive attitude. Mature and fine at work."),
  p(95, 10, "Зараз у мене досить насичений період.", "I'm going through a pretty busy period.", "B2", "formal", "Насичений = full, intense. Polished — good with your boss or clients."),
  p(96, 10, "Є над чим попрацювати, але все рухається вперед.", "There's room to improve, but things are moving forward.", "B2", "formal", "Є над чим попрацювати = there's work to do. Constructive and professional."),
  p(97, 10, "Не все так просто, але я даю раду.", "It's not all that easy, but I'm managing.", "B1", "neutral", "Давати раду = to cope, to manage — a very Ukrainian expression. Honest and strong."),
  p(98, 10, "Останнім часом усе складається досить вдало.", "Things have been going pretty well lately.", "B2", "formal", "Останнім часом = lately; вдало = well, luckily."),
  p(99, 10, "Я вдячний за те, що маю.", "I'm grateful for what I have.", "B1", "casual", "Said by a man; a woman says вдячна. Thoughtful — friends, family, your partner.", { speaker: "m", other: "Я вдячна за те, що маю." }),
  p(100, 10, "Головне, що всі рідні здорові.", "The main thing is that everyone close to me is healthy.", "B1", "neutral", "A very Ukrainian answer: the health of the people you love comes first. Рідні = your family, your nearest and dearest."),

  // ======================================================== Part 2 — In passing

  // 11 — Quick hellos
  p(101, 11, "Привіт!", "Hi!", "A1", "casual", "The everyday hi for anyone you call ти — friends, classmates, coworkers your age.", TY),
  p(102, 11, "Вітаю вас!", "Hello! (polite)", "A1", "formal", "A polite hello for anyone you call ви — neighbours, older people, your boss. Literally \"I greet you\".", VY),
  p(103, 11, "Добрий день!", "Good afternoon!", "A1", "neutral", "Safe with anyone — the go-to hello at work and in shops. Many Ukrainians use it at any time of day."),
  p(104, 11, "Доброго ранку!", "Good morning!", "A1", "neutral", "Until about noon. You'll also hear «Добрий ранок!»."),
  p(105, 11, "Добрий вечір!", "Good evening!", "A1", "neutral", "From about 6 pm. «На добраніч» is only for going to bed — never a hello."),
  p(106, 11, "Привітик!", "Hiya!", "A2", "casual", "A cute, soft привіт with the diminutive -ик. Close friends and your partner.", TY),
  p(107, 11, "Здоров!", "Hey!", "A2", "casual", "Guy-to-guy hello between friends — short for «здоров будь» (be healthy).", TY),
  p(108, 11, "Салют!", "Hi there!", "A2", "casual", "Borrowed from the French «salut» — breezy and a bit retro. Friends only.", TY),
  p(109, 11, "Хай!", "Hi! (straight from English)", "A1", "casual", "From the English «hi» — young people and texts. Fine with friends, never with your boss.", TY),
  p(110, 11, "Доброго здоров'я!", "Good health to you! (traditional)", "A2", "neutral", "A traditional, warm hello — older people especially love it. Literally \"(I wish you) good health\"."),

  // 12 — How are you?
  p(111, 12, "Як справи?", "How are you?", "A1", "neutral", "The universal question. It's a real question in Ukrainian — people expect a short, real answer."),
  p(112, 12, "Як ти?", "How are you? (to a friend)", "A1", "casual", "More personal than як справи — it's about you, not your affairs. Friends, family, your partner.", TY),
  p(113, 12, "Як ви?", "How are you? (polite)", "A1", "formal", "The ви version of «Як ти?» — caring and polite. Lovely with an older neighbour.", VY),
  p(114, 12, "Як у вас справи?", "How are things with you? (polite)", "A2", "formal", "The full polite form. «Як ваші справи?» means the same.", VY),
  p(115, 12, "Як життя?", "How's life?", "A1", "neutral", "Very common and friendly — like «how's life treating you?». A typical answer: «Та потихеньку»."),
  p(116, 12, "Як сам?", "How you doing?", "A2", "casual", "Lit. «how's yourself?» — relaxed guy-talk. To a woman: «Як сама?».", { vy: false, addressee: "m" }),
  p(117, 12, "Як поживаєш?", "How are you getting on?", "A2", "neutral", "Warmer and a little old-fashioned — nice for someone you haven't seen for a while. Polite form: «Як поживаєте?».", TY),
  p(118, 12, "Як настрій?", "How's your mood?", "A2", "neutral", "Light and friendly — very common between friends and coworkers. Answer: «Чудовий!».", ),
  p(119, 12, "Як ся маєш?", "How are you keeping? (very Ukrainian)", "A2", "casual", "A very Ukrainian way to ask, heard especially in the west of the country. Polite form: «Як ся маєте?».", TY),
  p(120, 12, "Як воно?", "How's it going?", "B1", "casual", "Lit. «how is it?» — a very casual «how's it going». Close friends; the answer is usually «Та нічого».", TY),

  // 13 — What's going on?
  p(121, 13, "Що нового?", "What's new?", "A1", "neutral", "The classic follow-up to «як справи». Easy answers: «Нічого нового» or «Усе по-старому»."),
  p(122, 13, "Що новенького?", "Anything new?", "A2", "casual", "Softer and chattier than що нового, thanks to the diminutive -еньк-."),
  p(123, 13, "Що чути?", "What's going on?", "B1", "casual", "Lit. «what's heard?» — old-school and friendly: any news in your life?"),
  p(124, 13, "Які новини?", "Any news?", "A2", "neutral", "Direct and easy. Fine with coworkers too."),
  p(125, 13, "Що робиш?", "What are you up to?", "A1", "casual", "Lit. «what are you doing?» — when you bump into a friend or text them.", TY),
  p(126, 13, "Чим займаєшся?", "What are you up to these days?", "A2", "casual", "Can mean right now or these days in general — work, studies, life. Займатися + instrumental: чим.", TY),
  p(127, 13, "Що в тебе відбувається?", "What's going on with you?", "A2", "casual", "The closest match to «what's going on?» — caring, invites a real answer. «Що відбувається?» alone sounds alarmed: «what's happening here?!».", TY),
  p(128, 13, "Як там у тебе?", "How's it going over there?", "A2", "casual", "Там makes it about your life wherever you are — very natural on the phone or in passing.", TY),
  p(129, 13, "Ну що там?", "What's up?", "B1", "casual", "Short and casual «what's up». Friends only — the answer is usually «Та нормально».", TY),
  p(130, 13, "Куди поспішаєш?", "Where are you rushing off to?", "A2", "casual", "Perfect when someone is clearly on the move. Answer: «На роботу!» or «Додому!».", TY),

  // 14 — I'm great
  p(131, 14, "Супер!", "Great!", "A1", "casual", "One upbeat word — perfect while passing a friend."),
  p(132, 14, "Чудово, дякую!", "Great, thanks!", "A1", "neutral", "Adding дякую makes it polite enough for anyone, even your boss."),
  p(133, 14, "Усе класно!", "Everything's great!", "A1", "casual", "Класно = cool, great. Young and friendly."),
  p(134, 14, "Шикарно!", "Fantastic!", "A2", "casual", "Lit. «chic» — enthusiastic and a bit showy. With friends."),
  p(135, 14, "Пречудово!", "Magnificent!", "A2", "neutral", "Чудово made even stronger with пре- — cheerful and a little theatrical."),
  p(136, 14, "Краще за всіх!", "Better than anyone!", "A2", "funny", "Playful bragging — a very common comeback between friends. Say it with a grin."),
  p(137, 14, "Усе пучком!", "All on track!", "B1", "casual", "Slangy «all in a bunch» — meaning all good. Relaxed and easy-going. Not for your boss."),
  p(138, 14, "Усе просто чудово!", "Everything's just great!", "A1", "neutral", "Просто adds emphasis: «just great». Upbeat with anyone."),
  p(139, 14, "Вогонь!", "Awesome!", "B1", "casual", "Modern slang: «fire» = awesome. Young friends only."),
  p(140, 14, "Усе круто!", "Everything's awesome!", "A1", "casual", "Круто = cool, awesome. Everyday youth talk."),

  // 15 — I'm good
  p(141, 15, "Добре!", "Good!", "A1", "neutral", "The shortest safe answer — a smile and «Добре!» is plenty while walking by."),
  p(142, 15, "Непогано.", "Not bad.", "A1", "neutral", "Means «pretty good» — Ukrainians love understatement."),
  p(143, 15, "Непогано, дякую.", "Not bad, thanks.", "A1", "formal", "Polite and modest — great with coworkers and your boss."),
  p(144, 15, "Нормально, дякую.", "Fine, thanks.", "A1", "neutral", "The most typical real answer, made polite with дякую."),
  p(145, 15, "Норм.", "Fine.", "A2", "casual", "Clipped нормально — texts and young friends. Too casual for anyone you call ви.", TY),
  p(146, 15, "Нічого.", "Alright.", "A2", "neutral", "Here нічого means «alright, not bad» — not «nothing». Often «Та нічого»."),
  p(147, 15, "Усе гаразд.", "Everything's fine.", "A1", "neutral", "Calm and reassuring — also the answer when someone looks worried about you. Гаразд = fine, in order."),
  p(148, 15, "Усе ок!", "All OK!", "A1", "casual", "«Окей» is everywhere in modern Ukrainian. Friends and coworkers your age."),
  p(149, 15, "Порядок!", "All good!", "A2", "casual", "Short for «усе в порядку» — brisk, almost military. With friends."),
  p(150, 15, "Цілком добре.", "Pretty good.", "B1", "neutral", "Цілком = quite, fully. Measured and grown-up."),

  // 16 — How about you?
  p(151, 16, "А в тебе?", "And you? (to a friend)", "A1", "neutral", "The standard ask-back to a friend — lit. «and with you?», matching «як у тебе справи». After а, the little word у becomes в.", TY),
  p(152, 16, "А у вас?", "And you? (polite)", "A1", "formal", "The ви version — use it with anyone you call ви. Before в it stays у: «а у вас».", VY),
  p(153, 16, "А ти?", "You?", "A1", "casual", "The shortest ask-back. Perfect when you're walking past.", TY),
  p(154, 16, "А ви як?", "And how are you? (polite)", "A1", "formal", "Polite and warm — the ви version of «А ти як?».", VY),
  p(155, 16, "А як ти?", "And how about you?", "A1", "neutral", "The stress falls on ти: your turn to talk.", TY),
  p(156, 16, "А сам як?", "And yourself?", "A2", "casual", "Lit. «and yourself?» — guy-talk. To a woman: «А сама як?».", { vy: false, addressee: "m" }),
  p(157, 16, "А в тебе як справи?", "And how are things with you?", "A1", "neutral", "The full sentence — clear and friendly.", TY),
  p(158, 16, "А у вас як справи?", "And how are things with you? (polite)", "A1", "formal", "The full polite form — neighbours, older people, your boss.", VY),
  p(159, 16, "Ну а ти як поживаєш?", "And how have you been?", "A2", "casual", "Warm — good with someone you haven't seen for ages. Ну а = «well, and…».", TY),
  p(160, 16, "А в тебе що нового?", "And what's new with you?", "A2", "neutral", "Turns the question back when they asked «Що нового?».", TY),

  // 17 — Answer and ask back
  p(161, 17, "Добре, а ти?", "Good, and you?", "A1", "neutral", "The perfect walking-by reply: answer and ask back in three words.", TY),
  p(162, 17, "Нормально, а в тебе?", "Fine, and you?", "A1", "neutral", "The most typical real exchange between friends and coworkers.", TY),
  p(163, 17, "Чудово, а в тебе як?", "Great, how about you?", "A1", "neutral", "Upbeat answer, friendly ask-back.", TY),
  p(164, 17, "Дякую, добре. А ви?", "Fine, thank you. And you?", "A1", "formal", "Textbook-polite — perfect with your boss, a neighbour or an older person.", VY),
  p(165, 17, "Усе гаразд, дякую. А у вас?", "Everything's fine, thanks. And you?", "A1", "formal", "Calm and polite — good at work.", VY),
  p(166, 17, "Непогано, а сам як?", "Not bad, and you?", "A2", "casual", "Relaxed guy-talk. To a woman: «а сама як?».", { vy: false, addressee: "m" }),
  p(167, 17, "Потихеньку. А ти як?", "Getting by. And you?", "A2", "casual", "Relaxed and very Ukrainian: a modest answer and a quick ask-back.", TY),
  p(168, 17, "Та норм, а в тебе?", "Fine, you?", "A2", "casual", "Super casual — та is just a filler here. Young friends.", TY),
  p(169, 17, "Усе супер, а ти як?", "Everything's great, how about you?", "A1", "casual", "Bright and friendly — great with friends.", TY),
  p(170, 17, "Добре, дякую. А ви як поживаєте?", "Good, thanks. And how are you getting on?", "A2", "formal", "Warm and polite — lovely with an older neighbour you see now and then.", VY),

  // 18 — Hi back
  p(171, 18, "І тобі привіт!", "Hi to you too!", "A1", "casual", "The friendly echo when someone says привіт first.", TY),
  p(172, 18, "Привіт-привіт!", "Hey, hi!", "A1", "casual", "Doubled for warmth — cheerful and very common.", TY),
  p(173, 18, "Радий тебе бачити!", "Good to see you!", "A2", "neutral", "Said by a man. To someone you call ви: «Радий вас бачити!».", { speaker: "m", other: "Рада тебе бачити!", vy: false }),
  p(174, 18, "Рада тебе бачити!", "Good to see you!", "A2", "neutral", "Said by a woman — рада agrees with her. To someone you call ви: «Рада вас бачити!».", { speaker: "f", other: "Радий тебе бачити!", vy: false }),
  p(175, 18, "Які люди!", "Look who it is!", "A2", "funny", "Lit. «what people!» — a playful hello when you bump into someone you haven't seen in a while."),
  p(176, 18, "Скільки літ, скільки зим!", "It's been ages!", "B1", "casual", "Lit. «how many summers, how many winters!» — the classic for someone you haven't seen in ages."),
  p(177, 18, "Давно не бачилися!", "Long time no see!", "A2", "neutral", "The plain everyday version — fine with anyone."),
  p(178, 18, "О, привіт! Не очікував тебе тут побачити!", "Oh, hi! Didn't expect to see you here!", "B1", "casual", "Said by a man (очікував). Очікувати = to expect.", { speaker: "m", other: "О, привіт! Не очікувала тебе тут побачити!", vy: false }),
  p(179, 18, "О, привіт! Не очікувала тебе тут побачити!", "Oh, hi! Didn't expect to see you here!", "B1", "casual", "Said by a woman — the past tense ends in -ла: очікувала.", { speaker: "f", other: "О, привіт! Не очікував тебе тут побачити!", vy: false }),
  p(180, 18, "Навзаєм!", "Likewise!", "A2", "neutral", "The answer to «Радий тебе бачити!» or «Гарного дня!» — one word, fine with anyone."),

  // 19 — Bye on the move
  p(181, 19, "Бувай!", "Bye!", "A1", "casual", "The everyday bye for anyone you call ти. With ви, say «До побачення!» or «Бувайте!».", TY),
  p(182, 19, "До побачення!", "Goodbye!", "A1", "formal", "The polite goodbye for anyone you call ви.", VY),
  p(183, 19, "Давай!", "See ya!", "A2", "casual", "Lit. «come on!» — a very common casual bye in real life, often «Давай, бувай!». Totally natural on the street.", TY),
  p(184, 19, "Щасливо!", "Take care!", "A2", "neutral", "A warm bye that works with almost anyone."),
  p(185, 19, "Побачимося!", "See you!", "A1", "casual", "Lit. «we'll see each other». Friends and coworkers."),
  p(186, 19, "Гарного дня!", "Have a good day!", "A1", "neutral", "Safe with anyone. The answer: «І тобі!», «І вам!» or «Навзаєм!»."),
  p(187, 19, "Удачі!", "Good luck!", "A1", "neutral", "Ukrainians use it as a cheerful goodbye, not only before exams. «Щасти!» means the same."),
  p(188, 19, "Усього найкращого!", "All the best!", "A2", "formal", "Polite and warm — shops, neighbours, your boss."),
  p(189, 19, "І тобі того ж!", "Same to you!", "A2", "casual", "The reply to «Гарного дня!». Polite form: «І вам того ж!».", TY),
  p(190, 19, "До зустрічі!", "See you soon!", "A1", "neutral", "Lit. «until the meeting» — best when you really will meet again soon."),

  // 20 — Gotta run
  p(191, 20, "Вибач, біжу!", "Sorry, gotta run!", "A1", "casual", "The friendly way to keep walking. To someone you call ви: «Вибачте, біжу!».", TY),
  p(192, 20, "Вибачте, поспішаю!", "Sorry, I'm in a hurry!", "A2", "formal", "Polite: you'd love to chat, but you're running late.", VY),
  p(193, 20, "Потім побалакаємо!", "Let's chat later!", "A2", "casual", "Побалакати = to chat. Friendly — it promises a real catch-up later."),
  p(194, 20, "Зідзвонимося!", "Let's talk on the phone!", "A2", "casual", "Lit. «we'll call each other» — the classic «let's catch up» (whether or not anyone calls)."),
  p(195, 20, "Спишемося!", "Let's text!", "B1", "casual", "Lit. «we'll write to each other» — the texting version of зідзвонимося."),
  p(196, 20, "Запізнююся, вибач!", "I'm late, sorry!", "A2", "casual", "Вибач = sorry, to someone you call ти. To ви: «Запізнююся, вибачте!».", TY),
  p(197, 20, "Усе, біжу-біжу!", "Right, I'm off!", "A2", "funny", "Doubling біжу sounds cheerful and busy — a light way to wrap up."),
  p(198, 20, "Не можу говорити, давай пізніше!", "Can't talk — later!", "A2", "casual", "Clear but friendly. Пізніше = later.", TY),
  p(199, 20, "Приємно було побачитися!", "Nice seeing you!", "A2", "neutral", "Impersonal, so no gender endings to worry about. Fine with anyone."),
  p(200, 20, "Гаразд, не буду затримувати!", "OK, I won't keep you!", "B1", "neutral", "The polite way to end a chat when they're the one in a hurry. To ви: «Не буду вас затримувати»."),
];

/** Phrases you'd say yourself: drops the other gender's version of speaker-specific phrases. */
export function forSpeaker(list: KdPhrase[], forms: "m" | "f") {
  return list.filter((x) => !x.speaker || x.speaker === forms);
}

/** The form to say: a romantic phrase changes with who you're talking to (a man talking to a woman by default). */
export function sayForm(x: KdPhrase, forms: "m" | "f") {
  return forms === "f" && x.toMan ? x.toMan : x.ru;
}

// ---------------------------------------------------------------- "Як справи?" simulator

export type Situation = {
  id: string;
  who: string;
  whoRu: string;
  /** asker's gender (for their reactions) */
  g: "m" | "f";
  vy: boolean;
  q: string;
  qEn: string;
  /** tones that fit; categories that fit especially well */
  good: Tone[];
  best?: number[];
  /** why a tone doesn't fit here */
  bad: Partial<Record<Tone, string>>;
  /** their answer when you ask back */
  back: { ru: string; en: string };
};

export const SITUATIONS: Situation[] = [
  { id: "friend", who: "Dima, a friend, texts you", whoRu: "Діма", g: "m", vy: false, q: "Привіт! Як справи?", qEn: "Hi! How are you?", good: ["neutral", "casual", "funny"], bad: { romantic: "That's romantic — a bit much for Dima. Save it for your partner.", formal: "Correct, but stiff for a friend — like answering a text with a business email." }, back: { ru: "Та теж нормально, дякую!", en: "Oh, fine too, thanks!" } },
  { id: "coworker", who: "Olha Petrivna, a senior coworker, in the morning", whoRu: "Ольга Петрівна", g: "f", vy: true, q: "Доброго ранку! Як ваші справи?", qEn: "Good morning! How are you?", good: ["formal", "neutral"], bad: { romantic: "Romantic — definitely not for a coworker!", casual: "A bit too casual for someone you call ви.", funny: "A joke can work with relaxed coworkers, but with Olha Petrivna keep it everyday." }, back: { ru: "Дякую, усе добре.", en: "Thank you, all good." } },
  { id: "partner", who: "Nastia, your girlfriend, calls you", whoRu: "Настя", g: "f", vy: false, q: "Привіт, сонечко! Як ти?", qEn: "Hi, sunshine! How are you?", good: ["romantic", "casual", "neutral", "funny"], best: [7], bad: { formal: "Too formal for your girlfriend — she'll wonder what's wrong!" }, back: { ru: "Тепер чудово — я ж із тобою говорю!", en: "Great now — I'm talking to you!" } },
  { id: "mom", who: "Your mum, on the phone", whoRu: "Мама", g: "f", vy: false, q: "Ну як ти там? Як справи?", qEn: "So how are you doing over there?", good: ["neutral", "casual"], best: [1, 5, 9], bad: { romantic: "That's for a partner — Mum will be confused.", formal: "Too formal for your mum!", funny: "Mums usually want a real answer first — joke after." }, back: { ru: "Та все добре. Сумуємо за тобою!", en: "All good. We miss you!" } },
  { id: "recovering", who: "Ira, a friend who knows you were ill", whoRu: "Іра", g: "f", vy: false, q: "Ну як ти? Тобі краще?", qEn: "So how are you? Feeling better?", good: ["neutral", "casual", "formal"], best: [2], bad: { romantic: "Romantic — not for a friend.", funny: "She's worried about you — answer the question first, joke later." }, back: { ru: "У мене все добре, дякую. Бережи себе!", en: "I'm fine, thanks. Take care of yourself!" } },
  { id: "neighbour", who: "Your neighbour, in the lift", whoRu: "Сусід", g: "m", vy: true, q: "Добрий день! Як життя?", qEn: "Hello! How's life?", good: ["neutral", "formal", "funny"], best: [1, 3, 9], bad: { romantic: "Romantic — not for a neighbour!", casual: "A bit too casual for someone you call ви — keep it light and everyday." }, back: { ru: "Та потихеньку, дякую!", en: "Getting by, thanks!" } },
];

/** What the other person says back, by the kind of answer you gave. */
export function reaction(cat: number, s: Situation, forms: "m" | "f"): { ru: string; en: string } {
  const rad = s.g === "f" ? "Рада" : "Радий";
  const vy = s.vy;
  switch (cat) {
    case 1: case 14: return vy ? { ru: "От і чудово!", en: "That's wonderful!" } : { ru: `От і чудово! ${rad} за тебе.`, en: "Great! Happy for you." };
    case 2: return vy ? { ru: `${rad} це чути. Бережіть себе!`, en: "Glad to hear it. Take care!" } : { ru: "Ну й добре! Бережи себе.", en: "Good! Take care of yourself." };
    case 3: return { ru: "Ну, нормально — це теж непогано.", en: "Well, fine is not bad either." };
    case 4: return vy ? { ru: "Відпочиньте як слід!", en: "Get some proper rest!" } : { ru: "Відпочинь як слід!", en: "Get some proper rest!" };
    case 5: return vy ? { ru: "Як чудово! Що сталося?", en: "How great! What happened?" } : { ru: "Ого! Що сталося? Розповідай!", en: "Wow! What happened? Tell me!" };
    case 6: return vy ? { ru: "Співчуваю. Сподіваюся, усе налагодиться.", en: "I'm sorry. I hope things get better." } : { ru: "Ой… Що сталося? Хочеш поговорити?", en: "Oh… What happened? Want to talk?" };
    case 7: return s.id === "partner"
      ? { ru: forms === "f" ? "Ой, ти така мила!" : "Ой, ти такий милий!", en: "Aww, you're so sweet!" }
      : { ru: "Е-е… дякую?", en: "Uh… thanks?" };
    case 8: return { ru: "Ха-ха! Зрозуміло.", en: "Ha-ha! Got it." };
    case 9: case 15: return { ru: "Зрозуміло. Ну й добре!", en: "Got it. Good!" };
    default: return { ru: "Звучить чудово. Так тримати!", en: "Sounds great. Keep it up!" };
  }
}

// ---------------------------------------------------------------- "Walking by" drill

/** Someone you pass on the street, in a corridor, on the stairs. */
export type Passer = {
  id: string;
  who: string;
  whoRu: string;
  g: "m" | "f";
  vy: boolean;
  /** what they say as they pass */
  open: { ru: string; en: string };
  /** their answer when you ask back */
  back: { ru: string; en: string };
  /** how they say bye */
  bye: { ru: string; en: string };
  /** when they want to stop and chat — and you're late */
  chat: { ru: string; en: string };
};

export const PASSERS: Passer[] = [
  { id: "friend", who: "Dima, a friend, across the street", whoRu: "Діма", g: "m", vy: false, open: { ru: "Привіт! Як життя?", en: "Hi! How's life?" }, back: { ru: "Та теж нормально.", en: "Oh, fine too." }, bye: { ru: "Гаразд, давай, бувай!", en: "OK, see ya, bye!" }, chat: { ru: "Слухай, є хвилинка? Розкажи, що нового!", en: "Listen, got a minute? Tell me what's new!" } },
  { id: "coworker", who: "Olha Petrivna, a senior coworker, in the corridor", whoRu: "Ольга Петрівна", g: "f", vy: true, open: { ru: "Доброго ранку! Як ваші справи?", en: "Good morning! How are you?" }, back: { ru: "Дякую, у мене теж усе добре.", en: "Thank you, I'm fine too." }, bye: { ru: "Ну, гарного дня!", en: "Well, have a good day!" }, chat: { ru: "Зачекайте, у вас є хвилинка? Хотіла дещо обговорити.", en: "Wait, do you have a minute? I wanted to discuss something." } },
  { id: "neighbour", who: "Your neighbour, on the stairs", whoRu: "Сусід", g: "m", vy: true, open: { ru: "Добрий день! Як поживаєте?", en: "Hello! How are you getting on?" }, back: { ru: "Та потихеньку, дякую.", en: "Getting by, thanks." }, bye: { ru: "Ну, усього найкращого!", en: "Well, all the best!" }, chat: { ru: "Слухайте, а ви чули новини про наш будинок?", en: "Say, have you heard the news about our building?" } },
  { id: "classmate", who: "Katia, a classmate, rushing past", whoRu: "Катя", g: "f", vy: false, open: { ru: "Привітик! Як ти?", en: "Hiya! How are you?" }, back: { ru: "Теж супер!", en: "Great too!" }, bye: { ru: "Ой, мені пора. Побачимося!", en: "Oh, I've got to go. See you!" }, chat: { ru: "Зачекай! Що в тебе нового? Сто років тебе не бачила!", en: "Wait! What's new with you? Haven't seen you in ages!" } },
  { id: "teammate", who: "Sasha, a coworker your age, by the coffee machine", whoRu: "Саша", g: "m", vy: false, open: { ru: "О, привіт! Як настрій?", en: "Oh, hi! How's your mood?" }, back: { ru: "Чудово — п'ятниця ж!", en: "Great — it's Friday!" }, bye: { ru: "Ну, давай, гарних вихідних!", en: "Well, see ya — have a good weekend!" }, chat: { ru: "Слухай, є п'ять хвилин? Ходімо вип'ємо кави!", en: "Listen, got five minutes? Let's grab a coffee!" } },
  { id: "boss", who: "Your manager, in the parking lot", whoRu: "Андрій Вікторович", g: "m", vy: true, open: { ru: "Добрий день! Як справи?", en: "Good afternoon! How are you?" }, back: { ru: "Дякую, у мене теж усе гаразд.", en: "Thanks, all fine with me too." }, bye: { ru: "Ну, не буду затримувати. До побачення!", en: "Well, I won't keep you. Goodbye!" }, chat: { ru: "До речі, у вас є хвилина? Є кілька питань щодо звіту.", en: "By the way, do you have a minute? I've got a couple of questions about the report." } },
  { id: "partner", who: "Nastia, your girlfriend, as you head out the door", whoRu: "Настя", g: "f", vy: false, open: { ru: "Ну що, як ти, сонечко?", en: "So, how are you, sunshine?" }, back: { ru: "Я теж добре! А тепер ще краще.", en: "I'm good too! And even better now." }, bye: { ru: "Біжи, бо запізнишся! Удачі!", en: "Go, or you'll be late! Good luck!" }, chat: { ru: "Зачекай, посидь зі мною ще п'ять хвилин!", en: "Wait, sit with me five more minutes!" } },
  { id: "lady", who: "An older lady from your building", whoRu: "Сусідка", g: "f", vy: true, open: { ru: "Добрий день! Як у вас справи?", en: "Hello! How are things with you?" }, back: { ru: "Ой, дякую, нічого, потихеньку.", en: "Oh, thank you, alright, getting by." }, bye: { ru: "Ну, щасливо вам!", en: "Well, take care!" }, chat: { ru: "Ой, постривайте! Я вам зараз таке розповім!", en: "Oh, wait! Have I got something to tell you!" } },
  { id: "oldfriend", who: "Max, an old friend you haven't seen in ages", whoRu: "Макс", g: "m", vy: false, open: { ru: "Ого, які люди! Як ти?", en: "Whoa, look who it is! How are you?" }, back: { ru: "Та все чудово! Скільки літ, скільки зим!", en: "All great! It's been ages!" }, bye: { ru: "Гаразд, зідзвонимося!", en: "OK, let's talk on the phone!" }, chat: { ru: "Слухай, давай посидимо десь, побалакаємо!", en: "Listen, let's sit down somewhere and chat!" } },
];

/**
 * The three moments of a walk-by:
 *   reply — they asked how you are: answer (ideally with an ask-back);
 *   bye   — they're walking off: say bye;
 *   late  — they want to stop and chat, but you're late: keep walking, politely.
 */
export type PassStep = "reply" | "bye" | "late";

const FITS: Record<PassStep, number[]> = { reply: [14, 15, 17], bye: [19, 20], late: [20] };
/** Where the one right option is drawn from (bye: a plain goodbye). */
const RIGHT_FROM: Record<PassStep, number[]> = { reply: [14, 15, 17], bye: [19], late: [20] };
/** Lines that do the wrong job here — each teaches something. */
const WRONG_FROM: Record<PassStep, number[][]> = {
  reply: [[19], [12, 13], [16], [11]],
  bye: [[11], [12, 13], [14, 15]],
  late: [[19], [14, 15, 17], [12, 13]],
};

/** Why this line doesn't fit the moment and the person — or null when it does. */
export function passMisfit(x: KdPhrase, step: PassStep, who: Passer): string | null {
  const role = roleOf(x);
  if (!FITS[step].includes(x.cat)) {
    if (step === "reply") {
      if (role === "bye") return "That's a goodbye — but they asked how you are. Answer first; the bye can wait.";
      if (role === "ask") return "Answering a question with a question sounds odd in Ukrainian (unlike «How are you?» — «How are you?» in English). Give a short answer first.";
      if (role === "back") return "Asking back is right — but answer first! On its own it dodges their question.";
      if (role === "hello") return "You've already said hi — now they've asked how you are.";
      return "That's not a quick answer to «how are you?».";
    }
    if (step === "bye") {
      if (role === "hello") return "That's a hello — they're leaving. Say bye.";
      if (role === "ask") return "They're already walking off — a new question would stop them. Say bye.";
      return "They're saying goodbye — answer with a goodbye.";
    }
    if (role === "bye") return "A bit abrupt — they want to chat. Say you're in a hurry, so it doesn't sound rude.";
    if (role === "ask") return "A question keeps the chat going — and you're late! Say you have to run.";
    if (role === "hello") return "That's a hello — you need a polite way to keep walking.";
    return "That starts a conversation — and you're late! Say you have to run.";
  }
  if (step === "late" && x.n === 200) return "That's for when they're the one in a hurry — here you're the one who's late.";
  if (x.vy === true && !who.vy) return `Correct, but stiff — you're on ти terms with ${who.whoRu}.`;
  if (x.vy === false && who.vy) return `That's the ти form — you call ${who.whoRu} ви.`;
  if (who.vy && (x.tone === "casual" || x.tone === "funny")) return `Too casual for ${who.whoRu} — you call them ви.`;
  if (x.addressee === "m" && who.g === "f") return `«сам» is for a man — to ${who.whoRu} say «сама».`;
  return null;
}

const shuffled = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

/** Four lines for this moment: one that fits, one that fits the job but not the person (when there is one), and lines that do the wrong job. */
export function passOptions(step: PassStep, who: Passer, forms: "m" | "f"): { x: KdPhrase; why: string | null }[] {
  const pool = forSpeaker(PHRASES, forms).filter((x) => partOf(x) === 2);
  const fits = pool.filter((x) => RIGHT_FROM[step].includes(x.cat) && !passMisfit(x, step, who));
  // when replying, an answer with an ask-back is the ideal walk-by line — offer it most of the time
  const combos = fits.filter((x) => roleOf(x) === "combo");
  const right = step === "reply" && combos.length && Math.random() < 0.7 ? shuffled(combos)[0] : shuffled(fits)[0];
  const chosen: KdPhrase[] = [right];
  const register = shuffled(pool.filter((x) => FITS[step].includes(x.cat) && passMisfit(x, step, who)));
  if (register[0]) chosen.push(register[0]);
  for (const cats of shuffled(WRONG_FROM[step])) {
    if (chosen.length >= 4) break;
    const y = shuffled(pool.filter((x) => cats.includes(x.cat) && !chosen.includes(x)))[0];
    if (y) chosen.push(y);
  }
  return shuffled(chosen).map((x) => ({ x, why: passMisfit(x, step, who) }));
}

/** Best possible reply: an answer that also asks back. */
export const asksBack = (x: KdPhrase) => roleOf(x) === "combo";
