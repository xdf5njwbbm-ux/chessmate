// Run: npm run test:verbs — checks the 100-verb lesson: data, forms, examples, aspect pairs,
// quiz builders, progress and the sentence checks.
import assert from "node:assert/strict";
import { PERSON_SLOTS, VERBS, formOf, slotLabel, verb } from "./data.ts";
import { ASPECT_PAIRS, ASPECT_RULES, INFINITIVE_CHECK, INFINITIVE_EXAMPLES } from "./aspect.ts";
import {
  GROUPS, PASS_MARK, addResult, applyMark, aspectForm, blanked, buildAspect, buildExam, buildFill, buildMC, buildMatchRounds,
  checkOwn, checkTiles, checkTranslation, clash, distractors, emptySave, explainFill, explainMC, fillOptions, findForm, groupSummary,
  mastery, matches, ownerOf, scopeIds, setRandom, tilesFor,
} from "./logic.ts";

// repeatable shuffles
let seed = 42;
setRandom(() => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646);

// ---------------------------------------------------------------- the list itself

assert.equal(VERBS.length, 100, "100 verbs");
assert.deepEqual(VERBS.map((v) => v.n), Array.from({ length: 100 }, (_, k) => k + 1), "numbered 1–100");
assert.equal(VERBS.filter((v) => v.level === "A2").length, 50, "50 A2 verbs");
assert.equal(VERBS.filter((v) => v.level === "B1").length, 50, "50 B1 verbs");
assert.ok(VERBS.slice(0, 50).every((v) => v.level === "A2") && VERBS.slice(50).every((v) => v.level === "B1"), "A2 is 1–50, B1 is 51–100");

// The list from the lesson brief, in order.
const BRIEF = [
  "брати", "взяти", "вирішувати", "вирішити", "намагатися", "спробувати", "пояснювати", "пояснити", "розмовляти", "поговорити",
  "зустрічатися", "зустрітися", "повертатися", "повернутися", "використовувати", "перевіряти", "перевірити", "готуватися", "підготувати", "відвідувати",
  "відвідати", "пропонувати", "відповідати", "відповісти", "сподіватися", "боятися", "вірити", "пам'ятати", "забувати", "знаходити",
  "вибрати", "вибирати", "збирати", "збиратися", "приносити", "принести", "заплатити", "купувати", "розповідати", "розповісти",
  "продовжувати", "починатися", "закінчуватися", "рухатися", "зустрічати", "будувати", "відкривати", "закривати", "розвиватися", "займатися",
  "вважати", "повідомити", "повідомляти", "нагадати", "належати", "існувати", "вимагати", "дозволити", "забороняти", "досягати",
  "досягнути", "створювати", "створити", "розвивати", "покращувати", "покращити", "впливати", "порівнювати", "порівняти", "уявляти",
  "уявити", "висловлювати", "висловити", "припускати", "доводити", "погоджуватися", "відмовлятися", "заперечувати", "переконувати", "переконати",
  "підтримувати", "допомагати", "уникати", "залежати", "передбачати", "планувати", "організувати", "забезпечувати", "досліджувати", "аналізувати",
  "обговорювати", "пристосовуватися", "впоратися", "переживати", "усвідомлювати", "усвідомити", "дотримуватися", "здійснювати", "сприяти", "відповідати",
];
assert.deepEqual(VERBS.map((v) => v.inf), BRIEF, "the verbs from the brief, in order");
// Same spelling twice: відповідати (to answer, 23) and відповідати (to be responsible for, 100) — told apart by a hint.
const dupes = BRIEF.filter((w, i) => BRIEF.indexOf(w) !== i);
assert.deepEqual(dupes, ["відповідати"]);
assert.ok(verb(23).hint && verb(100).hint && verb(23).hint !== verb(100).hint, "the two відповідати have different hints");

const UKR = /^[а-щьюяєіїґ' -]+$/;
for (const v of VERBS) {
  const id = `#${v.n} ${v.inf}`;
  assert.match(v.inf, /(ти|тися)$/, `${id} infinitive ends in -ти / -тися`);
  assert.equal(v.st.replace(/́/g, ""), v.inf, `${id} stressed form spells the infinitive`);
  assert.equal((v.st.match(/́/g) ?? []).length, 1, `${id} has exactly one stress mark`);
  assert.ok(v.en.startsWith("to "), `${id} English is an infinitive`);
  assert.ok(["impf", "pf", "bi"].includes(v.aspect), `${id} aspect`);
  assert.ok(v.use.length > 40, `${id} has a usage explanation`);
  assert.ok(v.ex.uk.length > 8 && v.ex.en.length > 8, `${id} has an example and its translation`);
  assert.match(v.ex.uk, /[.!?]$/, `${id} example ends with punctuation`);
  assert.match(v.ex.en, /[.!?]$/, `${id} translation ends with punctuation`);
  assert.ok(!v.ex.uk.includes("*"), `${id} example has no leftover markers`);
  assert.ok(v.ex.form, `${id} example marks its verb`);
  assert.ok(v.ex.uk.toLowerCase().includes(v.ex.form.toLowerCase()), `${id} marked form is in the sentence`);
  assert.equal(formOf(v, v.ex.slot), v.ex.form.toLowerCase(), `${id} the marked form «${v.ex.form}» is one of the verb's forms`);
  assert.equal(v.pres.length, 6, `${id} six person forms`);
  for (const f of [...v.pres, ...v.past]) assert.match(f, UKR, `${id} form «${f}» is plain Ukrainian`);
  assert.equal(new Set(v.pres).size, 6, `${id} person forms all differ`);
  if (v.inf.endsWith("ся")) {
    for (const f of [...v.pres, ...v.past]) assert.match(f, /ся$/, `${id} reflexive form «${f}» keeps -ся`);
  } else {
    for (const f of [...v.pres, ...v.past]) assert.doesNotMatch(f, /ся$/, `${id} «${f}» isn't reflexive`);
  }
  // present endings: я -ю/-у/-м(ся), ти -ш/-и, ми -мо, ви -те, вони -ть
  const [s1, s2, s3, p1, p2, p3] = v.pres.map((f) => f.replace(/ся$/, ""));
  assert.match(s1, /(ю|у|м)$/, `${id} я-form «${s1}»`);
  assert.match(s2, /(ш|и)$/, `${id} ти-form «${s2}»`);
  assert.match(s3, /(є|е|ить|іть|ть|ть)$/, `${id} він-form «${s3}»`);
  assert.match(p1, /мо$/, `${id} ми-form «${p1}»`);
  assert.match(p2, /те$/, `${id} ви-form «${p2}»`);
  assert.match(p3, /(ють|уть|ять|ать|дять)$/, `${id} вони-form «${p3}»`);
  assert.match(v.past[0], /(в|вся|іс)$/, `${id} past masculine «${v.past[0]}»`);
  assert.match(v.past[1], /(ла|лася)$/, `${id} past feminine «${v.past[1]}»`);
  assert.match(v.past[2], /(ли|лися)$/, `${id} past plural «${v.past[2]}»`);
  if (v.partnerN) {
    const p = verb(v.partnerN);
    assert.equal(p.sense, v.sense, `${id} partner has the same meaning`);
    assert.notEqual(p.aspect, v.aspect, `${id} partner has the other aspect`);
  }
  assert.ok(slotLabel(v, v.ex.slot), `${id} slot label`);
}
assert.equal(new Set(VERBS.map((v) => v.ex.uk)).size, 100, "every example is different");

// Spot checks on forms that are easy to get wrong.
const forms = (n: number) => [...verb(n).pres, ...verb(n).past].join(" ");
assert.equal(forms(2), "візьму візьмеш візьме візьмемо візьмете візьмуть взяв взяла взяли");
assert.equal(forms(5), "намагаюся намагаєшся намагається намагаємося намагаєтеся намагаються намагався намагалася намагалися");
assert.equal(forms(3), "вирішую вирішуєш вирішує вирішуємо вирішуєте вирішують вирішував вирішувала вирішували");
assert.equal(forms(7), "пояснюю пояснюєш пояснює пояснюємо пояснюєте пояснюють пояснював пояснювала пояснювали");
assert.equal(forms(12), "зустрінуся зустрінешся зустрінеться зустрінемося зустрінетеся зустрінуться зустрівся зустрілася зустрілися");
assert.equal(forms(24), "відповім відповіси відповість відповімо відповісте відповідять відповів відповіла відповіли");
assert.equal(forms(26), "боюся боїшся боїться боїмося боїтеся бояться боявся боялася боялися");
assert.equal(forms(36), "принесу принесеш принесе принесемо принесете принесуть приніс принесла принесли");
assert.equal(forms(43), "закінчуюся закінчуєшся закінчується закінчуємося закінчуєтеся закінчуються закінчувався закінчувалася закінчувалися");
assert.equal(forms(61), "досягну досягнеш досягне досягнемо досягнете досягнуть досягнув досягнула досягнули");
assert.equal(forms(93), "впораюся впораєшся впорається впораємося впораєтеся впораються впорався впоралася впоралися");
assert.equal(forms(28), "пам'ятаю пам'ятаєш пам'ятає пам'ятаємо пам'ятаєте пам'ятають пам'ятав пам'ятала пам'ятали");
assert.equal(verb(31).st, "ви́брати");
assert.equal(verb(72).st, "висло́влювати");
assert.equal(verb(73).st, "ви́словити");

// Aspect partners inside the list.
for (const [a, b] of [[1, 2], [3, 4], [7, 8], [11, 12], [13, 14], [16, 17], [20, 21], [23, 24], [31, 32], [35, 36], [39, 40], [52, 53], [60, 61], [62, 63], [65, 66], [68, 69], [70, 71], [72, 73], [79, 80], [95, 96]]) {
  assert.equal(verb(a).partnerN, b, `#${a} ↔ #${b}`);
  assert.equal(verb(b).partnerN, a, `#${b} ↔ #${a}`);
}
assert.equal(verb(100).partnerN, undefined, "відповідати (responsible) has no partner in the list");
assert.equal(verb(87).aspect, "bi", "організувати is biaspectual");

// ---------------------------------------------------------------- aspect pairs and grammar

assert.equal(ASPECT_PAIRS.length, 22, "22 pairs");
assert.ok(ASPECT_RULES.length >= 5);
for (const p of ASPECT_PAIRS) {
  const i = verb(p.impf), f = verb(p.pf);
  assert.ok(i.aspect === "impf" && (f.aspect === "pf"), `pair ${p.id}: ${i.inf} is imperfective, ${f.inf} perfective`);
  for (const k of [0, 1] as const) {
    const it = p.items[k];
    const own = k === 0 ? i : f;
    const other = k === 0 ? f : i;
    const form = aspectForm(p.id, k).toLowerCase();
    const slot = findForm(form, own)?.slot;
    assert.ok(slot, `pair ${p.id}.${k}: «${form}» is a form of ${own.inf}`);
    assert.equal(formOf(other, slot!), it.alt, `pair ${p.id}.${k}: «${it.alt}» is the same form of ${other.inf}`);
    assert.ok(it.why.length > 20 && it.en, `pair ${p.id}.${k}: explained`);
  }
}
assert.equal(INFINITIVE_EXAMPLES.length, 8, "the eight example sentences");
for (const e of INFINITIVE_EXAMPLES) {
  assert.ok(e.uk.includes(e.inf), `«${e.inf}» is in «${e.uk}»`);
  assert.match(e.inf, /(ти|тися)$/, `«${e.inf}» is an infinitive`);
}
for (const q of INFINITIVE_CHECK) assert.ok(q.uk.includes("___") && q.answer !== q.wrong, `check «${q.uk}»`);

// ---------------------------------------------------------------- quizzes

assert.equal(GROUPS.length, 10);
assert.deepEqual(GROUPS.flatMap((g) => g.ids), VERBS.map((v) => v.n), "groups of 10 cover all 100");

for (const v of VERBS) {
  const ds = distractors(v);
  assert.equal(ds.length, 3, `#${v.n} three distractors`);
  for (const d of ds) assert.ok(!clash(v, d), `#${v.n}: «${d.inf}» (${d.en}) can't be confused with “${v.en}”`);
  assert.equal(new Set(ds.map((d) => d.en)).size, 3, `#${v.n} distractor meanings differ`);
  const fo = fillOptions(v);
  assert.equal(fo.length, 4, `#${v.n} four blank options: ${fo.join(", ")}`);
  assert.equal(new Set(fo.map((o) => o.toLowerCase())).size, 4, `#${v.n} blank options all differ`);
  assert.ok(fo.some((o) => o.toLowerCase() === v.ex.form.toLowerCase()), `#${v.n} the right form is offered`);
  assert.ok(blanked(v).includes("_____") && !blanked(v).toLowerCase().includes(` ${v.ex.form.toLowerCase()} `), `#${v.n} blanked`);
  for (const o of fo) if (o.toLowerCase() !== v.ex.form.toLowerCase()) assert.ok(explainFill(v, o).length > 20, `#${v.n} explains «${o}»`);
}
// no two "to try" verbs offered against each other, nor вважати against вірити
assert.ok(clash(verb(5), verb(6)) && clash(verb(51), verb(27)) && clash(verb(23), verb(100)) && clash(verb(11), verb(45)));
assert.ok(!clash(verb(58), verb(59)), "allow / forbid are fine together");

const mc = buildMC(GROUPS[2].ids);
assert.equal(mc.length, 10);
for (const q of mc) {
  assert.equal(q.opts.length, 4);
  assert.ok(q.opts.includes(q.v));
  for (const o of q.opts) if (o !== q.v) assert.match(explainMC(verb(q.v), verb(o)), /You picked/);
}
assert.equal(buildFill(GROUPS[9].ids).length, 10);

const rounds = buildMatchRounds(VERBS.map((v) => v.n));
assert.equal(rounds.length, 10, "all 100 in rounds of 10");
assert.deepEqual(rounds.flat().sort((a, b) => a - b), VERBS.map((v) => v.n), "every verb once");
for (const r of rounds) assert.equal(new Set(r.map((n) => verb(n).inf)).size, r.length, "no two відповідати in one round");
assert.ok(matches(5, 6) && matches(31, 32) && !matches(5, 7), "same English matches either card");

const aq = buildAspect();
assert.equal(aq.length, 44, "two drills per pair");
for (const q of aq) assert.ok(q.opts.includes(aspectForm(q.p, q.k)) && q.opts.length === 2);

const exam = buildExam();
assert.equal(exam.length, 100, "100 questions");
assert.deepEqual(exam.map((q) => q.v).sort((a, b) => a - b), VERBS.map((v) => v.n), "every verb once");
assert.equal(exam.filter((q) => q.t === "mc").length, 40);
assert.equal(exam.filter((q) => q.t === "rev").length, 25);
assert.equal(exam.filter((q) => q.t === "fill").length, 35);
for (const q of exam) {
  assert.ok(q.opts.includes(q.answer), `exam #${q.v} answer offered`);
  assert.equal(new Set(q.opts).size, q.opts.length, `exam #${q.v} options differ`);
}
assert.equal(PASS_MARK, 80);

// ---------------------------------------------------------------- progress

let s = emptySave();
s = applyMark(s, 3, false, "mc", "to explain", 1);
assert.ok(s.review[3], "a wrong answer goes on the review list");
assert.equal(mastery(s.stats[3]), "struggling");
s = applyMark(s, 3, true, "mc", undefined, 2);
assert.ok(s.review[3], "one right answer isn't enough to leave the list");
s = applyMark(s, 3, true, "fill", undefined, 3);
assert.ok(!s.review[3], "two right in a row clears it");
assert.equal(mastery(s.stats[3]), "known");
s = applyMark(s, 3, true, "cards", undefined, 4);
assert.equal(mastery(s.stats[3]), "mastered", "three in a row across activities");
s = applyMark(s, 4, false, "cards", undefined, 5);
assert.ok(!s.review[4], "flashcards marked difficult don't go on the review list");
assert.equal(s.lastGroup, 1);
s = { ...s, cards: { 4: "hard", 9: "hard" } };
assert.deepEqual(scopeIds("hard", s), [4, 9]);
assert.deepEqual(scopeIds("g3", s), GROUPS[2].ids);
assert.equal(scopeIds("all", s).length, 100);
// aspect groups: every imperfective together, every perfective together; організувати (both) is in each
const impfIds = scopeIds("impf", s), pfIds = scopeIds("pf", s);
assert.ok(impfIds.every((n) => verb(n).aspect !== "pf") && pfIds.every((n) => verb(n).aspect !== "impf"), "groups by aspect");
assert.deepEqual([...new Set([...impfIds, ...pfIds])].sort((a, b) => a - b), VERBS.map((v) => v.n), "together they cover all 100");
assert.deepEqual(impfIds.filter((n) => pfIds.includes(n)), [87], "only організувати is in both");
assert.equal(impfIds.length, 73);
assert.equal(pfIds.length, 28);
assert.equal(groupSummary(s, GROUPS[0].ids).mastered, 1);
s = addResult(s, { kind: "mc", scope: "g1", right: 8, total: 10, at: 6 });
assert.equal(s.results[0].right, 8);

// ---------------------------------------------------------------- sentence checks

// translations
const t4 = verb(4); // Я вирішив залишитися вдома.
assert.equal(checkTranslation(t4, "Я вирішив залишитися вдома", "m").verdict, "correct");
assert.equal(checkTranslation(t4, "я вирішила залишитися вдома.", "f").verdict, "correct", "a woman's form is right too");
const wrongForm = checkTranslation(t4, "Я вирішити залишитися вдома", "m");
assert.notEqual(wrongForm.verdict, "correct");
assert.ok(wrongForm.notes.some((n) => n.kind === "verb" && n.to === "вирішив"), "says which form is needed");
assert.equal(checkTranslation(t4, "Мені подобається кава", "m").verdict, "wrong");
assert.equal(checkTranslation(verb(5), "Я намагаюсь говорити українською щодня.", "m").verdict, "correct", "-сь spelling accepted");
assert.equal(checkTranslation(verb(28), "Ти памятаєш, де ми залишили машину?", "m").verdict, "correct", "apostrophe optional");

// own sentences
const own = (n: number, text: string) => checkOwn(verb(n), text, "m");
assert.equal(own(82, "Я часто допомагаю мамі на кухні.").verdict, "correct");
const dat = own(82, "Я допомагаю мене з домашнім завданням.");
assert.ok(dat.notes.some((n) => n.kind === "case" && n.to === "мені"), "допомагати takes the dative");
const inf = own(3, "Я вирішувати це питання.");
assert.ok(inf.notes.some((n) => n.kind === "agree" && n.to === "вирішую"), "я + infinitive → я вирішую");
assert.match(inf.corrected, /Я вирішую це питання/);
const person = own(16, "Ми перевіряє пошту.");
assert.ok(person.notes.some((n) => n.to === "перевіряємо"), "ми перевіряємо");
const gender = own(24, "Вона відповів на лист.");
assert.ok(gender.notes.some((n) => n.to === "відповіла"), "вона відповіла");
const asp = own(17, "Я щодня перевірю пошту.");
assert.ok(asp.notes.some((n) => n.kind === "aspect" && n.to === "перевіряю"), "щодня + perfective → imperfective");
const inTime = checkOwn(verb(62), "Я створювала сайт за годину.", "f");
assert.ok(inTime.notes.some((n) => n.kind === "aspect" && n.to === "створила"), "за годину → perfective");
assert.match(inTime.corrected, /Я створила сайт за годину/);
const inTimeM = own(62, "Я створювала сайт за годину.");
assert.ok(inTimeM.notes.some((n) => n.kind === "gender" && n.to === "створював"), "a man says я створював");
assert.ok(inTimeM.notes.some((n) => n.kind === "aspect" && n.to === "створив"), "…and so створив");
assert.equal(own(17, "Зараз я перевірю пошту.").verdict, "correct", "«зараз перевірю» (in a moment) is fine — only a tip");
assert.equal(checkTranslation(verb(38), "Ми купуємо хліб в пекарні біля дому.", "m").verdict, "correct", "в/у alternate");
assert.match(own(67, "Музика впливає мій настрій.").corrected, /впливає на мій настрій/);
const chain = own(24, "Я відповісти мамі кожного дня.");
assert.ok(chain.notes.some((n) => n.kind === "agree" && n.to === "відповім") && chain.notes.some((n) => n.kind === "aspect" && n.to === "відповідаю"), "я + infinitive, then the aspect");
assert.match(chain.corrected, /Я відповідаю мамі кожного дня/);
const partnerTr = checkTranslation(verb(24), "Вона відповідала на всі питання правильно.", "m");
assert.ok(partnerTr.notes.some((n) => n.kind === "aspect" && n.to === "відповіла" && /perfective/.test(n.why)), "the partner verb in a translation is explained by aspect");
assert.equal(own(3, "Мені подобається кава.").verdict, "wrong", "missing verb");
assert.ok(own(91, "Ми обговорюємо про план.").notes.some((n) => n.from === "про"), "обговорювати про");
assert.equal(own(28, "Я добре пам'ятаю той день.").verdict, "correct");
const rus = own(82, "Я очень часто допомагаю сестрі.");
assert.ok(rus.notes.some((n) => n.to === "дуже"), "Russian words are caught");
assert.ok(own(1, "Я хочу брати таксі.").verdict === "correct", "infinitive after хочу is fine");

// tiles
for (const v of VERBS) {
  const t = tilesFor(v);
  assert.equal(t.tiles.length, t.answer.length + 1, `#${v.n} tiles + one trap`);
  assert.equal(checkTiles(t, t.answer), "exact");
}
const t1 = tilesFor(verb(1));
assert.equal(checkTiles(t1, [...t1.answer].reverse()), "reordered");
assert.equal(checkTiles(t1, t1.answer.map((w) => (w === "беру" ? "брати" : w))), "wrong", "the trap is wrong");

assert.equal(ownerOf("вирішила")?.v.n, 4);
assert.ok(PERSON_SLOTS.length === 6);

console.log(`verbs: 100 verbs, ${ASPECT_PAIRS.length} aspect pairs, quizzes and sentence checks OK`);
