// The guided course: 12 sessions of five sentences, easiest first. For every sentence:
// a simple explanation, a reusable pattern, a mini-dialogue, a real conversation question,
// and a "twist": a new sentence built from the same pieces, for when the first is easy.
// {e} stands for the sentence itself, in the learner's own (masculine/feminine) form.

import { EXPRESSIONS, type Reg, type Sentence } from "../expressions/data.ts";
import { MORE } from "./more.ts";

export const ITEMS: Sentence[] = [...EXPRESSIONS, ...MORE];
export const item = (n: number) => ITEMS[n - 1];

export type Topic = "everyday" | "work" | "help" | "plans" | "friends" | "phone" | "travel" | "opinions" | "problems";
export const TOPIC_LABEL: Record<Topic, string> = {
  everyday: "Everyday", work: "Work", help: "Asking for help", plans: "Making plans", friends: "Friends and relationships",
  phone: "On the phone", travel: "Travel", opinions: "Opinions", problems: "Explaining problems",
};

export type Unit = { id: number; title: string; uk: string; level: string; ids: number[] };
export const UNITS: Unit[] = [
  { id: 1, title: "I'm here if you need me", uk: "Я поруч", level: "A2", ids: [1, 2, 3, 4, 6] },
  { id: 2, title: "Warm everyday words", uk: "Щодня", level: "A2", ids: [7, 17, 18, 22, 24] },
  { id: 3, title: "Making plans", uk: "Плани", level: "A2", ids: [33, 34, 35, 36, 37] },
  { id: 4, title: "On the phone", uk: "Телефоном", level: "A2–B1", ids: [38, 39, 40, 41, 42] },
  { id: 5, title: "What do you think?", uk: "Твоя думка", level: "B1", ids: [8, 19, 20, 21, 23] },
  { id: 6, title: "Travel", uk: "Подорож", level: "A2–B1", ids: [43, 44, 45, 46, 47] },
  { id: 7, title: "Polite at work", uk: "На роботі", level: "B1", ids: [9, 10, 11, 12, 14] },
  { id: 8, title: "Friends and relationships", uk: "Стосунки", level: "B1", ids: [48, 49, 50, 51, 52] },
  { id: 9, title: "Asking and explaining", uk: "Пояснення", level: "B1–B2", ids: [53, 5, 13, 15, 16] },
  { id: 10, title: "Explaining problems", uk: "Проблеми", level: "B1–B2", ids: [54, 55, 56, 57, 58] },
  { id: 11, title: "Careful opinions", uk: "Обережні думки", level: "B2–C1", ids: [25, 26, 27, 29, 30] },
  { id: 12, title: "Weighing things up", uk: "За і проти", level: "B2–C1", ids: [28, 31, 32, 59, 60] },
];
export const COURSE_ORDER = UNITS.flatMap((u) => u.ids);
export const unitOf = (n: number) => UNITS.find((u) => u.ids.includes(n))!;

type Line = [uk: string, en: string];
export type Extra = {
  topic: Topic;
  /** What it does, in simple English. */
  simple: string;
  /** The piece worth keeping, and what you can swap. */
  pattern: string;
  /** Someone says this… and you answer with the sentence. */
  ex: { a: Line; b: Line };
  /** A real conversation moment: their line, what you want to say, and a natural answer. */
  qa: { q: Line; goal: string; a: Line };
  twist: { uk: string; ukF?: string; en: string; accept: { p: string; reg: Reg }[]; hint: Line };
};

const ANY = "{щось|що-небудь}";
const NEED = "{знадобиться|буде потрібно|буде треба|потрібно|треба}";
const TELL_TY = "{дай мені знати|дай знати|скажи мені|повідом мене}";
const TELL_VY = "{дайте мені знати|дайте знати|скажіть мені|повідомте мене}";
const PLS = "{будь ласка |}";
const HOPE = "{я |}{сподіваюся|надіюся} {що |}";
const WOULD = "{хотів би|хотіла би}";
const GLAD = "{з радістю|радо|залюбки|із задоволенням|охоче}";
const CALL_TY = "{телефонувати|дзвонити|зателефонувати|подзвонити}";

export const EXTRA: Record<number, Extra> = {
  1: {
    topic: "help", simple: "An open offer of help, said to a friend.", pattern: "«дай мені знати» = let me know. Put it after any “if…” sentence.",
    ex: { a: ["Я завтра переїжджаю.", "I'm moving house tomorrow."], b: ["{e}", "{e}"] },
    qa: { q: ["Боюся, що не впораюся без допомоги.", "I'm afraid I can't manage without help."], goal: "Tell your friend to let you know if they need anything.", a: ["Не хвилюйся. {e}", "Don't worry. {e}"] },
    twist: { en: "If she needs anything, let me know.", uk: "Якщо їй щось знадобиться, дай мені знати.", hint: ["їй", "to her"], accept: [{ p: `якщо їй {${ANY} ${NEED}|${NEED} ${ANY}} ${TELL_TY}`, reg: "ty" }, { p: `${TELL_TY} якщо їй ${ANY} ${NEED}`, reg: "ty" }, { p: `якщо їй ${ANY} ${NEED} ${TELL_VY}`, reg: "vy" }] },
  },
  2: {
    topic: "help", simple: "Tells a shy friend it's fine to ask you.", pattern: "«не соромся» + what to do = don't be shy to… Swap in «запитувати», «телефонувати».",
    ex: { a: ["Мені незручно тебе турбувати.", "I feel awkward bothering you."], b: ["{e}", "{e}"] },
    qa: { q: ["Можна буде ще раз тебе про це запитати?", "Could I ask you about this again?"], goal: "Say of course, and that they shouldn't hesitate to come to you.", a: ["Звичайно! {e}", "Of course! {e}"] },
    twist: { en: "Don't hesitate to call me.", uk: "Не соромся телефонувати мені.", hint: ["телефонувати (+ dative)", "to call"], accept: [{ p: `не {соромся|вагайся} {${CALL_TY} мені|мені ${CALL_TY}}`, reg: "ty" }, { p: `не {соромтеся|вагайтеся} {${CALL_TY} мені|мені ${CALL_TY}}`, reg: "vy" }] },
  },
  3: {
    topic: "help", simple: "Says you're happy to help any time.", pattern: "«готовий / готова» + verb = ready to… It matches you, the speaker.",
    ex: { a: ["Дуже дякую за допомогу!", "Thank you so much for your help!"], b: ["Нема за що! {e}", "Don't mention it! {e}"] },
    qa: { q: ["Можна до тебе звернутися, якщо буде складно?", "Can I come to you if it gets difficult?"], goal: "Say yes: you're always ready to help.", a: ["Так, звісно. {e}", "Yes, of course. {e}"] },
    twist: { en: "I'm always ready to listen.", uk: "Я завжди готовий вислухати.", ukF: "Я завжди готова вислухати.", hint: ["вислухати", "to hear someone out"], accept: [{ p: "{я |}завжди {готовий|готова} {тебе |вас |}{вислухати|слухати|послухати|вислуховувати}", reg: "any" }] },
  },
  4: {
    topic: "work", simple: "Invites questions before there are any.", pattern: "«Якщо щось буде…» = if anything is… Swap in «не так» (wrong), «потрібно» (needed).",
    ex: { a: ["Ці правила такі довгі!", "These rules are so long!"], b: ["{e}", "{e}"] },
    qa: { q: ["Що мені робити, якщо виникнуть труднощі?", "What should I do if difficulties come up?"], goal: "Calm them down and tell them to ask if anything is unclear.", a: ["Не хвилюйся. {e}", "Don't worry. {e}"] },
    twist: { en: "If anything is wrong, tell me.", uk: "Якщо щось буде не так, скажи мені.", hint: ["не так", "wrong, not right"], accept: [{ p: `якщо ${ANY} {буде |}не так {скажи мені|скажи|дай мені знати|повідом мене}`, reg: "ty" }, { p: `якщо ${ANY} {буде |}не так {скажіть мені|скажіть|дайте мені знати|повідомте мене}`, reg: "vy" }] },
  },
  5: {
    topic: "help", simple: "A polite “go ahead and ask”.", pattern: "More natural with friends: «Запитуй, не соромся».",
    ex: { a: ["Вибач, я не все зрозуміла.", "Sorry, I didn't understand everything."], b: ["{e}", "{e}"] },
    qa: { q: ["Можна поставити тобі ще одне запитання?", "Can I ask you one more question?"], goal: "Say of course, and that they can feel free to ask.", a: ["Так, звичайно. {e}", "Yes, of course. {e}"] },
    twist: { en: "Please come in, don't be shy.", uk: "Будь ласка, заходь, не соромся.", hint: ["заходити", "to come in"], accept: [{ p: `${PLS}{заходь|заходи} не соромся`, reg: "ty" }, { p: `{заходь|заходи} будь ласка не соромся`, reg: "ty" }, { p: `${PLS}{заходьте|заходіть} не соромтеся`, reg: "vy" }] },
  },
  6: {
    topic: "friends", simple: "A promise: I won't let you down.", pattern: "«розраховувати на» + person = count on. Swap «мене» → «нього», «неї», «нас».",
    ex: { a: ["Мені потрібна людина, яка не підведе.", "I need someone who won't let me down."], b: ["{e}", "{e}"] },
    qa: { q: ["Ти точно допоможеш мені в неділю?", "Will you definitely help me on Sunday?"], goal: "Say yes: they can count on you.", a: ["Так, точно. {e}", "Yes, definitely. {e}"] },
    twist: { en: "Can I count on you?", uk: "Можу я розраховувати на тебе?", hint: ["тебе", "you (after «на»)"], accept: [{ p: "{чи |}{можу я|я можу|можу} {{розраховувати|покластися|покладатися} на тебе|на тебе {розраховувати|покластися|покладатися}}", reg: "ty" }, { p: "{чи |}можна {розраховувати|покластися} на тебе", reg: "ty" }, { p: "{чи |}{можу я|я можу|можу|можна} {{розраховувати|покластися|покладатися} на вас|на вас {розраховувати|покластися|покладатися}}", reg: "vy" }] },
  },
  7: {
    topic: "help", simple: "Says yes to a favour, and means it.", pattern: "«з радістю» = gladly. The person you help is «тобі / йому / їй».",
    ex: { a: ["Допоможеш мені з українською?", "Will you help me with Ukrainian?"], b: ["Так! {e}", "Yes! {e}"] },
    qa: { q: ["У тебе є хвилинка? Мені треба перенести стіл.", "Do you have a minute? I need to move a table."], goal: "Say you have time and you'll gladly help.", a: ["Так, є. {e}", "Yes, I do. {e}"] },
    twist: { en: "I'll gladly help your brother.", uk: "Я з радістю допоможу твоєму братові.", hint: ["твоєму братові", "your brother (dative)"], accept: [{ p: `{я |}${GLAD} допоможу {твоєму|вашому} {братові|брату}`, reg: "any" }, { p: `{я |}${GLAD} {твоєму|вашому} {братові|брату} допоможу`, reg: "any" }] },
  },
  8: {
    topic: "work", simple: "Offers backup when you hand something over.", pattern: "«Якщо виникнуть…» = if … come up. Swap in «проблеми», «запитання».",
    ex: { a: ["Завтра я вперше працюю сам.", "Tomorrow I work on my own for the first time."], b: ["{e}", "{e}"] },
    qa: { q: ["А якщо я щось зроблю неправильно?", "And if I do something wrong?"], goal: "Say it's no big deal, and to reach out if difficulties arise.", a: ["Нічого страшного. {e}", "It's no big deal. {e}"] },
    twist: { en: "If problems arise, call me.", uk: "Якщо виникнуть проблеми, подзвони мені.", hint: ["подзвонити (+ dative)", "to call"], accept: [{ p: "якщо {у тебе |}{виникнуть|з'являться|будуть} {якісь |}проблеми {подзвони|зателефонуй|дзвони|телефонуй} мені", reg: "ty" }, { p: "якщо {у вас |}{виникнуть|з'являться|будуть} {якісь |}проблеми {подзвоніть|зателефонуйте|дзвоніть|телефонуйте} мені", reg: "vy" }] },
  },
  9: {
    topic: "work", simple: "The classic polite goodbye to a customer.", pattern: "«у вас виникнуть…» = you happen to have… Always «звертайтеся» with «ви».",
    ex: { a: ["Дякую, тепер усе зрозуміло.", "Thank you, everything's clear now."], b: ["Прошу! {e}", "You're welcome! {e}"] },
    qa: { q: ["Дякую за консультацію. Я ще подумаю.", "Thank you for the advice. I'll think about it."], goal: "Say of course, and invite additional questions.", a: ["Звичайно. {e}", "Of course. {e}"] },
    twist: { en: "If you have doubts, please reach out.", uk: "Якщо у вас виникнуть сумніви, звертайтеся.", hint: ["сумніви", "doubts"], accept: [{ p: `якщо {у вас |}{виникнуть|з'являться|будуть|є} {якісь |}сумніви ${PLS}звертайтеся{ до мене|}`, reg: "vy" }, { p: `якщо {ви |}{маєте|матимете} сумніви ${PLS}звертайтеся{ до мене|}`, reg: "vy" }, { p: `якщо {у тебе |}{виникнуть|з'являться|будуть|є} {якісь |}сумніви ${PLS}звертайся{ до мене|}`, reg: "ty" }] },
  },
  10: {
    topic: "work", simple: "Shows a client you're glad to explain.", pattern: "«відповісти на» = to answer. Swap in «ваш лист», «вашу пропозицію».",
    ex: { a: ["Можна запитати про гарантію?", "May I ask about the warranty?"], b: ["Так, звісно. {e}", "Yes, of course. {e}"] },
    qa: { q: ["У нас є кілька запитань щодо ціни.", "We have a few questions about the price."], goal: "Invite them to go ahead: you'll be happy to answer.", a: ["Прошу. {e}", "Go ahead. {e}"] },
    twist: { en: "I'll be happy to answer your letter.", uk: "Буду радий відповісти на ваш лист.", ukF: "Буду рада відповісти на ваш лист.", hint: ["лист", "letter, email"], accept: [{ p: "{я |}{буду |}{радий|рада} {відповісти|відповідати} на {ваш|твій} {лист|імейл}", reg: "any" }, { p: `{я |}${GLAD} відповім на {ваш|твій} {лист|імейл}`, reg: "any" }] },
  },
  11: {
    topic: "work", simple: "Thanks a customer who has been patient.", pattern: "«дякую за» + thing = thank you for… Swap in «допомогу», «час».",
    ex: { a: ["Ми чекаємо вже цілу годину.", "We've been waiting a whole hour."], b: ["Перепрошую за затримку. {e}", "I apologise for the delay. {e}"] },
    qa: { q: ["Нічого, я можу ще трохи почекати.", "It's all right, I can wait a little longer."], goal: "Thank them for their understanding and patience.", a: ["{e}", "{e}"] },
    twist: { en: "Thank you for your help and your time.", uk: "Дякую за вашу допомогу та ваш час.", hint: ["допомога, час", "help, time"], accept: [{ p: "{{я |}дякую|дякуємо} {вам |}за {вашу |}допомогу {та|і} {за |}{ваш |}час", reg: "vy" }, { p: "{я |}дякую {тобі |}за {твою |}допомогу {та|і} {за |}{твій |}час", reg: "ty" }] },
  },
  12: {
    topic: "plans", simple: "Asks for news if a plan changes.", pattern: "«якщо … зміниться» = if … changes. Swap «щось» → «час», «адреса».",
    ex: { a: ["Зустріч о десятій, правильно?", "The meeting is at ten, right?"], b: ["Так. {e}", "Yes. {e}"] },
    qa: { q: ["Доставка буде в п'ятницю зранку.", "The delivery will be on Friday morning."], goal: "Say great, and ask them to let you know if anything changes.", a: ["Чудово. {e}", "Great. {e}"] },
    twist: { en: "Please let me know if the time changes.", uk: "Будь ласка, повідомте мене, якщо час зміниться.", hint: ["час", "time"], accept: [{ p: `${PLS}${TELL_VY} ${PLS}якщо {час зміниться|зміниться час}`, reg: "vy" }, { p: `якщо {час зміниться|зміниться час} ${PLS}${TELL_VY}`, reg: "vy" }, { p: `${PLS}${TELL_TY} ${PLS}якщо {час зміниться|зміниться час}`, reg: "ty" }] },
  },
  13: {
    topic: "work", simple: "A polite way to start asking for specifics.", pattern: "«хотів би / хотіла б» + verb = I'd like to… Softer than «хочу».",
    ex: { a: ["Ось наша пропозиція.", "Here's our offer."], b: ["Дякую. {e}", "Thank you. {e}"] },
    qa: { q: ["Чи все зрозуміло в договорі?", "Is everything clear in the contract?"], goal: "Say almost: you'd like to clarify some details.", a: ["Майже все. {e}", "Almost everything. {e}"] },
    twist: { en: "I'd like to clarify the price.", uk: "Я хотів би уточнити ціну.", ukF: "Я хотіла б уточнити ціну.", hint: ["ціна", "price"], accept: [{ p: `{я |}${WOULD} {уточнити|з'ясувати} ціну`, reg: "any" }, { p: "мені хотілося би {уточнити|з'ясувати} ціну", reg: "any" }] },
  },
  14: {
    topic: "work", simple: "A light, friendly offer to a customer.", pattern: "«вам потрібно» = you need. Whoever needs it is «вам / тобі / їм».",
    ex: { a: ["Дякую, я поки що просто дивлюся.", "Thank you, I'm just looking for now."], b: ["Звичайно. {e}", "Of course. {e}"] },
    qa: { q: ["Ми поки що тільки придивляємося до меблів.", "We're only browsing furniture for now."], goal: "Tell them there's no rush, and to let you know if they need anything.", a: ["Не поспішайте. {e}", "Take your time. {e}"] },
    twist: { en: "Let me know if you need help. (formal)", uk: "Дайте мені знати, якщо вам буде потрібна допомога.", hint: ["допомога", "help"], accept: [{ p: `${TELL_VY} якщо вам {{буде потрібна|потрібна|знадобиться} {моя |}допомога|допомога {буде потрібна|знадобиться}}`, reg: "vy" }, { p: `якщо вам {буде потрібна|потрібна|знадобиться} {моя |}допомога ${TELL_VY}`, reg: "vy" }, { p: `${TELL_TY} якщо тобі {буде потрібна|потрібна|знадобиться} {моя |}допомога`, reg: "ty" }] },
  },
  15: {
    topic: "problems", simple: "Closes an explanation in a helpful tone.", pattern: "«Сподіваюся, …» = I hope… No «що» needed, just a comma.",
    ex: { a: ["Чому рахунок такий великий?", "Why is the bill so high?"], b: ["Ось детальний розрахунок. {e}", "Here's the detailed breakdown. {e}"] },
    qa: { q: ["Я все одно не розумію, чому змінилася ціна.", "I still don't understand why the price changed."], goal: "Offer an explanation and say you hope it helps them understand the situation.", a: ["Ось пояснення. {e}", "Here's an explanation. {e}"] },
    twist: { en: "I hope this will help you. (formal)", uk: "Сподіваюся, це вам допоможе.", hint: ["допоможе", "will help"], accept: [{ p: `${HOPE}це {вам допоможе|допоможе вам}`, reg: "vy" }, { p: `${HOPE}це {тобі допоможе|допоможе тобі}`, reg: "ty" }] },
  },
  16: {
    topic: "work", simple: "Ends a request in an email.", pattern: "«заздалегідь дякую за…» = thanks in advance for…",
    ex: { a: ["Напишіть нам, і ми відповімо протягом дня.", "Write to us and we'll answer within a day."], b: ["Добре. {e}", "All right. {e}"] },
    qa: { q: ["Я перевірю інформацію й напишу вам завтра.", "I'll check the information and write to you tomorrow."], goal: "Say great, and thank them in advance for their response.", a: ["Чудово. {e}", "Great. {e}"] },
    twist: { en: "Thank you in advance for your help.", uk: "Заздалегідь дякую за вашу допомогу.", hint: ["допомога", "help"], accept: [{ p: "{я |}{{заздалегідь|наперед} дякую|дякую {заздалегідь|наперед}} {вам |}за {вашу |}допомогу", reg: "vy" }, { p: "{я |}{{заздалегідь|наперед} дякую|дякую {заздалегідь|наперед}} {тобі |}за твою допомогу", reg: "ty" }] },
  },
  17: {
    topic: "plans", simple: "Asks a friend to write, with no pressure.", pattern: "«матимеш» = you'll have. One-word future: infinitive + -му, -меш, -ме.",
    ex: { a: ["Сьогодні в мене багато роботи.", "I have a lot of work today."], b: ["Розумію. {e}", "I understand. {e}"] },
    qa: { q: ["Не знаю, чи встигну сьогодні зателефонувати.", "I don't know if I'll manage to call today."], goal: "Say it's fine, and to text you if they have time.", a: ["Нічого. {e}", "That's OK. {e}"] },
    twist: { en: "If you have time, call me.", uk: "Якщо матимеш час, подзвони мені.", hint: ["подзвонити (+ dative)", "to call"], accept: [{ p: "якщо {{ти |}{матимеш|будеш мати|маєш}|{у тебе |}{буде|є}} {вільний |}час {подзвони|зателефонуй|дзвони|телефонуй} мені", reg: "ty" }, { p: "{подзвони|зателефонуй|дзвони|телефонуй} мені якщо {{ти |}{матимеш|будеш мати|маєш}|{у тебе |}{буде|є}} {вільний |}час", reg: "ty" }, { p: "якщо {{ви |}{матимете|маєте}|{у вас |}{буде|є}} {вільний |}час {подзвоніть|зателефонуйте} мені", reg: "vy" }] },
  },
  18: {
    topic: "everyday", simple: "Tells someone it's not a problem.", pattern: "«через» + thing = because of, over. Swap «це» → «роботу», «гроші».",
    ex: { a: ["Вибач, я забула купити хліб.", "Sorry, I forgot to buy bread."], b: ["{e}", "{e}"] },
    qa: { q: ["Вибач, я запізнююся хвилин на десять.", "Sorry, I'm running about ten minutes late."], goal: "Say it's nothing terrible, and not to worry about it.", a: ["Нічого страшного. {e}", "It's no big deal. {e}"] },
    twist: { en: "Don't worry about the money.", uk: "Не хвилюйся через гроші.", hint: ["гроші", "money (always plural)"], accept: [{ p: "не {хвилюйся|переживай|турбуйся} {через|про} гроші", reg: "ty" }, { p: "не {хвилюйся|переживай|турбуйся} щодо грошей", reg: "ty" }, { p: "не {хвилюйтеся|переживайте|турбуйтеся} {через гроші|про гроші|щодо грошей}", reg: "vy" }] },
  },
  19: {
    topic: "opinions", simple: "Politely asks a friend for their view.", pattern: "«дізнатися» + thing = to find out. Swap in «правду», «ціну».",
    ex: { a: ["Про що ти хочеш поговорити?", "What do you want to talk about?"], b: ["Про наш план. {e}", "About our plan. {e}"] },
    qa: { q: ["Навіщо ти показуєш мені ці фото?", "Why are you showing me these photos?"], goal: "Say you're choosing an apartment and would like to know their opinion.", a: ["Я шукаю квартиру. {e}", "I'm looking for an apartment. {e}"] },
    twist: { en: "I'd like to know the truth.", uk: "Я хотів би дізнатися правду.", ukF: "Я хотіла б дізнатися правду.", hint: ["правда", "truth"], accept: [{ p: `{я |}${WOULD} {дізнатися|знати|почути} правду`, reg: "any" }, { p: "мені хотілося би {дізнатися|знати|почути} правду", reg: "any" }] },
  },
  20: {
    topic: "opinions", simple: "A light way to ask for a reaction.", pattern: "«Мені цікаво, …» = I'm curious… Add any question: «як», «де», «чому».",
    ex: { a: ["Я подивилася той фільм.", "I watched that film."], b: ["Ну і як? {e}", "So how was it? {e}"] },
    qa: { q: ["Я прочитала твоє повідомлення про відпустку.", "I read your message about the holiday."], goal: "Tell them you're curious what they think.", a: ["Супер! {e}", "Great! {e}"] },
    twist: { en: "I'm curious what she thinks.", uk: "Мені цікаво, що вона думає.", hint: ["вона думає", "she thinks"], accept: [{ p: "мені цікаво {знати |дізнатися |почути |}що вона {думає|гадає}{ про це|}", reg: "any" }, { p: "цікаво що вона {думає|гадає}{ про це|}", reg: "any" }, { p: "мені цікава її думка", reg: "any" }] },
  },
  21: {
    topic: "friends", simple: "Shows you care how something turns out.", pattern: "«Дай мені знати, як…» = let me know how… Also «коли», «де», «чи».",
    ex: { a: ["Завтра в мене іспит.", "I have an exam tomorrow."], b: ["Успіхів! {e}", "Good luck! {e}"] },
    qa: { q: ["У понеділок у мене перший день на новій роботі.", "Monday is my first day at my new job."], goal: "Congratulate them and ask them to let you know how it goes.", a: ["Вітаю! {e}", "Congratulations! {e}"] },
    twist: { en: "Let me know when you're home.", uk: "Дай мені знати, коли будеш удома.", hint: ["удома", "at home"], accept: [{ p: `{дай мені знати|дай знати|напиши мені|напиши|скажи мені|повідом мене} коли {будеш вдома|приїдеш додому|прийдеш додому|повернешся додому|доберешся додому}`, reg: "ty" }, { p: `{дайте мені знати|дайте знати|напишіть мені|напишіть|скажіть мені|повідомте мене} коли {будете вдома|приїдете додому|прийдете додому|повернетеся додому|доберетеся додому}`, reg: "vy" }] },
  },
  22: {
    topic: "everyday", simple: "A warm way to open a message.", pattern: "«у тебе все добре» = you're doing well. Swap «тебе» → «вас», «твоєї мами».",
    ex: { a: ["Привіт! Давно не чулися.", "Hi! It's been a while."], b: ["Привіт! {e}", "Hi! {e}"] },
    qa: { q: ["О, це ти! Скільки часу минуло!", "Oh, it's you! It's been so long!"], goal: "Agree, and say you hope everything is going well.", a: ["Так, давно не бачилися. {e}", "Yes, long time no see. {e}"] },
    twist: { en: "I hope your family is doing well.", uk: "Сподіваюся, у твоєї родини все добре.", hint: ["у твоєї родини", "with your family"], accept: [{ p: `${HOPE}{у {твоєї|вашої} {родини|сім'ї} все|все у {твоєї|вашої} {родини|сім'ї}} {добре|гаразд|чудово}`, reg: "any" }] },
  },
  23: {
    topic: "opinions", simple: "Thanks a friend for telling the truth.", pattern: "«Я ціную» + thing = I appreciate… Swap in «твою допомогу», «твій час».",
    ex: { a: ["Чесно? Цей костюм тобі не личить.", "Honestly? This suit doesn't look good on you."], b: ["Дякую. {e}", "Thanks. {e}"] },
    qa: { q: ["Мушу сказати прямо: мені не подобається ця ідея.", "I have to be direct: I don't like this idea."], goal: "Say you understand and appreciate their honesty.", a: ["Зрозуміло. {e}", "I see. {e}"] },
    twist: { en: "I appreciate your help.", uk: "Я ціную твою допомогу.", hint: ["допомога", "help"], accept: [{ p: "{я |}{дуже |}ціную твою допомогу", reg: "ty" }, { p: "{я |}{вдячний|вдячна} {тобі |}за {твою |}допомогу", reg: "ty" }, { p: "{я |}{дуже |}ціную вашу допомогу", reg: "vy" }] },
  },
  24: {
    topic: "everyday", simple: "Takes the pressure off someone who's rushing.", pattern: "«у тебе є» = you have. «Не поспішай» works on its own too.",
    ex: { a: ["Зачекай, я ще шукаю ключі!", "Wait, I'm still looking for my keys!"], b: ["{e}", "{e}"] },
    qa: { q: ["Ой, я ще не готова, а вже шоста!", "Oh, I'm not ready yet, and it's already six!"], goal: "Say it's fine and to take their time.", a: ["Усе гаразд. {e}", "It's all right. {e}"] },
    twist: { en: "Take your time, we have two hours.", uk: "Не поспішай, у нас є дві години.", hint: ["дві години", "two hours"], accept: [{ p: "не {поспішай|квапся} {у нас {ще |}є|ми {ще |}маємо|у нас ще} дві години", reg: "ty" }, { p: "не {поспішайте|кваптеся} {у нас {ще |}є|ми {ще |}маємо|у нас ще} дві години", reg: "vy" }] },
  },
  25: {
    topic: "problems", simple: "Checks you've understood before you answer.", pattern: "«ти маєш на увазі» = you mean. Continue with «що…» or a noun.",
    ex: { a: ["Нам треба все змінити.", "We need to change everything."], b: ["{e}, що план не працює?", "{e} the plan isn't working?"] },
    qa: { q: ["Слухай, може, сьогодні нікуди не підемо?", "Listen, maybe we don't go anywhere today?"], goal: "Check that you understood: they mean they're tired.", a: ["{e}, що ти хочеш відпочити?", "{e} you want to rest?"] },
    twist: { en: "If I remember correctly, you live in Kyiv.", uk: "Якщо я правильно пам'ятаю, ти живеш у Києві.", hint: ["пам'ятати", "to remember"], accept: [{ p: "якщо я {правильно|добре} пам'ятаю {то |}ти живеш у києві", reg: "ty" }, { p: "якщо я {правильно|добре} пам'ятаю {то |}ви живете у києві", reg: "vy" }] },
  },
  26: {
    topic: "opinions", simple: "Disagrees without attacking anyone.", pattern: "«Наскільки мені відомо, …» = as far as I know… Finish it any way you like.",
    ex: { a: ["Кажуть, що проєкт уже завершили.", "They say the project is already finished."], b: ["Не зовсім. {e}", "Not quite. {e}"] },
    qa: { q: ["Я чула, що в цій компанії все чудово.", "I heard everything's great at that company."], goal: "Politely say that, as far as you know, it looks different.", a: ["Хіба? {e}", "Really? {e}"] },
    twist: { en: "As far as I know, the store is closed today.", uk: "Наскільки мені відомо, магазин сьогодні зачинений.", hint: ["зачинений", "closed"], accept: [{ p: "наскільки {мені відомо|я знаю} {{магазин сьогодні|сьогодні магазин} {зачинений|закритий|не працює}|магазин {зачинений|закритий|не працює} сьогодні}", reg: "any" }] },
  },
  27: {
    topic: "opinions", simple: "Holds back a verdict until you know more.", pattern: "«Я не хотів би / не хотіла б» + verb = I wouldn't want to…",
    ex: { a: ["То хто винен?", "So who's to blame?"], b: ["Поки що не знаю. {e}", "I don't know yet. {e}"] },
    qa: { q: ["Думаєш, вони нас обманули?", "Do you think they tricked us?"], goal: "Say it's too early, and you wouldn't want to jump to conclusions.", a: ["Ще зарано казати. {e}", "It's too early to say. {e}"] },
    twist: { en: "I wouldn't want to be late.", uk: "Я не хотів би запізнитися.", ukF: "Я не хотіла б запізнитися.", hint: ["запізнитися", "to be late"], accept: [{ p: `{я |}не ${WOULD} {запізнитися|запізнюватися|спізнитися|спізнюватися}`, reg: "any" }] },
  },
  28: {
    topic: "work", simple: "Points people to what matters.", pattern: "«звернути увагу на» = pay attention to. After «кілька»: genitive plural.",
    ex: { a: ["Що скажете про договір?", "What do you say about the contract?"], b: ["Він непоганий. {e}", "It's not bad. {e}"] },
    qa: { q: ["Чи можна вже підписувати договір?", "Can we sign the contract now?"], goal: "Say not yet: a few important details deserve attention.", a: ["Поки що ні. {e}", "Not yet. {e}"] },
    twist: { en: "It's worth paying attention to the price.", uk: "Варто звернути увагу на ціну.", hint: ["ціна", "price"], accept: [{ p: "варто {звернути|звертати} увагу на ціну", reg: "any" }] },
  },
  29: {
    topic: "opinions", simple: "Shows respect before you disagree.", pattern: "«Я повністю розумію» + thing = I completely understand…",
    ex: { a: ["Я просто не хочу жити у великому місті.", "I just don't want to live in a big city."], b: ["{e}", "{e}"] },
    qa: { q: ["Для мене сім'я важливіша за роботу.", "For me, family is more important than work."], goal: "Say of course, and that you completely understand their point of view.", a: ["Звісно. {e}", "Of course. {e}"] },
    twist: { en: "I completely understand your decision.", uk: "Я повністю розумію твоє рішення.", hint: ["рішення", "decision (neuter)"], accept: [{ p: "{я |}{повністю|цілком|абсолютно} розумію твоє рішення", reg: "ty" }, { p: "{я |}{повністю|цілком|абсолютно} розумію ваше рішення", reg: "vy" }] },
  },
  30: {
    topic: "opinions", simple: "Says it's up to each person.", pattern: "«кожен сам обирає» = everyone chooses for themselves. «свій» = their own.",
    ex: { a: ["Він кинув університет і поїхав подорожувати.", "He dropped out of university and went travelling."], b: ["Це його життя. {e}", "It's his life. {e}"] },
    qa: { q: ["Мої батьки хочуть, щоб я стала лікаркою.", "My parents want me to become a doctor."], goal: "Tell her to listen to her heart: ultimately everyone chooses their own path.", a: ["Слухай своє серце. {e}", "Listen to your heart. {e}"] },
    twist: { en: "Everyone chooses their own pace.", uk: "Кожен сам обирає свій темп.", hint: ["темп", "pace"], accept: [{ p: "{кожен |кожен сам |кожна людина |кожна людина сама }{обирає|вибирає} {свій|власний|свій власний} темп", reg: "any" }] },
  },
  31: {
    topic: "plans", simple: "Asks for time before you decide.", pattern: "«Мені потрібно трохи…» + genitive = I need a little… Then «щоб» + verb.",
    ex: { a: ["То що, купуєш цю машину?", "So, are you buying this car?"], b: ["{e}", "{e}"] },
    qa: { q: ["Нам треба знати відповідь уже сьогодні.", "We need to know the answer today."], goal: "Say you understand, but need a little time to think.", a: ["Розумію. {e}", "I understand. {e}"] },
    twist: { en: "I need a little time to rest.", uk: "Мені потрібно трохи часу, щоб відпочити.", hint: ["відпочити", "to rest"], accept: [{ p: "мені {потрібно|треба} {трохи|трошки} часу {щоб відпочити|на відпочинок|для відпочинку}", reg: "any" }, { p: "мені потрібен {деякий |певний |}час щоб відпочити", reg: "any" }] },
  },
  32: {
    topic: "problems", simple: "Steers things back to simple.", pattern: "«Я не бачу сенсу» + verb = I see no point in…",
    ex: { a: ["Може, поговоримо з адвокатом?", "Maybe we should talk to a lawyer?"], b: ["Через таку дрібницю? {e}", "Over something so small? {e}"] },
    qa: { q: ["Може, напишемо їм довгу скаргу?", "Maybe we should write them a long complaint?"], goal: "Suggest just calling: you see no point in complicating things.", a: ["Краще просто зателефонувати. {e}", "Better to just call. {e}"] },
    twist: { en: "I don't see the point in waiting.", uk: "Я не бачу сенсу чекати.", hint: ["чекати", "to wait"], accept: [{ p: "{я |}не бачу {{жодного |}сенсу {у тому щоб |}|потреби }чекати", reg: "any" }] },
  },
  33: {
    topic: "plans", simple: "The easiest way to start making plans.", pattern: "«у» + day (accusative): у суботу, у п'ятницю, у неділю.",
    ex: { a: ["Нарешті п'ятниця!", "Finally it's Friday!"], b: ["Так! {e}", "Yes! {e}"] },
    qa: { q: ["Цього тижня я майже вільна.", "I'm almost free this week."], goal: "Say great, and ask what they're doing on Saturday.", a: ["Чудово! {e}", "Great! {e}"] },
    twist: { en: "What are you doing this evening?", uk: "Що ти робиш сьогодні ввечері?", hint: ["сьогодні ввечері", "this evening"], accept: [{ p: "{що ти |що }{робиш|робитимеш|будеш робити} {сьогодні ввечері|цього вечора|ввечері}", reg: "ty" }, { p: "{що ви |що }{робите|робитимете|будете робити} {сьогодні ввечері|цього вечора|ввечері}", reg: "vy" }] },
  },
  34: {
    topic: "plans", simple: "Suggests a time.", pattern: "«Давай» + “we” verb = let's… Times: о п'ятій, о шостій, о сьомій.",
    ex: { a: ["О котрій тобі зручно?", "What time suits you?"], b: ["{e}", "{e}"] },
    qa: { q: ["Коли підемо в кіно?", "When shall we go to the cinema?"], goal: "The film is at seven. Suggest meeting at six.", a: ["Фільм о сьомій. {e}", "The film is at seven. {e}"] },
    twist: { en: "Let's meet on Friday.", uk: "Давай зустрінемося в п'ятницю.", hint: ["п'ятниця", "Friday"], accept: [{ p: "давай {зустрінемося|побачимося|зустріньмося} у п'ятницю", reg: "ty" }, { p: "зустріньмося у п'ятницю", reg: "any" }, { p: "давайте {зустрінемося|побачимося|зустріньмося} у п'ятницю", reg: "vy" }] },
  },
  35: {
    topic: "plans", simple: "Shows you're flexible.", pattern: "«Мені підходить» = that works for me. Swap in «субота», «цей план».",
    ex: { a: ["Тобі зручніше зранку чи ввечері?", "Is morning or evening better for you?"], b: ["{e}", "{e}"] },
    qa: { q: ["О котрій годині ти можеш прийти?", "What time can you come?"], goal: "Say you have the day off, so any time works.", a: ["Сьогодні в мене вихідний. {e}", "I have the day off today. {e}"] },
    twist: { en: "Any day works for me.", uk: "Мені підходить будь-який день.", hint: ["день", "day"], accept: [{ p: "мені {підходить|підійде} будь-який день", reg: "any" }, { p: "мені зручно у будь-який день", reg: "any" }] },
  },
  36: {
    topic: "plans", simple: "Turns down an invitation politely.", pattern: "«На жаль, я не зможу» + verb = unfortunately, I won't be able to…",
    ex: { a: ["Ти будеш на вечірці?", "Will you be at the party?"], b: ["{e}", "{e}"] },
    qa: { q: ["Чекаємо тебе завтра на обід!", "We're expecting you for lunch tomorrow!"], goal: "Thank them for the invitation and say you can't come.", a: ["Дуже дякую за запрошення. {e}", "Thank you so much for the invitation. {e}"] },
    twist: { en: "Unfortunately, I won't be able to help.", uk: "На жаль, я не зможу допомогти.", hint: ["допомогти", "to help"], accept: [{ p: "на жаль {я |}не зможу {тобі |вам |}допомогти", reg: "any" }] },
  },
  37: {
    topic: "plans", simple: "Suggests a new time, gently.", pattern: "«Може, …?» = maybe… «перенести на» + new day.",
    ex: { a: ["Сьогодні такий дощ!", "It's raining so hard today!"], b: ["Так… {e}", "Yes… {e}"] },
    qa: { q: ["Я сьогодні погано почуваюся.", "I don't feel well today."], goal: "Tell them to rest, and suggest moving it to tomorrow.", a: ["Тоді відпочивай. {e}", "Then get some rest. {e}"] },
    twist: { en: "Maybe we could move it to Saturday?", uk: "Може, перенесемо на суботу?", hint: ["субота", "Saturday"], accept: [{ p: "{може|можливо} {перенесемо|перенесімо} {це |зустріч |}на суботу", reg: "any" }, { p: "{може |}{давай|давайте} перенесемо {це |зустріч |}на суботу", reg: "any" }, { p: "{може |}{ми |}{можемо|могли би} перенести {це |зустріч |}на суботу", reg: "any" }] },
  },
  38: {
    topic: "phone", simple: "Asks who's calling.", pattern: "«з ким» = with whom. «Алло» is only for the phone.",
    ex: { a: ["Доброго дня! Я телефоную щодо оголошення.", "Good afternoon! I'm calling about the ad."], b: ["{e}", "{e}"] },
    qa: { q: ["Алло! Добрий день, чи є вдома Марія?", "Hello! Good afternoon, is Maria home?"], goal: "You don't recognise the voice. Ask who you're speaking with.", a: ["{e}", "{e}"] },
    twist: { en: "Who are you going with?", uk: "З ким ти йдеш?", hint: ["йти", "to go (on foot)"], accept: [{ p: "з ким {ти |}{йдеш|ідеш|їдеш|підеш|поїдеш}", reg: "ty" }, { p: "з ким {ви |}{йдете|ідете|їдете|підете|поїдете}", reg: "vy" }] },
  },
  39: {
    topic: "phone", simple: "Ends a call you can't take now.", pattern: "«передзвоню» = I'll call back. You call «тобі / вам / йому».",
    ex: { a: ["Ти зараз можеш говорити?", "Can you talk right now?"], b: ["Ні, я за кермом. {e}", "No, I'm driving. {e}"] },
    qa: { q: ["Привіт! Маєш хвилинку?", "Hi! Do you have a minute?"], goal: "Say sorry, you're at work, and you'll call back later.", a: ["Вибач, я на роботі. {e}", "Sorry, I'm at work. {e}"] },
    twist: { en: "I'll text you tomorrow.", uk: "Я напишу тобі завтра.", hint: ["написати (+ dative)", "to write, to text"], accept: [{ p: "{{я |}{напишу тобі завтра|тобі завтра напишу|завтра тобі напишу|завтра напишу тобі|тобі напишу завтра}|завтра я {напишу тобі|тобі напишу}}", reg: "ty" }, { p: "{{я |}{напишу вам завтра|завтра напишу вам|завтра вам напишу}|завтра я {напишу вам|вам напишу}}", reg: "vy" }] },
  },
  40: {
    topic: "phone", simple: "For a bad connection.", pattern: "«Тебе погано чути» = I can't hear you well. Opposite: «добре чути».",
    ex: { a: ["Алло… я… у поїзді…", "Hello… I'm… on the train…"], b: ["{e}", "{e}"] },
    qa: { q: ["…зустрінемося біля… о п'ятій…", "…let's meet near… at five…"], goal: "The line is bad. Say you can't hear well and ask them to repeat.", a: ["{e}", "{e}"] },
    twist: { en: "I can hear you well.", uk: "Тебе добре чути.", hint: ["добре", "well"], accept: [{ p: "{тебе добре чути|добре тебе чути}", reg: "ty" }, { p: "{я |}{тебе добре|добре тебе} чую", reg: "ty" }, { p: "{вас добре чути|добре вас чути|{я |}{вас добре|добре вас} чую}", reg: "vy" }] },
  },
  41: {
    topic: "phone", simple: "A considerate way to start a call.", pattern: "«Тобі зручно…?» = is it convenient for you to…?",
    ex: { a: ["Алло, слухаю.", "Hello, I'm listening."], b: ["Привіт! {e}", "Hi! {e}"] },
    qa: { q: ["Привіт! Я саме збиралася тобі дзвонити.", "Hi! I was just about to call you."], goal: "Greet them and ask whether it's a good time to talk.", a: ["Привіт! {e}", "Hi! {e}"] },
    twist: { en: "Does it suit you to meet tomorrow?", uk: "Тобі зручно зустрітися завтра?", hint: ["зустрітися", "to meet"], accept: [{ p: "{чи |}тобі {буде |}зручно {завтра зустрітися|зустрітися завтра}", reg: "ty" }, { p: "{чи |}вам {буде |}зручно {завтра зустрітися|зустрітися завтра}", reg: "vy" }] },
  },
  42: {
    topic: "phone", simple: "For when the person isn't there.", pattern: "«Можна» + verb = may I…? Works for any polite request.",
    ex: { a: ["На жаль, директора зараз немає.", "Unfortunately, the director isn't here now."], b: ["Зрозуміло. {e}", "I see. {e}"] },
    qa: { q: ["Лікар зараз зайнятий. Зателефонуйте пізніше.", "The doctor is busy now. Call back later."], goal: "Say all right, and ask if you can leave a message.", a: ["Добре. {e}", "All right. {e}"] },
    twist: { en: "Can I leave my number?", uk: "Можна залишити свій номер?", hint: ["свій номер", "my (own) number"], accept: [{ p: "{чи |}можна {мені |}залишити {свій |мій |}номер{ телефону|}", reg: "any" }, { p: "{чи |}{можу я|я можу|можу} залишити {свій |мій |}номер{ телефону|}", reg: "any" }] },
  },
  43: {
    topic: "travel", simple: "Asks a price.", pattern: "«Скільки коштує…?» = how much is…? «до» + place in the genitive.",
    ex: { a: ["Наступний, будь ласка!", "Next, please!"], b: ["Добрий день! {e}", "Good afternoon! {e}"] },
    qa: { q: ["Добрий день! Куди їдете?", "Good afternoon! Where are you travelling?"], goal: "Greet the clerk and ask how much a ticket to Lviv is.", a: ["Добрий день! {e}", "Good afternoon! {e}"] },
    twist: { en: "How much is a ticket to Kyiv?", uk: "Скільки коштує квиток до Києва?", hint: ["Київ → до Києва", "to Kyiv"], accept: [{ p: "скільки {коштує|коштуватиме} квиток до києва", reg: "any" }, { p: "яка ціна квитка до києва", reg: "any" }] },
  },
  44: {
    topic: "travel", simple: "Politely asks a stranger for directions.", pattern: "«Підкажіть, будь ласка, як…» = could you tell me how…",
    ex: { a: ["Вам допомогти?", "Can I help you?"], b: ["Так. {e}", "Yes. {e}"] },
    qa: { q: ["Ви, здається, заблукали?", "You seem to be lost?"], goal: "Say yes, a little, and ask how to get to the station.", a: ["Так, трохи. {e}", "Yes, a little. {e}"] },
    twist: { en: "Could you tell me how to get to the center, please?", uk: "Підкажіть, будь ласка, як дістатися до центру.", hint: ["центр → до центру", "to the center"], accept: [{ p: "{підкажіть|скажіть} {мені |}будь ласка як {дістатися|пройти|доїхати|дійти|потрапити} до центру", reg: "vy" }, { p: "будь ласка {підкажіть|скажіть} {мені |}як {дістатися|пройти|доїхати|дійти|потрапити} до центру", reg: "vy" }, { p: "{підкажи|скажи} {мені |}будь ласка як {дістатися|пройти|доїхати|дійти|потрапити} до центру", reg: "ty" }] },
  },
  45: {
    topic: "travel", simple: "What to say when you check in.", pattern: "«У нас заброньований…» = we have a … booked. «на двох» = for two.",
    ex: { a: ["Добрий вечір! Вітаємо в готелі.", "Good evening! Welcome to the hotel."], b: ["Добрий вечір! {e}", "Good evening! {e}"] },
    qa: { q: ["Вітаю! Чим можу допомогти?", "Welcome! How can I help?"], goal: "Greet the receptionist and say you have a room booked for two.", a: ["Добрий день! {e}", "Good afternoon! {e}"] },
    twist: { en: "We have a table booked for three.", uk: "У нас заброньований столик на трьох.", hint: ["столик; трьох", "table; three (people)"], accept: [{ p: "у нас {заброньований|заброньовано} {столик|стіл} на трьох", reg: "any" }, { p: "ми забронювали {столик|стіл} на трьох", reg: "any" }] },
  },
  46: {
    topic: "travel", simple: "Explains a travel emergency.", pattern: "«загубив / загубила» = lost. «свій» = my own, because you're the subject.",
    ex: { a: ["Що сталося?", "What happened?"], b: ["{e}", "{e}"] },
    qa: { q: ["Добрий день! Поліція, слухаю вас.", "Hello! Police, how can I help?"], goal: "Say hello and explain that you lost your passport.", a: ["Добрий день! {e}", "Hello! {e}"] },
    twist: { en: "I lost my keys.", uk: "Я загубив свої ключі.", ukF: "Я загубила свої ключі.", hint: ["ключі", "keys (plural)"], accept: [{ p: "{я |}{загубив|загубила|втратив|втратила} {свої |мої |}ключі", reg: "any" }] },
  },
  47: {
    topic: "travel", simple: "Gets a tip from a local.", pattern: "«Де тут можна» + verb = where around here can one…",
    ex: { a: ["Ви вперше у Львові?", "Is this your first time in Lviv?"], b: ["Так. {e}", "Yes. {e}"] },
    qa: { q: ["Ласкаво просимо! Я місцевий, запитуйте.", "Welcome! I'm a local, ask away."], goal: "Thank him and ask where you can get a good meal.", a: ["Дякую! {e}", "Thank you! {e}"] },
    twist: { en: "Where can you buy tickets around here?", uk: "Де тут можна купити квитки?", hint: ["купити квитки", "to buy tickets"], accept: [{ p: "де {тут можна|можна тут|поблизу можна} купити {квитки|квиток}", reg: "any" }, { p: "де можна купити {квитки|квиток} {тут|поблизу}", reg: "any" }] },
  },
  48: {
    topic: "friends", simple: "Tells someone they're missed.", pattern: "«сумую за» + person: за тобою, за нею, за ним, за вами.",
    ex: { a: ["Ми не бачилися вже місяць.", "We haven't seen each other for a month."], b: ["Знаю. {e}", "I know. {e}"] },
    qa: { q: ["Як ти там без мене?", "How are you doing without me?"], goal: "Say not great: you miss them very much.", a: ["Не дуже. {e}", "Not great. {e}"] },
    twist: { en: "I miss home.", uk: "Я сумую за домом.", hint: ["дім → за домом", "home"], accept: [{ p: "{я |}{сумую|скучаю} за {домом|домівкою}", reg: "any" }, { p: "{я |}за домом {сумую|скучаю}", reg: "any" }] },
  },
  49: {
    topic: "friends", simple: "A heartfelt hello.", pattern: "«так радий / рада» + verb = so glad to… It matches you, the speaker.",
    ex: { a: ["Привіт! Ось і я!", "Hi! Here I am!"], b: ["Привіт! {e}", "Hi! {e}"] },
    qa: { q: ["Нарешті ми зустрілися!", "We've finally met up!"], goal: "Agree, and say you're so glad to see them.", a: ["Так, нарешті! {e}", "Yes, finally! {e}"] },
    twist: { en: "I'm so glad to hear that.", uk: "Я так радий це чути.", ukF: "Я так рада це чути.", hint: ["це чути", "to hear this"], accept: [{ p: "{я |}{так|дуже} {радий|рада} {це чути|чути це|це почути}", reg: "any" }] },
  },
  50: {
    topic: "friends", simple: "Admits a mistake, simply.", pattern: "«Вибач» to a friend, «Вибачте» to anyone else.",
    ex: { a: ["Я ж казала, що вечеря о шостій!", "I told you dinner was at six!"], b: ["{e}", "{e}"] },
    qa: { q: ["Мені було неприємно від твоїх слів.", "Your words hurt me."], goal: "Say you understand, apologise, and admit you were wrong.", a: ["Розумію. {e}", "I understand. {e}"] },
    twist: { en: "I'm sorry, I'm late.", uk: "Вибач, я запізнився.", ukF: "Вибач, я запізнилася.", hint: ["запізнитися", "to be late"], accept: [{ p: "{вибач|пробач} {мені |}{що |}{я |}{запізнився|запізнилася|запізнююся|спізнився|спізнилася}", reg: "ty" }, { p: "{вибачте|пробачте} {мені |}{що |}{я |}{запізнився|запізнилася|запізнююся|спізнився|спізнилася}", reg: "vy" }] },
  },
  51: {
    topic: "friends", simple: "Reassures someone who's opening up.", pattern: "«довіряти» + dative = to trust: мені, йому, їй, вам.",
    ex: { a: ["Я нікому про це не казала.", "I haven't told anyone about this."], b: ["{e}", "{e}"] },
    qa: { q: ["Обіцяєш, що нікому не скажеш?", "Do you promise not to tell anyone?"], goal: "Promise, and say they can always trust you.", a: ["Обіцяю. {e}", "I promise. {e}"] },
    twist: { en: "I completely trust you.", uk: "Я повністю тобі довіряю.", hint: ["повністю", "completely"], accept: [{ p: "{я |}{повністю|цілком} {тобі довіряю|довіряю тобі}", reg: "ty" }, { p: "{я |}{довіряю тобі|тобі довіряю} повністю", reg: "ty" }, { p: "{я |}{повністю|цілком} {вам довіряю|довіряю вам}", reg: "vy" }] },
  },
  52: {
    topic: "friends", simple: "Thanks someone for their support.", pattern: "«Дякую, що…» + full clause = thank you for …ing.",
    ex: { a: ["Усе буде добре, я з тобою.", "Everything will be fine, I'm with you."], b: ["{e}", "{e}"] },
    qa: { q: ["Я завжди на твоєму боці.", "I'm always on your side."], goal: "Say you know, and thank them for being there.", a: ["Я це знаю. {e}", "I know that. {e}"] },
    twist: { en: "Thank you for helping me.", uk: "Дякую, що ти мені допомагаєш.", hint: ["допомагати (+ dative)", "to help"], accept: [{ p: "дякую {тобі |}що {ти |}{мені допомагаєш|допомагаєш мені|мені допоміг|мені допомогла|допоміг мені|допомогла мені}", reg: "ty" }, { p: "дякую {вам |}що {ви |}{мені допомагаєте|допомагаєте мені|мені допомогли|допомогли мені}", reg: "vy" }, { p: "дякую {тобі |вам |}за {твою |вашу |}допомогу", reg: "any" }] },
  },
  53: {
    topic: "help", simple: "The direct way to ask for help.", pattern: "«Ти можеш мені…?» + verb = can you … me? Swap in «показати», «пояснити».",
    ex: { a: ["Щось трапилося?", "Has something happened?"], b: ["Так. {e}", "Yes. {e}"] },
    qa: { q: ["Бачу, у тебе якийсь клопіт із телефоном.", "I see you're having some trouble with your phone."], goal: "Say yes, it won't turn on, and ask for help.", a: ["Так, він не вмикається. {e}", "Yes, it won't turn on. {e}"] },
    twist: { en: "Can you show me?", uk: "Ти можеш мені показати?", hint: ["показати", "to show"], accept: [{ p: "{чи |}{ти |}можеш {мені показати|показати мені|мені це показати|показати мені це}", reg: "ty" }, { p: "{чи |}не {міг|могла} би ти {мені показати|показати мені}", reg: "ty" }, { p: "{чи |}{ви |}можете {мені показати|показати мені}", reg: "vy" }] },
  },
  54: {
    topic: "problems", simple: "Opens a conversation about something wrong.", pattern: "«У мене виникла / виник / виникло» matches the thing: проблема (f.), сумнів (m.).",
    ex: { a: ["Як справи з ремонтом?", "How's the renovation going?"], b: ["Не дуже. {e}", "Not great. {e}"] },
    qa: { q: ["Служба підтримки, слухаю вас.", "Support, how can I help?"], goal: "Say hello and that you've run into a problem.", a: ["Добрий день! {e}", "Hello! {e}"] },
    twist: { en: "She's run into a problem at work.", uk: "У неї виникла проблема на роботі.", hint: ["у неї; на роботі", "she has; at work"], accept: [{ p: "у неї {{виникла|з'явилася|сталася|є} проблема на роботі|на роботі {виникла|з'явилася|сталася|є} проблема}", reg: "any" }, { p: "у неї проблема на роботі", reg: "any" }] },
  },
  55: {
    topic: "problems", simple: "Says it failed, without blaming anyone.", pattern: "«не так» = wrong, not right: «щось не так», «пішло не так».",
    ex: { a: ["Чому екран чорний?", "Why is the screen black?"], b: ["Не знаю. {e}", "I don't know. {e}"] },
    qa: { q: ["Ну що, торт вдався?", "So, did the cake turn out well?"], goal: "Say no: something went wrong.", a: ["Ні. {e}", "No. {e}"] },
    twist: { en: "Is something wrong?", uk: "Щось не так?", hint: ["не так", "wrong"], accept: [{ p: "{чи |}щось не так", reg: "any" }, { p: "щось {сталося|трапилося}", reg: "any" }] },
  },
  56: {
    topic: "problems", simple: "Asks for a clearer explanation.", pattern: "«в чому» = in what: в чому проблема, в чому різниця, в чому справа.",
    ex: { a: ["Комп'ютер знову вимкнувся.", "The computer turned off again."], b: ["Дивно. {e}", "Strange. {e}"] },
    qa: { q: ["Машина не заводиться вже другий раз.", "The car won't start for the second time."], goal: "Say the battery is new, and you don't understand what the problem is.", a: ["Акумулятор новий. {e}", "The battery is new. {e}"] },
    twist: { en: "I don't understand what the difference is.", uk: "Я не розумію, в чому різниця.", hint: ["різниця", "difference"], accept: [{ p: "{я |}не розумію в чому {полягає |}різниця", reg: "any" }, { p: "{я |}не розумію яка різниця", reg: "any" }] },
  },
  57: {
    topic: "problems", simple: "Explains why nobody could reach you.", pattern: "Still true now? Use the present: «не працює від учора».",
    ex: { a: ["Чому ти не відповідаєш?", "Why aren't you answering?"], b: ["Вибач. {e}", "Sorry. {e}"] },
    qa: { q: ["Я дзвонила тобі п'ять разів!", "I called you five times!"], goal: "Apologise and explain that your phone hasn't worked since yesterday.", a: ["Вибач. {e}", "Sorry. {e}"] },
    twist: { en: "The internet hasn't been working since morning.", uk: "Інтернет не працює з ранку.", hint: ["з ранку", "since morning"], accept: [{ p: "інтернет не працює {з|від} {самого |}ранку", reg: "any" }, { p: "інтернет не працює зранку", reg: "any" }, { p: "{з|від} {самого |}ранку {інтернет не працює|не працює інтернет}", reg: "any" }] },
  },
  58: {
    topic: "problems", simple: "Asks whether there's a solution.", pattern: "«Це можна» + verb? = can this be…? Swap in «змінити», «повернути».",
    ex: { a: ["Екран тріснув.", "The screen cracked."], b: ["Шкода. {e}", "What a pity. {e}"] },
    qa: { q: ["Тут помилка в документах.", "There's a mistake in the documents here."], goal: "Agree, and ask if it can be fixed somehow.", a: ["Справді. {e}", "Indeed. {e}"] },
    twist: { en: "Can this be changed?", uk: "Це можна змінити?", hint: ["змінити", "to change"], accept: [{ p: "{чи |}{це можна|можна це} {якось |}{змінити|поміняти}", reg: "any" }] },
  },
  59: {
    topic: "opinions", simple: "Shows both sides of a choice.", pattern: "«З одного боку…, а з іншого — …» Fill it with any two -о words.",
    ex: { a: ["Візьмемо таксі?", "Shall we take a taxi?"], b: ["{e}", "{e}"] },
    qa: { q: ["Може, купимо квартиру в центрі?", "Maybe we should buy an apartment in the center?"], goal: "Say it's a hard question: expensive on one hand, convenient on the other.", a: ["Складне питання. {e}", "That's a hard question. {e}"] },
    twist: { en: "On the one hand it's far, but on the other it's quiet.", uk: "З одного боку, це далеко, а з іншого — тихо.", hint: ["далеко; тихо", "far; quiet"], accept: [{ p: "з одного боку {це |}далеко {а|але} з іншого{ боку|} {це |}{тихо|спокійно}", reg: "any" }] },
  },
  60: {
    topic: "opinions", simple: "An honest answer when it isn't yes or no.", pattern: "«залежить від» + genitive: від погоди, від ціни, від тебе.",
    ex: { a: ["Ти переїдеш до Києва?", "Will you move to Kyiv?"], b: ["Ще не знаю. {e}", "I don't know yet. {e}"] },
    qa: { q: ["Скільки часу займе ремонт?", "How long will the renovation take?"], goal: "Say it's hard to say: it all depends on the circumstances.", a: ["Важко сказати. {e}", "It's hard to say. {e}"] },
    twist: { en: "It all depends on you.", uk: "Усе залежить від тебе.", hint: ["ти → від тебе", "on you"], accept: [{ p: "{все|це} залежить від тебе", reg: "ty" }, { p: "{все|це} залежить від вас", reg: "vy" }] },
  },
};
