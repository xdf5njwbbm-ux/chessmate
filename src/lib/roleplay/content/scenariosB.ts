// Role-play scenarios: chess talk, feelings, asking how someone is, B1–B2 situations,
// and one where you're the salesperson.

export const SCENARIOS_B = String.raw`
@char sergey m vy
name: Сергій | Serhii
about: A customer at your car dealership — friendly but careful with money. You call him ви.
hay: Дякую, добре. Ось, машину шукаю. | Thanks, fine. Looking for a car, you see.
day: Зранку їжджу по салонах. Уже втомився! | I've been driving round dealerships since morning. Tired already!
new: Та ось, дружина сказала — час міняти машину. | Well, my wife said it's time to change the car.
feel: Нормально, дякую. | Fine, thank you.
from: Я місцевий. | I'm local.
live: Тут недалеко, хвилин двадцять. | Not far, about twenty minutes.
job: Я інженер на заводі. | I'm an engineer at a factory.
work_how: Робота як робота. | Work is work.
myname: Мене звати Сергій. | My name's Serhii.
age: Сорок років. | Forty.
hobby: Риболовля! На вихідних завжди на озері. | Fishing! At weekends I'm always at the lake.
sport: Раніше грав у хокей. | I used to play hockey.
weekend: З дітьми поїду на дачу. | I'll go to the dacha with the kids.
chess: Із сином іноді граю. Він мене обігрує! | Sometimes I play with my son. He beats me!
family: Дружина й двоє дітей — син і донька. | My wife and two kids — a son and a daughter.
food: Дружина чудово готує вареники. | My wife makes excellent varenyky.
film: Бойовики люблю. | I like action films.
music: Радіо в машині — ось і вся музика. | The radio in the car — that's all my music.
pets: Собака є, вівчарка. | We have a dog, a German shepherd.
travel: Улітку їздимо на море машиною. Тому й потрібна велика! | In summer we drive to the sea. That's why we need a big one!
love: Я одружений, у мене дружина. | I'm married, I have a wife.
generic: Гарне питання. Не знаю! | Good question. I don't know!

@scenario chess A2 ty dima
title: Поговорімо про шахи | Talking about chess
about: Between moves, Діма chats about chess — how you started, your favourite piece, your heroes.
goal: Chess words in Ukrainian: партія, хід, фігура, ферзь, кінь, нічия, реванш
end: Гаразд, досить балакати — давай грати. Удачі! | OK, enough chatting — let's play. Good luck!
> Ну що, як тобі ця партія? | So, how do you like this game?
~ Ну шо, як партія? | So, how's the game going?
= Цікава! Але ти граєш сильно. | Interesting! But you play strongly.
= Поки все добре. Подивимося! | All good so far. We'll see!
? good, has=цікав: Мені теж подобається. Напружено! | I like it too. Tense!
? has=сильно/граєш: Дякую! Ти теж. | Thanks! You too.
? else: Подивимося, подивимося! | We'll see, we'll see!
* партія = a game (of chess)
> Як давно ти граєш у шахи? | How long have you been playing chess?
= З дитинства. | Since childhood. // «З дитинства» — since childhood.
= Уже п'ять років, але серйозно — тільки рік. | Five years already, but seriously only one.
? has=дитинств: Видно досвід! | The experience shows!
? number: Як на п'ять років — дуже добре! | For five years — very good!
? else: Зрозуміло! | I see!
* з дитинства = since childhood
> Яка фігура тобі подобається найбільше? | Which piece do you like most?
= Кінь. Він ходить незвично. | The knight. It moves in an unusual way.
= Ферзь, звичайно. Він найсильніший. | The queen, of course. It's the strongest. // «Ферзь» is masculine in Ukrainian!
= Слон — я люблю довгі діагоналі. | The bishop — I love long diagonals.
? has=кін/кон: Кінь — хитра фігура. Мені теж подобається! | The knight is a sly piece. I like it too!
? has=ферз: Ферзь — це сила! | The queen is power!
? has=слон: Слони — для любителів атаки. | Bishops are for attack lovers.
? has=пішак/пішач: Пішак?! Оригінально! | A pawn?! Original!
? else: Цікавий вибір! | Interesting choice!
* фігура = piece
* кінь = knight
* ферзь = queen
* слон = bishop
> Ти граєш у турнірах? | Do you play in tournaments?
= Ні, тільки онлайн і з друзями. | No, just online and with friends.
= Іноді, у місцевому клубі. | Sometimes, at a local club.
? yes, has=клуб/іноді: Круто! Який у тебе рейтинг? | Cool! What's your rating?
? else: Онлайн — теж чудова практика. | Online is great practice too.
* турнір = tournament
> Хто твій улюблений шахіст? | Who's your favourite chess player?
= Магнус Карлсен. | Magnus Carlsen.
= Іванчук — легенда! | Ivanchuk — a legend!
? has=іванчук/музичук/пономарьов: Українська школа! Поважаю. | The Ukrainian school! Respect.
? has=карлсен/магнус: Карлсен — геній, звичайно. | Carlsen is a genius, of course.
? else: Гарний вибір! | Good choice!
* шахіст = chess player
> Що ти робиш, коли програєш? | What do you do when you lose?
= Аналізую партію й учуся. | I analyse the game and learn.
= Злюся, а потім граю ще! | I get angry, and then I play again!
? has=злюся/злий/зл: Ха, чесно! Я теж. | Ha, honest! Me too.
? has=аналіз/учуся/вчуся: Правильно, так ростуть. | Right, that's how you improve.
? else: Головне — не здаватися! | The main thing is not to give up!
* програвати = to lose
* вигравати = to win
> Скажи чесно: я добре граю? | Tell me honestly: do I play well?
= Непогано, але я сильніш{ий|а}! | Not bad, but I'm stronger!
= Дуже добре! Ти мене здивував. | Very well! You surprised me.
? has=сильніш/краще: Ну, це ми ще подивимося! | Well, we'll see about that!
? good: Дякую, приємно! | Thanks, that's nice!
? else: Ха, дипломатично! | Ha, diplomatic!
* чесно = honestly

@scenario howfeel A2 ty ira
title: Як ти почуваєшся? | Asking someone how they're feeling
about: Your friend Іра is ill. This time YOU ask the questions — show you care and offer help.
goal: «Що сталося?», «Як ти почуваєшся?», offering help, «Одужуй!»
end: Дякую, що ти є! Бувай! | Thank you for being you! Bye!
> [ask] Привіт… Я сьогодні щось зовсім розклеїлася. | Hi… I've completely fallen apart today.
- Привіт… Мені сьогодні погано. (Ask her: «Що сталося?») | Hi… I feel bad today. (Ask what happened.)
= Ой, що сталося? | Oh, what happened? // «Що сталося?» — the first thing to ask.
= Привіт! Що з тобою? | Hi! What's wrong with you?
? q: Я захворіла. Голова болить, усе болить. | I've got ill. My head hurts, everything hurts.
? else: …Ти навіть не запитаєш, що зі мною? | …Aren't you even going to ask what's wrong?
* розклеїтися = to fall apart (feel unwell)
* Що сталося? = What happened?
! Ask «Що сталося?» or «Що з тобою?» — then «Як ти почуваєшся?»
> [ask] Та ось, температура тридцять вісім. | Well, a temperature of thirty-eight.
= Ти була в лікаря? | Have you been to the doctor?
= Ти п'єш ліки? | Are you taking medicine? // Ukrainians «п'ють» (drink) medicine — even tablets.
= Бідолашна! Як ти почуваєшся? | Poor thing! How are you feeling?
? has=лікар: Так, учора була. Сказав — застуда. | Yes, I went yesterday. He said it's a cold.
? has=лік/таблет: Так, п'ю, але поки не допомагає. | Yes, I am, but it's not helping yet.
? has=почува: Слабкість, але вже краще, ніж учора. | Weak, but better than yesterday.
? q: Нічого, житиму! | It's nothing, I'll live!
? else: Так… Неприємно. | Yeah… Unpleasant.
* температура = temperature
* ліки = medicine
> [ask] Мені так нудно вдома самій… | I'm so bored at home alone…
= Хочеш, я прийду до тебе? | Do you want me to come over?
= Тобі щось потрібно? Я можу купити. | Do you need anything? I can buy it. // Offering help: «Тобі щось потрібно?»
? has=прийду/приїду/прийти/приїхати/зайду: Правда? Ти {найкращий|найкраща}! | Really? You're the best!
? has=потрібн/купити/куплю/принести/принесу: Ой, дякую! Ти {справжній друг|справжня подруга}. | Oh, thank you! You're a real friend.
? q: Дякую, що питаєш. | Thanks for asking.
? else: Та вже… | Yeah…
* нудно = bored, boring
> Так, якщо можна, купи мені апельсини й чай. | Yes, if you can, buy me oranges and tea.
= Звичайно! Щось іще? | Of course! Anything else?
= Без проблем, скоро буду. | No problem, I'll be there soon.
? q: Ні, більше нічого. Тільки ти! | No, nothing else. Just you!
? else: Дякую величезне! | Thank you so much!
* без проблем = no problem
> [ask] Ти не уявляєш, як я рада. Дякую тобі! | You can't imagine how glad I am. Thank you!
= Нема за що! Одужуй швидше! | You're welcome! Get well soon! // «Одужуй!» — 'Get well!'
= Та що ти! Для цього й потрібні друзі. | Oh, come on! That's what friends are for.
? has=одужу/здоров: Дякую! З тобою мені вже краще. | Thanks! I already feel better with you here.
? else: Ти справді {найкращий друг|найкраща подруга}. | You really are the best friend.
* Одужуй! = Get well!
* Нема за що = You're welcome
> Слухай, мені вже краще, правда. | Listen, I'm feeling better already, really.
= Я {радий|рада}! Бережи себе. | I'm glad! Take care of yourself.
= Чудово! Відпочивай і пий більше води. | Great! Rest and drink more water.
? else: Обов'язково! | I will!
* Бережи себе = take care of yourself

@scenario movies B1 ty dima
title: Кіно й серіали | Movies and TV
about: Діма loves to argue about films. Tell him what you watch — and say if you disagree.
goal: Describing a plot, giving opinions, agreeing and disagreeing
end: Чудово, подивлюся на вихідних! Дякую! | Great, I'll watch it at the weekend! Thanks!
> Ти диви{вся|лася} щось цікаве останнім часом? | Have you watched anything interesting lately?
= Так, я подиви{вся|лася} новий фільм про космос. | Yes, I watched a new film about space.
= Я дивлюся серіал «Пуститися берега» вдруге. | I'm watching Breaking Bad for the second time.
? has=космос: Космос — моя тема! | Space is my thing!
? has=серіал/берега: Класика! Я теж дивився. | A classic! I watched it too.
? else: Цікаво! | Interesting!
* останнім часом = lately
> Про що цей фільм? | What's that film about?
= Це фільм про космос і час. | It's a film about space and time.
= Це комедія про двох друзів, які їдуть в Україну. | It's a comedy about two friends who go to Ukraine.
? has=комеді: Звучить смішно! | Sounds funny!
? else: Звучить цікаво. | Sounds interesting.
* Про що…? = What's … about?
> Тобі сподобався кінець? | Did you like the ending?
= Так, кінець був несподіваний. | Yes, the ending was unexpected.
= Ні, я очікува{в|ла} більшого. | No, I expected more. // «Очікував більшого» — 'expected more'; a polite way to say you were disappointed.
? yes, good, like: Люблю несподівані фінали! | I love unexpected endings!
? no, bad: Так, таке буває. Прикро. | Yeah, that happens. Annoying.
? else: Ясно. | Got it.
* несподіваний = unexpected
> Який твій улюблений фільм усіх часів? | What's your favourite film of all time?
= «Хрещений батько». | "The Godfather".
= Складно вибрати, але, мабуть, «Інтерстеллар». | Hard to choose, but probably Interstellar.
? has=інтерстеллар: Серйозно? Мій теж! | Seriously? Mine too!
? else: Гарний смак! | Good taste!
* усіх часів = of all time
> Ти любиш дивитися фільми вдома чи в кіно? | Do you like watching films at home or at the cinema?
= Удома, з попкорном і під ковдрою. | At home, with popcorn and under a blanket.
= У кіно, там атмосфера. | At the cinema, there's atmosphere.
? has=вдома/удома/дома: А я, навпаки, люблю кіно — великий екран! | I'm the opposite, I love the cinema — the big screen!
? has=кіно/кінотеатр: Згоден, у кіно зовсім інші відчуття. | Agreed, the cinema feels completely different.
? else: Зрозуміло. | I see.
* навпаки = the opposite
> Як на мене, серіали зараз кращі, ніж фільми. Ти {згоден|згодна}? | In my opinion, series are better than films now. Do you agree?
= {Згоден|Згодна}, серіали стали дуже якісними. | I agree, series have become really high quality.
= Не зовсім. Хороший фільм — це мистецтво. | Not quite. A good film is art. // «Не зовсім» — 'not quite'; a soft way to disagree.
? disagree: Хм, може, ти й прав{ий|а}. Але я залишуся при своїй думці! | Hmm, maybe you're right. But I'll stick to my opinion!
? agree, yes: Ось! Я знав, що ти зрозумієш. | See! I knew you'd understand.
? else: Цікава думка. | Interesting thought.
* як на мене = in my opinion
* згоден = (I) agree
> Що порадиш подивитися на вихідних? | What would you recommend watching at the weekend?
= Подивися «Тіні забутих предків» — це українська класика. | Watch "Shadows of Forgotten Ancestors" — it's a Ukrainian classic.
= Раджу серіал про шахи — «Хід королеви». | I recommend the series about chess — The Queen's Gambit.
? has=королев: Ха, звичайно! Для шахіста — обов'язково. | Ha, of course! A must for a chess player.
? else: Запишу, дякую! | I'll note it down, thanks!
* радити = to advise, recommend

@scenario travel B1 ty nastya
title: Подорожі | Discussing travel
about: Настя is planning her next trip and wants your stories and advice.
goal: Past trips, preferences, «Якби…» (if I could…)
end: Сподіваюся, колись поїдемо разом! | I hope one day we'll go together!
> Ти багато подорожува{в|ла}? | Have you travelled a lot?
= Не дуже багато, але я бу{в|ла} в Мексиці й у Канаді. | Not a lot, but I've been to Mexico and Canada.
= Так, я люблю подорожувати. Бу{в|ла} в десяти країнах. | Yes, I love travelling. I've been to ten countries.
? has=мексик/канад: Ого! Як там? | Wow! How was it?
? number: Десять країн — це багато! | Ten countries — that's a lot!
? else: Зрозуміло! | I see!
* подорожувати = to travel
> Яке місце тобі сподобалося найбільше і чому? | Which place did you like most, and why?
= Мені сподобалася Мексика, тому що там дуже смачна їжа. | I liked Mexico, because the food there is very tasty. // «Тому що» — because; it carries your reason.
= Гори в Колорадо. Там дуже гарно й спокійно. | The mountains in Colorado. It's very beautiful and calm there.
? has=їж/смачн: Їжа — найкраща причина подорожувати! | Food is the best reason to travel!
? has=гор: Обожнюю гори! | I love mountains!
? else: Звучить чудово. | Sounds wonderful.
* тому що = because
> Ти любиш подорожувати {сам|сама} чи з компанією? | Do you like travelling alone or with company?
= З друзями, так веселіше. | With friends, it's more fun.
= {Сам|Сама}. Так я почуваюся вільніше. | Alone. That way I feel freer.
? has=сам/сама: Сміливо! Я б побоялася. | Brave! I'd be scared.
? else: Згодна, разом веселіше. | Agreed, it's more fun together.
* веселіше = more fun
> Що ти зазвичай береш із собою в поїздку? | What do you usually take with you on a trip?
= Тільки рюкзак — я подорожую налегко. | Just a backpack — I travel light.
= Забагато одягу! | Too many clothes!
? has=налегко/рюкзак: Респект! Я так не вмію. | Respect! I can't do that.
? has=одяг/багато: Ха, я теж. Завжди беру зайве. | Ha, me too. I always take too much.
? else: Зрозуміло. | I see.
* налегко = travelling light
> Якби ти {міг|могла} поїхати будь-куди завтра, куди б ти поїха{в|ла}? | If you could go anywhere tomorrow, where would you go?
= Я б поїха{в|ла} до Японії. | I'd go to Japan. // «Б» + past tense = 'would'.
= Я б поїха{в|ла} до Києва, щоб практикувати українську! | I'd go to Kyiv, to practise my Ukrainian!
? has=києв/львов/україн/одес: Ура! Я буду твоїм гідом! | Hooray! I'll be your guide!
? else: Чудовий вибір! | Great choice!
* будь-куди = anywhere
! «Якби я міг…, я б…» — 'If I could…, I would…'. The verb after «б» is always past tense.
> А в Україні ти хоті{в|ла} б побувати? Де? | And would you like to visit Ukraine? Where?
= Так, у Києві й у Карпатах. | Yes, in Kyiv and in the Carpathians.
= Дуже! Хочу побачити Львів. | Very much! I want to see Lviv.
? has=львів/львов: Це моє рідне місто! Покажу тобі все. | That's my home town! I'll show you everything.
? has=карпат: Карпати — це мрія. | The Carpathians are a dream.
? else: Чудово! | Great!
* побувати = to visit

@scenario feelings B1 ty nastya
title: Почуття й стосунки | Feelings and relationships
about: A quiet, honest conversation with Настя about how you really are and who you rely on.
goal: Describing feelings, «мені здається», «я переживаю», supporting someone
end: Обіймаю! Бережи себе. | Hugs! Take care of yourself.
> Як ти почуваєшся останнім часом? Тільки чесно. | How have you been feeling lately? Honestly.
= Чесно кажучи, трохи втоми{вся|лася} від усього. | Honestly, a bit tired of everything. // «Чесно кажучи» — 'to be honest'.
= Добре! Я почуваюся спокійніше, ніж раніше. | Good! I feel calmer than before.
? bad, tired: Розумію. Дякую, що говориш чесно. | I understand. Thank you for being honest.
? good: Як я рада це чути! | I'm so glad to hear that!
? else: Зрозуміло. | I see.
* останнім часом = lately
* чесно кажучи = to be honest
> Що тебе тішить зараз найбільше? | What makes you happiest right now?
= Мої друзі й шахи. | My friends and chess.
= Що я вчу українську й бачу прогрес. | That I'm learning Ukrainian and seeing progress.
? has=українськ: А мені радісно, що ти вчиш мою мову! | And it makes me happy that you're learning my language!
? else: Як добре, коли є такі речі. | How good it is to have things like that.
* тішити = to make happy
> А що тебе турбує? | And what's bothering you?
= Я переживаю через роботу. | I'm worried about work. // «Переживати через…» — to worry about.
= Нічого особливого, усе нормально. | Nothing special, everything's fine.
? has=робот: Робота — це не все життя. Пам'ятай про це. | Work isn't your whole life. Remember that.
? has=нічого/нормально: Добре. Але якщо що — я поруч. | Good. But if anything happens — I'm here.
? else: Розумію. Це нормально — переживати. | I understand. It's normal to worry.
* турбувати = to bother, worry
* переживати = to worry
> З ким ти можеш поговорити, коли тобі сумно? | Who can you talk to when you're sad?
= З найкращим другом або з мамою. | With my best friend or my mum.
= З дівчиною. Вона завжди мене підтримує. | With my girlfriend. She always supports me.
? has=дівчин/дружин/подруг: Як чудово, що в тебе є така людина. | How great that you have someone like that.
? else: Добре, що такі люди є. | It's good that you have people like that.
* підтримувати = to support
> Тобі легко говорити про свої почуття? | Is it easy for you to talk about your feelings?
= Не дуже. Мені легше показати, ніж сказати. | Not really. It's easier for me to show than to say.
= Так, я думаю, це важливо. | Yes, I think it's important.
? no: Це нормально. Головне — що ти відчуваєш. | That's normal. What matters is what you feel.
? yes: Це рідкість. Поважаю. | That's rare. Respect.
? else: Розумію. | I understand.
* почуття = feelings
> Мені здається, чоловіки рідше говорять про почуття. Ти {згоден|згодна}? | It seems to me that men talk about feelings less often. Do you agree?
= Так, мабуть. Нас так виховали. | Yes, probably. That's how we were raised.
= Не зовсім. Мені здається, це залежить від людини. | Not quite. I think it depends on the person. // «Це залежить від…» — 'it depends on…'.
? disagree: Хм, ти прав{ий|а}. Мабуть, я узагальнюю. | Hmm, you're right. I'm probably generalising.
? agree, yes: От бачиш. Але це можна змінити! | You see. But that can change!
? else: Цікава думка. | Interesting thought.
* мені здається = it seems to me
* залежати від = to depend on
> Дякую, що поділи{вся|лася}. Для мене це справді важливо. | Thank you for sharing. It really matters to me.
= Тобі дякую, що вислухала. | Thank you for listening.
= Мені теж було важливо поговорити. | It was important for me to talk too.
? else: Завжди будь ласка. | Any time.
* поділитися = to share

@scenario goals B1 ty nastya
title: Цілі й мрії | Talking about future goals
about: Настя asks where you see yourself in a few years — and what's stopping you.
goal: Future plans, «хочу», «сподіваюся», «якби…»
end: У тебе все вийде. Я в тебе вірю! | You'll make it. I believe in you!
> Ким ти бачиш себе через п'ять років? | Where do you see yourself in five years?
= Я хочу відкрити власний бізнес. | I want to open my own business.
= Сподіваюся, я вільно розмовлятиму українською! | I hope I'll speak Ukrainian fluently! // «Сподіваюся» — 'I hope'.
? has=бізнес: Сміливо! А який бізнес? | Bold! What kind of business?
? has=українськ: Ура! Обов'язково будеш. | Hooray! You definitely will.
? else: Чудова мета! | Great goal!
* через п'ять років = in five years
> Що тобі потрібно, щоб цього досягти? | What do you need to achieve that?
= Багато працювати й учитися. | To work hard and study.
= Час і трохи удачі. | Time and a bit of luck.
? has=удач: Удача любить тих, хто працює! | Luck loves those who work!
? else: Правильно. | That's right.
* досягти = to achieve
> Чого ти хочеш досягти цього року? | What do you want to achieve this year?
= Хочу підняти рейтинг у шахах. | I want to raise my chess rating.
= Хочу скласти іспит з української. | I want to pass a Ukrainian exam.
? has=рейтинг/шах: Тоді грай зі мною частіше! | Then play with me more often!
? has=іспит/екзамен: Я допоможу тобі готуватися! | I'll help you prepare!
? else: Чудовий план. | Great plan.
* скласти іспит = to pass an exam
> А що тобі заважає? | And what's getting in your way?
= Іноді лінь. | Sometimes laziness.
= Не вистачає часу. | There isn't enough time. // «Не вистачає» + genitive — 'there isn't enough…'.
? has=лін: Ха, чесно! Лінь — головний ворог. | Ha, honest! Laziness is the main enemy.
? has=час: Час завжди можна знайти. Хоча б десять хвилин на день. | You can always find time. Even ten minutes a day.
? else: Розумію. | I understand.
* заважати = to get in the way
* не вистачає = there isn't enough
> Як ти думаєш, гроші — це головне? | Do you think money is the most important thing?
= Ні, але без них важко. | No, but it's hard without it.
= Не головне. Головне — здоров'я й родина. | Not the most important. Health and family come first.
? no, disagree: Згодна. Але й без грошей — сумно! | Agreed. But without money it's sad!
? yes, agree: Хм, а я думаю, що щастя важливіше. | Hmm, but I think happiness is more important.
? else: Цікаво. | Interesting.
* головне = the main thing
> [B2] Якби ти зна{в|ла}, що не можеш програти, що б ти зроби{в|ла}? | If you knew you couldn't lose, what would you do?
= Я б відкри{в|ла} свою компанію. | I'd start my own company.
= Я б переїха{в|ла} в іншу країну. | I'd move to another country.
? else: Оце мрія! Тоді починай уже зараз. | Now that's a dream! Then start now.
! «Якби я знав…, я б…» — the Ukrainian conditional uses «б» + past tense in both halves.

@scenario jokes B2 ty dima
title: Жарти й підколи | Jokes and teasing
about: Діма teases you about your moves. Tease him back — with a smile.
goal: Playful Ukrainian: «Закладемося?», «Мрій!», «Ну ти даєш!», jokes and comebacks
end: Гаразд, жарти вбік — граємо! | OK, jokes aside — let's play!
> Слухай, ти сьогодні граєш як гросмейстер. Хто тебе підмінив? | Listen, you're playing like a grandmaster today. Who swapped you?
~ Ти шо, гросмейстер? Хто тебе підмінив? | What are you, a grandmaster? Who swapped you?
= Ха! Я завжди так граю, просто ти не помічав. | Ha! I always play like this, you just didn't notice.
= Я тренува{вся|лася} всю ніч! | I trained all night!
? has=тренув: Ага, звичайно. З Карлсеном, мабуть? | Yeah, right. With Carlsen, probably?
? else: Ну-ну! Подивимося, що далі. | Well, well! We'll see what's next.
* підмінити = to swap (someone)
> Твій останній хід був… сміливий. Ти навмисно відда{в|ла} пішака? | Your last move was… brave. Did you give away the pawn on purpose?
= Звичайно! Це гамбіт, ти просто не розумієш. | Of course! It's a gambit, you just don't understand. // Confident humour — very Ukrainian.
= Ой, не нагадуй… | Oh, don't remind me…
? has=гамбіт/навмисно/звичайно: Гамбіт, кажеш? Ну-ну. | A gambit, you say? Well, well.
? has=нагаду: Ха-ха, гаразд, мовчу! | Ha-ha, fine, I'll keep quiet!
? else: Ха! | Ha!
* навмисно = on purpose
> Знаєш анекдот? Чому шахіст не ходить на побачення? Боїться отримати мат! | Know the joke? Why doesn't a chess player go on dates? He's afraid of getting mated!
= Ха-ха, смішно! Але мені не страшно. | Ha-ha, funny! But I'm not scared.
= Жахливий жарт. Але я сміюся! | Terrible joke. But I'm laughing! // Mock criticism + laughing — a perfect comeback.
? has=жахлив/поган: Зате чесно! | But it's honest!
? else: Я знав, що тобі сподобається. | I knew you'd like it.
* анекдот = joke (a short funny story)
> Ти сьогодні {такий серйозний|така серйозна}. Усміхнися! | You're so serious today. Smile!
= Я не серйозн{ий|а}, я зосереджен{ий|а}! | I'm not serious, I'm focused!
= Усміхнуся, коли виграю. | I'll smile when I win.
? has=вигра: Тоді ти будеш {серйозним|серйозною} дуже довго! | Then you'll be serious for a very long time!
? else: Ну-ну, {зосереджений|зосереджена}. | Sure, focused.
* зосереджений = focused
> Закладемося, що ти програєш за двадцять ходів? | Bet you'll lose in twenty moves?
= Закладемося! На що? | Let's bet! On what?
= Мрій-мрій! | Keep dreaming! // «Мрій» — 'dream on'.
? q, has=заклад: На піцу! | For a pizza!
? has=мрі: Ха! Ну подивимося. | Ha! Well, we'll see.
? else: Подивимося! | We'll see!
* Закладемося? = Wanna bet?
> Гаразд, якщо виграєш — я купую піцу. | OK, if you win — I'm buying pizza.
= Домовилися! Готуй гроші. | Deal! Get your money ready.
= Тоді замов велику! | Then order a big one!
? else: Ха, не поспішай! | Ha, don't rush!
* домовилися = deal, agreed
> Ти взагалі коли-небудь програєш? | Do you ever lose at all?
= Тільки коли граю з тобою з ввічливості. | Only when I play with you out of politeness.
= Буває, але рідко! | It happens, but rarely!
? has=ввічлив: Ой, усе! Ну ти даєш! | Oh, come on! You're something else!
? else: Скромно! | Modest!
* Ну ти даєш! = You're something else!

@scenario disagree B2 vy olga
title: Ввічливо не погоджуватися | Disagreeing politely
about: Ольга Петрівна, a senior colleague, proposes weekend work. Disagree — politely — and find a solution.
goal: Softeners: «Боюся, що…», «Я розумію, але…», «Як на мене…», «Давайте…»
end: Дякую за конструктивну розмову. | Thank you for the constructive conversation.
> Я думаю, нам треба працювати по суботах, щоб закінчити проєкт. Як ви вважаєте? | I think we need to work Saturdays to finish the project. What do you think?
= Я розумію, але, як на мене, це не найкраща ідея. | I understand, but in my opinion that's not the best idea. // «Я розумію, але…» acknowledges her first — key to polite disagreement.
= Боюся, я не зовсім {згоден|згодна}. Люди втомляться. | I'm afraid I don't quite agree. People will get tired.
? disagree, has=розумі/боюся: Добре, я вас слухаю. | All right, I'm listening.
? agree, yes: Чудово, значить, вирішено. Хоча… ви впевнені? | Great, so it's decided. Although… are you sure?
? else: Зрозуміло. Поясніть докладніше. | I see. Explain in more detail.
* як на мене = in my opinion
* боюся, що… = I'm afraid that…
! Soften disagreement: «Я розумію, але…», «Боюся, що…», «Мені здається…». A flat «Ні» sounds rude.
> Чому ви так думаєте? | Why do you think so?
= Тому що, коли люди втомлюються, вони роблять більше помилок. | Because when people get tired, they make more mistakes.
= Мені здається, краще розподілити завдання по-іншому. | I think it's better to divide the tasks differently.
? has=помил: Справедливо. | Fair.
? has=розподіл/завдан: Цікаво. Як саме? | Interesting. How exactly?
? else: Розумію. | I understand.
* розподілити = to distribute
> Добре. А що ви пропонуєте? | All right. And what do you propose?
= Я пропоную найняти ще одну людину. | I propose hiring one more person.
= Давайте перенесемо термін на тиждень. | Let's move the deadline by a week. // «Давайте…» — 'let's…'; polite and constructive.
? has=термін/перенес: Але клієнт чекає. Ми не можемо перенести термін. | But the client is waiting. We can't move the deadline.
? has=найняти/людин: Це дорого, але я подумаю. | That's expensive, but I'll think about it.
? else: Хм. Цікаво. | Hmm. Interesting.
* пропонувати = to propose
* термін = deadline
> Але клієнт дуже чекає. Що робитимемо? | But the client is waiting. What shall we do?
= Я розумію. Тоді, може, хоча б одна субота? | I understand. Then maybe at least one Saturday?
= Давайте запитаємо клієнта. Можливо, він погодиться. | Let's ask the client. Perhaps he'll agree.
? has=запита/клієнт: Гарна думка. Я йому подзвоню. | Good thought. I'll call him.
? has=хоча/субот: Компроміс. Мені подобається. | A compromise. I like it.
? else: Подумаємо. | We'll think about it.
* хоча б = at least
* компроміс = compromise
> Знаєте, ви мене переконали. Але хто відповідатиме за результат? | You know, you've convinced me. But who'll be responsible for the result?
= Я готов{ий|а} взяти відповідальність. | I'm ready to take responsibility.
= Пропоную розділити відповідальність у команді. | I suggest sharing responsibility within the team.
? has=готов/візьму: Ціную це. | I appreciate that.
? else: Розумно. | Sensible.
* відповідальність = responsibility
* переконати = to convince
> Добре. Давайте обговоримо це з командою завтра. | All right. Let's discuss it with the team tomorrow.
= Чудово, дякую, що вислухали. | Great, thank you for hearing me out.
= Домовилися. Я підготую план. | Agreed. I'll prepare a plan.
? else: Чудово. | Excellent.
* вислухати = to hear out

@scenario date B1 ty katya
title: Перше побачення | Getting to know someone romantically
about: Your first date with Катя at a cosy café. Be curious, be yourself.
goal: Talking about yourself, values, dreams; showing interest
end: Тоді до п'ятниці! | Until Friday, then!
> Я така рада, що ми нарешті зустрілися! Як минув твій день? | I'm so glad we finally met up! How was your day?
= Добре, але я цілий день чека{в|ла} на нашу зустріч. | Good, but I was waiting all day for our date. // A warm, simple compliment.
= Нормально, трохи втоми{вся|лася}. Але зараз уже чудово! | Fine, a bit tired. But now it's great!
? has=чекав/чекала: Ой, як мило! Я теж. | Oh, how sweet! Me too.
? else: Я рада! | I'm glad!
* зустріч = meeting, date
> Тобі подобається це кафе? Я його дуже люблю. | Do you like this café? I love it.
= Так, тут дуже затишно. | Yes, it's very cosy here. // «Затишно» — cosy; hard to translate, Ukrainians love it.
= Дуже! У тебе гарний смак. | Very much! You have good taste.
? has=смак: Дякую! | Thank you!
? else: Я знала, що тобі сподобається. | I knew you'd like it.
* затишно = cosy
> Розкажи про себе. Яка ти людина? | Tell me about yourself. What kind of person are you?
= Я {спокійний|спокійна}, але люблю пригоди. | I'm calm, but I love adventures.
= Мені здається, я {веселий|весела} й трохи {упертий|уперта}. | I think I'm cheerful and a little stubborn.
? has=уперт: {Упертий|Уперта}? Це я помітила в шахах! | Stubborn? I noticed that in chess!
? has=пригод: Люблю людей, які люблять пригоди. | I like people who love adventures.
? else: Цікаво! | Interesting!
* упертий = stubborn
* пригода = adventure
> Що для тебе важливо в стосунках? | What's important to you in a relationship?
= Для мене важливі чесність і довіра. | Honesty and trust matter to me.
= Щоб із людиною було цікаво й легко. | That it's interesting and easy to be with the person.
? has=чесн/довір: Цілком згодна. | I completely agree.
? else: Гарно сказано. | Beautifully said.
* стосунки = relationship
* довіра = trust
> А ти романтик? | Are you a romantic?
= Трохи. Я люблю робити сюрпризи. | A little. I like making surprises.
= Так, я люблю квіти й прогулянки під місяцем. | Yes, I love flowers and walks under the moon.
? has=сюрприз: Ой, я обожнюю сюрпризи! | Oh, I love surprises!
? no: Нічого, романтики можна навчитися! | That's OK, romance can be learned!
? else: Як мило! | How sweet!
* сюрприз = surprise
> Про що ти мрієш? | What do you dream of?
= Я мрію подорожувати світом. | I dream of travelling the world.
= Хочу власний бізнес і велику родину. | I want my own business and a big family.
? else: Гарна мрія. | A lovely dream.
* мріяти = to dream
> [ask] А тобі не цікаво, про що мрію я? | And aren't you curious what I dream of?
= Звичайно, цікаво! Про що ти мрієш? | Of course I'm curious! What do you dream of?
= Дуже цікаво. Розкажи! | Very. Tell me!
? q, yes: Я мрію жити біля моря й відкрити свою мовну школу. | I dream of living by the sea and opening my own language school.
? else: Я мрію жити біля моря. | I dream of living by the sea.
> Мені було дуже добре з тобою. Побачимося ще? | I had a really lovely time with you. Shall we see each other again?
= Звичайно! Я буду дуже {радий|рада}. | Of course! I'll be very glad.
= Обов'язково. Може, у п'ятницю? | Definitely. Maybe on Friday?
? has=п'ятниц/субот/завтра: Давай! | Let's!
? else: Я теж дуже хочу. | I really want to as well.
* побачитися = to see each other

@scenario sell B1 vy sergey
title: Ви продавець | You're the salesperson
about: Сергій walks into your dealership. You lead: greet him, ask what he needs, and close the deal.
goal: Asking customers questions politely, prices, test drives, handling «дорого»
end: Дякую, ви мені дуже допомогли! До побачення! | Thank you, you've helped me a lot! Goodbye!
> [ask] Добрий день! Я хочу подивитися машини. | Hello! I'd like to look at some cars.
= Добрий день! Звичайно. Що вас цікавить? | Hello! Of course. What are you interested in? // «Що вас цікавить?» — the standard sales opener.
= Вітаю! Яку машину ви шукаєте? | Good afternoon! What kind of car are you looking for?
? q: Мені потрібна сімейна машина, надійна. | I need a family car, a reliable one.
? else: Мені потрібна сімейна машина. | I need a family car.
* Що вас цікавить? = What are you interested in?
> У нас двоє дітей і собака. Що ви порадите? | We have two kids and a dog. What would you recommend?
= Подивіться на цей кросовер. Він дуже просторий. | Have a look at this crossover. It's very spacious.
= Для родини я раджу «Аутбек». У ньому багато місця. | For a family I recommend the Outback. There's lots of room in it.
? has=простор/місця/велик: Так, місця багато. Це важливо. | Yes, there's lots of room. That's important.
? q: Ось це мені й треба дізнатися від вас! | That's exactly what I need to find out from you!
? else: Хм, цікаво. | Hmm, interesting.
* просторий = spacious
* радити = to recommend
> А скільки вона коштує? | And how much does it cost?
= Тридцять дві тисячі доларів. | Thirty-two thousand dollars.
= Зараз вона коштує тридцять дві тисячі, і є гарна знижка. | Right now it's thirty-two thousand, and there's a good discount.
? number: Хм, це дорогувато. | Hmm, that's a bit pricey.
? else: Зрозуміло. | I see.
> Це дорогувато. Можна дешевше? | That's a bit pricey. Can it be cheaper?
= Я можу запропонувати знижку п'ять відсотків. | I can offer a five per cent discount.
= Давайте подивимося, що можна зробити. | Let's see what can be done. // Buys time without saying no.
? has=знижк/відсот: Уже краще! | That's better!
? else: Добре, подивимося. | All right, let's see.
* запропонувати = to offer
* дешевше = cheaper
> А можна зробити тест-драйв? | Can I take a test drive?
= Звичайно! Можна ваше посвідчення водія? | Of course! May I have your driving licence?
= Так, давайте просто зараз. | Yes, let's do it right now.
? has=посвідчен/прав: Ось, будь ласка. | Here you are.
? else: Чудово! | Great!
* посвідчення водія = driving licence
> Машина мені сподобалася. Але мені треба порадитися з дружиною. | I liked the car. But I need to talk it over with my wife.
= Звичайно, я розумію. Ось моя візитка. | Of course, I understand. Here's my card.
= Може, приїдете разом у суботу? | Maybe you'll come together on Saturday? // Proposing the next step is how you close.
? has=субот/разом: Гарна ідея. Приїдемо в суботу зранку. | Good idea. We'll come on Saturday morning.
? else: Дякую, я вам подзвоню. | Thanks, I'll call you.
* порадитися = to consult, talk over
* візитка = business card
`;
