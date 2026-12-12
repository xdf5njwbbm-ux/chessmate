// All role-play content, parsed once.
import { parseBank, form } from "./parse.ts";
import { PEOPLE } from "./content/people.ts";
import { TOPICS } from "./content/topics.ts";
import { SCENARIOS_A } from "./content/scenariosA.ts";
import { SCENARIOS_B } from "./content/scenariosB.ts";
import { QUICK } from "./content/quick.ts";
import { low, tokens } from "./understand.ts";
import type { Bank } from "./types.ts";

export const BANK: Bank = parseBank(PEOPLE, SCENARIOS_B, TOPICS, SCENARIOS_A, QUICK);

/** Everyday words that may not appear in the content. */
const EXTRA = `
я ти він вона воно ми ви вони мене тебе його її нас вас їх мені тобі йому їй нам вам їм мною тобою ним нею нами вами ними себе собі
мій моя моє мої твій твоя твоє твої наш наша наше наші ваш ваша ваше ваші свій своя своє свої
так ні не ані і й та а але або що як де коли чому навіщо хто скільки який яка яке які чий куди звідки теж також ще вже дуже
це цей ця ці той та ті те тут там зараз потім тепер завжди ніколи іноді часто рідко сьогодні вчора учора завтра уранці вдень увечері вночі
добре погано нормально чудово непогано так собі нічого дякую будь ласка привіт бувай вітаю вибач вибачте пробач пробачте
бути був була було були буду будеш буде будемо будете будуть є немає нема можу можеш може можемо можете можуть хочу хочеш хоче хочемо хочете хочуть
знаю знаєш знає знаємо знаєте знають думаю думаєш думає люблю любиш любить любимо любите люблять іду йду ідеш іде ідемо ідете ідуть
роблю робиш робить робимо робите роблять працюю працюєш працює працюємо працюєте працюють живу живеш живе живемо живете живуть
говорю говориш говорить розмовляю розмовляєш розумію розумієш розуміє граю граєш грає граємо граєте грають дивлюся дивишся дивиться
читаю читаєш читає слухаю слухаєш слухає вчу вчиш вчить вчуся вчишся вчиться сплю спиш спить їм їси їсть їмо п'ю п'єш п'є
ходжу ходиш ходить ходимо їду їдеш їде їдемо бачу бачиш бачить бачимо бачив бачила бачили чую чуєш чує
людина люди друг друзі подруга мама тато брат сестра родина сім'я дім вдома додому робота роботі роботу день дні тиждень місяць рік роки років час раз
шахи шахів партія хід ходи гра гру ігри дошка фігура фігури пішак кінь слон тура ферзь король шах мат нічия білі чорні
машина машини машину місто країна америка україна київ флорида українська українською англійська мова слово слова
великий маленький хороший гарний поганий новий старий молодий красивий цікавий важкий легкий важливий головний останній перший
один одна два дві три чотири п'ять шість сім вісім дев'ять десять двадцять тридцять сто тисяча багато мало трохи кілька всі все усі усе кожен
можна треба потрібно не можна звичайно мабуть може бути правда точно взагалі просто тільки навіть ну ось гаразд давай давайте
`;

/** Every word form in the content (both genders) plus everyday words — for spelling and translit. */
export const LEX: Set<string> = (() => {
  const set = new Set<string>();
  const addText = (s: string) => {
    for (const g of ["m", "f"] as const) for (const sp of ["m", "f"] as const) for (const w of tokens(form(s, g, sp))) if (/^[а-яєіїґ'-]+$/.test(w)) set.add(w);
  };
  const beats = [...BANK.scenarios.flatMap((s) => s.beats), ...Object.values(BANK.topics).flatMap((t) => t.beats), ...BANK.openers, ...BANK.quick];
  for (const b of beats) {
    addText(b.ai.ru);
    if (b.easy) addText(b.easy.ru);
    if (b.native) addText(b.native.ru);
    b.models.forEach((m) => addText(m.ru));
    b.reactions.forEach((r) => addText(r.say.ru));
    b.words.forEach((w) => addText(w.ru));
  }
  for (const c of Object.values(BANK.chars)) Object.values(c.answers).forEach((a) => addText(a.ru));
  for (const t of Object.values(BANK.topics)) [...t.react, t.like, t.dislike, t.callback].forEach((x) => x && addText(x.ru));
  for (const w of EXTRA.split(/\s+/)) if (w) set.add(low(w));
  return set;
})();
