// 28 more everyday sentences for the course, numbered on from the 32 expressions:
// making plans, phone calls, travel, relationships, asking for help and explaining problems.
// Same shape and pattern language as lib/expressions/data.ts.

import type { Sentence } from "../expressions/data.ts";

export const MORE: Sentence[] = [
  // ------------------------------------------------------------ making plans
  {
    n: 33, reg: "ty", uk: "Що ти робиш у суботу?", en: "What are you doing on Saturday?",
    vocab: [["робити", "to do"], ["субота", "Saturday"]],
    words: [["що", "what", "the question word comes first"], ["ти", "you", "nominative, the subject"], ["робиш", "are doing", "present, «ти» form of «робити»; the present can mean a plan, as in English"], ["у", "on (a day)", "«у/в» + accusative for days of the week"], ["суботу", "Saturday", "accusative of «субота» (-а → -у)"]],
    accept: [
      { p: "{що ти |що }{робиш|робитимеш|будеш робити} у суботу", reg: "ty" },
      { p: "які у тебе плани на суботу", reg: "ty", note: "Literally “what plans do you have for Saturday?”. Also natural." },
      { p: "{що ви |що }{робите|робитимете|будете робити} у суботу", reg: "vy" },
    ],
    blanks: [{ w: "робиш", no: ["робити", "робить"], why: "The subject is «ти», so the verb ends in -иш: «ти робиш»." }, { w: "суботу", no: ["субота", "суботі"], why: "“On Saturday” is «у» + accusative: «у суботу»." }],
  },
  {
    n: 34, reg: "ty", uk: "Давай зустрінемося о шостій.", en: "Let's meet at six.",
    vocab: [["давай", "let's"], ["зустрітися", "to meet up"], ["о шостій", "at six o'clock"]],
    words: [["давай", "let's", "said to one friend; «давайте» to a group or politely"], ["зустрінемося", "we'll meet", "future, «ми» form of the perfective «зустрітися»"], ["о", "at (a time)", "«о» + locative for clock times"], ["шостій", "six (the sixth hour)", "locative of «шоста»: clock times use “first, second, third…”"]],
    accept: [
      { p: "давай {зустрінемося|побачимося|зустріньмося} о шостій{ годині|}", reg: "ty" },
      { p: "зустріньмося о шостій{ годині|}", reg: "any", note: "A true “let's” form. Very good Ukrainian." },
      { p: "давайте {зустрінемося|побачимося|зустріньмося} о шостій{ годині|}", reg: "vy" },
    ],
    blanks: [{ w: "зустрінемося", no: ["зустрітися", "зустрілися"], why: "After «давай» use the “we” future: «зустрінемося». «Зустрілися» is past." }, { w: "шостій", no: ["шість", "шоста"], why: "Clock times take «о» + locative of “sixth”: «о шостій», not «шість»." }],
  },
  {
    n: 35, reg: "any", uk: "Мені підходить будь-який час.", en: "Any time works for me.",
    vocab: [["підходити (+ dative)", "to suit, to work for"], ["будь-який", "any"], ["час", "time"]],
    words: [["мені", "to me", "dative of «я»: it suits *me*"], ["підходить", "suits, works", "present, 3rd person singular of «підходити»; it agrees with «час»"], ["будь-який", "any", "masculine nominative, matching «час»; always with a hyphen"], ["час", "time", "nominative, the subject"]],
    accept: [
      { p: "мені {підходить|підійде} будь-який час", reg: "any" },
      { p: "мені зручно у будь-який час", reg: "any", note: "Literally “it's convenient for me at any time”." },
    ],
    blanks: [{ w: "мені", no: ["мене", "я"], why: "Something suits *to* you in Ukrainian: the dative «мені»." }, { w: "підходить", no: ["підходжу", "підходити"], why: "The subject is «час» (it), so the verb is «підходить»." }],
  },
  {
    n: 36, reg: "any", uk: "На жаль, я не зможу прийти.", en: "Unfortunately, I won't be able to come.",
    vocab: [["на жаль", "unfortunately"], ["змогти", "to be able to (perfective)"], ["прийти", "to come (on foot)"]],
    words: [["на", "un- (1st half)", "«на жаль» is a fixed phrase, two words"], ["жаль", "fortunately (2nd half)", "«на жаль» is a fixed phrase, followed by a comma"], ["я", "I", "nominative, the subject"], ["не", "not", "right before the verb"], ["зможу", "will be able", "future, 1st person of the perfective «змогти»"], ["прийти", "to come", "infinitive after «зможу»"]],
    accept: [
      { p: "на жаль {я |}не зможу {прийти|приїхати}", reg: "any" },
      { p: "на жаль у мене не вийде {прийти|приїхати}", reg: "any", note: "Literally “it won't work out for me to come”. Very common." },
    ],
    blanks: [{ w: "зможу", no: ["зміг", "змогти"], why: "“I won't be able” is the future: «не зможу». «Зміг» is past." }, { w: "прийти", no: ["прийду", "прийшов"], why: "After «зможу» the next verb is an infinitive." }],
  },
  {
    n: 37, reg: "any", uk: "Може, перенесемо на завтра?", en: "Maybe we could move it to tomorrow?",
    vocab: [["може", "maybe"], ["перенести на (+ accusative)", "to move, to reschedule to"], ["завтра", "tomorrow"]],
    words: [["може", "maybe", "softens the suggestion; followed by a comma"], ["перенесемо", "we'll move", "future, «ми» form of the perfective «перенести»"], ["на", "to (a new time)", "«перенести на» + the new day or time"], ["завтра", "tomorrow", "adverb, never changes"]],
    accept: [
      { p: "{може|можливо} {перенесемо|перенесімо} {це |зустріч |}на завтра", reg: "any" },
      { p: "{може |}{давай|давайте} перенесемо {це |зустріч |}на завтра", reg: "any" },
      { p: "{може |}{ми |}{можемо|могли би} перенести {це |зустріч |}на завтра", reg: "any" },
    ],
    blanks: [{ w: "перенесемо", no: ["перенести", "переніс"], why: "You're suggesting it for both of you, so use the “we” form: «перенесемо»." }, { w: "на", no: ["у", "до"], why: "You move something «на» a new time: «на завтра», «на суботу»." }],
  },
  // ------------------------------------------------------------ on the phone
  {
    n: 38, reg: "any", uk: "Алло, з ким я розмовляю?", en: "Hello, who am I speaking with?",
    vocab: [["алло", "hello (on the phone)"], ["розмовляти з (+ instrumental)", "to talk with"], ["хто", "who"]],
    words: [["алло", "hello", "only for phone calls"], ["з", "with", "«з» + instrumental"], ["ким", "whom", "instrumental of «хто» after «з»"], ["я", "I", "nominative, the subject"], ["розмовляю", "am speaking", "present, 1st person of «розмовляти»"]],
    accept: [{ p: "{алло|добрий день|вітаю} з ким {я |}{розмовляю|говорю}", reg: "any" }],
    blanks: [{ w: "ким", no: ["кого", "хто"], why: "«З» (with) takes the instrumental: «хто» → «з ким»." }, { w: "розмовляю", no: ["розмовляти", "розмовляє"], why: "With «я» the verb ends in -ю: «я розмовляю»." }],
  },
  {
    n: 39, reg: "ty", uk: "Я передзвоню тобі пізніше.", en: "I'll call you back later.",
    vocab: [["передзвонити (+ dative)", "to call back"], ["пізніше", "later"]],
    words: [["я", "I", "nominative, the subject"], ["передзвоню", "will call back", "future, 1st person of the perfective «передзвонити»"], ["тобі", "you", "dative of «ти»: you call *to* someone"], ["пізніше", "later", "adverb, never changes"]],
    accept: [
      { p: "{я |}{передзвоню|перетелефоную|зателефоную|подзвоню} тобі {пізніше|згодом}", reg: "ty" },
      { p: "пізніше {я |}{тобі {передзвоню|зателефоную|подзвоню}|{передзвоню|зателефоную|подзвоню} тобі}", reg: "ty" },
      { p: "{я |}{передзвоню|перетелефоную|зателефоную|подзвоню} вам {пізніше|згодом}", reg: "vy" },
    ],
    blanks: [{ w: "передзвоню", no: ["передзвонити", "передзвонив"], why: "“I'll call back” is the future: «передзвоню»." }, { w: "тобі", no: ["тебе", "ти"], why: "You call *to* someone in Ukrainian: the dative «тобі»." }],
  },
  {
    n: 40, reg: "ty", uk: "Тебе погано чути, повтори, будь ласка.", en: "I can't hear you well, please repeat that.",
    vocab: [["чути", "to hear"], ["погано", "badly"], ["повторити", "to repeat"]],
    words: [["тебе", "you", "accusative of «ти»: the person who's heard"], ["погано", "badly", "adverb: *how* you're heard"], ["чути", "to hear", "infinitive with no subject: “one can hear you badly”"], ["повтори", "repeat!", "«ти» command of the perfective «повторити»"], ["будь", "please (1st half)", "«будь ласка» is always two words"], ["ласка", "please (2nd half)", "«будь ласка» is set off by commas"]],
    accept: [
      { p: "{тебе погано чути|погано тебе чути|я погано тебе чую|я тебе погано чую} {повтори {це |}будь ласка|будь ласка повтори{ це|}|скажи ще раз будь ласка|будь ласка скажи ще раз}", reg: "ty" },
      { p: "{вас погано чути|погано вас чути|я погано вас чую|я вас погано чую} {повторіть {це |}будь ласка|будь ласка повторіть{ це|}|скажіть ще раз будь ласка|будь ласка скажіть ще раз}", reg: "vy" },
    ],
    blanks: [{ w: "тебе", no: ["тобі", "ти"], why: "You hear *whom?* The accusative «тебе»." }, { w: "повтори", no: ["повторити", "повторюєш"], why: "It's a request, so use the command form «повтори»." }],
  },
  {
    n: 41, reg: "ty", uk: "Тобі зручно зараз говорити?", en: "Is this a good time for you to talk?",
    vocab: [["зручно", "convenient"], ["зараз", "now"], ["говорити", "to talk"]],
    words: [["тобі", "for you", "dative of «ти»: convenient *for* someone"], ["зручно", "convenient", "the unchanging -о form"], ["зараз", "now", "adverb"], ["говорити", "to talk", "imperfective infinitive"]],
    accept: [
      { p: "{чи |}тобі {зараз зручно|зручно зараз|зручно} {говорити|розмовляти}{ зараз|}", reg: "ty" },
      { p: "{чи |}зручно тобі зараз {говорити|розмовляти}", reg: "ty" },
      { p: "{чи |}{ти |}можеш зараз {говорити|розмовляти}", reg: "ty", note: "Literally “can you talk now?”. A little more direct." },
      { p: "{чи |}вам {зараз зручно|зручно зараз|зручно} {говорити|розмовляти}{ зараз|}", reg: "vy" },
      { p: "{чи |}{ви |}можете зараз {говорити|розмовляти}", reg: "vy" },
    ],
    blanks: [{ w: "зручно", no: ["зручний", "зручна"], why: "With «тобі», use the unchanging -о form: «тобі зручно»." }, { w: "тобі", no: ["тебе", "ти"], why: "Convenient *for* someone is the dative: «тобі зручно»." }],
  },
  {
    n: 42, reg: "any", uk: "Можна залишити повідомлення?", en: "Can I leave a message?",
    vocab: [["можна", "may I, is it allowed"], ["залишити", "to leave (something)"], ["повідомлення", "message"]],
    words: [["можна", "may I", "impersonal: “is it possible”; no «я» needed"], ["залишити", "to leave", "perfective infinitive after «можна»"], ["повідомлення", "message", "accusative; neuter, same as the nominative"]],
    accept: [
      { p: "{чи |}можна {мені |}залишити повідомлення", reg: "any" },
      { p: "{чи |}{можу я|я можу|можу} залишити повідомлення", reg: "any" },
    ],
    blanks: [{ w: "залишити", no: ["залишу", "залишив"], why: "After «можна» you always need an infinitive." }, { w: "можна", no: ["може", "можливий"], why: "To ask permission, start with «можна» + infinitive." }],
  },
  // ------------------------------------------------------------ travel
  {
    n: 43, reg: "any", uk: "Скільки коштує квиток до Львова?", en: "How much is a ticket to Lviv?",
    vocab: [["скільки", "how much"], ["коштувати", "to cost"], ["квиток", "ticket"], ["до (+ genitive)", "to (a place)"]],
    words: [["скільки", "how much", "the question word comes first"], ["коштує", "costs", "present, 3rd person singular of «коштувати»"], ["квиток", "ticket", "nominative, the subject"], ["до", "to", "takes the genitive"], ["львова", "Lviv", "genitive of «Львів» after «до»; і changes to о"]],
    accept: [
      { p: "скільки {коштує|коштуватиме|буде коштувати} квиток до львова", reg: "any" },
      { p: "яка ціна квитка до львова", reg: "any", note: "Literally “what's the price of a ticket”. A bit more formal." },
    ],
    blanks: [{ w: "коштує", no: ["коштують", "коштувати"], why: "One ticket, so the singular: «квиток коштує»." }, { w: "Львова", no: ["Львів", "Львові"], why: "«До» takes the genitive: «Львів» → «до Львова»." }],
  },
  {
    n: 44, reg: "vy", uk: "Підкажіть, будь ласка, як дістатися до вокзалу.", en: "Could you tell me how to get to the station, please?",
    vocab: [["підказати", "to tell, to point out"], ["дістатися до (+ genitive)", "to get to"], ["вокзал", "main station"]],
    words: [["підкажіть", "tell (me)", "«ви» command of «підказати»: the polite way to ask a stranger"], ["будь", "please (1st half)", "«будь ласка» is always two words"], ["ласка", "please (2nd half)", "«будь ласка» is set off by commas"], ["як", "how", "starts the indirect question"], ["дістатися", "to get to", "perfective infinitive"], ["до", "to", "takes the genitive"], ["вокзалу", "station", "genitive of «вокзал» after «до»"]],
    accept: [
      { p: "{підкажіть|скажіть} {мені |}будь ласка як {дістатися|пройти|доїхати|дійти|потрапити} до {вокзалу|станції}", reg: "vy" },
      { p: "будь ласка {підкажіть|скажіть} {мені |}як {дістатися|пройти|доїхати|дійти|потрапити} до {вокзалу|станції}", reg: "vy" },
      { p: "{підкажи|скажи} {мені |}будь ласка як {дістатися|пройти|доїхати|дійти|потрапити} до {вокзалу|станції}", reg: "ty" },
    ],
    blanks: [{ w: "дістатися", no: ["дістануся", "дістався"], why: "«Як» + infinitive means “how to”: «як дістатися»." }, { w: "вокзалу", no: ["вокзал", "вокзалі"], why: "«До» takes the genitive: «до вокзалу»." }],
  },
  {
    n: 45, reg: "any", uk: "У нас заброньований номер на двох.", en: "We have a room booked for two.",
    vocab: [["забронювати", "to book"], ["номер", "hotel room; number"], ["на двох", "for two (people)"]],
    words: [["у", "at", "«у нас» = we have"], ["нас", "us", "genitive of «ми» after «у»"], ["заброньований", "booked", "masculine nominative, matching «номер»"], ["номер", "(hotel) room", "nominative; a room in a house is «кімната»"], ["на", "for", "«на» + accusative for how many people"], ["двох", "two", "the form of «два» for people"]],
    accept: [
      { p: "у нас {заброньований|заброньовано} номер на двох", reg: "any" },
      { p: "ми {забронювали|бронювали} номер на двох", reg: "any", note: "Literally “we've booked a room for two”. Just as good." },
    ],
    blanks: [{ w: "заброньований", no: ["забронювати", "заброньована"], why: "«Номер» is masculine, so it's «заброньований»." }, { w: "двох", no: ["два", "двом"], why: "For a number of people, say «на двох», «на трьох»." }],
  },
  {
    n: 46, reg: "any", uk: "Я загубив свій паспорт.", ukF: "Я загубила свій паспорт.", en: "I lost my passport.",
    vocab: [["загубити", "to lose (a thing)"], ["свій", "one's own"], ["паспорт", "passport"]],
    words: [["я", "I", "nominative, the subject"], ["загубив/загубила", "lost", "perfective past: «загубив» (man), «загубила» (woman)"], ["свій", "my (own)", "used because the owner is the subject; masculine accusative"], ["паспорт", "passport", "accusative, same as the nominative for things"]],
    accept: [{ p: "{я |}{загубив|загубила|втратив|втратила} {свій |мій |}паспорт", reg: "any" }],
    blanks: [{ w: "загубив", wF: "загубила", no: ["загубити", "загубило"], why: "Past tense matches the speaker: «загубив» (man), «загубила» (woman)." }, { w: "свій", no: ["своя", "своєму"], why: "«Паспорт» is masculine and the object: «свій паспорт»." }],
  },
  {
    n: 47, reg: "any", uk: "Де тут можна добре поїсти?", en: "Where can you get a good meal around here?",
    vocab: [["тут", "here, around here"], ["можна", "one can"], ["поїсти", "to eat, to have a meal"]],
    words: [["де", "where", "the question word comes first"], ["тут", "here", "adverb"], ["можна", "one can", "impersonal: no “you” needed"], ["добре", "well", "adverb: *how* to eat"], ["поїсти", "to eat", "perfective infinitive: have a meal"]],
    accept: [{ p: "де {тут можна|можна тут|поблизу можна} {добре|смачно} поїсти", reg: "any" }, { p: "де можна {добре|смачно} поїсти {тут|поблизу}", reg: "any" }],
    blanks: [{ w: "поїсти", no: ["поїсть", "поїв"], why: "After «можна» you need an infinitive." }, { w: "можна", no: ["може", "можливий"], why: "“Where can one…” is «де можна» + infinitive." }],
  },
  // ------------------------------------------------------------ relationships
  {
    n: 48, reg: "ty", uk: "Я дуже сумую за тобою.", en: "I miss you very much.",
    vocab: [["сумувати за (+ instrumental)", "to miss (someone)"], ["дуже", "very, very much"]],
    words: [["я", "I", "nominative, the subject"], ["дуже", "very much", "goes before the verb it strengthens"], ["сумую", "miss", "present, 1st person of «сумувати» (-увати → -ую)"], ["за", "for", "«сумувати за» + instrumental"], ["тобою", "you", "instrumental of «ти» after «за»"]],
    accept: [
      { p: "{я |}дуже {{сумую|скучаю} за тобою|за тобою {сумую|скучаю}}", reg: "ty" },
      { p: "{я |}{{сумую|скучаю} за тобою|за тобою {сумую|скучаю}} дуже", reg: "ty" },
      { p: "{я |}дуже {{сумую|скучаю} за вами|за вами {сумую|скучаю}}", reg: "vy" },
    ],
    blanks: [{ w: "тобою", no: ["тебе", "тобі"], why: "«Сумувати за» takes the instrumental: «за тобою»." }, { w: "сумую", no: ["сумує", "сумувати"], why: "With «я» the verb ends in -ую: «я сумую»." }],
  },
  {
    n: 49, reg: "ty", uk: "Я так радий тебе бачити.", ukF: "Я так рада тебе бачити.", en: "I'm so glad to see you.",
    vocab: [["радий / рада", "glad"], ["бачити", "to see"], ["так", "so; yes"]],
    words: [["я", "I", "nominative, the subject"], ["так", "so", "strengthens «радий»"], ["радий/рада", "glad", "matches the speaker: «радий» (man), «рада» (woman)"], ["тебе", "you", "accusative of «ти»: the person you see"], ["бачити", "to see", "imperfective infinitive after «радий»"]],
    accept: [
      { p: "{я |}{так|дуже} {радий|рада} {тебе бачити|бачити тебе}", reg: "ty" },
      { p: "{я |}{так|дуже} {радий|рада} {вас бачити|бачити вас}", reg: "vy" },
    ],
    blanks: [{ w: "тебе", no: ["тобі", "ти"], why: "You see *whom?* The accusative «тебе»." }, { w: "бачити", no: ["бачу", "бачив"], why: "Glad *to see*: an infinitive follows «радий»." }],
  },
  {
    n: 50, reg: "ty", uk: "Вибач, я помилився.", ukF: "Вибач, я помилилася.", en: "I'm sorry, I was wrong.",
    vocab: [["вибачити", "to forgive"], ["помилитися", "to be wrong, to make a mistake"]],
    words: [["вибач", "sorry", "«ти» command of «вибачити»: “forgive (me)”"], ["я", "I", "nominative, the subject"], ["помилився/помилилася", "was wrong", "perfective past: «помилився» (man), «помилилася» (woman)"]],
    accept: [
      { p: "{вибач|пробач} {мені |}я {помилився|помилилася|помилявся|помилялася|був неправий|була неправа|не мав рації|не мала рації}", reg: "ty" },
      { p: "{вибачте|пробачте} {мені |}я {помилився|помилилася|помилявся|помилялася|був неправий|була неправа|не мав рації|не мала рації}", reg: "vy" },
    ],
    blanks: [{ w: "вибач", no: ["вибачити", "вибачаєш"], why: "Asking for forgiveness uses the command form: «вибач» (ти), «вибачте» (ви)." }, { w: "помилився", wF: "помилилася", no: ["помилитися", "помилюся"], why: "Past tense matches the speaker: «помилився» (man), «помилилася» (woman)." }],
  },
  {
    n: 51, reg: "ty", uk: "Ти завжди можеш мені довіряти.", en: "You can always trust me.",
    vocab: [["довіряти (+ dative)", "to trust"], ["завжди", "always"]],
    words: [["ти", "you", "nominative, the subject"], ["завжди", "always", "adverb"], ["можеш", "can", "present, «ти» form of «могти»"], ["мені", "me", "dative of «я»: «довіряти» takes the dative"], ["довіряти", "to trust", "imperfective infinitive after «можеш»"]],
    accept: [
      { p: "{ти |}{завжди можеш|можеш завжди} {мені довіряти|довіряти мені}", reg: "ty" },
      { p: "{ви |}{завжди можете|можете завжди} {мені довіряти|довіряти мені}", reg: "vy" },
    ],
    blanks: [{ w: "мені", no: ["мене", "я"], why: "«Довіряти» takes the dative: «довіряти мені»." }, { w: "довіряти", no: ["довіряєш", "довіряю"], why: "After «можеш» the next verb is an infinitive." }],
  },
  {
    n: 52, reg: "ty", uk: "Дякую, що ти поруч.", en: "Thank you for being there for me.",
    vocab: [["поруч", "nearby, by one's side"], ["дякую, що…", "thank you for (doing)…"]],
    words: [["дякую", "thank you", "present, 1st person of «дякувати»"], ["що", "that", "«дякую, що…» + a full clause, where English uses “for …ing”"], ["ти", "you", "nominative, the subject"], ["поруч", "by my side", "adverb; no verb “are” needed"]],
    accept: [{ p: "дякую {тобі |}що ти {поруч|поряд|зі мною}", reg: "ty" }, { p: "дякую {вам |}що ви {поруч|поряд|зі мною}", reg: "vy" }],
    blanks: [{ w: "що", no: ["щоб", "якщо"], why: "“Thank you *that* you're here”: «дякую, що…»." }, { w: "ти", no: ["тебе", "тобі"], why: "It's the subject of the second part, so nominative: «ти»." }],
  },
  // ------------------------------------------------------------ asking for help
  {
    n: 53, reg: "ty", uk: "Ти можеш мені допомогти?", en: "Can you help me?",
    vocab: [["могти", "can, to be able"], ["допомогти (+ dative)", "to help (someone)"]],
    words: [["ти", "you", "nominative, the subject"], ["можеш", "can", "present, «ти» form of «могти»"], ["мені", "me", "dative of «я»: «допомогти» takes the dative"], ["допомогти", "to help", "perfective infinitive: help and get it done"]],
    accept: [
      { p: "{чи |}{ти |}можеш {мені допомогти|допомогти мені}", reg: "ty" },
      { p: "{чи |}не {міг|могла} би ти {мені допомогти|допомогти мені}", reg: "ty", note: "“Could you…?” Softer and very polite." },
      { p: "{чи |}{ви |}можете {мені допомогти|допомогти мені}", reg: "vy" },
      { p: "{чи |}не могли би ви {мені допомогти|допомогти мені}", reg: "vy", note: "“Could you…?” The most polite version." },
    ],
    blanks: [{ w: "мені", no: ["мене", "я"], why: "«Допомогти» takes the dative: «допомогти мені»." }, { w: "допомогти", no: ["допоможеш", "допоможи"], why: "After «можеш» the next verb is an infinitive." }],
  },
  // ------------------------------------------------------------ explaining problems
  {
    n: 54, reg: "any", uk: "У мене виникла проблема.", en: "I've run into a problem.",
    vocab: [["виникнути", "to come up, to arise"], ["проблема", "problem"], ["у мене", "I have"]],
    words: [["у", "at", "«у мене» = I have"], ["мене", "me", "genitive of «я» after «у»"], ["виникла", "came up", "perfective past, feminine: it agrees with «проблема»"], ["проблема", "problem", "nominative, the subject"]],
    accept: [{ p: "у мене {виникла|з'явилася|сталася} {одна |}проблема", reg: "any" }, { p: "у мене є {одна |}проблема", reg: "any", note: "Simply “I have a problem”. «Виникла» adds that it has just come up." }],
    blanks: [{ w: "мене", no: ["мені", "я"], why: "«У» takes the genitive: «у мене»." }, { w: "виникла", no: ["виник", "виникло"], why: "The past agrees with «проблема», which is feminine: «виникла»." }],
  },
  {
    n: 55, reg: "any", uk: "Щось пішло не так.", en: "Something went wrong.",
    vocab: [["піти", "to go"], ["не так", "wrong, not right"]],
    words: [["щось", "something", "nominative, the subject; neuter"], ["пішло", "went", "past, neuter of «піти», matching «щось»"], ["не", "not", "part of «не так»"], ["так", "right, so", "«не так» = not the way it should be"]],
    accept: [{ p: "щось пішло не {так|за планом}", reg: "any" }],
    blanks: [{ w: "пішло", no: ["пішов", "пішла"], why: "«Щось» counts as neuter, so the past is «пішло»." }, { w: "так", no: ["такий", "така"], why: "It says *how* it went, so use the adverb: «не так»." }],
  },
  {
    n: 56, reg: "any", uk: "Я не розумію, в чому проблема.", en: "I don't understand what the problem is.",
    vocab: [["розуміти", "to understand"], ["в чому", "in what"], ["проблема", "problem"]],
    words: [["я", "I", "nominative, the subject"], ["не", "not", "right before the verb"], ["розумію", "understand", "present, 1st person of «розуміти»"], ["в", "in", "«в» + locative"], ["чому", "what", "locative of «що» after «в»: “in what is the problem”"], ["проблема", "problem", "nominative; no verb “is” needed"]],
    accept: [{ p: "{я |}не розумію в чому {полягає |}проблема", reg: "any" }, { p: "{я |}не розумію яка проблема", reg: "any" }],
    blanks: [{ w: "розумію", no: ["розуміє", "розуміти"], why: "With «я» the verb ends in -ю: «я розумію»." }, { w: "чому", no: ["що", "чого"], why: "«В» takes the locative here: «що» → «в чому»." }],
  },
  {
    n: 57, reg: "any", uk: "Мій телефон не працює від учора.", en: "My phone hasn't been working since yesterday.",
    vocab: [["працювати", "to work (also of machines)"], ["від учора", "since yesterday"]],
    words: [["мій", "my", "masculine nominative, matching «телефон»"], ["телефон", "phone", "nominative, the subject"], ["не", "not", "right before the verb"], ["працює", "works", "present, 3rd person singular: it's still true now, so Ukrainian uses the present"], ["від", "since, from", "marks the starting point"], ["учора", "yesterday", "adverb; «вчора» is the same word"]],
    accept: [{ p: "{мій |}телефон не працює {від учора|з учора|з учорашнього дня|від учорашнього дня}", reg: "any" }, { p: "{від учора|з учора} {мій |}телефон не працює", reg: "any" }],
    blanks: [{ w: "працює", no: ["працювати", "працюють"], why: "One phone, still not working now: the present singular «працює»." }, { w: "від", no: ["на", "до"], why: "“Since” a point in time is «від»." }],
  },
  {
    n: 58, reg: "any", uk: "Це можна якось виправити?", en: "Can this be fixed somehow?",
    vocab: [["виправити", "to fix, to correct"], ["якось", "somehow"], ["можна", "one can"]],
    words: [["це", "this", "accusative, the thing to fix"], ["можна", "is it possible", "impersonal: “can one”"], ["якось", "somehow", "adverb"], ["виправити", "to fix", "perfective infinitive after «можна»"]],
    accept: [{ p: "{чи |}{це можна|можна це} якось {виправити|полагодити|відремонтувати}", reg: "any" }, { p: "{чи |}{це можна|можна це} {виправити|полагодити|відремонтувати} якось", reg: "any" }],
    blanks: [{ w: "виправити", no: ["виправлю", "виправив"], why: "After «можна» you need an infinitive." }, { w: "можна", no: ["може", "можеш"], why: "“Can this be…” is the impersonal «можна» + infinitive." }],
  },
  // ------------------------------------------------------------ weighing things up
  {
    n: 59, reg: "any", uk: "З одного боку, це дорого, а з іншого — зручно.", en: "On the one hand it's expensive, but on the other it's convenient.",
    vocab: [["з одного боку", "on the one hand"], ["з іншого (боку)", "on the other hand"], ["дорого", "expensive"], ["зручно", "convenient"]],
    words: [["з", "from", "«з» + genitive: from one side"], ["одного", "one", "genitive masculine, matching «боку»"], ["боку", "side", "genitive of «бік» after «з»; і changes to о"], ["це", "it", "the subject; no verb “is” needed"], ["дорого", "expensive", "the unchanging -о form"], ["а", "but, while", "contrasts two sides; softer than «але»"], ["з", "from", "«з» + genitive again"], ["іншого", "the other", "genitive masculine; «боку» is understood"], ["зручно", "convenient", "the unchanging -о form"]],
    accept: [{ p: "з одного боку {це |}дорого {а|але} з іншого{ боку|} {це |}зручно", reg: "any" }],
    blanks: [{ w: "боку", no: ["бік", "боком"], why: "«З» (from) takes the genitive: «бік» → «з одного боку»." }, { w: "іншого", no: ["інший", "іншому"], why: "It matches the hidden «боку»: genitive «з іншого»." }],
  },
  {
    n: 60, reg: "any", uk: "Усе залежить від обставин.", en: "It all depends on the circumstances.",
    vocab: [["залежати від (+ genitive)", "to depend on"], ["обставини", "circumstances"]],
    words: [["усе", "everything", "nominative, the subject; «все» is the same word"], ["залежить", "depends", "present, 3rd person singular of «залежати»"], ["від", "on (from)", "«залежати» always takes «від» + genitive"], ["обставин", "circumstances", "genitive plural of «обставина» after «від»"]],
    accept: [{ p: "{все|це} залежить від {обставин|ситуації}", reg: "any" }, { p: "все від обставин залежить", reg: "any" }],
    blanks: [{ w: "обставин", no: ["обставини", "обставинам"], why: "«Від» takes the genitive plural: «обставин»." }, { w: "від", no: ["на", "до"], why: "English depends *on*; Ukrainian depends «від» (from)." }],
  },
];
