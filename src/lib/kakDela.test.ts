// Run: npm run test:kakdela — checks the "Как дела?" course data.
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
  assert.ok(/[а-яё]/i.test(x.ru) && x.en && x.note.length > 15, `#${x.n} has Russian, English and a note`);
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
  // ты/вы: a phrase marked for one register really is in it
  const ru = x.ru.toLowerCase();
  if (x.vy === true) assert.ok(/(^|[^а-яё])(вы|вас|вам|ваши|здравствуйте|извините|простите|до свидания)([^а-яё]|$)/.test(ru), `#${x.n} is a вы phrase`);
  if (x.vy === false) assert.ok(!/(^|[^а-яё])(вы|вас|вам)([^а-яё]|$)/.test(ru), `#${x.n} is a ты phrase`);
  if (x.addressee) assert.ok(/(^|[^а-яё])сам([^а-яё]|$)/.test(ru), `#${x.n} is addressed with «сам»`);
}
// the user's own forms: a man never practises the woman's version and vice versa
assert.ok(forSpeaker(PHRASES, "m").every((x) => x.speaker !== "f"));
assert.ok(forSpeaker(PHRASES, "f").every((x) => x.speaker !== "m"));
assert.equal(sayForm(PHRASES[60], "f"), "Теперь намного лучше, потому что ты написал.", "a woman texting a man");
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
assert.equal(passMisfit(byRu("Хорошо, а ты?"), "reply", dima), null, "answer + ask back to a friend");
assert.ok(asksBack(byRu("Хорошо, а ты?")) && !asksBack(byRu("Хорошо!")));
assert.match(passMisfit(byRu("Хорошо, а ты?"), "reply", olga)!, /ты form/, "ты to a вы person");
assert.match(passMisfit(byRu("Спасибо, хорошо. А вы?"), "reply", dima)!, /stiff/, "вы to a friend");
assert.match(passMisfit(byRu("Как дела?"), "reply", dima)!, /question with a question/);
assert.match(passMisfit(byRu("А у тебя?"), "reply", dima)!, /answer first/);
assert.match(passMisfit(byRu("Норм."), "reply", olga)!, /ты form|casual/);
assert.match(passMisfit(byRu("Неплохо, а сам как?"), "reply", katya)!, /сама/, "сам to a woman");
assert.equal(passMisfit(byRu("Неплохо, а сам как?"), "reply", dima), null);
assert.equal(passMisfit(byRu("Пока!"), "bye", dima), null);
assert.equal(passMisfit(byRu("До свидания!"), "bye", olga), null);
assert.match(passMisfit(byRu("Пока!"), "bye", olga)!, /ты form/);
assert.match(passMisfit(byRu("Привет!"), "bye", dima)!, /hello/);
assert.equal(passMisfit(byRu("Извини, бегу!"), "late", dima), null);
assert.equal(passMisfit(byRu("Извините, спешу!"), "late", olga), null);
assert.match(passMisfit(byRu("Пока!"), "late", dima)!, /abrupt/);
assert.match(passMisfit(byRu("Ладно, не буду задерживать!"), "late", dima)!, /you're the one who's late/);
assert.ok(PHRASES.filter((x) => roleOf(x) === "combo").every((x) => /а (ты|вы|у тебя|у вас|сам)/i.test(x.ru)), "every combo asks back");
console.log(`Как дела ok: ${PHRASES.length} phrases, ${SITUATIONS.length} situations, ${PASSERS.length} people walking by`);
