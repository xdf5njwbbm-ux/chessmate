// Run: npm run test:expressions — checks the expressions lesson: content, answer checking, progress.
import assert from "node:assert/strict";
import { CATEGORIES, EXPRESSIONS, expr } from "./data.ts";
import { STRUCTURES } from "./structures.ts";
import { SCENES } from "./scenarios.ts";
import { accuracy, checkAnswer, checkReply, completion, emptySave, expand, gaps, makeRun, mark, parts, scopeIds, statusOf, variants, words } from "./logic.ts";

// The course text, exactly as specified.
const SPEC = `Якщо тобі щось знадобиться, дай мені знати. — If you need anything, let me know.
Не соромся звертатися до мене. — Don't hesitate to reach out to me.
Я завжди готовий допомогти. — I'm always ready to help.
Якщо щось буде незрозуміло, запитуй. — If anything is unclear, ask.
Будь ласка, почувайся вільно, щоб запитати. — Please feel free to ask.
Можеш розраховувати на мене. — You can count on me.
Я з радістю тобі допоможу. — I'll gladly help you.
Якщо виникнуть труднощі, звертайся. — If difficulties arise, reach out.
Якщо у вас виникнуть додаткові запитання, звертайтеся. — If you have additional questions, please reach out.
Буду радий відповісти на ваші запитання. — I'll be happy to answer your questions.
Дякую за ваше розуміння та терпіння. — Thank you for your understanding and patience.
Будь ласка, повідомте мене, якщо щось зміниться. — Please let me know if anything changes.
Я хотів би уточнити деякі деталі. — I'd like to clarify some details.
Дайте мені знати, якщо вам щось буде потрібно. — Let me know if you need anything.
Сподіваюся, це допоможе вам краще зрозуміти ситуацію. — I hope this helps you better understand the situation.
Заздалегідь дякую за вашу відповідь. — Thank you in advance for your response.
Якщо матимеш час, напиши мені. — If you have time, text me.
Не хвилюйся через це. — Don't worry about it.
Я хотів би дізнатися твою думку. — I'd like to know your opinion.
Мені цікаво, що ти думаєш. — I'm curious what you think.
Дай мені знати, як усе пройде. — Let me know how everything goes.
Сподіваюся, у тебе все добре. — I hope everything is going well.
Я ціную твою чесність. — I appreciate your honesty.
Не поспішай, у тебе є час. — Take your time, you have time.
Якщо я правильно тебе зрозумів, ти маєш на увазі… — If I understood you correctly, you mean…
Наскільки мені відомо, ситуація виглядає інакше. — As far as I know, the situation looks different.
Я не хотів би робити поспішних висновків. — I wouldn't want to jump to conclusions.
Варто звернути увагу на кілька важливих деталей. — It's worth paying attention to several important details.
Я повністю розумію твою точку зору. — I completely understand your point of view.
Зрештою, кожен сам обирає свій шлях. — Ultimately, everyone chooses their own path.
Мені потрібно трохи часу, щоб усе обдумати. — I need a little time to think everything through.
Я не бачу сенсу ускладнювати ситуацію. — I don't see the point in complicating the situation.`.split("\n").map((l) => l.split(" — "));

assert.equal(EXPRESSIONS.length, 32);
EXPRESSIONS.forEach((e, i) => {
  assert.equal(e.n, i + 1);
  assert.equal(e.uk, SPEC[i][0], `#${e.n} Ukrainian text`);
  assert.equal(e.en, SPEC[i][1], `#${e.n} English text`);
});
for (const c of CATEGORIES) assert.equal(EXPRESSIONS.filter((e) => e.cat === c.id).length, 8, `8 expressions in category ${c.id}`);

const LATIN = /[a-z]/i;
for (const e of EXPRESSIONS) {
  const id = `#${e.n}`;
  // the word list covers the sentence, in order, in both genders
  assert.deepEqual(e.words.map(([f]) => words(f.split("/")[0])[0]), words(e.uk), `${id} word list`);
  if (e.ukF) assert.deepEqual(e.words.map(([f]) => words(f.split("/").at(-1)!)[0]), words(e.ukF), `${id} feminine word list`);
  for (const k of ["tense", "cases", "order", "register", "when", "situation"] as const) assert.ok(e[k].length > 15, `${id} ${k}`);
  assert.ok(!LATIN.test(e.uk + (e.ukF ?? "") + e.words.map((w) => w[0]).join("")), `${id} no Latin look-alikes`);
  const vs = variants(e);
  assert.ok(vs.length > 1 && vs.length < 700, `${id} ${vs.length} accepted variants`);
  for (const a of e.accept) assert.ok(!LATIN.test(a.p) && !/[{}]/.test(expand(a.p).join("")), `${id} pattern ${a.p}`);
  for (const f of ["m", "f"] as const) {
    const said = f === "f" && e.ukF ? e.ukF : e.uk;
    assert.equal(checkAnswer(e, said, f).verdict, "correct", `${id} accepts itself`);
    assert.equal(checkAnswer(e, said.toLowerCase().replace(/[.,…]/g, ""), f).verdict, "correct", `${id} without punctuation (speech)`);
    const g = gaps(e, f);
    assert.equal(g.gaps.length, e.blanks.length, `${id} blanks found (${f})`);
    assert.equal(g.gaps.map((x) => x.before + x.answer).join("") + g.tail, said, `${id} blanks rebuild the sentence`);
    // no wrong option may produce a correct sentence
    g.gaps.forEach((x, k) => x.options.slice(1).forEach((wrong) => {
      const s = g.gaps.map((y, j) => y.before + (j === k ? wrong : y.answer)).join("") + g.tail;
      const r = checkAnswer(e, s, f);
      assert.notEqual(r.verdict, "correct", `${id} «${s}» must be wrong`);
      assert.ok(r.notes.length, `${id} «${s}» is explained`);
    }));
  }
}

// alternatives are accepted
const ok = (n: number, s: string, f: "m" | "f" = "m") => assert.equal(checkAnswer(expr(n), s, f).verdict, "correct", `#${n} «${s}»: ${JSON.stringify(checkAnswer(expr(n), s, f))}`);
ok(1, "Дай мені знати, якщо тобі щось буде потрібно");
ok(1, "Якщо вам щось знадобиться, дайте мені знати.");
ok(3, "Я завжди готова допомогти", "m");
ok(5, "Запитуй, будь ласка, не соромся".replace("Запитуй, будь ласка,", "Будь ласка, запитуй,"));
ok(7, "Я залюбки допоможу тобі");
ok(9, "Якщо в вас будуть додаткові питання, звертайтесь");
ok(13, "Хотів би уточнити кілька деталей");
ok(17, "Напиши мені, якщо в тебе буде час");
ok(22, "Сподіваюсь, що у тебе все гаразд");
ok(24, "Не поспішай, ти маєш час");
ok(25, "Якщо я тебе правильно зрозумів, ти маєш на увазі, що завтра вихідний");
ok(31, "Мені треба трохи часу, щоб все обміркувати");
ok(6, "Mozhesh rozrakhovuvaty na mene");
ok(2, "Не соромся звиртатися до мене"); // a typo inside a word
// mistakes are explained, not just marked wrong
const note = (n: number, s: string, kind: string, re: RegExp, verdict = "almost") => {
  const r = checkAnswer(expr(n), s, "m");
  assert.equal(r.verdict, verdict, `#${n} «${s}» ${JSON.stringify(r)}`);
  assert.ok(r.notes.some((x) => x.kind === kind && re.test(x.why)), `#${n} «${s}» ${JSON.stringify(r.notes)}`);
};
note(7, "Я з радістю тебе допоможу", "form", /тобі.*dative/);
note(6, "Можеш розраховувати мене", "missing", /«на»/);
note(1, "Если тобі щось знадобиться, дай мені знати", "russian", /якщо/);
note(27, "Я хотів би не робити поспішних висновків", "order", /«Не»/);
note(1, "Якщо вам щось знадобиться, дай мені знати", "form", /./);
note(16, "Заздалегідь дякую за ваша відповідь", "form", /feminine accusative/);
note(4, "Кішка сидить на вікні", "tip", /different/, "wrong");
assert.equal(checkAnswer(expr(1), "If you need anything let me know", "m").verdict, "english");
assert.equal(checkAnswer(expr(1), "  ", "m").verdict, "empty");
assert.equal(checkAnswer(expr(4), "Якщо щось буде не зрозуміло, запитуй", "m").notes[0].kind, "spelling");
assert.equal(checkAnswer(expr(1), expr(1).uk, "m", "vy").verdict, "almost", "ти where ви is needed");

// structures
assert.equal(STRUCTURES.length, 5);
const inOrder = ["Якщо у тебе виникнуть…", "Якщо тобі знадобиться…", "Я хотів би…", "Мені було б цікаво…", "Не соромся…"];
assert.deepEqual(STRUCTURES.map((s) => s.uk), inOrder);
for (const s of STRUCTURES) {
  assert.ok(s.examples.length >= 5, `${s.id}: at least five examples`);
  for (const x of s.examples) {
    assert.match(x.uk, /\[[^\]]+\]/, `${s.id}: «${x.uk}» marks what can change`);
    assert.ok(!LATIN.test(x.uk), x.uk);
    assert.ok(!EXPRESSIONS.some((e) => words(e.uk).join(" ") === words(x.uk).join(" ")), `«${x.uk}» is an additional example`);
  }
  assert.ok(s.swaps.length >= 2 && s.quiz.length >= 3);
  for (const q of s.quiz) assert.ok(q.opts.includes(q.a) && new Set(q.opts).size === 3 && q.q.includes("___"), q.q);
}

// role-plays
assert.equal(SCENES.length, 8);
for (const s of SCENES) for (const t of s.turns) {
  assert.deepEqual(t.replies.map((r) => r.q), ["best", "ok", "off"], `${s.id}: one of each`);
  for (const r of t.replies) assert.ok(!LATIN.test(r.uk + (r.ukF ?? "")), r.uk);
  for (const forms of ["m", "f"] as const) {
    const best = t.replies[0];
    const said = forms === "f" && best.ukF ? best.ukF : best.uk;
    const c = checkReply(t, said, { forms, vy: s.vy });
    assert.equal(c.verdict, "natural", `${s.id}: «${said}» ${JSON.stringify(c)}`);
    const off = t.replies[2];
    assert.equal(checkReply(t, off.uk, { forms: "m", vy: s.vy }).verdict, "fix", `${s.id}: «${off.uk}»`);
    // every lesson expression listed as fitting is accepted when typed on its own
    for (const n of t.target) {
      const e = expr(n);
      const v = variants(e).find((x) => x.reg === "any" || x.reg === (s.vy ? "vy" : "ty"));
      assert.ok(v, `${s.id}: #${n} exists in the right register`);
      assert.equal(checkReply(t, v!.w.join(" "), { forms: v!.w.some((w) => /^(готова|рада|хотіла|зрозуміла)$/.test(w)) ? "f" : "m", vy: s.vy }).verdict, "natural", `${s.id}: #${n} «${v!.w.join(" ")}»`);
    }
  }
}
const svc = SCENES.find((s) => s.id === "service")!;
assert.equal(checkReply(svc.turns[1], "Завтра. Повідом мене, якщо щось зміниться", { forms: "m", vy: true }).verdict, "fix", "ти with a customer");
assert.equal(checkReply(svc.turns[0], "Перепрошую за затримку, зараз подивлюся", { forms: "m", vy: true }).verdict, "good", "own words: no false praise");
assert.equal(checkReply(svc.turns[0], "I will check", { forms: "m", vy: true }).verdict, "english");

// progress
let sv = emptySave();
assert.equal(statusOf(sv.s[1]), "new");
sv = mark(sv, 1, false, "translate");
assert.equal(statusOf(sv.s[1]), "practice");
assert.deepEqual(scopeIds("need", sv), [1]);
sv = mark(sv, 1, true, "translate");
assert.equal(statusOf(sv.s[1]), "practice", "one right answer isn't enough after a miss");
sv = mark(sv, 1, true, "fill");
assert.equal(statusOf(sv.s[1]), "learned");
sv = mark(sv, 2, true, "cards");
assert.equal(statusOf(sv.s[2]), "learned", "marked known");
sv = mark(sv, 2, false, "cards");
assert.equal(statusOf(sv.s[2]), "practice");
assert.equal(accuracy(sv.tally.translate), 50);
assert.equal(accuracy(sv.tally.speak), null);
assert.equal(sv.cards[2], 2);
assert.equal(makeRun("cards", "all", sv).queue.length, 32);
assert.equal(completion(parts(emptySave(), true, 5, 8)), 0);
assert.equal(parts(sv, false, 5, 8).some((p) => p.key === "speak"), false, "speaking isn't counted where it can't be done");
let full = emptySave();
for (const e of EXPRESSIONS) { for (const k of ["cards", "translate", "fill", "speak"] as const) full = mark(full, e.n, true, k); full.did[e.n].read = 1; }
for (const s of STRUCTURES) full.structs[s.id] = 3;
for (const s of SCENES) full.scenes[s.id] = { best: 3, total: 3, at: 0 };
assert.equal(completion(parts(full, true, 5, 8)), 100);

console.log(`expressions: 32 expressions, ${EXPRESSIONS.reduce((n, e) => n + variants(e).length, 0)} accepted translations, 5 structures, 8 role-plays OK`);
