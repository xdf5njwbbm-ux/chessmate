// Topics the conversation can follow when you mention them ("…потім пішов у спортзал"
// → "Ти часто ходиш у спортзал?"). Stems match the start of a word; "=word" matches
// the whole word; a stem with a space matches the phrase. like/dislike are the
// partner's own opinion; callback brings the topic back later ("you mentioned…").
// {m|f} = your form, {{m|f}} = the partner's.

export const TOPICS = String.raw`
@topic chess
stems: шах, партію, партія, партії, ферз, дебют, гросмейстер, ендшпіл, рокіров, =мат
react: О, шахи — це моє! | Oh, chess — that's my thing!
react: Шахи — чудове тренування для мозку. | Chess is great training for the brain.
like: Я теж обожнюю шахи. Особливо швидкі партії. | I love chess too. Especially fast games.
dislike: Чесно кажучи, я більше люблю швидкі партії, ніж довгі. | Honestly, I prefer fast games to long ones.
callback: Слухай, а ти давно граєш у шахи? | Listen, have you been playing chess for long?
> [A1] Ти часто граєш у шахи? | Do you often play chess?
= Так, майже щодня. | Yes, almost every day. // «Майже щодня» — a handy phrase for frequency.
= Не дуже часто, раз на тиждень. | Not very often, once a week.
? yes, number: Ого! Тоді мені треба бути {{обережним|обережною}}. | Wow! Then I need to be careful.
? no: Нічого, головне — задоволення. | No problem, the main thing is to enjoy it.
* часто = often
> [A2] А хто тебе навчив грати? | And who taught you to play?
= Мене навчив тато, коли я бу{в|ла} маленьк{им|ою}. | My dad taught me when I was little. // «Коли я був маленьким» — 'when I was little'.
= Я навчи{вся|лася} сам{|а}, в інтернеті. | I taught myself, online.
? has=тат/батьк/дід: Як чудово! Сімейна традиція. | How lovely! A family tradition.
? has=сам/інтернет/ютуб/застосун: Сам{|а}? Поважаю! | Yourself? Respect!
? else: Чудово! Хороший учитель — це важливо. | Great! A good teacher matters.
* навчити = to teach
> [A2] Який твій улюблений дебют? | What's your favourite opening?
= Мені подобається італійська партія. | I like the Italian Game. // Openings are «партія» or «захист»: італійська партія, сицилійський захист.
= Я зазвичай граю e4, а далі як вийде. | I usually play e4, and then however it goes.
? else: Цікаво! А я люблю сицилійський захист. | Interesting! And I love the Sicilian Defence.
* дебют = opening
> [B1] Що тобі більше подобається — атакувати чи захищатися? | What do you like more — attacking or defending?
= Звичайно, атакувати! Захищатися нудно. | Attacking, of course! Defending is boring.
= Я більше люблю спокійну позиційну гру. | I prefer a calm positional game.
? has=атак: Я так і {{думав|думала}}! Агресивний гравець. | I thought so! An aggressive player.
? has=захищ/спокійн/позиці: Мудро. Терпіння — це сила. | Wise. Patience is strength.
? else: Зрозуміло. У кожного свій стиль. | I see. Everyone has their own style.

@topic gym
stems: спортзал, =зал, =залі, тренув, тренуюся, качаюся, качав, фітнес, штанг, гантел, =спорт, спортом, бігаю, бігав, пробіжк, басейн, плаваю, плавав, =йогу, =йога, йогою
react: Чудово! Спорт — це клас. | Great! Sport is awesome.
react: Молодець! Я теж намагаюся займатися спортом. | Well done! I try to do sport too.
like: Я теж люблю спорт — після тренування завжди чудовий настрій. | I love sport too — after a workout I'm always in a great mood.
dislike: А я, чесно кажучи, {{лінивий|лінива}} — у зал ходжу рідко. | Honestly, I'm lazy — I rarely go to the gym.
callback: До речі, ти сьогодні ще підеш у спортзал? | By the way, are you going to the gym again today?
> [A1] Ти часто ходиш у спортзал? | Do you go to the gym often?
- Ти часто ходиш у спортзал? Часто = often. | Do you go to the gym often? Часто = often.
~ І часто ти в зал ходиш? | And do you hit the gym often?
= Так, намагаюся ходити п'ять разів на тиждень. | Yes, I try to go five times a week. // «Намагаюся» (I try to) makes it sound natural and modest.
= Ні, тільки двічі на тиждень. | No, only twice a week.
? number, yes: Чудово! Це серйозно. | Great! That's serious.
? no: Ну, двічі — це теж непогано! | Well, twice is not bad either!
* раз на тиждень = once a week
* намагатися = to try
> [A2] А що ти зазвичай тренуєш? | And what do you usually train?
= Зазвичай ноги й спину. | Usually legs and back.
= Я роблю кардіо й трохи штангу. | I do cardio and a bit of barbell.
? has=ног: О, день ніг — найважчий! | Oh, leg day — the hardest!
? else: Зрозуміло. Головне — без травм! | I see. The main thing is no injuries!
* тренувати = to train
> [A2] Скільки часу триває твоє тренування? | How long does your workout last?
= Приблизно годину. | About an hour. // «Приблизно» = about, roughly.
= Півтори години, іноді дві. | An hour and a half, sometimes two.
? number: Серйозно! Ти справжн{ій спортсмен|я спортсменка}. | Serious! You're a real athlete.
? else: Добре! Головне — регулярно. | Good! The main thing is regularity.
* приблизно = about, roughly
> [B1] Як ти себе мотивуєш, коли зовсім не хочеться йти? | How do you motivate yourself when you really don't feel like going?
= Я просто кажу собі: десять хвилин, а потім подивимося. | I just tell myself: ten minutes, and then we'll see.
= Музика допомагає. І думка про те, як добре буде потім. | Music helps. And thinking about how good it'll feel afterwards.
? else: Чудова порада, треба спробувати! | Great advice, I should try it!
* мотивувати = to motivate

@topic work
stems: робот, прац, офіс, зміна, зміну, зміни, начальник, колег, клієнт, продаж, продаю, продав, покупц, покупець, зарплат, =бос, нарад, автосалон, дилер
react: Робота — це важливо. | Work matters.
react: Зрозуміло, робочий день. | I see, a working day.
like: Я теж люблю свою роботу, хоча втомлююся. | I love my work too, though I get tired.
dislike: А мені іноді здається, що робота — це все моє життя. Треба більше відпочивати! | Sometimes I feel work is my whole life. I need to rest more!
callback: Як там у тебе на роботі, до речі? Багато клієнтів було? | How's work going, by the way? Many customers?
> [A1] Ким ти працюєш? | What do you do for work?
- Ким ти працюєш? (What is your job?) | What do you do for work?
= Я працюю в продажах. | I work in sales. // «Працювати в продажах» — to work in sales.
= Я продаю машини. | I sell cars.
? has=продаж/продаю/машин: О, продажі! Це непросто. Треба вміти говорити з людьми. | Oh, sales! That's not easy. You need to know how to talk to people.
? else: Цікаво! | Interesting!
* продажі = sales
> [A2] Тобі подобається твоя робота? | Do you like your job?
= Так, мені подобається спілкуватися з людьми. | Yes, I like talking with people. // «Спілкуватися» — to talk, socialise; a key word.
= Загалом так, але іноді дуже втомлююся. | Overall yes, but sometimes I get very tired.
? yes, like, good: Це головне — коли робота в радість. | That's the main thing — when work is a joy.
? no, dislike, bad, tired: Розумію. Іноді робота виснажує. | I understand. Sometimes work wears you out.
* спілкуватися = to talk, socialise
> [A2] А які в тебе колеги? | And what are your coworkers like?
= Колеги хороші, ми часто жартуємо. | My coworkers are good, we often joke around.
= Різні. Є хороші, є не дуже. | Different. Some are good, some not so much.
? good, has=хорош/друж/весел/жарт: Пощастило! З хорошими колегами й працювати легше. | Lucky! With good coworkers, work is easier.
? else: Так, так усюди. | Yes, it's like that everywhere.
* колега = coworker
> [B1] Що найважче у твоїй роботі? | What's the hardest thing about your job?
= Найважче — коли клієнт не знає, чого хоче. | The hardest thing is when a customer doesn't know what they want.
= Довгі зміни. Іноді я працюю по десять годин. | Long shifts. Sometimes I work ten hours.
? has=клієнт: Ха, знайоме! Клієнти бувають різні. | Ha, familiar! Customers come in all kinds.
? has=змін/годин: Це багато. Треба берегти себе. | That's a lot. You need to look after yourself.
? else: Розумію. У кожній роботі є свої труднощі. | I understand. Every job has its difficulties.
* найважче = the hardest thing

@topic study
stems: вчуся, навчан, університет, універ, курси, курсах, урок, іспит, екзамен, студент, =вчу, вчила, =вчив, вивча, українськ, =мову, =мова, мови
react: Навчатися — це завжди корисно. | Learning is always useful.
react: О, навчання! Молодець. | Oh, studying! Well done.
like: Я теж люблю вчити нове. | I love learning new things too.
callback: До речі, а як твоя українська? Що зараз вчиш? | By the way, how's your Ukrainian? What are you learning now?
> [A1] Чому ти вчиш українську? | Why are you learning Ukrainian?
= Мені подобається українська мова й культура. | I like the Ukrainian language and culture.
= Я хочу розмовляти з друзями українською. | I want to speak Ukrainian with my friends. // «Українською» — in Ukrainian (with «розмовляти» or «говорити»).
? has=друз/подруг/дівчин: Чудова причина! Друзі будуть раді. | Great reason! Your friends will be happy.
? else: Чудово! У тебе вже добре виходить. | Great! You're already doing well.
* українською = in Ukrainian
> [A2] Що для тебе найважче в українській? | What's the hardest thing about Ukrainian for you?
= Відмінки! Їх аж сім. | Cases! There are seven of them. // Every learner says this — «відмінки» are the cases (Ukrainian has seven, including the vocative).
= Вимова й наголос. | Pronunciation and stress.
? has=відмін: Ха, відмінки страшні тільки спочатку. | Ha, cases are scary only at first.
? has=вимов/наголос: Так, наголос — це хитро. Але ти впораєшся! | Yes, stress is tricky. But you'll manage!
? else: Розумію. Крок за кроком! | I understand. Step by step!
* відмінок = grammatical case
* наголос = stress (in a word)
> [A2] Скільки часу ти вчиш українську щодня? | How much time do you study Ukrainian every day?
= Приблизно пів години на день. | About half an hour a day.
= Щодня, поки граю в шахи! | Every day, while I play chess!
? has=шах: Ха, чудова ідея — і мозок, і мова! | Ha, great idea — brain and language!
? else: Добре! Головне — щодня. | Good! The main thing is every day.
* пів години = half an hour

@topic food
stems: =їв, =їла, =їм, поїв, поїла, поїсти, їжа, їжу, їжею, обід, вечер, сніданок, снідан, піц, суп, борщ, шашлик, бургер, суші, пасту, паста, салат, м'ясо, рибу, курку, готую, готував, приготув, смачн, голодн, вареник, млинц, деруни
react: М-м, смачно! | Mmm, tasty!
react: Ой, тепер я теж хочу їсти! | Oh, now I'm hungry too!
like: Я теж це обожнюю! | I love that too!
dislike: А я, чесно кажучи, не дуже це люблю. Я більше люблю домашню їжу. | Honestly, I don't really like that. I prefer home-made food.
callback: Слухай, а ти сьогодні вже ї{в|ла}? | Listen, have you eaten today?
> [A1] Що ти ї{в|ла} на обід? | What did you have for lunch?
= Я ї{в|ла} суп і салат. | I had soup and salad. // «Їв/їла на обід» — what you had for lunch.
= Сьогодні я ї{в|ла} піцу. | Today I had pizza.
? has=піц: Піца — це завжди гарна ідея! | Pizza is always a good idea!
? has=суп/борщ/салат: Корисно! Молодець. | Healthy! Well done.
? else: Смачно! | Tasty!
* обід = lunch
> [A1] Ти любиш готувати? | Do you like to cook?
= Так, я люблю готувати м'ясо. | Yes, I like cooking meat.
= Ні, я не вмію готувати. | No, I can't cook. // «Не вмію» — I don't know how to (a skill).
? yes, like: Чудово! Значить, колись ти мене пригостиш! | Great! So one day you'll treat me!
? no, dislike: Нічого, я теж готую тільки яєчню! | No worries, I only make fried eggs too!
* готувати = to cook
* вміти = to know how to
> [A2] Ти пробува{в|ла} українську кухню? | Have you tried Ukrainian food?
= Так, я пробува{в|ла} борщ і вареники. Дуже смачно! | Yes, I've tried borscht and varenyky. Very tasty!
= Ще ні, але дуже хочу. | Not yet, but I really want to.
? yes, has=борщ/вареник/деруни/млинц: Чудовий вибір! Вареники — моє кохання. | Great choice! Varenyky are my love.
? no: Обов'язково спробуй вареники зі сметаною! | Definitely try varenyky with sour cream!
? else: Обов'язково спробуй! | You must try it!
* пробувати = to try (food)
> [B1] Яку страву ти {міг|могла} б їсти щодня? | What dish could you eat every day?
= Піцу. Ніколи не набридне! | Pizza. It'll never get old!
= Мабуть, мамин суп. | Probably my mum's soup.
? has=мам: Мамина їжа — найсмачніша, це правда. | Mum's food is the tastiest, that's true.
? else: Гарний вибір! | Good choice!
* набриднути = to get tired of

@topic coffee
stems: кав, =чай, =чаю, капучино, лате, еспресо, кофеїн
react: О, кава — це святе! | Oh, coffee is sacred!
like: Я теж не можу жити без кави. | I can't live without coffee either.
dislike: А я більше люблю чай. Кава для мене надто міцна. | I prefer tea. Coffee's too strong for me.
callback: До речі, скільки чашок кави ти вже випи{в|ла} сьогодні? | By the way, how many cups of coffee have you had today?
> [A1] Ти п'єш каву чи чай? | Do you drink coffee or tea?
= Я п'ю каву щоранку. | I drink coffee every morning.
= Я більше люблю чай. | I prefer tea. // «Більше люблю» — I prefer (literally 'love more').
? has=кав: Я теж! Без кави я не людина. | Me too! Without coffee I'm not a person.
? has=чай: Чай — це затишно. Я люблю з лимоном. | Tea is cosy. I like it with lemon.
* пити = to drink
> [A2] Скільки чашок кави ти п'єш на день? | How many cups of coffee do you drink a day?
= Дві чашки: уранці й після обіду. | Two cups: in the morning and after lunch.
= Забагато! Мабуть, чотири. | Too many! Probably four.
? number: Ого! Серце не болить? | Wow! Doesn't your heart hurt?
? else: Зрозуміло, кавоман! | I see, a coffee addict!
* чашка = cup

@topic walk
stems: гуля, прогулян, =парк, парку, пляж, =море, морі, природ, озер
react: Гуляти — це прекрасно. | Walks are lovely.
react: Свіже повітря — це те, що треба. | Fresh air is just what you need.
like: Я теж люблю гуляти, особливо ввечері. | I love walking too, especially in the evening.
callback: Ти сьогодні вже гуля{в|ла}? Погода гарна? | Have you been for a walk today? Is the weather nice?
> [A1] Де ти любиш гуляти? | Where do you like to walk?
= Я люблю гуляти на пляжі. | I like walking on the beach.
= У парку біля дому. | In the park near my house.
? has=пляж/мор: Пляж! Як я тобі заздрю. | The beach! I'm so jealous.
? has=парк: Парк біля дому — це зручно. | A park near home — that's convenient.
? else: Звучить чудово! | Sounds great!
* біля = next to, near
> [A2] Ти гуляєш {сам|сама} чи з кимось? | Do you walk alone or with someone?
= Зазвичай із другом. | Usually with a friend.
= {Сам|Сама}, мені так легше думати. | Alone, it's easier to think that way.
? has=сам/сама: Розумію. Іноді добре побути наодинці. | I get it. Sometimes it's good to be alone.
? else: Удвох веселіше! | It's more fun together!

@topic movies
stems: фільм, =кіно, серіал, нетфлікс, мультфільм, мультик, комеді, жахи, жахастик, фантастик, =дивлюся, дивився, дивилася
react: О, кіно! Я теж люблю. | Oh, films! I love them too.
like: Я теж люблю дивитися фільми ввечері. | I love watching films in the evening too.
dislike: А я серіали не дуже люблю — надто довго. Мені більше подобаються фільми. | I don't really like series — too long. I prefer films.
callback: До речі, ти додиви{вся|лася} той фільм? | By the way, did you finish that film?
> [A1] Які фільми ти любиш? | What films do you like?
= Я люблю комедії й бойовики. | I like comedies and action films.
= Мені подобаються фантастичні фільми. | I like sci-fi films.
? has=комеді: Комедії — це найкраще після важкого дня. | Comedies are the best after a hard day.
? has=фантаст: Я теж фанат фантастики! | I'm a sci-fi fan too!
? has=жах: Жахи? Я б не {{зміг|змогла}} заснути! | Horror? I wouldn't be able to sleep!
? else: Гарний смак! | Good taste!
* бойовик = action film
> [A2] Що ти диви{вся|лася} востаннє? | What did you watch last?
= Учора я диви{вся|лася} новий серіал. | Yesterday I watched a new series.
= Я давно нічого не диви{вся|лася}. Немає часу. | I haven't watched anything for a long time. No time.
? has=серіал: Треба буде теж подивитися! | I'll have to watch it too!
? no, has=часу/давно: Розумію. Треба знайти час для себе! | I get it. You need to find time for yourself!
? else: Цікаво! Треба подивитися. | Interesting! I should watch it.
* востаннє = last time
> [B1] Ти диви{вся|лася} якісь українські фільми? | Have you watched any Ukrainian films?
= Так, «Тіні забутих предків». Це класика! | Yes, "Shadows of Forgotten Ancestors". It's a classic!
= Ні, а що порадиш? | No, what would you recommend? // «Що порадиш?» — great for keeping a conversation going.
? q: Подивися «Мої думки тихі» — це смішна і дуже українська комедія! | Watch "My Thoughts Are Silent" — it's a funny and very Ukrainian comedy!
? yes: Ого, ти знаєш українське кіно! | Wow, you know Ukrainian cinema!
? else: Подивися «Тіні забутих предків» — це класика! | Watch "Shadows of Forgotten Ancestors" — it's a classic!
* порадити = to recommend

@topic music
stems: музик, пісн, гітар, концерт, =співаю, =співав, =співала, слухаю, слухав, =реп, =рок, джаз, плейлист, спотіфай
react: Музика — це життя! | Music is life!
like: Я теж не можу без музики. | I can't live without music either.
dislike: А я, чесно, реп не дуже розумію. Я більше по року. | Honestly, I don't really get rap. I'm more into rock.
callback: До речі, що ти зараз слухаєш? | By the way, what are you listening to now?
> [A1] Яку музику ти слухаєш? | What music do you listen to?
= Я слухаю рок і поп. | I listen to rock and pop.
= Різну, але найчастіше реп. | All sorts, but most often rap.
? has=рок: Рок! Тоді тобі точно сподобається «Океан Ельзи». | Rock! Then you'll definitely like Okean Elzy.
? has=реп: Реп — це енергія! | Rap is energy!
? else: Класно! | Cool!
* найчастіше = most often
> [A2] Ти граєш на якомусь інструменті? | Do you play an instrument?
= Так, я трохи граю на гітарі. | Yes, I play the guitar a little. // Instruments take «на»: грати на гітарі.
= Ні, але завжди хоті{в|ла} навчитися. | No, but I've always wanted to learn.
? yes, has=гітар: Чудово! Колись зіграєш мені щось. | Great! Someday you'll play me something.
? no: Ніколи не пізно почати! | It's never too late to start!
* інструмент = instrument

@topic reading
stems: книг, книжк, читаю, читав, =читати, читанн, роман
react: Читати — це чудово. | Reading is great.
like: Я теж люблю читати перед сном. | I love reading before bed too.
callback: До речі, що ти зараз читаєш? | By the way, what are you reading now?
> [A1] Ти любиш читати? | Do you like reading?
= Так, я читаю щовечора. | Yes, I read every evening.
= Не дуже, я більше слухаю аудіокниги. | Not really, I listen to audiobooks more.
? yes, like: Чудово! Книжки — найкращі друзі. | Great! Books are the best friends.
? else: Аудіокниги — теж читання! | Audiobooks count as reading too!
> [B1] Яку книжку ти б поради{в|ла} прочитати? | Which book would you recommend reading?
= «Лісову пісню» Лесі Українки. Це шедевр! | "The Forest Song" by Lesya Ukrainka. It's a masterpiece!
= Я зараз читаю книжку про бізнес — дуже корисна. | I'm reading a business book now — very useful.
? has=лісов/українк/шевченк/франк/коцюбинськ: Ого, українська класика! Поважаю. | Wow, Ukrainian classics! Respect.
? else: Дякую, запишу! | Thanks, I'll note it down!
* порадити = to recommend

@topic games
stems: відеоігр, приставк, плейстейшн, іксбокс, комп'ютерн, =ігри, =гру, =ігор, фіфа, доту, майнкрафт
react: О, ігри! Я теж іноді граю. | Oh, games! I play sometimes too.
like: Я теж люблю відеоігри. | I love video games too.
callback: Ти все ще граєш у ту гру? | Are you still playing that game?
> [A1] У які ігри ти граєш? | What games do you play?
= Я граю у ФІФА з друзями. | I play FIFA with friends.
= У шахи, звичайно! | Chess, of course!
? has=шах: Ха, це я {{помітив|помітила}}! | Ha, I noticed!
? else: Круто! Я в такі ігри майже не граю. | Cool! I hardly play games like that.

@topic friends
stems: друз, =друг, =друга, =другом, =другові, =другу, подруг, тусов, вечірк, компані
react: Друзі — це важливо. | Friends matter.
react: Як чудово, що в тебе хороші друзі. | How great that you have good friends.
like: Я теж люблю проводити час із друзями. | I love spending time with friends too.
callback: Як там твій друг, до речі? | How's your friend doing, by the way?
> [A1] Як звати твого найкращого друга? | What's your best friend's name?
= Мого найкращого друга звати Тре. | My best friend's name is Tre. // «Звати» works for other people too: «Його звати…».
= Його звати Майк. Ми дружимо з дитинства. | His name is Mike. We've been friends since childhood.
? else: Гарне ім'я! Добре, коли є такий друг. | Nice name! It's good to have a friend like that.
* найкращий друг = best friend
> [A2] Що ви зазвичай робите разом? | What do you usually do together?
= Ми дивимося футбол і граємо в ігри. | We watch football and play games.
= Ходимо в бар або просто гуляємо. | We go to a bar or just walk around.
? else: Звучить весело! | Sounds fun!
* разом = together
> [B1] Що для тебе найважливіше в дружбі? | What's most important for you in friendship?
= Довіра. Друг має бути чесним. | Trust. A friend has to be honest. // «Довіра» — trust.
= Щоб можна було подзвонити будь-коли. | That you can call at any time.
? else: {{Згоден|Згодна}}. Справжніх друзів мало. | I agree. There are few real friends.
* довіра = trust

@topic family
stems: =мама, =маму, =мамою, =мамі, =мами, =тато, =тата, =татом, батьк, =брат, брата, братом, сестр, сім', родин, =син, сина, =донька, доньк, дочк, дітей, =діти, бабус, дідус, =дружина, =дружину, =дружиною, =чоловік, =чоловіком
react: Родина — це головне. | Family is the main thing.
react: Як приємно, що ти говориш про родину. | How nice that you talk about your family.
like: Я теж дуже люблю свою родину. | I love my family very much too.
callback: Як там твоя родина, до речі? Усі здорові? | How's your family, by the way? Is everyone well?
> [A1] У тебе велика родина? | Do you have a big family?
= Ні, невелика: мама, тато й брат. | No, small: mum, dad and a brother.
= Так, у мене два брати й сестра. | Yes, I have two brothers and a sister.
? yes, has=два/три/брати/сестри: Велика родина — це весело! | A big family is fun!
? no: Невелика родина — це затишно. | A small family is cosy.
? else: Чудово! | Great!
* родина = family
> [A2] Ти часто бачишся з родиною? | Do you see your family often?
= Не дуже, вони живуть далеко. | Not very often, they live far away.
= Так, щовихідних. | Yes, every weekend.
? has=далеко: Розумію. Мабуть, ти сумуєш. | I understand. You probably miss them.
? yes: Як чудово! | How lovely!
* бачитися = to see each other
> [A2] У тебе є брати чи сестри? | Do you have brothers or sisters?
= Так, у мене є молодший брат. | Yes, I have a younger brother. // «Молодший» = younger, «старший» = older.
= Ні, я єдина дитина в сім'ї. | No, I'm an only child.
? yes, has=брат/сестр: Чудово, коли є брат чи сестра. | It's great to have a brother or sister.
? no, has=єдин: О, тебе, мабуть, балували! | Oh, you were probably spoiled!
* молодший = younger
* старший = older

@topic rest
stems: =спав, =спала, виспав, =сон, відпочива, відпочив, =вдома, лежав, лінув, =диван, =дивані
react: Відпочивати теж треба. | You need to rest too.
like: Я теж люблю іноді нічого не робити. | I like doing nothing sometimes too.
callback: Ти сьогодні хоч трохи відпочи{в|ла}? | Did you get any rest today?
> [A1] Скільки ти зазвичай спиш? | How much do you usually sleep?
= Зазвичай сім годин. | Usually seven hours.
= Мало. Годин п'ять-шість. | Not much. Five or six hours.
? has=мало/п'ять/шість/чотири: Це мало! Тобі треба більше спати. | That's not much! You need to sleep more.
? number: Непогано! | Not bad!
* спати = to sleep
> [A2] Як ти любиш відпочивати? | How do you like to relax?
= Я люблю лежати на дивані й дивитися фільми. | I like lying on the sofa watching films.
= Я відпочиваю, коли граю в шахи. | I relax when I play chess.
? has=шах: Для тебе шахи — це відпочинок? Цікаво! | For you chess is relaxation? Interesting!
? else: Гарний спосіб! | A good way!
* відпочивати = to rest, relax

@topic travel
stems: подорож, поїздк, їздив, їздила, літав, літала, відпустк, літак, закордон, туризм, =країну, =країни, туреччин, італі, іспані, франці, грузі, карпат
react: Подорожі — це найкраще! | Travelling is the best!
like: Я теж обожнюю подорожувати. | I love travelling too.
dislike: А я не люблю довгі перельоти. Я краще потягом! | I don't like long flights. I'd rather take the train!
callback: До речі, куди ти хочеш поїхати наступного разу? | By the way, where do you want to go next time?
> [A1] Ти любиш подорожувати? | Do you like to travel?
= Так, дуже люблю! | Yes, I love it!
= Люблю, але рідко виходить. | I do, but it rarely works out. // «Рідко виходить» — 'it rarely works out'.
? yes, like: Чудово! Подорожі змінюють людей. | Great! Travel changes people.
? else: Розумію. Робота, час… | I understand. Work, time…
* подорожувати = to travel
> [A2] У якій країні ти хочеш побувати? | Which country do you want to visit?
= Я хочу поїхати в Україну. | I want to go to Ukraine. // «Поїхати в Україну» — motion verb + accusative.
= Мені дуже хочеться до Японії. | I really want to go to Japan.
? has=україн: Ура! Я буду твоїм гідом! | Hooray! I'll be your guide!
? else: Чудовий вибір! | Great choice!
* побувати = to visit, to have been
> [B1] Розкажи про найцікавішу поїздку. | Tell me about your most interesting trip.
= Одного разу я їзди{в|ла} в гори. Було холодно, але дуже гарно. | Once I went to the mountains. It was cold, but very beautiful.
= Ми з друзями їхали машиною через усю країну. | My friends and I drove across the whole country.
? else: Вау! Звучить як пригода. | Wow! Sounds like an adventure.
* одного разу = once, one day

@topic shopping
stems: магазин, =купив, =купила, покупк, шопінг, меблі, меблів, торгов, знижк, =купити
react: О, покупки! | Oh, shopping!
like: Я теж люблю ходити по магазинах. | I love going shopping too.
dislike: А я ненавиджу магазини! Купую все в інтернеті. | I hate shops! I buy everything online.
callback: Ну що, купи{в|ла} те, що хоті{в|ла}? | So, did you buy what you wanted?
> [A1] Що ти купи{в|ла}? | What did you buy?
= Я купи{в|ла} нову куртку. | I bought a new jacket.
= Нічого особливого, продукти. | Nothing special, groceries.
? else: Чудово! Обожнюю нові речі. | Great! I love new things.
* купити = to buy
> [A2] Ти любиш ходити по магазинах? | Do you like going shopping?
= Ні, я швидко втомлююся в магазинах. | No, I get tired quickly in shops.
= Так, особливо коли є знижки. | Yes, especially when there are sales. // «Знижки» — discounts, sales.
? no, dislike: Я теж! Краще онлайн. | Me too! Better online.
? yes, like: Знижки — це святе! | Sales are sacred!
* знижка = discount

@topic love
stems: дівчин, =хлопець, =хлопцем, на побачен, кохан, закохан, стосунк, =дружина, =дружині
react: Ой, як романтично! | Oh, how romantic!
like: Кохання — це прекрасно. | Love is wonderful.
callback: Як там твоя друга половинка? | How's your other half?
> [A2] Як ви познайомилися? | How did you meet?
= Ми познайомилися на роботі. | We met at work.
= Через друзів. | Through friends.
? has=робот: Службовий роман! Як у кіно. | An office romance! Like in a film.
? has=друз: Це найкращий спосіб. | That's the best way.
? has=інтернет/застосун/онлайн: Зараз так багато хто знайомиться. | Lots of people meet that way now.
? else: Як мило! | How sweet!
* познайомитися = to meet (for the first time)
> [B1] Що ви любите робити разом? | What do you love doing together?
= Ми любимо готувати разом і дивитися фільми. | We love cooking together and watching films.
= Гуляти й подорожувати. | Walking and travelling.
? else: Як чудово! | How lovely!

@topic car
stems: машин, =авто, автомобіл, субару, тачк, =їздити, джип, кросовер
react: О, машини! | Oh, cars!
like: Я теж люблю машини. Мрію про гарну машину. | I love cars too. I dream of a good car.
callback: Ну як, багато машин прода{в|ла} цього тижня? | So, did you sell many cars this week?
> [A1] Яка в тебе машина? | What car do you have?
= У мене «Субару». | I have a Subaru.
= У мене стара «Тойота», але вона хороша. | I have an old Toyota, but it's good.
? has=субару: «Субару» — надійна машина! | Subaru is a reliable car!
? else: Гарна машина! | Nice car!
> [A2] Ти любиш водити? | Do you like driving?
= Так, особливо вночі, коли немає заторів. | Yes, especially at night when there's no traffic. // «Затори» — traffic jams, a word every Ukrainian uses daily.
= Не дуже, у місті багато заторів. | Not really, there's a lot of traffic in the city.
? has=затор: Ох, затори — це жах. У Києві теж! | Oh, traffic is awful. In Kyiv too!
? else: Зрозуміло! | I see!
* затор = traffic jam
* водити = to drive

@topic pets
stems: собак, кішк, =кіт, =кота, котик, цуцен, тварин, папуг, хом'як, улюбленц, =улюбленець
react: Ой, обожнюю тварин! | Oh, I love animals!
like: Тварини роблять дім затишним. | Pets make a home cosy.
callback: Як там твій улюбленець? | How's your pet?
> [A1] У тебе є собака чи кішка? | Do you have a dog or a cat?
= Так, у мене є собака. | Yes, I have a dog.
= Ні, але я хочу кішку. | No, but I want a cat.
? yes, has=собак: Собаки — найкращі друзі! | Dogs are the best friends!
? yes, has=кіш/кіт/кот: Обожнюю котів! | I adore cats!
? no: Кішка — це гарна ідея! | A cat is a good idea!
* собака = dog
* кішка = cat

@topic weather
stems: погод, =спекотно, =спека, спеки, холодн, =холод, дощ, =сніг, снігу, сонц, сонячн, =тепло
react: Погода — вічна тема! | Weather — the eternal topic!
like: Я люблю, коли тепло й сонячно. | I love it when it's warm and sunny.
callback: Яка у вас там сьогодні погода? | How's the weather there today?
> [A1] Яка у вас сьогодні погода? | What's the weather like there today?
= Спекотно й сонячно. | Hot and sunny.
= Іде дощ. | It's raining. // «Іде дощ» — literally 'rain is walking'.
? has=спек/сонц/тепл: Щастить! А в нас холодно. | Lucky! It's cold here.
? has=дощ/холод/сніг: Сиди вдома й пий чай! | Stay home and drink tea!
* погода = weather
* дощ = rain
> [A2] Тобі більше подобається літо чи зима? | Do you like summer or winter more?
= Літо! Я не люблю холод. | Summer! I don't like the cold.
= Зима, коли є сніг. | Winter, when there's snow.
? has=літ: Я теж літня людина! | I'm a summer person too!
? has=зим: О, зимова людина! Я теж люблю сніг. | Oh, a winter person! I love snow too.
* літо = summer
* зима = winter
`;
