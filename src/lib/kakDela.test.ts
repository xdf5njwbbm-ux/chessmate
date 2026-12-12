// Run: npm run test:kakdela — checks the "Як справи?" course data.
import assert from "node:assert/strict";
import { CATEGORIES, PARTS, PASSERS, PHRASES, SITUATIONS, TONES, asksBack, forSpeaker, isAnswer, partOf, passMisfit, passOptions, reaction, roleOf, sayForm, type PassStep } from "./kakDela.ts";

assert.equal(PHRASES.length, 200, "200 phrases");
assert.deepEqual(PHRASES.map((x) => x.n), Array.from({ length: 200 }, (_, k) => k + 1), "numbered 1–200 in order");
assert.equal(CATEGORIES.length, 20, "20 categories");
for (const c of CATEGORIES) assert.equal(PHRASES.filter((x) => x.cat === c.id).length, 10, `10 phrases in category ${c.id}`);
for (const part of PARTS) assert.equal(PHRASES.filter((x) => partOf(x) === part.id).length, 100, `100 phrases in part ${part.id}`);
assert.deepEqual(PHRASES.filter((x) => partOf(x) === 2).map((x) => x.n), Array.from({ length: 100 }, (_, k) => k + 101), "part 2 is 101–200");
assert.equal(new Set(PHRASES.map((x) => x.ru)).size, 200, "no duplicate phrases");
for (const c of CATEGORIES.filter((c) => c.part === 2)) {
  const ens = PHRASES.filter((x) => x.cat === c.id && !(x.speaker === "f")).map((x) => x.en);
  assert.equal(new Set(ens).size, ens.length, `category ${c.id}: English glosses tell the phrases apart (the quiz asks for them)`);
}
for (const x of PHRASES) {
  assert.match(x.ru, /[.!?]$/, `#${x.n} ends with punctuation`);
  assert.ok(/[а-яєіїґ]/i.test(x.ru) && x.en && x.note.length > 15, `#${x.n} has Ukrainian, English and a note`);
  assert.ok(["A1", "A2", "B1", "B2"].includes(x.level), `#${x.n} level`);
  assert.ok(x.tone in TONES, `#${x.n} tone`);
  if (x.speaker) {
    assert.ok(x.other && x.other !== x.ru, `#${x.n} gives the other gender's form`);
    const a = x.ru.split(" "), b = x.other!.split(" ");
    assert.equal(a.length, b.length, `#${x.n} forms line up word for word`);
    assert.equal(a.filter((w, k) => w !== b[k]).length, 1, `#${x.n} forms differ in exactly one word`);
    const pair = PHRASES.find((y) => y.ru === x.other);
    if (pair) assert.equal(pair.other, x.ru, `#${x.n} and #${pair.n} point at each other`);
  }
  if (x.toMan) assert.equal(x.tone, "romantic", `#${x.n} addressee forms are romantic phrases`);
  // ти/ви: a phrase marked for one register really is in it
  const ru = x.ru.toLowerCase();
  if (x.vy === true) assert.ok(/(^|[^а-яєіїґ'])(ви|вас|вам|ваші|вибачте|пробачте|бувайте|до побачення)([^а-яєіїґ']|$)/.test(ru), `#${x.n} is a ви phrase`);
  if (x.vy === false) assert.ok(!/(^|[^а-яєіїґ'])(ви|вас|вам)([^а-яєіїґ']|$)/.test(ru), `#${x.n} is a ти phrase`);
  if (x.addressee) assert.ok(/(^|[^а-яєіїґ'])сам([^а-яєіїґ']|$)/.test(ru), `#${x.n} is addressed with «сам»`);
}
// the user's own forms: a man never practises the woman's version and vice versa
assert.ok(forSpeaker(PHRASES, "m").every((x) => x.speaker !== "f"));
assert.ok(forSpeaker(PHRASES, "f").every((x) => x.speaker !== "m"));
assert.equal(sayForm(PHRASES[60], "f"), "Тепер набагато краще, бо ти написав.", "a woman texting a man");
assert.ok(PHRASES.filter((x) => partOf(x) === 1).every(isAnswer), "part 1 is all answers");
for (const s of SITUATIONS) {
  for (const t of Object.keys(s.bad)) assert.ok(!s.good.includes(t as never), `${s.id}: a tone isn't both good and bad`);
  for (let c = 1; c <= 15; c++) assert.ok(reaction(c, s, "m").ru && reaction(c, s, "f").en, `${s.id}: reaction for category ${c}`);
}

// "Walking by": every person, every moment, both speakers, many shuffles
const steps: PassStep[] = ["reply", "bye", "late"];
for (const who of PASSERS) {
  for (const step of steps) {
    for (const forms of ["m", "f"] as const) {
      for (let k = 0; k < 40; k++) {
        const opts = passOptions(step, who, forms);
        assert.equal(opts.length, 4, `${who.id}/${step}: four options`);
        assert.equal(new Set(opts.map((o) => o.x.n)).size, 4, `${who.id}/${step}: no repeats`);
        assert.equal(opts.filter((o) => !o.why).length, 1, `${who.id}/${step}: exactly one fits`);
        assert.ok(opts.every((o) => o.x.speaker !== (forms === "m" ? "f" : "m")), `${who.id}/${step}: only the user's own gender forms`);
        assert.ok(opts.every((o) => partOf(o.x) === 2), `${who.id}/${step}: options come from the in-passing set`);
      }
    }
  }
}
const dima = PASSERS.find((p) => p.id === "friend")!, olga = PASSERS.find((p) => p.id === "coworker")!, katya = PASSERS.find((p) => p.id === "classmate")!;
const byRu = (ru: string) => PHRASES.find((x) => x.ru === ru)!;
assert.equal(passMisfit(byRu("Добре, а ти?"), "reply", dima), null, "answer + ask back to a friend");
assert.ok(asksBack(byRu("Добре, а ти?")) && !asksBack(byRu("Добре!")));
assert.match(passMisfit(byRu("Добре, а ти?"), "reply", olga)!, /ти form/, "ти to a ви person");
assert.match(passMisfit(byRu("Дякую, добре. А ви?"), "reply", dima)!, /stiff/, "ви to a friend");
assert.match(passMisfit(byRu("Як справи?"), "reply", dima)!, /question with a question/);
assert.match(passMisfit(byRu("А в тебе?"), "reply", dima)!, /answer first/);
assert.match(passMisfit(byRu("Норм."), "reply", olga)!, /ти form|casual/);
assert.match(passMisfit(byRu("Непогано, а сам як?"), "reply", katya)!, /сама/, "сам to a woman");
assert.equal(passMisfit(byRu("Непогано, а сам як?"), "reply", dima), null);
assert.equal(passMisfit(byRu("Бувай!"), "bye", dima), null);
assert.equal(passMisfit(byRu("До побачення!"), "bye", olga), null);
assert.match(passMisfit(byRu("Бувай!"), "bye", olga)!, /ти form/);
assert.match(passMisfit(byRu("Привіт!"), "bye", dima)!, /hello/);
assert.equal(passMisfit(byRu("Вибач, біжу!"), "late", dima), null);
assert.equal(passMisfit(byRu("Вибачте, поспішаю!"), "late", olga), null);
assert.match(passMisfit(byRu("Бувай!"), "late", dima)!, /abrupt/);
assert.match(passMisfit(byRu("Гаразд, не буду затримувати!"), "late", dima)!, /you're the one who's late/);
assert.ok(PHRASES.filter((x) => roleOf(x) === "combo").every((x) => /а (ти|ви|в тебе|у вас|сам)/i.test(x.ru)), "every combo asks back");
console.log(`Як справи ok: ${PHRASES.length} phrases, ${SITUATIONS.length} situations, ${PASSERS.length} people walking by`);
