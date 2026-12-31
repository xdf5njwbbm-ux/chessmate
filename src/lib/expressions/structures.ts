// Sentence Structure Training: five reusable openings, how they work, what you can swap,
// and what the swap does to the endings. In examples, [brackets] mark the part you can change.

export type Swap = { from: string; to: string; why: string };
export type StructQ = { q: string; en: string; opts: [string, string, string]; a: string; why: string };
export type Structure = {
  id: string;
  uk: string;
  en: string;
  /** The skeleton with its slots. */
  pattern: string;
  how: string;
  slots: [slot: string, what: string][];
  examples: { uk: string; en: string; note?: string }[];
  swaps: Swap[];
  quiz: StructQ[];
};

export const STRUCTURES: Structure[] = [
  {
    id: "vynyknut",
    uk: "Якщо у тебе виникнуть…",
    en: "If you happen to have…",
    pattern: "Якщо у [кого?] виникнуть [що?], …",
    how: "Literally “if at you will arise…”. The person goes after «у» in the genitive. The thing that comes up is the subject, so it's nominative, and the verb «виникнуть» agrees with *it*, not with the person.",
    slots: [["у [тебе]", "who might have it: genitive"], ["[запитання]", "what might come up: nominative plural"], ["the last part", "what they should do: a command or a promise"]],
    examples: [
      { uk: "Якщо у тебе виникнуть [запитання], напиши мені.", en: "If you have questions, text me." },
      { uk: "Якщо у тебе виникнуть [проблеми з машиною], подзвони мені.", en: "If you have problems with the car, call me.", note: "«З» + instrumental: з машиною." },
      { uk: "Якщо у вас виникнуть [сумніви], ми все обговоримо ще раз.", en: "If you have doubts, we'll discuss everything again." },
      { uk: "Якщо у тебе виникнуть [нові ідеї], поділися ними з командою.", en: "If you have new ideas, share them with the team." },
      { uk: "Якщо у клієнта виникнуть [претензії], поклич менеджера.", en: "If the customer has complaints, call the manager.", note: "The person can be a noun too: клієнт → у клієнта." },
      { uk: "Якщо у неї виникнуть [труднощі], я їй допоможу.", en: "If she has difficulties, I'll help her." },
    ],
    swaps: [
      { from: "у тебе", to: "у вас · у нього · у неї · у них · у друга", why: "Whoever has it goes into the genitive after «у»." },
      { from: "виникнуть запитання", to: "виникне запитання", why: "For one question the verb becomes singular: «виникне». The noun «запитання» looks the same in both." },
      { from: "нова ідея", to: "нові ідеї", why: "The thing that comes up is the subject, so the adjective and noun stay in the nominative and change only for number." },
      { from: "Якщо у тебе", to: "Якщо в тебе", why: "«У» and «в» mean the same. Ukrainian picks whichever flows better between the sounds around it." },
    ],
    quiz: [
      { q: "Якщо у ___ виникнуть труднощі, звертайтеся.", en: "If you have difficulties, reach out. (formal)", opts: ["вас", "вам", "ви"], a: "вас", why: "After «у» comes the genitive: ви → у вас." },
      { q: "Якщо у тебе ___ проблема, подзвони.", en: "If you have a problem, call.", opts: ["виникне", "виникнуть", "виникнеш"], a: "виникне", why: "«Проблема» is singular, so the verb is singular too. It agrees with the problem, not with «ти»." },
      { q: "Якщо у нього виникнуть ___, він запитає.", en: "If he has doubts, he'll ask.", opts: ["сумніви", "сумнівів", "сумнівам"], a: "сумніви", why: "The doubts are the subject: nominative plural «сумніви»." },
    ],
  },
  {
    id: "znadobytsia",
    uk: "Якщо тобі знадобиться…",
    en: "If you need…",
    pattern: "Якщо [кому?] знадобиться [що?], …",
    how: "Literally “if to you will be needed…”. The person who needs it is in the dative. The needed thing is the subject in the nominative, and the verb agrees with it.",
    slots: [["[тобі]", "who needs it: dative"], ["[допомога]", "what's needed: nominative"], ["the last part", "what to do about it"]],
    examples: [
      { uk: "Якщо тобі знадобиться [допомога], подзвони мені.", en: "If you need help, call me." },
      { uk: "Якщо вам знадобиться [додаткова інформація], напишіть мені.", en: "If you need additional information, write to me." },
      { uk: "Якщо йому знадобиться [машина], він може взяти мою.", en: "If he needs a car, he can take mine." },
      { uk: "Якщо тобі знадобиться [більше часу], просто скажи.", en: "If you need more time, just say so.", note: "«Більше» is a quantity word, so «час» becomes genitive: більше часу." },
      { uk: "Якщо тобі знадобляться [гроші], не бійся попросити.", en: "If you need money, don't be afraid to ask.", note: "«Гроші» is always plural, so the verb is «знадобляться»." },
      { uk: "Якщо нам знадобиться [порада], ми звернемося до тебе.", en: "If we need advice, we'll turn to you." },
    ],
    swaps: [
      { from: "тобі", to: "вам · йому · їй · нам · їм · другові", why: "The person who needs something is always dative." },
      { from: "знадобиться допомога", to: "знадобляться гроші", why: "Plural things take the plural verb «знадобляться»." },
      { from: "час", to: "більше часу", why: "After quantity words (більше, трохи, багато) the noun goes into the genitive, and the verb stays singular." },
    ],
    quiz: [
      { q: "Якщо ___ знадобиться допомога, скажіть.", en: "If you need help, say so. (formal)", opts: ["вам", "вас", "ви"], a: "вам", why: "The person who needs something is in the dative: ви → вам." },
      { q: "Якщо тобі ___ інструменти, вони в гаражі.", en: "If you need the tools, they're in the garage.", opts: ["знадобляться", "знадобиться", "знадобишся"], a: "знадобляться", why: "«Інструменти» is plural, so the verb is plural." },
      { q: "Якщо їй знадобиться більше ___, ми почекаємо.", en: "If she needs more time, we'll wait.", opts: ["часу", "час", "часом"], a: "часу", why: "«Більше» takes the genitive: більше часу." },
    ],
  },
  {
    id: "khotiv-by",
    uk: "Я хотів би…",
    en: "I would like to…",
    pattern: "Я хотів би / хотіла б [що зробити?]",
    how: "The conditional: a past-tense form plus «би». It isn't about the past. It softens «хочу» (I want) into “I would like”. Follow it with an infinitive for an action, or a noun for a thing.",
    slots: [["[хотів би]", "matches who's speaking: хотів би (man), хотіла б (woman), хотіли б (we)"], ["[замовити каву]", "what you'd like to do: infinitive + its object"]],
    examples: [
      { uk: "Я хотів би [замовити каву].", en: "I'd like to order a coffee." },
      { uk: "Я хотів би [поговорити з менеджером].", en: "I'd like to speak with the manager." },
      { uk: "Я хотіла б [записатися на тест-драйв].", en: "I'd like to sign up for a test drive. (a woman speaking)" },
      { uk: "Ми хотіли б [забронювати столик на двох].", en: "We'd like to reserve a table for two." },
      { uk: "Я хотів би [краще говорити українською].", en: "I'd like to speak Ukrainian better." },
      { uk: "Я хотів би [чаю з лимоном].", en: "I'd like some tea with lemon.", note: "With a noun instead of a verb. The genitive «чаю» means “some tea”." },
    ],
    swaps: [
      { from: "хотів би", to: "хотіла б · хотіли б", why: "The form follows the speaker's gender and number. After a vowel «би» shortens to «б»." },
      { from: "кава", to: "замовити каву", why: "The object of the infinitive is accusative: кава → каву." },
      { from: "каву", to: "кави", why: "With a noun you can use the accusative (a coffee) or the genitive (some coffee)." },
    ],
    quiz: [
      { q: "Я хотіла ___ замовити чай.", en: "I'd like to order tea. (a woman)", opts: ["б", "буду", "що"], a: "б", why: "The conditional needs «би», shortened to «б» after a vowel." },
      { q: "Я хотів би ___ з директором.", en: "I'd like to speak with the director.", opts: ["поговорити", "поговорю", "поговорив"], a: "поговорити", why: "After «хотів би» the next verb is an infinitive." },
      { q: "Ми ___ б уточнити деталі.", en: "We'd like to clarify the details.", opts: ["хотіли", "хотів", "хочемо"], a: "хотіли", why: "«Ми» is plural, so it's «хотіли б»." },
    ],
  },
  {
    id: "tsikavo",
    uk: "Мені було б цікаво…",
    en: "I would be interested in…",
    pattern: "[Кому?] було б цікаво [що зробити?]",
    how: "Literally “to me it would be interesting to…”. The person is in the dative, «було б» is the conditional of “to be” and never changes here, and an infinitive says what interests you.",
    slots: [["[мені]", "who's interested: dative"], ["[почути твою історію]", "what interests them: infinitive + its object"]],
    examples: [
      { uk: "Мені було б цікаво [почути твою історію].", en: "I'd be interested in hearing your story." },
      { uk: "Мені було б цікаво [дізнатися більше про вашу компанію].", en: "I'd be interested in learning more about your company." },
      { uk: "Мені було б цікаво [спробувати щось нове].", en: "I'd be interested in trying something new." },
      { uk: "Нам було б цікаво [попрацювати з вами].", en: "We'd be interested in working with you." },
      { uk: "Їй було б цікаво [побачити, як ви працюєте].", en: "She'd be interested in seeing how you work." },
      { uk: "Мені було б цікаво [відвідати Львів навесні].", en: "I'd be interested in visiting Lviv in spring." },
    ],
    swaps: [
      { from: "мені", to: "тобі · вам · йому · їй · нам · їм", why: "The person who feels it is dative. The rest of the sentence doesn't move." },
      { from: "було б цікаво", to: "цікаво · буде цікаво", why: "Drop «було б» for a plain “I'm interested”, or use «буде» for “it will be interesting”." },
      { from: "твоя історія", to: "почути твою історію", why: "After the infinitive the object is accusative: твоя історія → твою історію." },
    ],
    quiz: [
      { q: "___ було б цікаво почути вашу думку.", en: "I'd be interested in hearing your opinion.", opts: ["Мені", "Я", "Мене"], a: "Мені", why: "Feelings with «цікаво» put the person in the dative." },
      { q: "Мені ___ цікаво працювати тут.", en: "I'd be interested in working here.", opts: ["було б", "був би", "були б"], a: "було б", why: "There's no subject, so it's always the neuter «було б»." },
      { q: "Йому було б цікаво ___ це місто.", en: "He'd be interested in seeing this city.", opts: ["побачити", "побачить", "побачив"], a: "побачити", why: "Use the infinitive after «цікаво»." },
    ],
  },
  {
    id: "ne-soromsia",
    uk: "Не соромся…",
    en: "Don't hesitate to…",
    pattern: "Не соромся [що робити?]",
    how: "A negative command, literally “don't be shy to…”, followed by an infinitive. The infinitive is usually imperfective, because you're inviting someone to do it any time, not just once.",
    slots: [["[соромся]", "соромся (ти) or соромтеся (ви)"], ["[запитувати]", "what they're welcome to do: imperfective infinitive"]],
    examples: [
      { uk: "Не соромся [запитувати], якщо щось незрозуміло.", en: "Don't hesitate to ask if something's unclear." },
      { uk: "Не соромся [просити про допомогу].", en: "Don't hesitate to ask for help.", note: "«Просити про» + accusative: про допомогу." },
      { uk: "Не соромся [телефонувати мені] навіть увечері.", en: "Don't hesitate to call me, even in the evening." },
      { uk: "Не соромтеся [ставити запитання] під час зустрічі.", en: "Don't hesitate to ask questions during the meeting. (formal)" },
      { uk: "Не соромся [казати, що думаєш].", en: "Don't hesitate to say what you think." },
      { uk: "Не соромся [виправляти мене], коли я помиляюся.", en: "Don't hesitate to correct me when I make a mistake." },
    ],
    swaps: [
      { from: "соромся", to: "соромтеся", why: "Add -те- for «ви»: one person you address politely, or a group." },
      { from: "запитати", to: "запитувати", why: "Perfective = once. Imperfective = whenever you need to, so it fits an open invitation better." },
      { from: "я", to: "телефонувати мені · виправляти мене", why: "Each verb decides the case of what follows: телефонувати + dative, виправляти + accusative, звертатися до + genitive." },
    ],
    quiz: [
      { q: "Не ___ звертатися до нас.", en: "Don't hesitate to contact us. (formal)", opts: ["соромтеся", "соромся", "соромитися"], a: "соромтеся", why: "A formal command needs -те-: «соромтеся»." },
      { q: "Не соромся ___ мені.", en: "Don't hesitate to call me.", opts: ["телефонувати", "телефонуєш", "телефонуй"], a: "телефонувати", why: "The infinitive follows «не соромся»." },
      { q: "Не соромся звертатися до ___.", en: "Don't hesitate to turn to me.", opts: ["мене", "мені", "мною"], a: "мене", why: "«До» takes the genitive: до мене." },
    ],
  },
];
