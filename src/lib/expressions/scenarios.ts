// Eight role-plays. In each turn the partner speaks, you know what you want to say, and you
// pick a reply or type (or say) your own. `target` lists the lesson expressions that fit.

export type Reply = { uk: string; ukF?: string; en: string; q: "best" | "ok" | "off"; why: string };
export type SceneTurn = { uk: string; en: string; goal: string; target: number[]; replies: [Reply, Reply, Reply] };
export type Scene = {
  id: string;
  title: string;
  setting: string;
  who: string;
  whoEn: string;
  g: "m" | "f";
  vy: boolean;
  turns: SceneTurn[];
  end: { uk: string; en: string };
};

export const SCENES: Scene[] = [
  {
    id: "coworker", title: "Speaking with a coworker", who: "Олена", whoEn: "Olena", g: "f", vy: false,
    setting: "Olena is new on your team. You're on «ти».",
    turns: [
      {
        uk: "Привіт! Я вперше роблю цей звіт і трохи хвилююся.", en: "Hi! It's my first time doing this report and I'm a little nervous.",
        goal: "Reassure her: there's time, and she can ask.", target: [24, 4, 18, 5],
        replies: [
          { uk: "Не поспішай, у тебе є час. Якщо щось буде незрозуміло, запитуй.", en: "Take your time, you have time. If anything is unclear, ask.", q: "best", why: "Two lesson expressions in a row, and it sounds exactly like a kind colleague: calm first, then an offer." },
          { uk: "Не хвилюйтеся. Якщо виникнуть труднощі, звертайтеся.", en: "Don't worry. If difficulties arise, reach out.", q: "ok", why: "Correct grammar, but it's all on «ви». Olena says «привіт» and you're on «ти», so this suddenly sounds distant." },
          { uk: "Не поспішаєш, у тебе є час.", en: "You're not hurrying, you have time.", q: "off", why: "«Поспішаєш» is a statement (“you're hurrying”). To say “don't hurry”, use the command: «Не поспішай»." },
        ],
      },
      {
        uk: "Дякую! А можна буде щось у тебе запитати після обіду?", en: "Thanks! Could I ask you something after lunch?",
        goal: "Say of course: she can count on you.", target: [6, 3, 7, 2],
        replies: [
          { uk: "Звичайно! Можеш розраховувати на мене.", en: "Of course! You can count on me.", q: "best", why: "Warm and natural. «Ти» is left out because «можеш» already shows it." },
          { uk: "Так, можна.", en: "Yes, you can.", q: "ok", why: "Correct, but flat. It gives permission without offering any support." },
          { uk: "Звичайно! Ти можеш розраховувати мене.", en: "(missing word)", q: "off", why: "The «на» is missing. To rely *on* someone is «розраховувати на» + accusative. Without «на» the verb means “to calculate”." },
        ],
      },
      {
        uk: "Супер. До речі, завтра я здаю його керівниці.", en: "Great. By the way, I'm handing it in to the manager tomorrow.",
        goal: "Ask her to let you know how it goes.", target: [21],
        replies: [
          { uk: "Дай мені знати, як усе пройде!", en: "Let me know how everything goes!", q: "best", why: "The perfect phrase before someone's big moment, with the future «пройде» because it's still ahead." },
          { uk: "Повідомте мене про результат.", en: "Inform me of the result.", q: "ok", why: "Grammatically fine, but it sounds like an official order. Between colleagues on «ти», say «Дай мені знати»." },
          { uk: "Дай мене знати, як усе пройде!", en: "(wrong case)", q: "off", why: "You let know *to* someone: the dative «мені», not «мене»." },
        ],
      },
    ],
    end: { uk: "Обов'язково! Дякую тобі за підтримку.", en: "Definitely! Thank you for your support." },
  },
  {
    id: "friend", title: "Helping a friend", who: "Андрій", whoEn: "Andriy", g: "m", vy: false,
    setting: "Your friend Andriy is having a rough week.",
    turns: [
      {
        uk: "Слухай, мені зараз важко. Стільки справ навалилося.", en: "Listen, it's hard for me right now. So many things have piled up.",
        goal: "Say you'll gladly help.", target: [7, 3, 6],
        replies: [
          { uk: "Я з радістю тобі допоможу. Що треба зробити?", en: "I'll gladly help you. What needs to be done?", q: "best", why: "A clear promise with the perfective «допоможу», plus a practical question. That's what a good friend says." },
          { uk: "Якщо виникнуть труднощі, звертайся.", en: "If difficulties arise, reach out.", q: "ok", why: "A lesson expression, but the timing is off: he's just told you the difficulties are already here." },
          { uk: "Я з радість допоможу тебе.", en: "(two wrong cases)", q: "off", why: "Two endings: «з радістю» (instrumental after «з») and «допоможу тобі» (dative, not «тебе»)." },
        ],
      },
      {
        uk: "Дякую. А ще мені запропонували нову роботу, і я не знаю, що робити.", en: "Thanks. And I've also been offered a new job, and I don't know what to do.",
        goal: "Take the pressure off: there's time, and it's his choice.", target: [24, 30, 18],
        replies: [
          { uk: "Не поспішай, у тебе є час. Зрештою, кожен сам обирає свій шлях.", en: "Take your time, you have time. Ultimately, everyone chooses their own path.", q: "best", why: "Everyday reassurance followed by a B2 thought. «Сам» and «свій» make it clear that the choice is his." },
          { uk: "Погоджуйся, не думай!", en: "Accept it, don't think!", q: "ok", why: "Correct Ukrainian, but pushy. He's asking for support, not an order." },
          { uk: "Не поспішай, у тебе маєш час.", en: "(two patterns mixed)", q: "off", why: "It's either «у тебе є час» or «ти маєш час». You can't combine them." },
        ],
      },
      {
        uk: "Мабуть, так. Мені вже легше.", en: "I guess so. I feel better already.",
        goal: "Tell him to let you know if he needs anything.", target: [1, 2, 17, 8],
        replies: [
          { uk: "Якщо тобі щось знадобиться, дай мені знати.", en: "If you need anything, let me know.", q: "best", why: "The natural way to end a talk like this. Both people are in the dative: «тобі» and «мені»." },
          { uk: "Якщо у вас виникнуть додаткові запитання, звертайтеся.", en: "If you have additional questions, please reach out.", q: "ok", why: "Perfect for a customer email, but strange with a friend: too formal, and he didn't have a question." },
          { uk: "Якщо тебе щось знадобиться, дай мені знати.", en: "(wrong case)", q: "off", why: "Something is needed *to* you: «тобі», not «тебе»." },
        ],
      },
    ],
    end: { uk: "Домовилися. Я дуже це ціную!", en: "Deal. I really appreciate it!" },
  },
  {
    id: "manager", title: "Communicating with a manager", who: "Ірина Петрівна", whoEn: "Iryna Petrivna", g: "f", vy: true,
    setting: "A quick meeting with your manager. You're on «ви».",
    turns: [
      {
        uk: "Доброго дня! Ви вже переглянули новий план?", en: "Good afternoon! Have you looked over the new plan yet?",
        goal: "Say yes, and that you'd like to clarify some details.", target: [13],
        replies: [
          { uk: "Доброго дня! Так, я хотів би уточнити деякі деталі.", ukF: "Доброго дня! Так, я хотіла б уточнити деякі деталі.", en: "Good afternoon! Yes, I'd like to clarify some details.", q: "best", why: "The conditional «хотів би / хотіла б» keeps it polite, and «уточнити» sounds professional." },
          { uk: "Доброго дня! Так, я хочу уточнити деталі.", en: "Good afternoon! Yes, I want to clarify the details.", q: "ok", why: "Correct, but «я хочу» is quite direct with a manager. The conditional is softer." },
          { uk: "Привіт! Дай мені знати деталі.", en: "Hi! Let me know the details.", q: "off", why: "Too casual: «привіт» and «дай» are for people you're on «ти» with." },
        ],
      },
      {
        uk: "Звісно. До речі, у відділі кажуть, що все вже готово.", en: "Of course. By the way, they say in the department that everything's ready.",
        goal: "Politely say that, as far as you know, it looks different.", target: [26, 27],
        replies: [
          { uk: "Наскільки мені відомо, ситуація виглядає інакше.", en: "As far as I know, the situation looks different.", q: "best", why: "Excellent diplomacy: you disagree while admitting you might not know everything." },
          { uk: "Ні, це неправда.", en: "No, that's not true.", q: "ok", why: "Clear and correct, but blunt. With a manager it can sound like you're accusing someone of lying." },
          { uk: "Наскільки мене відомо, ситуація виглядає інакша.", en: "(two mistakes)", q: "off", why: "«Відомо» needs the dative «мені», and «виглядає» needs the adverb «інакше» (how it looks)." },
        ],
      },
      {
        uk: "Дякую, що сказали. Я перевірю й напишу вам увечері.", en: "Thank you for telling me. I'll check and write to you this evening.",
        goal: "Thank her in advance for her response.", target: [16, 12, 11],
        replies: [
          { uk: "Заздалегідь дякую за вашу відповідь.", en: "Thank you in advance for your response.", q: "best", why: "A polished ending. «Відповідь» is feminine, and «вашу» shows it." },
          { uk: "Добре, чекаю.", en: "OK, I'm waiting.", q: "ok", why: "Fine with a friend. With a manager it can sound impatient." },
          { uk: "Заздалегідь дякую за ваш відповідь.", en: "(wrong gender)", q: "off", why: "«Відповідь» is feminine despite the -ь: «вашу відповідь»." },
        ],
      },
    ],
    end: { uk: "Прошу. Гарного вам дня!", en: "You're welcome. Have a nice day!" },
  },
  {
    id: "clarify", title: "Asking for clarification", who: "Тарас", whoEn: "Taras", g: "m", vy: false,
    setting: "Taras is showing you how orders work. You're on «ти».",
    turns: [
      {
        uk: "Отже, спочатку перевіряєш замовлення, а потім телефонуєш клієнтові.", en: "So first you check the order, and then you call the customer.",
        goal: "Check that you understood what he means.", target: [25],
        replies: [
          { uk: "Якщо я правильно тебе зрозумів, ти маєш на увазі, що телефонувати треба після перевірки?", ukF: "Якщо я правильно тебе зрозуміла, ти маєш на увазі, що телефонувати треба після перевірки?", en: "If I understood you correctly, you mean I should call after checking?", q: "best", why: "You repeat the idea in your own words, so he can confirm or correct it. «…на увазі, що» lets you add a whole sentence." },
          { uk: "Що? Повтори.", en: "What? Repeat it.", q: "ok", why: "He'll understand you, but it's abrupt. Softer: «Вибач, можеш повторити?»." },
          { uk: "Якщо я правильно тобі зрозумів, ти маєш на увагу перевірку?", ukF: "Якщо я правильно тобі зрозуміла, ти маєш на увагу перевірку?", en: "(two mistakes)", q: "off", why: "You understand *whom?* «тебе» (accusative), and the set phrase is «мати на увазі»." },
        ],
      },
      {
        uk: "Саме так. Є ще запитання?", en: "Exactly. Any other questions?",
        goal: "Say you'd like to clarify some details.", target: [13],
        replies: [
          { uk: "Так, я хотів би уточнити деякі деталі.", ukF: "Так, я хотіла б уточнити деякі деталі.", en: "Yes, I'd like to clarify some details.", q: "best", why: "Polite and specific. It works on «ти» as well, because there's no “you” in it." },
          { uk: "Так, поясни все ще раз.", en: "Yes, explain everything again.", q: "ok", why: "Correct, but it's a demand and it suggests his explanation was no good. Add «будь ласка», or ask about one detail." },
          { uk: "Так, я хотів би уточню деякі деталей.", ukF: "Так, я хотіла б уточню деякі деталей.", en: "(two mistakes)", q: "off", why: "After «хотів би / хотіла б» use the infinitive «уточнити», and after «деякі» use «деталі»." },
        ],
      },
      {
        uk: "Звичайно, запитуй. То почнемо сьогодні чи краще завтра?", en: "Sure, ask away. So shall we start today, or is tomorrow better?",
        goal: "Ask for a little time to think it over.", target: [31],
        replies: [
          { uk: "Мені потрібно трохи часу, щоб усе обдумати.", en: "I need a little time to think everything through.", q: "best", why: "Honest and calm. «Трохи» + genitive: «трохи часу»." },
          { uk: "Не знаю.", en: "I don't know.", q: "ok", why: "Correct, but it leaves him guessing. Say what you need instead." },
          { uk: "Мені потрібно трохи час, щоб усе обдумаю.", en: "(two mistakes)", q: "off", why: "«Трохи часу» (genitive), and after «щоб» with the same person comes the infinitive: «обдумати»." },
        ],
      },
    ],
    end: { uk: "Добре, не поспішай. Напиши мені, коли вирішиш.", en: "OK, take your time. Text me when you decide." },
  },
  {
    id: "service", title: "Professional customer service", who: "Пані Оксана", whoEn: "Ms. Oksana", g: "f", vy: true,
    setting: "You work in a store. A customer is calling about her order.",
    turns: [
      {
        uk: "Добрий день! Моє замовлення досі не приїхало.", en: "Hello! My order still hasn't arrived.",
        goal: "Thank her for her understanding and patience while you check.", target: [11],
        replies: [
          { uk: "Добрий день! Дякую за ваше розуміння та терпіння. Зараз я все перевірю.", en: "Hello! Thank you for your understanding and patience. I'll check everything now.", q: "best", why: "Professional: you thank her and say what happens next. An apology first («Перепрошую за затримку») would make it better still." },
          { uk: "Добрий день. Зачекайте.", en: "Hello. Wait.", q: "ok", why: "Correct «ви» form, but curt. A customer with a problem needs a bit more warmth." },
          { uk: "Привіт! Не хвилюйся через це.", en: "Hi! Don't worry about it.", q: "off", why: "The grammar is fine, but «ти» with a customer sounds disrespectful, and it brushes her problem aside." },
        ],
      },
      {
        uk: "Добре. А коли мені чекати на доставку?", en: "All right. And when should I expect the delivery?",
        goal: "Say tomorrow, and ask her to let you know if anything changes.", target: [12, 14],
        replies: [
          { uk: "Завтра до обіду. Будь ласка, повідомте мене, якщо щось зміниться.", en: "Tomorrow before lunch. Please let me know if anything changes.", q: "best", why: "A clear answer and a formal request. «Повідомте» + accusative «мене»." },
          { uk: "Завтра. Дай мені знати, якщо щось зміниться.", en: "Tomorrow. Let me know if anything changes.", q: "ok", why: "A good sentence for a friend. With a customer it has to be «дайте»." },
          { uk: "Завтра. Будь ласка, повідомте мене, якщо щось змінитися.", en: "(wrong verb form)", q: "off", why: "After «щось» you need the future «зміниться». «Змінитися» is the infinitive." },
        ],
      },
      {
        uk: "Дякую! Тепер мені все зрозуміло.", en: "Thank you! Now everything's clear to me.",
        goal: "Close the call: invite further questions.", target: [9, 10, 14, 15],
        replies: [
          { uk: "Прошу! Якщо у вас виникнуть додаткові запитання, звертайтеся.", en: "You're welcome! If you have additional questions, please reach out.", q: "best", why: "The standard professional closing in Ukrainian customer service." },
          { uk: "Прошу. Бувай!", en: "You're welcome. Bye!", q: "ok", why: "«Бувай» is for friends. With a customer, say «До побачення» or «Гарного дня»." },
          { uk: "Прошу! Якщо у вам виникнуть додаткові запитання, звертайтеся.", en: "(wrong case)", q: "off", why: "After «у» comes the genitive: «у вас»." },
        ],
      },
    ],
    end: { uk: "Обов'язково. До побачення!", en: "I certainly will. Goodbye!" },
  },
  {
    id: "opinions", title: "Discussing personal opinions", who: "Марта", whoEn: "Marta", g: "f", vy: false,
    setting: "You and Marta are talking about where to live.",
    turns: [
      {
        uk: "Я думаю, що в маленькому місті жити краще, ніж у великому.", en: "I think living in a small town is better than in a big one.",
        goal: "Show that you completely understand her point of view.", target: [29],
        replies: [
          { uk: "Я повністю розумію твою точку зору.", en: "I completely understand your point of view.", q: "best", why: "Respectful, and it doesn't commit you to agreeing." },
          { uk: "Можливо.", en: "Maybe.", q: "ok", why: "Correct, but on its own it sounds uninterested. Show that you followed her reasoning." },
          { uk: "Я повністю розумію твоя точка зору.", en: "(wrong case)", q: "off", why: "The thing you understand is accusative: «твою точку зору»." },
        ],
      },
      {
        uk: "А що краще для тебе?", en: "And what's better for you?",
        goal: "Say you wouldn't want to jump to conclusions.", target: [27, 31, 30],
        replies: [
          { uk: "Я не хотів би робити поспішних висновків. Усюди є свої плюси.", ukF: "Я не хотіла б робити поспішних висновків. Усюди є свої плюси.", en: "I wouldn't want to jump to conclusions. Everywhere has its advantages.", q: "best", why: "Thoughtful, with the genitive after the negation: «поспішних висновків»." },
          { uk: "Не знаю.", en: "I don't know.", q: "ok", why: "Correct, but it ends the conversation. Add a reason or ask her something back." },
          { uk: "Я не хотів би робити поспішних висновки.", ukF: "Я не хотіла б робити поспішних висновки.", en: "(endings don't match)", q: "off", why: "The adjective and noun must match: «поспішних висновків», both genitive plural." },
        ],
      },
      {
        uk: "Чесно кажучи, я б у мегаполісі не витримала й тижня!", en: "Honestly, I wouldn't last a week in a megacity!",
        goal: "Tell her you appreciate her honesty.", target: [23],
        replies: [
          { uk: "Ха-ха, я ціную твою чесність!", en: "Ha-ha, I appreciate your honesty!", q: "best", why: "Friendly, with the right accusative «твою чесність»." },
          { uk: "Дякую за вашу відповідь.", en: "Thank you for your response.", q: "ok", why: "That's an email line. With a friend it sounds like a survey." },
          { uk: "Я ціную твій чесність!", en: "(wrong gender)", q: "off", why: "«Чесність» is feminine: «твою чесність»." },
        ],
      },
    ],
    end: { uk: "А мені цікаво, що ти думаєш про Київ. Розкажеш якось?", en: "And I'm curious what you think about Kyiv. Will you tell me sometime?" },
  },
  {
    id: "assist", title: "Offering assistance", who: "Пан Степан", whoEn: "Mr. Stepan", g: "m", vy: true,
    setting: "An older man has just moved in next door. You're on «ви».",
    turns: [
      {
        uk: "Добрий день! Ми щойно переїхали й ще нічого тут не знаємо.", en: "Hello! We've just moved in and don't know anything here yet.",
        goal: "Say you're always ready to help.", target: [3, 7],
        replies: [
          { uk: "Вітаю! Я завжди готовий допомогти.", ukF: "Вітаю! Я завжди готова допомогти.", en: "Welcome! I'm always ready to help.", q: "best", why: "«Вітаю» works with «ви», and «готовий / готова» matches you, the speaker." },
          { uk: "Привіт! Я з радістю тобі допоможу.", en: "Hi! I'll gladly help you.", q: "ok", why: "Kind words, but «привіт» and «тобі» are too familiar with an older neighbour you've just met." },
          { uk: "Вітаю! Я завжди готово допомогти.", en: "(wrong form)", q: "off", why: "«Готово» means “it's done”. A person is «готовий» (man) or «готова» (woman)." },
        ],
      },
      {
        uk: "Дуже дякуємо! Але нам незручно вас турбувати.", en: "Thank you so much! But we feel awkward bothering you.",
        goal: "Tell them not to hesitate to reach out.", target: [2, 5],
        replies: [
          { uk: "Не соромтеся звертатися до мене.", en: "Don't hesitate to reach out to me.", q: "best", why: "It answers exactly what he said: they feel awkward, and you say “don't be shy”. Formal «соромтеся»." },
          { uk: "Нічого.", en: "It's nothing.", q: "ok", why: "Fine as “no problem”, but it doesn't renew the invitation." },
          { uk: "Не соромтеся звертатися мені.", en: "(missing word)", q: "off", why: "«Звертатися» needs «до» + genitive: «до мене»." },
        ],
      },
      {
        uk: "Ви дуже люб'язні. Можливо, нам знадобиться порада.", en: "You're very kind. We may need some advice.",
        goal: "Tell them to let you know if they need anything.", target: [14, 1, 9],
        replies: [
          { uk: "Дайте мені знати, якщо вам щось буде потрібно.", en: "Let me know if you need anything.", q: "best", why: "Polite and relaxed. Both people are in the dative: «мені» and «вам»." },
          { uk: "Добре, побачимо.", en: "OK, we'll see.", q: "ok", why: "Correct, but it sounds like you're having second thoughts." },
          { uk: "Дайте мені знати, якщо вас щось буде потрібно.", en: "(wrong case)", q: "off", why: "«Потрібно» takes the dative: «вам потрібно»." },
        ],
      },
    ],
    end: { uk: "Дякуємо! Гарного вам вечора!", en: "Thank you! Have a lovely evening!" },
  },
  {
    id: "misunderstanding", title: "Handling misunderstandings politely", who: "Юрко", whoEn: "Yurko", g: "m", vy: false,
    setting: "Your friend Yurko thinks you missed a meeting.",
    turns: [
      {
        uk: "Чому тебе вчора не було? Ми чекали цілу годину!", en: "Why weren't you there yesterday? We waited a whole hour!",
        goal: "Politely say that, as far as you know, things were different.", target: [26],
        replies: [
          { uk: "Вибач, але, наскільки мені відомо, ми домовлялися на сьогодні.", en: "I'm sorry, but as far as I know, we agreed on today.", q: "best", why: "You use the frame from the lesson with your own ending. It corrects him without blaming him." },
          { uk: "Це ти все переплутав!", en: "You're the one who mixed it all up!", q: "ok", why: "Correct grammar, and maybe even true, but it starts an argument." },
          { uk: "Вибач, але, наскільки я відомо, ми домовлялися на сьогодні.", en: "(wrong case)", q: "off", why: "It's «мені відомо» (known to me) or «я знаю» (I know). «Я відомо» mixes the two." },
        ],
      },
      {
        uk: "Справді? Я був упевнений, що ми казали про вівторок.", en: "Really? I was sure we said Tuesday.",
        goal: "Check that you understood what he means.", target: [25],
        replies: [
          { uk: "Якщо я правильно тебе зрозумів, ти маєш на увазі минулий вівторок?", ukF: "Якщо я правильно тебе зрозуміла, ти маєш на увазі минулий вівторок?", en: "If I understood you correctly, you mean last Tuesday?", q: "best", why: "You look for the cause of the mix-up instead of arguing about who's right." },
          { uk: "Ні, ти помиляєшся.", en: "No, you're wrong.", q: "ok", why: "Clear, but confrontational. Checking what he meant gets you further." },
          { uk: "Якщо я правильно тебе зрозуміти, ти маєш на увазі минулий вівторок?", en: "(wrong verb form)", q: "off", why: "“I understood” is past tense: «зрозумів» or «зрозуміла», not the infinitive." },
        ],
      },
      {
        uk: "Ой, точно! Це я переплутав дні. Мені так незручно…", en: "Oh, right! I'm the one who mixed up the days. I feel so awkward…",
        goal: "Tell him not to worry, or that there's no point complicating things.", target: [18, 32],
        replies: [
          { uk: "Не хвилюйся через це. Я не бачу сенсу ускладнювати ситуацію.", en: "Don't worry about it. I don't see the point in complicating the situation.", q: "best", why: "Reassuring and calm. Between close friends, the first sentence alone is enough." },
          { uk: "Дякую за ваше розуміння та терпіння.", en: "Thank you for your understanding and patience.", q: "ok", why: "A phrase for customers. Here he's the one apologising, so it doesn't fit." },
          { uk: "Не хвилюйся через цього.", en: "(wrong case)", q: "off", why: "«Через» takes the accusative: «через це»." },
        ],
      },
    ],
    end: { uk: "Дякую, що розумієш! Тоді до зустрічі.", en: "Thanks for understanding! See you then." },
  },
];
