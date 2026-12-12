// Conversation starters (free conversation) and quick-fire questions (Quick Responses),
// by level. Partners speak in ти.

export const QUICK = String.raw`
@openers A1
> Що ти любиш робити? | What do you like to do?
= Я люблю грати в шахи. | I love playing chess.
= Я люблю спорт і музику. | I love sport and music.
? else: Класно! | Cool!
> Де ти живеш? | Where do you live?
= Я живу у Флориді. | I live in Florida. // «У Флориді» — before в/ф Ukrainian uses «у», not «в».
= Я живу в Джексонвіллі. | I live in Jacksonville.
? has=флорид/джексонвіл/америк: У Флориді завжди тепло, так? Заздрю! | It's always warm in Florida, right? I'm jealous!
? else: Чудово! | Great!
* жити = to live
> Ти любиш каву? | Do you like coffee?
= Так, дуже! П'ю щоранку. | Yes, a lot! I drink it every morning.
= Ні, я більше люблю чай. | No, I prefer tea.
? yes: Я теж! | Me too!
? no: Чай — це теж добре. | Tea is good too.
> Який твій улюблений колір? | What's your favourite colour?
= Синій. | Blue.
= Мені подобається чорний. | I like black.
? else: Гарний колір! | Nice colour!
* улюблений = favourite
> Що ти ї{в|ла} на сніданок? | What did you have for breakfast?
= Яйця й каву. | Eggs and coffee.
= Нічого, я не снідаю. | Nothing, I don't eat breakfast.
? has=нічого/снідаю: Ой, це шкідливо! | Oh, that's bad for you!
? else: Гарний сніданок! | Good breakfast!
* сніданок = breakfast
> Ти рано встаєш? | Do you get up early?
= Так, о шостій ранку. | Yes, at six in the morning.
= Ні, я сова. | No, I'm a night owl. // «Сова» (owl) = night person; «жайворонок» (lark) = morning person.
? has=сова: Я теж сова! | I'm a night owl too!
? yes, number: Ого, рано! | Wow, early!
? else: Зрозуміло. | I see.
* сова = owl (night person)
> Ти граєш у шахи щодня? | Do you play chess every day?
= Так, майже щодня. | Yes, almost every day.
= Ні, тільки на вихідних. | No, only at weekends.
? else: Зрозуміло! | I see!

@openers A2
> Як минули твої вихідні? | How was your weekend?
= Чудово! Я їзди{в|ла} на пляж. | Great! I went to the beach.
= Спокійно. Відпочива{в|ла} вдома. | Quiet. I rested at home.
? good: Супер! | Super!
? else: Іноді спокійні вихідні — найкращі. | Sometimes quiet weekends are the best.
* вихідні = weekend
> Що ти зазвичай робиш уранці? | What do you usually do in the mornings?
= П'ю каву й іду на роботу. | I drink coffee and go to work.
= Ходжу в спортзал перед роботою. | I go to the gym before work.
? else: Гарний початок дня! | A good start to the day!
* уранці = in the morning
> Яке твоє улюблене свято? | What's your favourite holiday?
= Новий рік. | New Year.
= День подяки — багато їжі! | Thanksgiving — lots of food!
? has=нов/різдв: В Україні Новий рік і Різдво — найголовніші свята! | In Ukraine New Year and Christmas are the main holidays!
? else: Чудове свято! | Great holiday!
* свято = holiday
> Що ти роби{в|ла} вчора ввечері? | What did you do last night?
= Диви{вся|лася} фільм. | I watched a film.
= Гра{в|ла} в шахи онлайн. | I played chess online.
? else: Зрозуміло! | I see!
> Яка в тебе була перша робота? | What was your first job?
= Я працюва{в|ла} в ресторані. | I worked in a restaurant.
= Я продава{в|ла} одяг у магазині. | I sold clothes in a shop.
? else: Цікаво! Усі з чогось починають. | Interesting! Everyone starts somewhere.
* перший = first
> Де ти бу{в|ла} в останню відпустку? | Where did you go on your last holiday?
= Я бу{в|ла} в Мексиці. | I was in Mexico.
= Давно не бу{в|ла} у відпустці! | I haven't had a holiday in ages!
? has=давно: Тобі час відпочити! | It's time you had a rest!
? else: Чудово! | Great!
* відпустка = holiday, vacation
> Ти вмієш плавати? | Can you swim?
= Так, добре плаваю. | Yes, I swim well.
= Трохи. | A little.
? else: Чудово! Улітку знадобиться. | Great! Handy in summer.
* плавати = to swim
> Ти любиш готувати? | Do you like cooking?
= Так, особливо на грилі. | Yes, especially on the grill.
= Ні, я зазвичай замовляю їжу. | No, I usually order food.
? no, has=замовл: Доставка — найкращий друг! | Delivery is your best friend!
? else: Чудово! | Great!

@openers B1
> Що б ти зміни{в|ла} у своєму місті? | What would you change in your city?
= Я б зроби{в|ла} більше парків. | I'd make more parks.
= Менше заторів, будь ласка! | Less traffic, please!
? has=затор: Це мрія всіх міст. | That's every city's dream.
? else: Гарна ідея. | Good idea.
* змінити = to change
> Що тебе мотивує? | What motivates you?
= Моя родина й мої цілі. | My family and my goals.
= Бажання бути кращ{им|ою}, ніж учора. | The desire to be better than yesterday.
? else: Це сильна мотивація. | That's strong motivation.
* мета = goal
> Чим ти пишаєшся? | What are you proud of?
= Я пишаюся тим, що вчу українську. | I'm proud that I'm learning Ukrainian. // «Пишатися» + instrumental: пишаюся тим, що…
= Своєю роботою. Я багато чого досяг{|ла}. | My work. I've achieved a lot.
? has=українськ: І правильно! | And rightly so!
? else: Це чудово. | That's great.
* пишатися = to be proud of
> Ти віриш у кохання з першого погляду? | Do you believe in love at first sight?
= Так, звичайно! | Yes, of course!
= Ні, кохання треба будувати. | No, love has to be built.
? yes: Романтик! | A romantic!
? no: Мудро. | Wise.
? else: Цікаво. | Interesting.
* з першого погляду = at first sight
> Що краще: жити у великому місті чи в маленькому? | What's better: living in a big city or a small one?
= У великому — там більше можливостей. | In a big one — there are more opportunities.
= У маленькому — там спокійніше. | In a small one — it's calmer.
? has=велик: А я, навпаки, люблю тишу. | I'm the opposite, I like quiet.
? has=маленьк/спокійн: {{Згоден|Згодна}}, великі міста втомлюють. | Agreed, big cities are tiring.
? else: Усе має свої плюси. | Everything has its pluses.
* можливість = opportunity

@openers B2
> Як ти думаєш, технології роблять нас щасливішими? | Do you think technology makes us happier?
= З одного боку, так, але з іншого — ми стали самотнішими. | On the one hand yes, but on the other we've become lonelier. // «З одного боку… з іншого…» — a classic way to weigh both sides.
= Думаю, усе залежить від того, як ними користуватися. | I think it all depends on how you use them.
? else: Глибока думка. | A deep thought.
* з одного боку = on the one hand
> Що для тебе означає успіх? | What does success mean to you?
= Робити те, що любиш, і не думати про гроші. | Doing what you love without thinking about money.
= Успіх — це коли родина щаслива. | Success is when your family is happy.
? else: Гарно сказано. | Beautifully said.
* успіх = success
> Якби ти {міг|могла} поговорити з будь-якою людиною з історії, хто б це був? | If you could talk to anyone from history, who would it be?
= З Шевченком — запита{в|ла} б, як писати вірші. | With Shevchenko — I'd ask how to write poetry.
= З Каспаровим, звичайно! | With Kasparov, of course!
? has=шевченк/франк/українк/сковород: Ого, українська класика! | Wow, Ukrainian classics!
? else: Цікавий вибір! | Interesting choice!
* будь-який = any
> Яка риса характеру тобі найбільше подобається в людях? | Which character trait do you like most in people?
= Чесність. Не люблю, коли брешуть. | Honesty. I don't like it when people lie.
= Почуття гумору. З ним усе легше. | A sense of humour. Everything's easier with it.
? has=гумор: {{Згоден|Згодна}}! Без гумору нікуди. | Agreed! You can't do without humour.
? else: Це дуже важливо. | That's very important.
* риса характеру = character trait
* почуття гумору = sense of humour

@quick A1
> Як тебе звати? | What's your name?
= Мене звати [me]. | My name is [me].
? else: Приємно познайомитися! | Nice to meet you!
> Звідки ти? | Where are you from?
= Я з Америки. | I'm from America.
? else: Зрозуміло! | I see!
> Ти розмовляєш українською? | Do you speak Ukrainian?
= Так, трохи. | Yes, a little.
= Я вчу українську. | I'm learning Ukrainian.
? else: Чудово! | Great!
> Ти втоми{вся|лася}? | Are you tired?
= Так, трохи. | Yes, a little.
= Ні, усе добре. | No, all good.
? else: Зрозуміло! | I see!
> Ти голодн{ий|а}? | Are you hungry?
= Так, дуже! | Yes, very!
= Ні, я вже пої{в|ла}. | No, I've already eaten.
? else: Зрозуміло! | I see!
> Ти любиш собак? | Do you like dogs?
= Так, дуже люблю. | Yes, I love them.
= Більше кішок. | I prefer cats.
? else: Зрозуміло! | I see!
> Ти зараз удома? | Are you at home now?
= Так, я вдома. | Yes, I'm at home.
= Ні, я на роботі. | No, I'm at work.
? else: Ясно! | Got it!
> Яка сьогодні погода? | What's the weather like today?
= Сьогодні тепло й сонячно. | It's warm and sunny today.
= Іде дощ. | It's raining.
? else: Ясно! | Got it!
> Ти добре спа{в|ла}? | Did you sleep well?
= Так, чудово. | Yes, great.
= Не дуже. | Not really.
? else: Зрозуміло. | I see.
> Ти любиш зиму? | Do you like winter?
= Ні, я люблю літо. | No, I love summer.
= Так, я люблю сніг. | Yes, I love snow.
? else: Зрозуміло! | I see!
> Що ти п'єш уранці? | What do you drink in the morning?
= Каву. | Coffee.
= Чай із лимоном. | Tea with lemon.
? else: Ясно! | Got it!
> У тебе є брат чи сестра? | Do you have a brother or sister?
= Так, у мене є брат. | Yes, I have a brother.
= Ні, у мене немає. | No, I don't.
? else: Зрозуміло! | I see!
> Де ти працюєш? | Where do you work?
= Я працюю в автосалоні, продаю машини. | I work at a dealership, I sell cars.
= У магазині. | In a shop.
? else: Ясно! | Got it!
> Ти любиш музику? | Do you like music?
= Так, дуже. | Yes, a lot.
= Звичайно! Особливо рок. | Of course! Especially rock.
? else: Зрозуміло! | I see!
> Скільки тобі років? | How old are you?
= Мені тридцять років. | I'm thirty.
= Мені двадцять п'ять. | I'm twenty-five.
? else: Ясно! | Got it!

@quick A2
> Що ти роби{в|ла} вчора? | What did you do yesterday?
= Працюва{в|ла}, а ввечері відпочива{в|ла}. | I worked, and in the evening I rested.
= Ходи{в|ла} в спортзал. | I went to the gym.
? else: Зрозуміло! | I see!
> Куди ти підеш увечері? | Where will you go this evening?
= Нікуди, буду вдома. | Nowhere, I'll be at home.
= Піду в спортзал. | I'll go to the gym.
? else: Зрозуміло! | I see!
> Що ти робитимеш завтра? | What will you do tomorrow?
= Завтра я працюю. | I'm working tomorrow.
= Буду відпочивати. | I'll rest.
? else: Ясно! | Got it!
> Ти коли-небудь бу{в|ла} в Україні? | Have you ever been to Ukraine?
= Ні, але дуже хочу. | No, but I really want to.
= Ні, ще не бу{в|ла}. | No, not yet.
? else: Обов'язково поїдеш! | You'll definitely go!
* коли-небудь = ever
> Скільки мов ти знаєш? | How many languages do you know?
= Дві: англійську й трохи українську. | Two: English and a bit of Ukrainian.
= Англійську й трохи іспанську. | English and a little Spanish.
? else: Чудово! | Great!
> Як часто ти граєш у шахи? | How often do you play chess?
= Щодня. | Every day.
= Кілька разів на тиждень. | A few times a week.
? else: Добре! | Good!
> О котрій ти зазвичай лягаєш спати? | What time do you usually go to bed?
= Об одинадцятій вечора. | At eleven in the evening.
= Пізно, після півночі. | Late, after midnight.
? else: Зрозуміло! | I see!
* лягати спати = to go to bed
> Що ти купи{в|ла} нещодавно? | What did you buy recently?
= Нові кросівки. | New trainers.
= Нічого особливого. | Nothing special.
? else: Зрозуміло! | I see!
> Ти любиш гуляти? | Do you like going for walks?
= Так, особливо біля моря. | Yes, especially by the sea.
= Не дуже, я більше люблю дім. | Not really, I prefer home.
? else: Зрозуміло! | I see!
> Де ти бу{в|ла} вчора? | Where were you yesterday?
= Я бу{в|ла} на роботі. | I was at work.
= Цілий день бу{в|ла} вдома. | I was at home all day.
? else: Ясно! | Got it!
> Ти вмієш водити машину? | Can you drive a car?
= Так, звичайно. | Yes, of course.
= Так, я воджу щодня. | Yes, I drive every day.
? else: Зрозуміло! | I see!
> Який твій улюблений фільм? | What's your favourite film?
= «Хрещений батько». | "The Godfather".
= Я люблю «Інтерстеллар». | I love Interstellar.
? else: Гарний вибір! | Good choice!
> З ким ти живеш? | Who do you live with?
= З другом. | With a friend.
= {Сам|Сама}. | Alone.
? else: Зрозуміло! | I see!

@quick B1
> Що тебе сьогодні порадувало? | What made you happy today?
= Гарна партія в шахи. | A good game of chess.
= Сонце й хороша кава. | The sun and good coffee.
? else: Це важливо — помічати хороше. | It's important to notice the good things.
> Чого ти боїшся? | What are you afraid of?
= Висоти. | Heights.
= Нічого! Ну, може, павуків. | Nothing! Well, maybe spiders.
? else: Розумію. | I understand.
* боятися = to be afraid of
> Що б ти зроби{в|ла} з мільйоном доларів? | What would you do with a million dollars?
= Купи{в|ла} б будинок для батьків. | I'd buy my parents a house.
= Подорожува{в|ла} б світом. | I'd travel the world.
? else: Гарний план! | Good plan!
> Яка в тебе мрія? | What's your dream?
= Вільно розмовляти українською. | To speak Ukrainian fluently.
= Власний бізнес. | My own business.
? else: Усе вийде! | It'll all work out!
> Що тобі не подобається у твоїй роботі? | What don't you like about your job?
= Довгі зміни. | Long shifts.
= Іноді клієнти бувають грубими. | Sometimes customers are rude.
? else: Розумію. | I understand.
> Хто твій найкращий друг і чому? | Who's your best friend and why?
= Тре — ми завжди підтримуємо одне одного. | Tre — we always support each other.
= Мій брат. Він мене розуміє. | My brother. He understands me.
? else: Чудово, коли є така людина. | It's great to have someone like that.

@quick B2
> Що б ти сказа{в|ла} собі в шістнадцять років? | What would you tell yourself at sixteen?
= Не бійся помилятися. | Don't be afraid to make mistakes.
= Вчи мови раніше! | Learn languages earlier!
? else: Мудра порада. | Wise advice.
> Яке рішення у своєму житті ти вважаєш найважливішим? | Which decision in your life do you consider the most important?
= Переїзд до Флориди. | Moving to Florida.
= Почати вчити українську. | Starting to learn Ukrainian.
? else: Цікаво! | Interesting!
> Що робить людину цікавим співрозмовником? | What makes someone an interesting person to talk to?
= Уміння слухати. | The ability to listen.
= Цікавість і почуття гумору. | Curiosity and a sense of humour.
? else: {{Згоден|Згодна}}. | Agreed.
* співрозмовник = conversation partner
`;
