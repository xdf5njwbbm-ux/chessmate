// "Как дела?" — 200 phrases in 20 categories, in two parts:
//   1. Answers (1–100): 100 ways to answer "How are you?".
//   2. In passing (101–200): quick lines for walking past someone — hellos,
//      "how are you?", "what's up?", "I'm great", "I'm good", "and you?",
//      bye, "gotta run".
// Every phrase has a level, a tone (who it's right for) and a note on when to
// use it. Gendered phrases say who says them and give the other form;
// ты/вы-specific phrases say which.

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
  /** Only for one register: true = the polite вы form, false = the ты form. Unset = fine with both. */
  vy?: boolean;
  /** Written to a man (сам); a woman is asked with «сама». */
  addressee?: "m";
};

export type Part = 1 | 2;
export type Category = { id: number; part: Part; role: Role; title: string; ru: string; blurb: string };

export const PARTS: { id: Part; title: string; ru: string; blurb: string }[] = [
  { id: 1, title: "Answers", ru: "Ответы", blurb: "100 ways to answer «Как дела?» — from polite to romantic to funny." },
  { id: 2, title: "In passing", ru: "На ходу", blurb: "100 quick lines for walking past someone: hi, how are you, what's up, I'm great, I'm good, and you?, bye." },
];

export const CATEGORIES: Category[] = [
  { id: 1, part: 1, role: "answer", title: "I'm good", ru: "Всё хорошо", blurb: "The everyday answers — from a polite «хорошо, спасибо» to an excited «лучше не бывает»." },
  { id: 2, part: 1, role: "answer", title: "I'm doing better", ru: "Уже лучше", blurb: "After an illness or a hard time, when the other person knows something was wrong." },
  { id: 3, part: 1, role: "answer", title: "Average, nothing special", ru: "Нормально", blurb: "What Russians really say most of the time. «Нормально» is not negative." },
  { id: 4, part: 1, role: "answer", title: "Tired or busy", ru: "Устал", blurb: "Long day, lots of work. Many of these change with who's speaking." },
  { id: 5, part: 1, role: "answer", title: "Happy and excited", ru: "Я счастлив", blurb: "Good news, a great mood, a great day." },
  { id: 6, part: 1, role: "answer", title: "Not a great day", ru: "Не очень", blurb: "Honest answers for people you trust — expect them to ask what happened." },
  { id: 7, part: 1, role: "answer", title: "Romantic", ru: "Для любимого человека", blurb: "For your partner only. Several change with who you're talking to." },
  { id: 8, part: 1, role: "answer", title: "Funny and playful", ru: "С юмором", blurb: "Jokes Russians actually make — mostly for friends." },
  { id: 9, part: 1, role: "answer", title: "Natural, relaxed", ru: "Как в жизни", blurb: "Short, real-life answers you'll hear every day." },
  { id: 10, part: 1, role: "answer", title: "More advanced", ru: "Посложнее", blurb: "Longer B1–B2 answers that sound thoughtful and adult." },
  { id: 11, part: 2, role: "hello", title: "Quick hellos", ru: "Привет!", blurb: "The first word as you pass someone. Pick it by ты or вы — and by the time of day." },
  { id: 12, part: 2, role: "ask", title: "How are you?", ru: "Как дела?", blurb: "Ten ways to ask. In Russian it's a real question — expect (and give) a short real answer." },
  { id: 13, part: 2, role: "ask", title: "What's going on?", ru: "Что нового?", blurb: "What's new, what's up, what are you up to — when you have a few more seconds." },
  { id: 14, part: 2, role: "answer", title: "I'm great", ru: "Отлично!", blurb: "Upbeat one-liners for walking past — from a polite «Отлично, спасибо!» to slangy «Огонь!»." },
  { id: 15, part: 2, role: "answer", title: "I'm good", ru: "Хорошо", blurb: "Calm, everyday «I'm fine» — the answers you'll actually use most." },
  { id: 16, part: 2, role: "back", title: "How about you?", ru: "А ты?", blurb: "Always ask back. ты for friends, вы for anyone you're polite with." },
  { id: 17, part: 2, role: "combo", title: "Answer and ask back", ru: "Хорошо, а ты?", blurb: "The whole walking-by reply in one breath: answer, then turn it around." },
  { id: 18, part: 2, role: "hello", title: "Hi back", ru: "И тебе привет!", blurb: "When they greet you first — echoes, «good to see you» and «long time no see»." },
  { id: 19, part: 2, role: "bye", title: "Bye on the move", ru: "Пока!", blurb: "Quick goodbyes and wishes as you keep walking." },
  { id: 20, part: 2, role: "bye", title: "Gotta run", ru: "Бегу!", blurb: "Polite ways to keep moving when you can't stop to chat." },
];

const CAT_BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));
export const catOf = (x: KdPhrase) => CAT_BY_ID.get(x.cat)!;
export const roleOf = (x: KdPhrase) => catOf(x).role;
export const partOf = (x: KdPhrase) => catOf(x).part;
/** Answers to «Как дела?» — plain answers and answer-plus-ask-back. */
export const isAnswer = (x: KdPhrase) => roleOf(x) === "answer" || roleOf(x) === "combo";

export const TONES: Record<Tone, { label: string; who: string; cls: string }> = {
  formal: { label: "Polished", who: "Good with your boss, clients and anyone you call вы.", cls: "text-sky border-sky/30 bg-sky/10" },
  neutral: { label: "Everyday", who: "Safe with anyone — friends, coworkers, neighbours.", cls: "text-accent-soft border-accent/30 bg-accent/10" },
  casual: { label: "Casual", who: "Friends and family.", cls: "text-fog border-white/15 bg-white/[0.06]" },
  romantic: { label: "Romantic", who: "Your partner only.", cls: "text-[#ff9ec4] border-[#ff9ec4]/30 bg-[#ff9ec4]/10" },
  funny: { label: "Funny", who: "Friends and relaxed coworkers.", cls: "text-gold border-gold/30 bg-gold/10" },
};

/** Asking back is half the conversation. */
export const ASK_BACK = [
  { ru: "А у тебя?", en: "And you? (to a friend — ты)" },
  { ru: "А у вас?", en: "And you? (polite — вы)" },
  { ru: "А ты как?", en: "And how are you? (casual)" },
];

const p = (n: number, cat: number, ru: string, en: string, level: KdLevel, tone: Tone, note: string, extra: Partial<KdPhrase> = {}): KdPhrase => ({ n, cat, ru, en, level, tone, note, ...extra });
const TY = { vy: false };
const VY = { vy: true };

export const PHRASES: KdPhrase[] = [
  // 1 — I'm good
  p(1, 1, "Хорошо, спасибо.", "Good, thank you.", "A1", "neutral", "The safe default — fine with anyone, from a friend to your boss. Then ask back: «А у тебя?» or «А у вас?»."),
  p(2, 1, "Всё хорошо.", "Everything's good.", "A1", "neutral", "Literally \"everything is good\": Russians answer about life in general, not just today."),
  p(3, 1, "У меня всё хорошо.", "Everything's good with me.", "A1", "neutral", "У меня (\"with me\") makes it a little fuller. It flows straight into «А у тебя?»."),
  p(4, 1, "Отлично!", "Excellent!", "A1", "neutral", "Short and upbeat. Sounds genuinely positive — fine with anyone."),
  p(5, 1, "Прекрасно!", "Wonderful!", "A1", "neutral", "A little warmer and more elegant than отлично."),
  p(6, 1, "Замечательно!", "Wonderful!", "A2", "neutral", "Enthusiastic — best when something good really happened."),
  p(7, 1, "Всё отлично.", "Everything's great.", "A1", "neutral", "Calm and confident: \"all's great\"."),
  p(8, 1, "Не жалуюсь.", "Can't complain.", "A2", "neutral", "Modest and very Russian: things are fine, no need to boast. Great with coworkers."),
  p(9, 1, "Всё супер!", "Everything's great!", "A1", "casual", "Young and casual. Fine with friends, a bit too informal for your boss."),
  p(10, 1, "Лучше не бывает.", "Couldn't be better.", "A2", "casual", "Enthusiastic — but said with a sigh it's ironic and means the opposite!"),

  // 2 — I'm doing better
  p(11, 2, "Уже лучше.", "Better now.", "A1", "neutral", "Use it when the other person knows you were ill or having a hard time."),
  p(12, 2, "Мне уже лучше.", "I'm feeling better now.", "A1", "neutral", "Мне лучше = I feel better: the feeling \"happens to me\", so it's мне (dative), not я."),
  p(13, 2, "С каждым днём лучше.", "Better every day.", "A2", "neutral", "A reassuring answer while you're recovering. Often «с каждым днём всё лучше»."),
  p(14, 2, "Сегодня намного лучше.", "Much better today.", "A2", "neutral", "Намного = much, with comparatives: намного лучше, намного легче."),
  p(15, 2, "Постепенно становится лучше.", "It's gradually getting better.", "B1", "neutral", "Постепенно = gradually. Calm, slightly bookish."),
  p(16, 2, "Уже намного лучше, спасибо.", "Much better now, thank you.", "A2", "formal", "The polite version with спасибо — right for coworkers or your boss asking about your health."),
  p(17, 2, "Всё налаживается.", "Things are getting better.", "B1", "neutral", "\"Things are sorting themselves out\" — after a problem, a breakup or a tough stretch."),
  p(18, 2, "Жизнь налаживается.", "Life is getting back on track.", "B1", "casual", "Optimistic with a smile — it's also a well-known catchphrase. With friends."),
  p(19, 2, "Не так плохо, как раньше.", "Not as bad as before.", "A2", "neutral", "Honest and modest. Так… как = as… as."),
  p(20, 2, "Потихоньку прихожу в себя.", "I'm slowly getting back to myself.", "B1", "casual", "Приходить в себя = to come round, to recover — after illness, a shock or a brutal week."),

  // 3 — Average
  p(21, 3, "Нормально.", "Fine.", "A1", "neutral", "The most common real answer in Russia. It means \"fine\" — not \"meh\". Russians don't oversell."),
  p(22, 3, "Всё нормально.", "Everything's okay.", "A1", "neutral", "Also used to reassure: «Всё нормально, не волнуйся» — it's all fine, don't worry."),
  p(23, 3, "Ничего особенного.", "Nothing special.", "A2", "neutral", "When life is just ordinary. Also answers «Что нового?»."),
  p(24, 3, "Как обычно.", "As usual.", "A1", "neutral", "Short and natural."),
  p(25, 3, "Всё по-старому.", "Same as always.", "A2", "casual", "\"Same old\" — typical with a friend you haven't seen for a while."),
  p(26, 3, "Пойдёт.", "It's alright.", "A2", "casual", "Very casual \"it'll do\". With friends, not your boss."),
  p(27, 3, "Так себе.", "So-so.", "A1", "casual", "Honest \"so-so\". Expect the follow-up «А что случилось?»."),
  p(28, 3, "Не очень.", "Not great.", "A1", "casual", "Invites them to ask why — say it to people you'd tell."),
  p(29, 3, "Бывает и лучше.", "Could be better.", "A2", "casual", "A light way to admit things aren't great."),
  p(30, 3, "Жить можно.", "It's livable.", "B1", "casual", "Wry and a bit funny: \"one can live\". With friends."),

  // 4 — Tired or busy
  p(31, 4, "Немного устал.", "I'm a little tired.", "A1", "neutral", "Said by a man. Устал looks like past tense but means \"I'm tired\" now.", { speaker: "m", other: "Немного устала." }),
  p(32, 4, "Немного устала.", "I'm a little tired.", "A1", "neutral", "Said by a woman — the past-tense ending -а.", { speaker: "f", other: "Немного устал." }),
  p(33, 4, "Очень устал.", "I'm very tired.", "A1", "neutral", "Said by a man. Very tired? Russians also say «устал как собака» — tired as a dog.", { speaker: "m", other: "Очень устала." }),
  p(34, 4, "Очень устала.", "I'm very tired.", "A1", "neutral", "Said by a woman — the -а ending on устала shows it.", { speaker: "f", other: "Очень устал." }),
  p(35, 4, "Сегодня был тяжёлый день.", "Today was a hard day.", "A2", "neutral", "Тяжёлый = heavy, hard. It invites sympathy — friends, family, your partner."),
  p(36, 4, "Много работы.", "Lots of work.", "A1", "neutral", "The classic busy answer — perfect with coworkers. Много + genitive: работы."),
  p(37, 4, "Очень занят.", "I'm very busy.", "A1", "neutral", "Said by a man. Careful: on its own it can sound like \"no time for you\" — add a smile or «но всё хорошо».", { speaker: "m", other: "Очень занята." }),
  p(38, 4, "Очень занята.", "I'm very busy.", "A1", "neutral", "Said by a woman. The stress moves to the end: занята́.", { speaker: "f", other: "Очень занят." }),
  p(39, 4, "Немного вымотался.", "I'm a little worn out.", "B1", "casual", "Said by a man. Вымотаться = to be worn out — stronger and more casual than устал.", { speaker: "m", other: "Немного вымоталась." }),
  p(40, 4, "Хочу просто отдохнуть.", "I just want to rest.", "A2", "casual", "Honest and relaxed. Просто = just."),

  // 5 — Happy and excited
  p(41, 5, "Я счастлив!", "I'm happy!", "A2", "casual", "Said by a man. Pronounced «щасли́в» — the т is silent. A strong word: real happiness, not just \"fine\".", { speaker: "m", other: "Я счастлива!" }),
  p(42, 5, "Я счастлива!", "I'm happy!", "A2", "casual", "Said by a woman. Pronounced «щасли́ва».", { speaker: "f", other: "Я счастлив!" }),
  p(43, 5, "Я в отличном настроении.", "I'm in a great mood.", "A2", "neutral", "В … настроении = in a … mood (prepositional). Fine with anyone."),
  p(44, 5, "Настроение отличное!", "My mood is great!", "A2", "neutral", "The same idea, more spoken — настроение comes first."),
  p(45, 5, "Сегодня прекрасный день.", "It's a wonderful day today.", "A1", "neutral", "Cheerful — about the day itself."),
  p(46, 5, "Не могу перестать улыбаться.", "I can't stop smiling.", "B1", "casual", "Warm and expressive — for sharing good news with friends or your partner."),
  p(47, 5, "Я очень рад тебя слышать.", "I'm really happy to hear from you.", "A2", "casual", "Said by a man, on the phone (слышать = to hear). In person: «рад тебя видеть».", { speaker: "m", other: "Я очень рада тебя слышать." }),
  p(48, 5, "Я очень рада тебя слышать.", "I'm really happy to hear from you.", "A2", "casual", "Said by a woman, on the phone. In person: «рада тебя видеть».", { speaker: "f", other: "Я очень рад тебя слышать." }),
  p(49, 5, "Сегодня всё складывается хорошо.", "Everything's going well today.", "B1", "neutral", "Складываться = to work out, to come together."),
  p(50, 5, "Я на седьмом небе от счастья.", "I'm over the moon.", "B1", "casual", "Literally \"in the seventh heaven\" — for big news: a new job, love."),

  // 6 — Not a great day
  p(51, 6, "Не очень хорошо.", "Not very well.", "A1", "neutral", "Honest. The other person will usually ask what happened."),
  p(52, 6, "Сегодня не лучший день.", "Today isn't the best day.", "A2", "neutral", "Softer than \"bad\" — fine at work."),
  p(53, 6, "Немного грустно.", "I'm a little sad.", "A2", "casual", "Грустно is impersonal (мне грустно). Share it with friends or your partner."),
  p(54, 6, "Я расстроен.", "I'm upset.", "A2", "casual", "Said by a man — upset about something specific.", { speaker: "m", other: "Я расстроена." }),
  p(55, 6, "Я расстроена.", "I'm upset.", "A2", "casual", "Said by a woman — upset or disappointed about something specific.", { speaker: "f", other: "Я расстроен." }),
  p(56, 6, "У меня был тяжёлый день.", "I've had a hard day.", "A2", "neutral", "У меня был = I had. A natural opening to talk about your day."),
  p(57, 6, "Немного нервничаю.", "I'm a little nervous.", "A2", "neutral", "Нервничать = to be nervous — before an exam, an interview, a date."),
  p(58, 6, "Я переживаю из-за работы.", "I'm worried about work.", "B1", "neutral", "Переживать = to worry. Из-за + genitive = because of: из-за работы."),
  p(59, 6, "Просто устал от всего.", "I'm just tired of everything.", "B1", "casual", "Said by a man. It's heavy — only with people close to you. Устать от + genitive = to be tired of.", { speaker: "m", other: "Просто устала от всего." }),
  p(60, 6, "Надеюсь, завтра будет лучше.", "I hope tomorrow will be better.", "A2", "neutral", "A hopeful ending to a bad-day answer."),

  // 7 — Romantic
  p(61, 7, "Теперь намного лучше, потому что ты написала.", "Much better now, because you texted me.", "B1", "romantic", "Said to a woman: написала agrees with her. To a man: «ты написал».", { toMan: "Теперь намного лучше, потому что ты написал." }),
  p(62, 7, "Было хорошо, а теперь ещё лучше.", "It was good, and now it's even better.", "A2", "romantic", "Light and flirty — the \"because of you\" is understood."),
  p(63, 7, "Теперь, когда я говорю с тобой, всё прекрасно.", "Now that I'm talking to you, everything's wonderful.", "B1", "romantic", "Sweet and a little dramatic — perfect on a call."),
  p(64, 7, "Скучаю по тебе.", "I miss you.", "A2", "romantic", "Скучать по + dative: по тебе. Also fine with very close family."),
  p(65, 7, "Мне тебя не хватает.", "I miss you (I miss having you around).", "B1", "romantic", "Literally \"you're not enough for me\" — deeper than скучаю."),
  p(66, 7, "Было бы лучше, если бы ты была рядом.", "It would be better if you were here.", "B1", "romantic", "\"Would\" = бы + past. Said to a woman (была); to a man: был.", { toMan: "Было бы лучше, если бы ты был рядом." }),
  p(67, 7, "Я улыбаюсь, потому что думаю о тебе.", "I'm smiling because I'm thinking about you.", "A2", "romantic", "Думать о + prepositional: о тебе. Sweet and simple."),
  p(68, 7, "Теперь у меня есть повод улыбаться.", "Now I have a reason to smile.", "B1", "romantic", "Повод = a reason, an occasion. Playfully romantic."),
  p(69, 7, "Всё хорошо, особенно когда ты рядом.", "Everything's good, especially when you're around.", "A2", "romantic", "Особенно = especially. Warm — great in person."),
  p(70, 7, "А ты украсила мой день!", "And you've brightened my day!", "B1", "romantic", "Said to a woman (украсила); to a man: украсил. \"You made my day\" copied word for word («ты сделала мой день») is understood, but sounds translated.", { toMan: "А ты украсил мой день!" }),

  // 8 — Funny
  p(71, 8, "Живой, и это уже хорошо!", "Alive — and that's already something!", "A2", "funny", "Said by a man; a woman says «Живая». A joke for friends.", { speaker: "m", other: "Живая, и это уже хорошо!" }),
  p(72, 8, "Пока не жалуюсь!", "Can't complain — yet!", "A2", "funny", "A playful twist on «не жалуюсь»: пока = for now."),
  p(73, 8, "Лучше, чем вчера!", "Better than yesterday!", "A2", "funny", "Light and positive — fine with coworkers too."),
  p(74, 8, "Как огурчик!", "Fit as a fiddle!", "B1", "funny", "Literally \"like a little cucumber\" — fresh and in great shape. Old-fashioned, and that's why it's funny."),
  p(75, 8, "Держусь!", "Hanging in there!", "A2", "funny", "Half a joke, half the truth. Very common."),
  p(76, 8, "Выживаю!", "Surviving!", "A2", "funny", "Dramatic joke about a busy week."),
  p(77, 8, "Как обычно, пытаюсь покорить мир.", "As usual, trying to conquer the world.", "B1", "funny", "Mock-serious ambition. With friends."),
  p(78, 8, "Всё под контролем. Почти.", "Everything's under control. Almost.", "A2", "funny", "The pause before «почти» is the joke."),
  p(79, 8, "Лучше, чем моя зарплата!", "Better than my paycheck!", "B1", "funny", "Funny with friends — never with your boss!"),
  p(80, 8, "Жду выходных!", "Waiting for the weekend!", "A1", "funny", "The universal office joke — safe with coworkers. Ждать + genitive: выходных."),

  // 9 — Natural, relaxed
  p(81, 9, "Да всё потихоньку.", "Oh, getting by.", "A2", "casual", "One of the most common real answers. Да here is a filler (\"oh, well\"), not \"yes\"."),
  p(82, 9, "Работаю, живу, не жалуюсь.", "Working, living, can't complain.", "A2", "casual", "Three short verbs in a row — relaxed and natural."),
  p(83, 9, "Занимаюсь своими делами.", "Just doing my own thing.", "B1", "casual", "Свои дела = your own stuff. Заниматься + instrumental: своими делами."),
  p(84, 9, "Ничего нового.", "Nothing new.", "A1", "neutral", "Also the answer to «Что нового?» (What's new?)."),
  p(85, 9, "Всё идёт своим чередом.", "Everything's going as usual.", "B2", "neutral", "A set phrase: life is going the way it should."),
  p(86, 9, "Понемногу.", "Little by little.", "A2", "casual", "Short and easy-going, like «потихоньку»."),
  p(87, 9, "Пока всё спокойно.", "All quiet for now.", "A2", "neutral", "Calm, slightly cautious — пока = for now."),
  p(88, 9, "Есть хорошие новости!", "I have some good news!", "A2", "neutral", "Say it when you want them to ask «Какие?» (What news?)."),
  p(89, 9, "Сегодня много планов.", "I have a lot of plans today.", "A2", "neutral", "Busy but positive. Много + genitive plural: планов."),
  p(90, 9, "Просто наслаждаюсь жизнью.", "Just enjoying life.", "B1", "casual", "Наслаждаться + instrumental: жизнью."),

  // 10 — More advanced
  p(91, 10, "В целом всё неплохо.", "Overall, things aren't bad.", "B1", "neutral", "В целом = overall; неплохо (\"not bad\") means pretty good."),
  p(92, 10, "Не могу сказать, что всё идеально.", "I can't say everything's perfect.", "B1", "formal", "Honest but measured — good with colleagues."),
  p(93, 10, "Бывают взлёты и падения.", "There are ups and downs.", "B2", "neutral", "Philosophical. Взлёт = take-off, падение = fall."),
  p(94, 10, "Стараюсь сохранять позитивный настрой.", "I'm trying to stay positive.", "B2", "formal", "Настрой = attitude, mindset. Mature and fine at work."),
  p(95, 10, "Сейчас у меня довольно насыщенный период.", "I'm going through a pretty busy period.", "B2", "formal", "Насыщенный = full, intense. Polished — good with your boss or clients."),
  p(96, 10, "Есть над чем поработать, но всё движется вперёд.", "There's room to improve, but things are moving forward.", "B2", "formal", "Есть над чем поработать = there's work to do. Constructive and professional."),
  p(97, 10, "Не всё так просто, но я справляюсь.", "It's not all that easy, but I'm managing.", "B1", "neutral", "Справляться = to cope, to manage. Honest and strong."),
  p(98, 10, "В последнее время всё складывается довольно удачно.", "Things have been going pretty well lately.", "B2", "formal", "В последнее время = lately; удачно = well, luckily."),
  p(99, 10, "Я благодарен за то, что у меня есть.", "I'm grateful for what I have.", "B1", "casual", "Said by a man; a woman says благодарна. Thoughtful — friends, family, your partner.", { speaker: "m", other: "Я благодарна за то, что у меня есть." }),
  p(100, 10, "Главное, что все близкие здоровы.", "The main thing is that everyone close to me is healthy.", "B1", "neutral", "A very Russian answer: the health of the people you love comes first."),

  // ======================================================== Part 2 — In passing

  // 11 — Quick hellos
  p(101, 11, "Привет!", "Hi!", "A1", "casual", "The everyday hi for anyone you call ты — friends, classmates, coworkers your age.", TY),
  p(102, 11, "Здравствуйте!", "Hello! (polite)", "A1", "formal", "The polite hello for anyone you call вы — neighbours, older people, your boss. The first в is silent: «здра́ствуйте».", VY),
  p(103, 11, "Добрый день!", "Good afternoon!", "A1", "neutral", "Safe with anyone from about noon to 6 pm — the go-to hello at work and in shops."),
  p(104, 11, "Доброе утро!", "Good morning!", "A1", "neutral", "Until about noon. Friends shorten it to just «Доброе!»."),
  p(105, 11, "Добрый вечер!", "Good evening!", "A1", "neutral", "From about 6 pm. «Спокойной ночи» is only for going to bed — never a hello."),
  p(106, 11, "Приветик!", "Hiya!", "A2", "casual", "A cute, soft привет with the diminutive -ик. Close friends and your partner.", TY),
  p(107, 11, "Здоро́во!", "Hey!", "A2", "casual", "Guy-to-guy hello between friends, stress on the last о. Stressed at the start, здо́рово means «great!».", TY),
  p(108, 11, "Салют!", "Hi there!", "A2", "casual", "Borrowed from the French «salut» — breezy and a bit retro. Friends only.", TY),
  p(109, 11, "Хай!", "Hi! (straight from English)", "A1", "casual", "From the English «hi» — young people and texts. Fine with friends, never with your boss.", TY),
  p(110, 11, "Здравствуй!", "Hello! (to someone you call ты)", "A2", "neutral", "The ты version of здравствуйте — warmer than a stiff hello, less slangy than привет. Older people often say it to younger ones.", TY),

  // 12 — How are you?
  p(111, 12, "Как дела?", "How are you?", "A1", "neutral", "The universal question. It's a real question in Russian — people expect a short, real answer."),
  p(112, 12, "Как ты?", "How are you? (to a friend)", "A1", "casual", "More personal than как дела — it's about you, not your affairs. Friends, family, your partner.", TY),
  p(113, 12, "Как вы?", "How are you? (polite)", "A1", "formal", "The вы version of «Как ты?» — caring and polite. Lovely with an older neighbour.", VY),
  p(114, 12, "Как у вас дела?", "How are things with you? (polite)", "A2", "formal", "The full polite form. «Как ваши дела?» means the same.", VY),
  p(115, 12, "Как жизнь?", "How's life?", "A1", "neutral", "Very common and friendly — like «how's life treating you?». A typical answer: «Да потихоньку»."),
  p(116, 12, "Как сам?", "How you doing?", "A2", "casual", "Lit. «how's yourself?» — relaxed guy-talk. To a woman: «Как сама?».", { vy: false, addressee: "m" }),
  p(117, 12, "Как поживаешь?", "How are you getting on?", "A2", "neutral", "Warmer and a little old-fashioned — nice for someone you haven't seen for a while. Polite form: «Как поживаете?».", TY),
  p(118, 12, "Как настроение?", "How's your mood?", "A2", "neutral", "Light and friendly — very common between friends and coworkers. Answer: «Отличное!»."),
  p(119, 12, "Как делишки?", "How're things?", "A2", "casual", "A cutesy diminutive of дела — playful and affectionate. Close friends, kids, your partner.", TY),
  p(120, 12, "Как оно?", "How's it going?", "B1", "casual", "Lit. «how is it?» — a very casual «how's it going». Close friends; the answer is usually «Да ничего».", TY),

  // 13 — What's going on?
  p(121, 13, "Что нового?", "What's new?", "A1", "neutral", "The classic follow-up to «как дела». Easy answers: «Ничего нового» or «Всё по-старому»."),
  p(122, 13, "Что новенького?", "Anything new?", "A2", "casual", "Softer and chattier than что нового, thanks to the diminutive -еньк-."),
  p(123, 13, "Что слышно?", "What's going on?", "B1", "casual", "Lit. «what's heard?» — old-school and friendly: any news in your life?"),
  p(124, 13, "Какие новости?", "Any news?", "A2", "neutral", "Direct and easy. Fine with coworkers too."),
  p(125, 13, "Что делаешь?", "What are you up to?", "A1", "casual", "Lit. «what are you doing?» — when you bump into a friend or text them.", TY),
  p(126, 13, "Чем занимаешься?", "What are you up to these days?", "A2", "casual", "Can mean right now or these days in general — work, studies, life. Заниматься + instrumental: чем.", TY),
  p(127, 13, "Что у тебя происходит?", "What's going on with you?", "A2", "casual", "The closest match to «what's going on?» — caring, invites a real answer. «Что происходит?» alone sounds alarmed: «what's happening here?!».", TY),
  p(128, 13, "Как там у тебя?", "How's it going over there?", "A2", "casual", "Там makes it about your life wherever you are — very natural on the phone or in passing.", TY),
  p(129, 13, "Что как?", "What's up?", "B1", "casual", "Street-short «what's up». Friends only — the answer is usually «Да нормально».", TY),
  p(130, 13, "Куда спешишь?", "Where are you rushing off to?", "A2", "casual", "Perfect when someone is clearly on the move. Answer: «На работу!» or «Домой!».", TY),

  // 14 — I'm great
  p(131, 14, "Супер!", "Great!", "A1", "casual", "One upbeat word — perfect while passing a friend."),
  p(132, 14, "Отлично, спасибо!", "Great, thanks!", "A1", "neutral", "Adding спасибо makes it polite enough for anyone, even your boss."),
  p(133, 14, "Всё классно!", "Everything's great!", "A1", "casual", "Классно = cool, great. Young and friendly."),
  p(134, 14, "Шикарно!", "Fantastic!", "A2", "casual", "Lit. «chic» — enthusiastic and a bit showy. With friends."),
  p(135, 14, "Великолепно!", "Magnificent!", "A2", "neutral", "A big word said with a smile — cheerful and a little theatrical."),
  p(136, 14, "Лучше всех!", "Better than anyone!", "A2", "funny", "Playful bragging — a very common comeback between friends. Say it with a grin."),
  p(137, 14, "Всё путём!", "All on track!", "B1", "casual", "Slangy «all on track» — relaxed and easy-going. Not for your boss."),
  p(138, 14, "Всё просто отлично!", "Everything's just great!", "A1", "neutral", "Просто adds emphasis: «just great». Upbeat with anyone."),
  p(139, 14, "Огонь!", "Awesome!", "B1", "casual", "Modern slang: «fire» = awesome. Young friends only."),
  p(140, 14, "Всё круто!", "Everything's awesome!", "A1", "casual", "Круто = cool, awesome. Everyday youth talk."),

  // 15 — I'm good
  p(141, 15, "Хорошо!", "Good!", "A1", "neutral", "The shortest safe answer — a smile and «Хорошо!» is plenty while walking by."),
  p(142, 15, "Неплохо.", "Not bad.", "A1", "neutral", "Means «pretty good» — Russians love understatement."),
  p(143, 15, "Неплохо, спасибо.", "Not bad, thanks.", "A1", "formal", "Polite and modest — great with coworkers and your boss."),
  p(144, 15, "Нормально, спасибо.", "Fine, thanks.", "A1", "neutral", "The most typical real answer, made polite with спасибо."),
  p(145, 15, "Норм.", "Fine.", "A2", "casual", "Clipped нормально — texts and young friends. Too casual for anyone you call вы.", TY),
  p(146, 15, "Ничего.", "Alright.", "A2", "neutral", "Here ничего means «alright, not bad» — not «nothing». Often «Да ничего»."),
  p(147, 15, "Всё в порядке.", "Everything's fine.", "A1", "neutral", "Calm and reassuring — also the answer when someone looks worried about you."),
  p(148, 15, "Всё ок!", "All OK!", "A1", "casual", "«Окей» is everywhere in modern Russian. Friends and coworkers your age."),
  p(149, 15, "Порядок!", "All good!", "A2", "casual", "Short for «всё в порядке» — brisk, almost military. With friends."),
  p(150, 15, "Вполне хорошо.", "Pretty good.", "B1", "neutral", "Вполне = quite, fully. Measured and grown-up."),

  // 16 — How about you?
  p(151, 16, "А у тебя?", "And you? (to a friend)", "A1", "neutral", "The standard ask-back to a friend — lit. «and with you?», matching «как у тебя дела».", TY),
  p(152, 16, "А у вас?", "And you? (polite)", "A1", "formal", "The вы version — use it with anyone you call вы.", VY),
  p(153, 16, "А ты?", "You?", "A1", "casual", "The shortest ask-back. Perfect when you're walking past.", TY),
  p(154, 16, "А вы как?", "And how are you? (polite)", "A1", "formal", "Polite and warm — the вы version of «А ты как?».", VY),
  p(155, 16, "А как ты?", "And how about you?", "A1", "neutral", "The stress falls on ты: your turn to talk.", TY),
  p(156, 16, "А сам как?", "And yourself?", "A2", "casual", "Lit. «and yourself?» — guy-talk. To a woman: «А сама как?».", { vy: false, addressee: "m" }),
  p(157, 16, "А у тебя как дела?", "And how are things with you?", "A1", "neutral", "The full sentence — clear and friendly.", TY),
  p(158, 16, "А у вас как дела?", "And how are things with you? (polite)", "A1", "formal", "The full polite form — neighbours, older people, your boss.", VY),
  p(159, 16, "Ну а ты как поживаешь?", "And how have you been?", "A2", "casual", "Warm — good with someone you haven't seen for ages. Ну а = «well, and…».", TY),
  p(160, 16, "А у тебя что нового?", "And what's new with you?", "A2", "neutral", "Turns the question back when they asked «Что нового?».", TY),

  // 17 — Answer and ask back
  p(161, 17, "Хорошо, а ты?", "Good, and you?", "A1", "neutral", "The perfect walking-by reply: answer and ask back in three words.", TY),
  p(162, 17, "Нормально, а у тебя?", "Fine, and you?", "A1", "neutral", "The most typical real exchange between friends and coworkers.", TY),
  p(163, 17, "Отлично, а у тебя как?", "Great, how about you?", "A1", "neutral", "Upbeat answer, friendly ask-back.", TY),
  p(164, 17, "Спасибо, хорошо. А вы?", "Fine, thank you. And you?", "A1", "formal", "Textbook-polite — perfect with your boss, a neighbour or an older person.", VY),
  p(165, 17, "Всё в порядке, спасибо. А у вас?", "Everything's fine, thanks. And you?", "A1", "formal", "Calm and polite — good at work.", VY),
  p(166, 17, "Неплохо, а сам как?", "Not bad, and you?", "A2", "casual", "Relaxed guy-talk. To a woman: «а сама как?».", { vy: false, addressee: "m" }),
  p(167, 17, "Потихоньку. А ты как?", "Getting by. And you?", "A2", "casual", "Relaxed and very Russian: a modest answer and a quick ask-back.", TY),
  p(168, 17, "Да норм, а у тебя?", "Fine, you?", "A2", "casual", "Super casual — да is just a filler here. Young friends.", TY),
  p(169, 17, "Всё супер, а ты как?", "Everything's great, how about you?", "A1", "casual", "Bright and friendly — great with friends.", TY),
  p(170, 17, "Хорошо, спасибо. А вы как поживаете?", "Good, thanks. And how are you getting on?", "A2", "formal", "Warm and polite — lovely with an older neighbour you see now and then.", VY),

  // 18 — Hi back
  p(171, 18, "И тебе привет!", "Hi to you too!", "A1", "casual", "The friendly echo when someone says привет first.", TY),
  p(172, 18, "Привет-привет!", "Hey, hi!", "A1", "casual", "Doubled for warmth — cheerful and very common.", TY),
  p(173, 18, "Рад тебя видеть!", "Good to see you!", "A2", "neutral", "Said by a man. To someone you call вы: «Рад вас видеть!».", { speaker: "m", other: "Рада тебя видеть!", vy: false }),
  p(174, 18, "Рада тебя видеть!", "Good to see you!", "A2", "neutral", "Said by a woman — рада agrees with her. To someone you call вы: «Рада вас видеть!».", { speaker: "f", other: "Рад тебя видеть!", vy: false }),
  p(175, 18, "Какие люди!", "Look who it is!", "A2", "funny", "Lit. «what people!» — a playful hello when you bump into someone you haven't seen in a while."),
  p(176, 18, "Сколько лет, сколько зим!", "It's been ages!", "B1", "casual", "Lit. «how many summers, how many winters!» — the classic for someone you haven't seen in ages."),
  p(177, 18, "Давно не виделись!", "Long time no see!", "A2", "neutral", "The plain everyday version — fine with anyone."),
  p(178, 18, "О, привет! Не ожидал тебя здесь увидеть!", "Oh, hi! Didn't expect to see you here!", "B1", "casual", "Said by a man (ожидал). Ожидать = to expect.", { speaker: "m", other: "О, привет! Не ожидала тебя здесь увидеть!", vy: false }),
  p(179, 18, "О, привет! Не ожидала тебя здесь увидеть!", "Oh, hi! Didn't expect to see you here!", "B1", "casual", "Said by a woman — the past tense ends in -а: ожидала.", { speaker: "f", other: "О, привет! Не ожидал тебя здесь увидеть!", vy: false }),
  p(180, 18, "Взаимно!", "Likewise!", "A2", "neutral", "The answer to «Рад тебя видеть!» or «Хорошего дня!» — one word, fine with anyone."),

  // 19 — Bye on the move
  p(181, 19, "Пока!", "Bye!", "A1", "casual", "The everyday bye for anyone you call ты. With вы, say «До свидания!».", TY),
  p(182, 19, "До свидания!", "Goodbye!", "A1", "formal", "The polite goodbye for anyone you call вы. In fast speech it sounds like «да сви́дания».", VY),
  p(183, 19, "Давай!", "See ya!", "A2", "casual", "Lit. «come on!» — the most common casual bye in real life, often «Давай, пока!». Totally natural on the street.", TY),
  p(184, 19, "Счастливо!", "Take care!", "A2", "neutral", "A warm bye that works with almost anyone. Pronounced «щасли́во» — the т is silent."),
  p(185, 19, "Увидимся!", "See you!", "A1", "casual", "Lit. «we'll see each other». Friends and coworkers."),
  p(186, 19, "Хорошего дня!", "Have a good day!", "A1", "neutral", "Safe with anyone. The answer: «И тебе!», «И вам!» or «Взаимно!»."),
  p(187, 19, "Удачи!", "Good luck!", "A1", "neutral", "Russians use it as a cheerful goodbye, not only before exams."),
  p(188, 19, "Всего доброго!", "All the best!", "A2", "formal", "Polite and warm — shops, neighbours, your boss."),
  p(189, 19, "И тебе того же!", "Same to you!", "A2", "casual", "The reply to «Хорошего дня!». Polite form: «И вам того же!».", TY),
  p(190, 19, "До встречи!", "See you soon!", "A1", "neutral", "Lit. «until the meeting» — best when you really will meet again soon."),

  // 20 — Gotta run
  p(191, 20, "Извини, бегу!", "Sorry, gotta run!", "A1", "casual", "The friendly way to keep walking. To someone you call вы: «Извините, бегу!».", TY),
  p(192, 20, "Извините, спешу!", "Sorry, I'm in a hurry!", "A2", "formal", "Polite: you'd love to chat, but you're running late.", VY),
  p(193, 20, "Потом поболтаем!", "Let's chat later!", "A2", "casual", "Поболтать = to chat. Friendly — it promises a real catch-up later."),
  p(194, 20, "Созвонимся!", "Let's talk on the phone!", "A2", "casual", "Lit. «we'll call each other» — the classic Russian «let's catch up» (whether or not anyone calls)."),
  p(195, 20, "Спишемся!", "Let's text!", "B1", "casual", "Lit. «we'll write to each other» — the texting version of созвонимся."),
  p(196, 20, "Опаздываю, прости!", "I'm late, sorry!", "A2", "casual", "Прости = sorry, to someone you call ты. To вы: «Опаздываю, простите!».", TY),
  p(197, 20, "Всё, бегу-бегу!", "Right, I'm off!", "A2", "funny", "Doubling бегу sounds cheerful and busy — a light way to wrap up."),
  p(198, 20, "Не могу говорить, давай позже!", "Can't talk — later!", "A2", "casual", "Clear but friendly. Позже = later.", TY),
  p(199, 20, "Приятно было увидеться!", "Nice seeing you!", "A2", "neutral", "Impersonal, so no gender endings to worry about. Fine with anyone."),
  p(200, 20, "Ладно, не буду задерживать!", "OK, I won't keep you!", "B1", "neutral", "The polite way to end a chat when they're the one in a hurry. To вы: «Не буду вас задерживать»."),
];

/** Phrases you'd say yourself: drops the other gender's version of speaker-specific phrases. */
export function forSpeaker(list: KdPhrase[], forms: "m" | "f") {
  return list.filter((x) => !x.speaker || x.speaker === forms);
}

/** The form to say: a romantic phrase changes with who you're talking to (a man talking to a woman by default). */
export function sayForm(x: KdPhrase, forms: "m" | "f") {
  return forms === "f" && x.toMan ? x.toMan : x.ru;
}

// ---------------------------------------------------------------- "Как дела?" simulator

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
  { id: "friend", who: "Dima, a friend, texts you", whoRu: "Дима", g: "m", vy: false, q: "Привет! Как дела?", qEn: "Hi! How are you?", good: ["neutral", "casual", "funny"], bad: { romantic: "That's romantic — a bit much for Dima. Save it for your partner.", formal: "Correct, but stiff for a friend — like answering a text with a business email." }, back: { ru: "Да тоже нормально, спасибо!", en: "Oh, fine too, thanks!" } },
  { id: "coworker", who: "Olga Petrovna, a senior coworker, in the morning", whoRu: "Ольга Петровна", g: "f", vy: true, q: "Доброе утро! Как ваши дела?", qEn: "Good morning! How are you?", good: ["formal", "neutral"], bad: { romantic: "Romantic — definitely not for a coworker!", casual: "A bit too casual for someone you call вы.", funny: "A joke can work with relaxed coworkers, but with Olga Petrovna keep it everyday." }, back: { ru: "Спасибо, всё хорошо.", en: "Thank you, all good." } },
  { id: "partner", who: "Nastya, your girlfriend, calls you", whoRu: "Настя", g: "f", vy: false, q: "Привет, солнце! Как ты?", qEn: "Hi, sunshine! How are you?", good: ["romantic", "casual", "neutral", "funny"], best: [7], bad: { formal: "Too formal for your girlfriend — she'll wonder what's wrong!" }, back: { ru: "Теперь отлично — я же с тобой говорю!", en: "Great now — I'm talking to you!" } },
  { id: "mom", who: "Your mum, on the phone", whoRu: "Мама", g: "f", vy: false, q: "Ну как ты там? Как дела?", qEn: "So how are you doing over there?", good: ["neutral", "casual"], best: [1, 5, 9], bad: { romantic: "That's for a partner — Mum will be confused.", formal: "Too formal for your mum!", funny: "Mums usually want a real answer first — joke after." }, back: { ru: "Да всё хорошо. Скучаем по тебе!", en: "All good. We miss you!" } },
  { id: "recovering", who: "Ira, a friend who knows you were ill", whoRu: "Ира", g: "f", vy: false, q: "Ну как ты? Тебе лучше?", qEn: "So how are you? Feeling better?", good: ["neutral", "casual", "formal"], best: [2], bad: { romantic: "Romantic — not for a friend.", funny: "She's worried about you — answer the question first, joke later." }, back: { ru: "У меня всё хорошо, спасибо. Береги себя!", en: "I'm fine, thanks. Take care of yourself!" } },
  { id: "neighbour", who: "Your neighbour, in the lift", whoRu: "Сосед", g: "m", vy: true, q: "Здравствуйте! Как жизнь?", qEn: "Hello! How's life?", good: ["neutral", "formal", "funny"], best: [1, 3, 9], bad: { romantic: "Romantic — not for a neighbour!", casual: "A bit too casual for someone you call вы — keep it light and everyday." }, back: { ru: "Да потихоньку, спасибо!", en: "Getting by, thanks!" } },
];

/** What the other person says back, by the kind of answer you gave. */
export function reaction(cat: number, s: Situation, forms: "m" | "f"): { ru: string; en: string } {
  const rad = s.g === "f" ? "Рада" : "Рад";
  const vy = s.vy;
  switch (cat) {
    case 1: case 14: return vy ? { ru: "Вот и замечательно!", en: "That's wonderful!" } : { ru: `Вот и отлично! ${rad} за тебя.`, en: "Great! Happy for you." };
    case 2: return vy ? { ru: `${rad} это слышать. Берегите себя!`, en: "Glad to hear it. Take care!" } : { ru: "Ну и хорошо! Береги себя.", en: "Good! Take care of yourself." };
    case 3: return { ru: "Ну, нормально — это тоже неплохо.", en: "Well, fine is not bad either." };
    case 4: return vy ? { ru: "Отдохните как следует!", en: "Get some proper rest!" } : { ru: "Отдохни как следует!", en: "Get some proper rest!" };
    case 5: return vy ? { ru: "Как здорово! Что случилось?", en: "How great! What happened?" } : { ru: "Ого! Что случилось? Рассказывай!", en: "Wow! What happened? Tell me!" };
    case 6: return vy ? { ru: "Сочувствую. Надеюсь, всё наладится.", en: "I'm sorry. I hope things get better." } : { ru: "Ой… Что случилось? Хочешь поговорить?", en: "Oh… What happened? Want to talk?" };
    case 7: return s.id === "partner"
      ? { ru: forms === "f" ? "Ой, ты такая милая!" : "Ой, ты такой милый!", en: "Aww, you're so sweet!" }
      : { ru: "Э-э… спасибо?", en: "Uh… thanks?" };
    case 8: return { ru: "Ха-ха! Понятно.", en: "Ha-ha! Got it." };
    case 9: case 15: return { ru: "Понятно. Ну и хорошо!", en: "Got it. Good!" };
    default: return { ru: "Звучит здорово. Так держать!", en: "Sounds great. Keep it up!" };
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
  { id: "friend", who: "Dima, a friend, across the street", whoRu: "Дима", g: "m", vy: false, open: { ru: "Привет! Как жизнь?", en: "Hi! How's life?" }, back: { ru: "Да тоже нормально.", en: "Oh, fine too." }, bye: { ru: "Ладно, давай, пока!", en: "OK, see ya, bye!" }, chat: { ru: "Слушай, есть минутка? Расскажи, что нового!", en: "Listen, got a minute? Tell me what's new!" } },
  { id: "coworker", who: "Olga Petrovna, a senior coworker, in the corridor", whoRu: "Ольга Петровна", g: "f", vy: true, open: { ru: "Доброе утро! Как ваши дела?", en: "Good morning! How are you?" }, back: { ru: "Спасибо, у меня тоже всё хорошо.", en: "Thank you, I'm fine too." }, bye: { ru: "Ну, хорошего дня!", en: "Well, have a good day!" }, chat: { ru: "Подождите, у вас есть минутка? Хотела кое-что обсудить.", en: "Wait, do you have a minute? I wanted to discuss something." } },
  { id: "neighbour", who: "Your neighbour, on the stairs", whoRu: "Сосед", g: "m", vy: true, open: { ru: "Здравствуйте! Как поживаете?", en: "Hello! How are you getting on?" }, back: { ru: "Да потихоньку, спасибо.", en: "Getting by, thanks." }, bye: { ru: "Ну, всего доброго!", en: "Well, all the best!" }, chat: { ru: "Слушайте, а вы слышали новости про наш дом?", en: "Say, have you heard the news about our building?" } },
  { id: "classmate", who: "Katya, a classmate, rushing past", whoRu: "Катя", g: "f", vy: false, open: { ru: "Приветик! Как ты?", en: "Hiya! How are you?" }, back: { ru: "Тоже супер!", en: "Great too!" }, bye: { ru: "Ой, мне пора. Увидимся!", en: "Oh, I've got to go. See you!" }, chat: { ru: "Подожди! Что у тебя нового? Сто лет тебя не видела!", en: "Wait! What's new with you? Haven't seen you in ages!" } },
  { id: "teammate", who: "Sasha, a coworker your age, by the coffee machine", whoRu: "Саша", g: "m", vy: false, open: { ru: "О, привет! Как настроение?", en: "Oh, hi! How's your mood?" }, back: { ru: "Отлично — пятница же!", en: "Great — it's Friday!" }, bye: { ru: "Ну, давай, хороших выходных!", en: "Well, see ya — have a good weekend!" }, chat: { ru: "Слушай, есть пять минут? Пойдём кофе выпьем!", en: "Listen, got five minutes? Let's grab a coffee!" } },
  { id: "boss", who: "Your manager, in the parking lot", whoRu: "Андрей Викторович", g: "m", vy: true, open: { ru: "Добрый день! Как дела?", en: "Good afternoon! How are you?" }, back: { ru: "Спасибо, у меня тоже всё в порядке.", en: "Thanks, all fine with me too." }, bye: { ru: "Ну, не буду задерживать. До свидания!", en: "Well, I won't keep you. Goodbye!" }, chat: { ru: "Кстати, у вас есть минута? Есть пара вопросов по отчёту.", en: "By the way, do you have a minute? I've got a couple of questions about the report." } },
  { id: "partner", who: "Nastya, your girlfriend, as you head out the door", whoRu: "Настя", g: "f", vy: false, open: { ru: "Ну что, как ты, солнце?", en: "So, how are you, sunshine?" }, back: { ru: "Я тоже хорошо! А теперь ещё лучше.", en: "I'm good too! And even better now." }, bye: { ru: "Беги, а то опоздаешь! Удачи!", en: "Go, or you'll be late! Good luck!" }, chat: { ru: "Подожди, посиди со мной ещё пять минут!", en: "Wait, sit with me five more minutes!" } },
  { id: "lady", who: "An older lady from your building", whoRu: "Соседка", g: "f", vy: true, open: { ru: "Здравствуйте! Как у вас дела?", en: "Hello! How are things with you?" }, back: { ru: "Ой, спасибо, ничего, потихоньку.", en: "Oh, thank you, alright, getting by." }, bye: { ru: "Ну, счастливо вам!", en: "Well, take care!" }, chat: { ru: "Ой, постойте! Я вам сейчас такое расскажу!", en: "Oh, wait! Have I got something to tell you!" } },
  { id: "oldfriend", who: "Max, an old friend you haven't seen in ages", whoRu: "Макс", g: "m", vy: false, open: { ru: "Ого, какие люди! Как ты?", en: "Whoa, look who it is! How are you?" }, back: { ru: "Да всё отлично! Сколько лет, сколько зим!", en: "All great! It's been ages!" }, bye: { ru: "Ладно, созвонимся!", en: "OK, let's talk on the phone!" }, chat: { ru: "Слушай, давай посидим где-нибудь, поболтаем!", en: "Listen, let's sit down somewhere and chat!" } },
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
      if (role === "ask") return "Answering a question with a question sounds odd in Russian (unlike «How are you?» — «How are you?» in English). Give a short answer first.";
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
  if (x.vy === true && !who.vy) return `Correct, but stiff — you're on ты terms with ${who.whoRu}.`;
  if (x.vy === false && who.vy) return `That's the ты form — you call ${who.whoRu} вы.`;
  if (who.vy && (x.tone === "casual" || x.tone === "funny")) return `Too casual for ${who.whoRu} — you call them вы.`;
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
