// Role-play scenarios, A1–A2. [follow] isn't a flag here — any beat can lead into a topic
// the player mentions; [ask] marks beats where the player should ask the question.
// [me] = the player's name (or a stand-in name in example answers).

export const SCENARIOS_A = String.raw`
@scenario greet A1 ty dima
title: Привіт! Як справи? | Greetings and "How are you?"
about: You bump into your friend Діма. Say hi, answer «Як справи?» in different ways — and ask back.
goal: Answering «Як справи?» naturally, and asking back: «А в тебе?», «А ти як?»
end: Гаразд, мені пора. Бувай! Гарного дня! | Right, I've got to go. Bye! Have a good day!
> Привіт! Як справи? | Hi! How are you?
- Привіт! Як справи? (How are you?) | Hi! How are you?
~ Здоров! Як життя? | Hey! How's life?
= Добре, дякую! А в тебе? | Good, thanks! And you? // Answer, then ask back — Ukrainians almost always return the question.
= Усе чудово! А ти як? | Everything's great! How about you?
= Непогано. А як твої справи? | Not bad. And how are you doing?
? good: {{Радий|Рада}} чути! | Glad to hear it!
? ok: Ну, нормально — це теж добре. | Well, fine is good too.
? bad: Ой, що сталося? Сподіваюся, нічого серйозного. | Oh, what happened? I hope it's nothing serious.
? else: Зрозуміло! | I see!
* Як справи? = How are you?
* А в тебе? = And you?
! Answer, then ask back: «Добре, дякую! А в тебе?». Leaving out «А в тебе?» can sound cold.
> {{Радий|Рада}} тебе бачити! Як минає твій день? | Glad to see you! How's your day going?
- Як минає твій день? (How is your day going?) | How's your day going?
~ Як день, нормально? | How's the day, all right?
= Потихеньку. Багато роботи. | Little by little. Lots of work. // «Потихеньку» — 'slowly but surely'; a very Ukrainian answer.
= Чудово! У мене сьогодні вихідний. | Great! I have a day off today.
= Трохи втоми{вся|лася}, але все добре. | A bit tired, but all good.
? busy: Розумію, у мене теж завал. | I get it, I'm swamped too.
? tired: Обов'язково відпочинь увечері. | Make sure you rest this evening.
? good, has=вихідн: Пощастило! Відпочивай! | Lucky! Enjoy the rest!
? ok: Потихеньку — це нормально. | Little by little is fine.
? else: Ясно! | Got it!
* потихеньку = little by little
* вихідний = day off
> Що нового? | What's new?
~ Ну, розповідай, що новенького? | So, tell me, what's new?
= Та нічого особливого. | Nothing special really. // The classic answer. «Та» here just softens it.
= У мене нова робота! | I have a new job!
= Усе по-старому. | Everything's the same as before.
? has=особлив/по-старому/нічого/=ні: Ну, немає новин — хороші новини. | Well, no news is good news.
? has=нов, good: Ого, вітаю! Розповідай! | Wow, congratulations! Tell me!
? else: Цікаво! | Interesting!
* нічого особливого = nothing special
* по-старому = the same as before
> Як настрій? | How are you feeling? (what's your mood?)
= Чудовий! | Great!
= Буває й краще. | Could be better. // A soft way to say things aren't great.
= Сьогодні набагато краще, ніж учора. | Much better today than yesterday.
? good: Супер! Це помітно. | Super! It shows.
? bad: Ех. Хочеш поговорити про це? | Ah. Want to talk about it?
? else: Добре, що добре! | Good that it's good!
* настрій = mood
* буває й краще = could be better
> [ask] Знаєш, я теж сьогодні цілий день працював. Але ти мене навіть не запита{в|ла}, як у мене справи! | You know, I worked all day today too. But you didn't even ask how I'm doing!
- Ти мене не запита{в|ла}, як у мене справи! (Ask him: «А в тебе як справи?») | You didn't ask how I'm doing! (Ask him back.)
= Ой, вибач! А як твої справи? | Oh, sorry! And how are you doing?
= А в тебе як справи? Як робота? | And how are things with you? How's work?
? q, askback: Дякую, що запита{в|ла}! Втомився, але все добре. | Thanks for asking! Tired, but all good.
? else: Ха, гаразд. Наступного разу запитай: «А в тебе?» | Ha, fine. Next time, ask: «А в тебе?»
! Practise asking: «А як твої справи?», «А в тебе як?», «А ти як?»
> Слухай, мені треба бігти. Було дуже приємно тебе бачити! | Listen, I have to run. It was really nice to see you!
= Мені теж! Бувай! | Me too! Bye!
= Навзаєм! До зустрічі! | Likewise! See you! // «Навзаєм» — 'likewise', a neat one-word reply.
= Давай, бувай! Зідзвонимося. | OK, bye! Let's talk soon.
? else: Па-па! | Bye-bye!
* навзаєм = likewise
* зідзвонимося = let's call each other

@scenario meet A1 ty nastya
title: Знайомство | Meeting someone for the first time
about: At a friend's party you meet Настя. Introduce yourself and get to know each other.
goal: Names, where you're from, what you do, and «Дуже приємно!»
end: Пиши мені! Бувай! | Text me! Bye!
> Привіт! Я Настя. А як тебе звати? | Hi! I'm Nastia. And what's your name?
- Привіт! Я Настя. Як тебе звати? (What's your name?) | Hi! I'm Nastia. What's your name?
= Привіт! Мене звати [me]. Дуже приємно! | Hi! My name is [me]. Nice to meet you! // «Мене звати…» — literally 'they call me…'.
= Привіт, Насте! Я [me]. | Hi, Nastia! I'm [me]. // «Насте» is the vocative — Ukrainian changes a name when you call someone by it.
? name: Дуже приємно[, name]! | Nice to meet you!
? else: Дуже приємно! | Nice to meet you!
* Як тебе звати? = What's your name?
* Дуже приємно = Nice to meet you
> Ти тут уперше? | Is this your first time here?
= Так, уперше. Мене запросив друг. | Yes, first time. A friend invited me.
= Ні, я вже бу{в|ла} тут. | No, I've been here before.
? yes: Ласкаво просимо! Тут класно. | Welcome! It's great here.
? no: А, значить, ти вже всіх знаєш! | Ah, so you already know everyone!
? else: Зрозуміло! | I see!
* уперше = for the first time
> Звідки ти? | Where are you from?
= Я з Америки, з Флориди. | I'm from America, from Florida. // «З» + genitive: з Америки, з Флориди.
= Я {американець|американка}, але вчу українську. | I'm American, but I'm learning Ukrainian.
? has=америк/сша/флорид/штат: Ого, з Америки! Далеко. А у вас там тепло, так? | Wow, from America! Far away. It's warm there, right?
? else: Цікаво! Я ніколи там не була. | Interesting! I've never been there.
* звідки = where from
> А чим ти займаєшся? | And what do you do?
= Я працюю в продажах. | I work in sales.
= Я продаю машини. | I sell cars.
= Я навчаюся й працюю. | I study and work.
? has=продаж/продаю/машин: Чудово! Значить, ти вмієш переконувати. | Great! So you know how to persuade people.
? else: Звучить цікаво! | Sounds interesting!
* чим ти займаєшся? = what do you do?
> Ти добре розмовляєш українською! Ти давно вчиш українську? | You speak Ukrainian well! Have you been learning long?
= Дякую! Ні, нещодавно, кілька місяців. | Thanks! No, recently, a few months.
= Дякую, я намагаюся! Уже рік. | Thanks, I try! A year already. // «Я намагаюся» — 'I try'; modest and natural after a compliment.
? number, has=рік/місяц/тижн: Як на такий час — дуже добре! | For that amount of time — very good!
? else: У тебе чудово виходить! | You're doing great!
* давно = for a long time
* нещодавно = recently
> Скільки тобі років, якщо не секрет? | How old are you, if it's not a secret?
= Мені двадцять вісім років. | I'm twenty-eight. // Age uses «мені»: «Мені 28 років».
= Це секрет! А тобі? | That's a secret! And you?
? number: Ага, майже як мені! | Aha, almost like me!
? has=секрет: Ха, загадков{ий|а}! | Ha, mysterious!
? else: Зрозуміло! | I see!
* Скільки тобі років? = How old are you?
> [ask] Ой, я ставлю стільки питань! Тепер твоя черга — запитай мене щось. | Oh, I'm asking so many questions! Now it's your turn — ask me something.
- Тепер ти запитай мене щось! (Ask: «Звідки ти?», «Чим ти займаєшся?») | Now you ask me something!
= А ти звідки? | And where are you from?
= А чим ти займаєшся? | And what do you do?
= Що ти любиш робити у вільний час? | What do you like to do in your free time?
? q: Гарне питання! | Good question!
? else: Ну давай, не соромся — запитай щось! | Come on, don't be shy — ask something!
! Questions to keep a conversation going: «А ти?», «А що ти любиш?», «А звідки ти?»
> Було дуже приємно познайомитися! Давай обміняємося номерами? | It was really nice to meet you! Shall we swap numbers?
= Давай! Мені теж було дуже приємно. | Sure! It was really nice for me too.
= Звичайно! Ось мій номер. | Of course! Here's my number.
? yes, good, agree: Супер! Напишу тобі завтра. | Super! I'll text you tomorrow.
? else: Ну гаразд! | Oh, all right!
* познайомитися = to get acquainted, to meet
* номер = (phone) number

@scenario crush A2 ty katya
title: Дівчина, яка подобається | Talking to a girl you like
about: In a chess café you start talking to Катя. Be friendly, curious — and brave enough to ask her out.
goal: Small talk, light compliments, asking someone to meet again
end: Бувай! Напиши мені! | Bye! Text me!
> Привіт! Ти теж любиш шахи? | Hi! Do you love chess too?
~ Привіт! Теж шахіст{|ка}? | Hi! A chess player too?
= Привіт! Так, дуже люблю. Хочеш зіграти? | Hi! Yes, I love it. Want to play? // A question at the end invites her to keep talking.
= Так! Я граю майже щодня. | Yes! I play almost every day.
? yes, like: Чудово, нарешті є з ким поговорити про шахи! | Great, finally someone to talk to about chess!
? else: Ну, ніколи не пізно полюбити! | Well, it's never too late to fall in love with it!
> Ти часто сюди приходиш? | Do you come here often?
= Так, майже щовихідних. | Yes, almost every weekend.
= Ні, сьогодні вперше. | No, today's the first time.
? yes: Дивно, що я тебе раніше не бачила! | Strange that I haven't seen you before!
? no: Значить, мені пощастило! | So I'm lucky!
? else: Зрозуміло! | I see!
* часто = often
> Я Катя, до речі. А тебе як звати? | I'm Katia, by the way. And what's your name?
= Дуже приємно, Катю! Мене звати [me]. | Nice to meet you, Katia! My name is [me]. // «Катю» — the vocative of Катя, used when you speak to her.
= Я [me]. Гарне ім'я — Катя. | I'm [me]. Katia is a pretty name. // A small compliment works well here.
? has=гарн: Дякую! Ти дуже мил{ий|а}. | Thank you! You're very sweet.
? name: Приємно познайомитися[, name]! | Nice to meet you!
? else: Приємно познайомитися! | Nice to meet you!
* до речі = by the way
> Що ти любиш робити, крім шахів? | What do you like doing, apart from chess?
= Я люблю спорт і подорожувати. | I love sport and travelling.
= Я люблю готувати й гуляти біля моря. | I love cooking and walking by the sea.
? has=готув: Ти вмієш готувати? Це дуже привабливо! | You can cook? That's very attractive!
? has=подорож: Я теж! Це моя мрія — подорожувати. | Me too! It's my dream — to travel.
? else: Цікаво! | Interesting!
* крім = apart from
> А ти вмієш танцювати? Я обожнюю сальсу. | And can you dance? I love salsa.
= Не дуже, але можу навчитися! | Not really, but I can learn! // Playful and positive — a good flirting move.
= Ні, зовсім не вмію. Навчиш? | No, not at all. Will you teach me?
? has=навчи: Можливо… якщо виграєш у мене в шахи! | Maybe… if you beat me at chess!
? yes: Справді? Тоді ходімо якось танцювати! | Really? Then let's go dancing sometime!
? else: Нічого, я навчу! | No worries, I'll teach you!
* вміти = to know how to
* навчити = to teach
> [ask] Ой, я все говорю про себе. Твоя черга — запитай мене щось! | Oh, I keep talking about myself. Your turn — ask me something!
= Звідки ти? | Where are you from?
= Чим ти займаєшся? | What do you do?
= А що ти робиш на цих вихідних? | And what are you doing this weekend? // A natural lead-in to asking her out.
? q: Ага, гарне питання! | Aha, good question!
? else: Ну ж бо, запитай щось! | Come on, ask something!
> Слухай, мені скоро йти. Було класно поговорити! | Listen, I have to leave soon. It was great talking!
= Мені теж! Можна твій номер? | Me too! Can I have your number?
= Давай зустрінемося ще раз? Наприклад, у суботу? | Shall we meet again? Say, on Saturday? // «Давай зустрінемося» — 'let's meet'.
? has=номер/телефон: Звичайно! Записуй. | Of course! Write it down.
? has=зустрін/субот/неділ/п'ятниц/кав/кіно: Із задоволенням! | With pleasure!
? else: Мені теж було дуже приємно. | It was really nice for me too.
* зустрітися = to meet up

@scenario day A2 ty dima
title: Як минув день? | Talking about your day
about: Діма asks about your day — and really listens. Mention what you did and he'll ask more.
goal: Past tense (працював, ходив, був), daily routine, follow-up questions
end: Гаразд, не буду заважати тобі грати. Удачі! | OK, I won't distract you from your game. Good luck!
> Привіт! Як справи? | Hi! How are you?
= Добре, дякую. А в тебе? | Good, thanks. And you?
= Нормально. А ти як? | Fine. How about you?
? good, ok: Чудово! | Great!
? bad: Ех, співчуваю. | Ah, sorry to hear that.
? else: Зрозуміло! | I see!
> Чим ти сьогодні займа{вся|лася}? | What did you do today?
- Що ти сьогодні роби{в|ла}? (What did you do today?) | What did you do today?
~ Ну, чим сьогодні займа{вся|лася}? | So, what've you been up to today?
= Я працюва{в|ла}, а потім піш{ов|ла} в спортзал. | I worked, and then I went to the gym. // Past tense: -в for men, -ла for women.
= Цілий день бу{в|ла} вдома й відпочива{в|ла}. | I was at home all day and rested.
= Зранку працюва{в|ла}, а ввечері гра{в|ла} в шахи. | I worked in the morning and played chess in the evening.
? topic=gym: Чудово! | Great!
? topic=rest: Теж правильно — іноді треба відпочивати. | That's right too — sometimes you need to rest.
? topic=chess: Ха, хто б сумнівався! | Ha, who'd have doubted it!
? else: Зрозуміло! | I see!
* займатися = to be busy with, to do
* потім = then, afterwards
> О котрій ти сьогодні вста{в|ла}? | What time did you get up today?
= Я вста{в|ла} о сьомій ранку. | I got up at seven in the morning. // «О сьомій ранку» — at seven in the morning.
= Пізно, о десятій! | Late, at ten!
? has=пізно/десят/одинадц/дванадц: Щастить! Я о шостій. | Lucky! I got up at six.
? number: Рано! Ти молодець. | Early! Well done.
? else: Ясно! | Got it!
* вставати = to get up
> Що було найцікавішим сьогодні? | What was the most interesting thing today?
= Я зустрі{в|ла} старого друга. | I met an old friend.
= Нічого особливого, звичайний день. | Nothing special, an ordinary day.
? has=особлив/звичайн: Звичайні дні теж потрібні. | Ordinary days are needed too.
? else: Класно! | Cool!
* найцікавіше = the most interesting thing
> А що ти робитимеш увечері? | And what will you do this evening?
= Увечері буду грати в шахи. | In the evening I'll play chess. // Future: «буду» + infinitive (or «гратиму»).
= Хочу відпочити й подивитися фільм. | I want to rest and watch a film.
? topic=chess: Чудово. Тільки не програй! | Great. Just don't lose!
? topic=movies: Гарний план. | Good plan.
? else: Гарний план! | Good plan!
* увечері = in the evening

@scenario work A2 ty dima
title: Робота й колеги | Discussing work and coworkers
about: Діма wants to hear how work's going — your week, your coworkers, your boss.
goal: Work vocabulary, describing people, likes and dislikes
end: Гаразд, удачі на роботі! Ти молодець. | OK, good luck at work! You're doing great.
> Ну як робота? Як минув тиждень? | So how's work? How was the week?
~ Ну шо, як там робота? | So, how's work going?
= Тиждень був важкий, але добрий. | The week was tough, but good.
= Нормально, було багато клієнтів. | Fine, there were lots of customers.
? bad, busy, tired: Розумію. Важкі тижні бувають. | I get it. Tough weeks happen.
? good, ok: Чудово! | Great!
? else: Ясно. | Got it.
* тиждень = week
* важкий = hard, heavy
> Тобі подобаються твої колеги? | Do you like your coworkers?
= Так, у мене чудові колеги. | Yes, I have great coworkers.
= Не всі. Один колега дуже багато говорить! | Not all of them. One coworker talks a lot!
? yes, good, like: Пощастило! Це рідкість. | Lucky! That's rare.
? has=говорить/багато/балакає: Ха, такий є в кожному офісі! | Ha, there's one in every office!
? else: Зрозуміло. Скрізь по-різному. | I see. It's different everywhere.
* колега = coworker
> А начальник у тебе який? | And what's your boss like?
= Суворий, але справедливий. | Strict, but fair. // «Суворий, але справедливий» — a classic description.
= Хороший, завжди допомагає. | Good, always helps.
? has=суров: Суворий — це не завжди погано. | Strict isn't always bad.
? good, has=хорош/допомага: Хороший начальник — це половина успіху. | A good boss is half the success.
? else: Ясно. | Got it.
* начальник = boss
* справедливий = fair
> Що ти зазвичай робиш на роботі? | What do you usually do at work?
= Я зустрічаю клієнтів і допомагаю їм вибрати машину. | I meet customers and help them choose a car.
= Відповідаю на дзвінки, пишу листи й продаю. | I answer calls, write emails and sell.
? has=машин: Значить, ти експерт із машин! | So you're a car expert!
? else: Звучить як багато роботи! | Sounds like a lot of work!
* вибрати = to choose
> У тебе бувають складні клієнти? | Do you get difficult customers?
= Так, бувають. Іноді клієнт кричить. | Yes, sometimes. Sometimes a customer shouts.
= Бувають, але я намагаюся бути ввічлив{им|ою}. | Sometimes, but I try to be polite.
? yes, has=бува: Поважаю. Треба мати терпіння. | Respect. You need patience.
? no: Пощастило! | Lucky!
? else: Зрозуміло. | I see.
* ввічливий = polite
* терпіння = patience
> Як ти відпочиваєш після роботи? | How do you unwind after work?
= Іду в спортзал або граю в шахи. | I go to the gym or play chess.
= Просто лежу на дивані. | I just lie on the sofa.
? else: Гарний спосіб відпочити! | A good way to rest!
> [B1] А ти хочеш працювати там довго чи думаєш про щось нове? | And do you want to work there for a long time, or are you thinking about something new?
= Поки мені подобається, але в майбутньому хочу рости. | I like it for now, but in the future I want to grow.
= Я думаю про власний бізнес. | I'm thinking about my own business.
? has=бізнес: Сміливо! Я в тебе вірю. | Bold! I believe in you.
? else: Правильно — головне, щоб було цікаво. | Right — the main thing is that it's interesting.
* рости = to grow

@scenario restaurant A2 vy artyom
title: У ресторані | Ordering food at a restaurant
about: Артем, your waiter, takes your order. Be polite — use ви and «будь ласка».
goal: «Мені, будь ласка…», «Можна…?», asking for advice, the bill
end: Дякую! Приходьте до нас ще! | Thank you! Come again!
> Добрий вечір! Ви готові зробити замовлення? | Good evening! Are you ready to order?
= Добрий вечір! Так, я готов{ий|а}. | Good evening! Yes, I'm ready.
= Ще ні. Можна кілька хвилин? | Not yet. Can I have a couple of minutes?
? no, has=хвилин: Звичайно, не поспішайте. | Of course, take your time.
? yes, good: Чудово! | Great!
? else: Добре. | All right.
* замовлення = order
> Що будете пити? | What will you drink?
= Мені, будь ласка, чорний чай. | Black tea for me, please. // «Мені, будь ласка…» — the polite way to order.
= Можна склянку води й каву? | Can I have a glass of water and a coffee?
? has=чай/кав/вод/сік/сок/пив/вин: Добре, зараз принесу. | All right, I'll bring it now.
? else: Зрозумів. | Got it.
* Мені, будь ласка… = For me, please…
* Можна…? = May I have…?
> На перше в нас сьогодні борщ і курячий суп. Що бажаєте? | For the first course today we have borscht and chicken soup. What would you like?
= Борщ, будь ласка. | Borscht, please.
= Я не буду суп, дякую. | I won't have soup, thanks.
? has=борщ: Чудовий вибір! Борщ у нас зі сметаною й пампушками. | Excellent choice! Our borscht comes with sour cream and garlic buns.
? has=курячий/куряч: Добре, курячий суп. | OK, chicken soup.
? no, has==буду: Без проблем. | No problem.
? else: Добре. | All right.
* на перше = for the first course (soup)
> А на друге? Раджу вареники або котлети з пюре. | And for the main? I recommend varenyky or cutlets with mash.
= Вареники, будь ласка. Зі сметаною. | Varenyky, please. With sour cream.
= А що ви порадите? | And what do you recommend? // Asking for advice is very natural in Ukrainian restaurants.
? q: Котлети в нас дуже смачні — домашні! | Our cutlets are very tasty — home-made!
? has=вареник: Вареники — наш хіт! | Varenyky are our bestseller!
? else: Добре, записав. | OK, noted.
* на друге = for the main course
* порадити = to recommend
> Щось іще? Може, десерт? | Anything else? Maybe dessert?
= Ні, дякую, це все. | No, thank you, that's all.
= Так, можна млинці з медом? | Yes, can I have pancakes with honey?
? no: Добре. | All right.
? has=млинц: Млинці — це правильний вибір! | Pancakes are the right choice!
? else: Добре. | All right.
* це все = that's all
> Як вам наш борщ? | How do you like our borscht?
= Дуже смачно, дякую! | Very tasty, thank you!
= Трохи солоний, але смачний. | A bit salty, but tasty.
? has=солон/холодн, bad: Ой, перепрошую! Я скажу кухарю. | Oh, I'm sorry! I'll tell the chef.
? good: Дякую, передам кухарю! | Thank you, I'll pass it on to the chef!
? else: Дякую! | Thank you!
* Як вам…? = How do you like…?
> Вам принести рахунок? | Shall I bring you the bill?
= Так, будь ласка. Можна оплатити карткою? | Yes, please. Can I pay by card?
= Так, принесіть, будь ласка. | Yes, bring it, please.
? has=картк: Звичайно, у нас можна карткою. | Of course, you can pay by card here.
? else: Зараз принесу. | I'll bring it now.
* рахунок = the bill
* оплатити карткою = to pay by card

@scenario furniture A2 vy marina
title: Купуємо меблі | Shopping for furniture
about: In a furniture store, Марина helps you find a sofa. Ask questions, compare, bargain a little.
goal: Describing what you need, sizes, colours, prices, «Є знижка?»
end: Дякуємо за покупку! Гарного дня! | Thank you for your purchase! Have a good day!
> Добрий день! Чим можу допомогти? | Hello! How can I help?
= Добрий день! Я шукаю диван. | Hello! I'm looking for a sofa.
= Я просто дивлюся, дякую. | I'm just looking, thanks. // The standard way to say you're browsing.
? has=дивлю: Добре! Якщо що — я поруч. | All right! If you need anything — I'm nearby.
? has=диван: Чудово, у нас великий вибір диванів. | Great, we have a big selection of sofas.
? else: Звичайно, давайте подивимося. | Of course, let's take a look.
* шукати = to look for
> Для якої кімнати ви шукаєте меблі? | Which room are you looking for furniture for?
= Для вітальні. | For the living room.
= Для спальні. Ще мені потрібне ліжко. | For the bedroom. I also need a bed.
? has=вітальн: Для вітальні в нас є чудові моделі. | We have great models for the living room.
? has=спальн/ліжк: Зрозуміло. Ліжка в нас на другому поверсі. | I see. The beds are on the second floor.
? else: Зрозуміло. | I see.
* вітальня = living room
* спальня = bedroom
> Який розмір вам потрібен? | What size do you need?
= Не дуже великий — кімната маленька. | Not very big — the room is small.
= Великий, на трьох людей. | Big, for three people.
? else: Добре, зараз покажу. | All right, I'll show you.
* розмір = size
> Який колір вам подобається? | What colour do you like?
= Сірий або бежевий. | Grey or beige.
= Щось темне, наприклад синій. | Something dark, for example blue.
? else: Гарний вибір, такі кольори зараз популярні. | Good choice, those colours are popular now.
* колір = colour
> Ось цей диван дуже зручний. Хочете сісти, спробувати? | This sofa is very comfortable. Would you like to sit down, try it?
= Так, давайте. О, справді зручний! | Yes, let's. Oh, it really is comfortable!
= Він занадто м'який для мене. | It's too soft for me.
? has=м'як/тверд: Розумію. Є модель твердіша. | I understand. There's a firmer model.
? good, yes: Правда? Це наш найпопулярніший. | Right? It's our most popular one.
? else: Добре. | All right.
* зручний = comfortable
* занадто = too
> Він коштує двадцять п'ять тисяч гривень. | It costs twenty-five thousand hryvnias.
= Це дорогувато. Є знижка? | That's a bit pricey. Is there a discount? // «Дорогувато» — 'a bit pricey'; softer than «дорого».
= Добре, це нормальна ціна. | OK, that's a reasonable price.
? has=знижк/дорог/дешевш: Для вас можу зробити знижку десять відсотків. | For you I can do a ten per cent discount.
? else: Чудово. | Excellent.
* коштувати = to cost
* знижка = discount
> Доставка потрібна? | Do you need delivery?
= Так, потрібна. Скільки коштує доставка? | Yes, I do. How much is delivery?
= Ні, дякую, я заберу {сам|сама}. | No, thanks, I'll pick it up myself.
? q, has=скільки: Доставка по місту безкоштовна. | Delivery within the city is free.
? no: Добре, тоді склад працює до дев'ятої. | All right, then the warehouse is open until nine.
? else: Добре, оформимо. | OK, we'll arrange it.
* доставка = delivery
> Як будете платити — карткою чи готівкою? | How will you pay — by card or cash?
= Карткою, будь ласка. | By card, please.
= Готівкою. | Cash.
? else: Добре. Ось чек. | All right. Here's the receipt.
* готівка = cash

@scenario hobbies A2 ty nastya
title: Хобі | Talking about hobbies
about: Настя wants to know what you do for fun — and why you love it.
goal: «Я люблю + infinitive», how long, why
end: Домовилися! Буде весело. | Deal! It'll be fun.
> Що ти любиш робити у вільний час? | What do you like doing in your free time?
= Я люблю грати в шахи й ходити в спортзал. | I love playing chess and going to the gym. // «Люблю» + infinitive: люблю грати, люблю ходити.
= У вільний час я читаю й гуляю. | In my free time I read and go for walks.
? else: Класно! | Cool!
* вільний час = free time
> Як давно ти цим займаєшся? | How long have you been doing that?
= Уже багато років. | For many years now.
= Нещодавно, близько року. | Recently, about a year.
? has=років/давно, number: Ого, ти профі! | Wow, you're a pro!
? else: Чудово, усе попереду! | Great, it's all ahead of you!
* близько = about
> А чому тобі це подобається? | And why do you like it?
= Це допомагає мені розслабитися. | It helps me relax.
= Мені подобається, що можна весь час учитися. | I like that you can keep learning all the time.
? else: Як гарно ти це поясни{в|ла}! | How well you explained that!
* розслабитися = to relax
> Є хобі, яке ти хочеш спробувати? | Is there a hobby you want to try?
= Так, я хочу навчитися грати на гітарі. | Yes, I want to learn to play the guitar.
= Хочу спробувати йогу. | I want to try yoga.
? has=йог: Ходімо зі мною! Я ходжу двічі на тиждень. | Come with me! I go twice a week.
? else: Обов'язково спробуй! | Definitely try it!
* спробувати = to try
> [ask] А ти знаєш, яке в мене хобі? | And do you know what my hobby is?
= Ні. Яке в тебе хобі? | No. What's your hobby?
= Не знаю. Розкажи! | I don't know. Tell me!
? q, dontknow, no: Я малюю! І ще люблю кіно. | I draw! And I love films too.
? else: Я малюю! І ще люблю кіно. | I draw! And I love films too.
> Давай якось займемося чимось разом? | Shall we do something together sometime?
= Давай! Може, сходимо в кіно? | Sure! Maybe we'll go to the cinema?
= Із задоволенням! Навчиш мене малювати? | With pleasure! Will you teach me to draw?
? has=кіно: Чудово, у кіно! | Great, the cinema!
? has=малюва: Із радістю навчу! | I'll be glad to teach you!
? else: Чудово! | Great!
* якось = sometime

@scenario family A2 ty nastya
title: Родина | Talking about family
about: Настя asks about your family — who they are, where they live, what you do together.
goal: Family words, «У мене є…», describing people
end: Як чудово! Родина — це головне. | How lovely! Family is the main thing.
> Розкажи про свою родину! | Tell me about your family!
= У мене є мама, тато й молодший брат. | I have a mum, a dad and a younger brother.
= У мене велика родина: два брати й сестра. | I have a big family: two brothers and a sister.
? else: Чудово! | Great!
* родина = family
> Де живуть твої батьки? | Where do your parents live?
= Вони живуть в іншому місті. | They live in another city.
= Недалеко від мене, за десять хвилин. | Not far from me, ten minutes away.
? has=інш/далеко: Мабуть, ти за ними сумуєш. | You probably miss them.
? else: Зручно! | Convenient!
* батьки = parents
> Ти схож{ий|а} на маму чи на тата? | Do you look like your mum or your dad?
= Кажуть, я схож{ий|а} на тата. | They say I look like my dad. // «Бути схожим на» — to look like.
= Мабуть, на маму. У нас однакові очі. | Probably my mum. We have the same eyes.
? else: Як цікаво! | How interesting!
* схожий на = looks like
> Як ви зазвичай святкуєте свята? | How do you usually celebrate holidays?
= Ми збираємося в батьків і багато їмо! | We get together at my parents' and eat a lot!
= На Різдво вся родина разом. | At Christmas the whole family is together.
? has=їмо/їжі/їсти: Як у нас! Українські свята — це багато їжі. | Like us! Ukrainian holidays mean lots of food.
? else: Як затишно. | How cosy.
* свято = holiday
> Ти часто телефонуєш батькам? | Do you call your parents often?
= Так, майже щодня. | Yes, almost every day.
= Раз на тиждень, у неділю. | Once a week, on Sundays.
? else: Молодець. Для батьків це важливо. | Good for you. It matters to parents.
* телефонувати = to call
> [ask] Хочеш, я розповім про свою родину? | Want me to tell you about my family?
= Звичайно! У тебе є брати чи сестри? | Of course! Do you have brothers or sisters?
= Так, розкажи! | Yes, tell me!
? q, yes: У мене молодший брат, він студент. А батьки живуть у Львові. | I have a younger brother, he's a student. And my parents live in Lviv.
? else: У мене молодший брат і батьки у Львові. | I have a younger brother and my parents in Lviv.

@scenario weekend A2 ty dima
title: Плани на вихідні | Making plans for the weekend
about: Діма wants to do something this weekend. Agree on what, when and where.
goal: Suggesting, agreeing, «Давай…», «Як щодо…?», times and places
end: Домовилися! До суботи! | Deal! See you Saturday!
> Які плани на вихідні? | What are your plans for the weekend?
~ Шо робиш на вихідних? | What are you up to this weekend?
= Поки не знаю. А в тебе? | Don't know yet. And you?
= У суботу працюю, а в неділю вільн{ий|а}. | I work on Saturday, but I'm free on Sunday.
? askback, q: Я хочу кудись сходити! | I want to go out somewhere!
? has=вільн/неділ: Чудово, значить, є час! | Great, so there's time!
? else: Зрозуміло. | I see.
* вихідні = the weekend
> Може, сходимо кудись разом? | Maybe we'll go somewhere together?
= Давай! Куди підемо? | Sure! Where shall we go?
= Із задоволенням! Є ідеї? | With pleasure! Any ideas?
? q: Можна в кіно або в боулінг. | We could go to the cinema or bowling.
? yes, good: Супер! | Super!
? no: Шкода. Ну, може, іншим разом. | Shame. Well, maybe another time.
? else: Добре! | OK!
* кудись = somewhere
> Як щодо боулінгу в суботу ввечері? | How about bowling on Saturday evening?
= Чудова ідея! О котрій? | Great idea! What time?
= У суботу я не можу. Може, у неділю? | I can't on Saturday. Maybe Sunday?
? has=неділ/можу: Добре, давай у неділю. | OK, let's do Sunday.
? q, yes, good: О сьомій підійде? | Does seven work?
? else: Домовилися. | Deal.
* Як щодо…? = How about…?
> Давай о сьомій. Де зустрінемося? | Let's say seven. Where shall we meet?
= Давай біля входу в торговий центр. | Let's meet at the entrance to the mall.
= Я можу заїхати за тобою. | I can pick you up. // «Заїхати за кимось» — to pick someone up by car.
? has=заїха/заберу: Ти {найкращий|найкраща}! | You're the best!
? else: Добре, домовилися. | Good, agreed.
* зустрітися = to meet
> Покличемо ще когось? | Shall we invite someone else?
= Давай покличемо Настю. | Let's invite Nastia.
= Ні, давай удвох. | No, let's go just the two of us.
? no, has=удвох/вдвох: Гаразд, удвох теж добре. | OK, just us is good too.
? else: Чудова ідея, чим більше, тим веселіше! | Great idea, the more the merrier!
* покликати = to invite, call over
> А після боулінгу можна повечеряти. Що хочеш — піцу чи суші? | And after bowling we can have dinner. What do you want — pizza or sushi?
= Піцу! | Pizza!
= Мені все одно, вибирай ти. | I don't mind, you choose. // «Мені все одно» — 'I don't mind'.
? has=піц: Піца — правильний вибір. | Pizza is the right choice.
? has=суші: Суші то й суші! | Sushi it is!
? else: Гаразд, вирішимо на місці. | OK, we'll decide there.
* все одно = (I) don't mind
`;
