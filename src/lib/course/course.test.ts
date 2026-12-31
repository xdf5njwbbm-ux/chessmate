// Run: npm run test:course — checks the guided course: content, answers, memory and sessions.
import assert from "node:assert/strict";
import { EXPRESSIONS, sayAs } from "../expressions/data.ts";
import { checkAnswer, checkReply, expand, gaps, pretty, variants, words } from "../expressions/logic.ts";
import { COURSE_ORDER, EXTRA, ITEMS, TOPIC_LABEL, UNITS, item } from "./content.ts";
import {
  LESSON_STEPS, advance, answered, blanksFor, checkGaps, dayKey, dueList, emptyCourse, fillIn, formalTalk, heardWords, inDays, introduce, merge, nextUnit, promptOf, record, say, skillOf,
  startLesson, startReview, stats, statusOf, streak, twistOf, type Course,
} from "./engine.ts";

const LATIN = /[a-z]/i;
const DAY = 86_400_000;

// ---------------------------------------------------------------- content
assert.equal(ITEMS.length, 60);
ITEMS.forEach((e, i) => assert.equal(e.n, i + 1));
assert.equal(new Set(ITEMS.map((e) => e.uk)).size, 60);
assert.equal(new Set(ITEMS.map((e) => e.en)).size, 60, "English prompts tell the sentences apart");
assert.deepEqual([...COURSE_ORDER].sort((a, b) => a - b), ITEMS.map((e) => e.n), "every sentence is taught once");
for (const u of UNITS) assert.equal(u.ids.length, 5, `session ${u.id} teaches five`);
for (const e of EXPRESSIONS) assert.ok(COURSE_ORDER.includes(e.n));
for (const t of Object.keys(TOPIC_LABEL)) assert.ok(Object.values(EXTRA).filter((x) => x.topic === t).length >= 3, `conversations about ${t}`);

for (const e of ITEMS) {
  const id = `#${e.n}`;
  const x = EXTRA[e.n];
  assert.deepEqual(e.words.map(([f]) => words(f.split("/")[0])[0]), words(e.uk), `${id} word list`);
  if (e.ukF) assert.deepEqual(e.words.map(([f]) => words(f.split("/").at(-1)!)[0]), words(e.ukF), `${id} feminine word list`);
  assert.ok(!LATIN.test(e.uk + (e.ukF ?? "") + e.accept.map((a) => a.p).join("")), `${id} Latin look-alikes`);
  assert.ok(x.simple.length > 10 && x.pattern.includes("«"), id);
  const vs = variants(e);
  assert.ok(vs.length < 700);
  for (const f of ["m", "f"] as const) {
    assert.equal(checkAnswer(e, sayAs(e, f), f).verdict, "correct", id);
    const g = gaps(e, f);
    assert.equal(g.gaps.length, e.blanks.length, `${id} blanks (${f})`);
    g.gaps.forEach((y, k) => y.options.slice(1).forEach((wrong) => {
      const s = g.gaps.map((z, j) => z.before + (j === k ? wrong : z.answer)).join("") + g.tail;
      assert.notEqual(checkAnswer(e, s, f).verdict, "correct", `${id} «${s}» must be wrong`);
    }));
    // twist: a different sentence, accepted as written, not accepted as the original
    const t = twistOf(e.n);
    assert.equal(checkAnswer(t, sayAs(t, f), f).verdict, "correct", `${id} twist «${sayAs(t, f)}»`);
    assert.notEqual(checkAnswer(e, sayAs(t, f), f).verdict, "correct", `${id} twist differs`);
    assert.ok(!LATIN.test(t.uk + (t.ukF ?? "") + t.accept.map((a) => a.p).join("")), `${id} twist Latin`);
    // conversation: the natural answer contains the sentence and passes the checker
    for (const l of [x.ex.a, x.ex.b, x.qa.q, x.qa.a]) assert.ok(!LATIN.test(l[0].replace("{e}", "")), `${id} ${l[0]}`);
    assert.ok(x.ex.b[0].includes("{e}") && x.qa.a[0].includes("{e}"), id);
    const a = say(x.qa.a, e, f);
    const r = checkReply({ target: [e.n], replies: [] as never }, a.uk, { forms: f, vy: formalTalk(e.n) });
    assert.equal(r.verdict, "natural", `${id} «${a.uk}» ${JSON.stringify(r)}`);
    // any gap can be typed back, and a wrong word is explained
    for (let s = 1; s < 40; s += 3) for (const [box, skill] of [[0, "steady"], [2, "steady"], [4, "stretch"]] as const) {
      const b = blanksFor(e.n, { box } as never, skill, s * 7919, f);
      assert.equal(b.tokens.join(" "), sayAs(e, f));
      assert.ok(b.gaps.length === 1 || (b.gaps.length === 2 && skill === "stretch"));
      assert.equal(checkGaps(e.n, b.tokens, b.gaps, b.gaps.map((y) => y.word.toLowerCase()), f).ok, true, `${id} ${JSON.stringify(b.gaps)}`);
      const bad = checkGaps(e.n, b.tokens, b.gaps, b.gaps.map(() => "кішка"), f);
      assert.ok(!bad.ok && bad.each.every((y) => !y.ok && y.why.length > 10), `${id} explained`);
      assert.equal(checkGaps(e.n, b.tokens, b.gaps, b.gaps.map(() => ""), f).ok, false);
    }
  }
  for (const a of [...e.accept, ...x.twist.accept]) assert.ok(!/[{}|]/.test(expand(a.p).join("")), a.p);
}
assert.equal(fillIn("{e}, що план не працює?", item(25), "m", "uk"), "Якщо я правильно тебе зрозумів, ти маєш на увазі, що план не працює?");

// ---------------------------------------------------------------- reasonable alternatives and explained mistakes
const ok = (n: number, s: string) => assert.equal(checkAnswer(item(n), s, "m").verdict, "correct", `#${n} «${s}» ${JSON.stringify(checkAnswer(item(n), s, "m"))}`);
ok(34, "Давай побачимося о шостій годині"); ok(39, "Пізніше тобі передзвоню"); ok(41, "Ти можеш зараз говорити?"); ok(45, "Ми забронювали номер на двох");
ok(50, "Пробач, я був неправий"); ok(53, "Допомогти мені можеш?".replace("Допомогти мені можеш?", "Не міг би ти мені допомогти?")); ok(57, "Телефон не працює з учорашнього дня"); ok(60, "Все залежить від ситуації");
const bad = (n: number, s: string, re: RegExp) => { const r = checkAnswer(item(n), s, "m"); assert.notEqual(r.verdict, "correct"); assert.ok(r.notes.some((x) => re.test(x.why)), `#${n} «${s}» ${JSON.stringify(r)}`); };
bad(43, "Скільки коштує квиток до Львів", /genitive/); bad(48, "Я дуже сумую за тебе", /instrumental/); bad(34, "Давай зустрінемося в шість", /«о»|шостій/); bad(54, "У мене виник проблема", /feminine/);

// ---------------------------------------------------------------- memory
let now = new Date(2027, 0, 4, 20, 0).getTime();
let c = introduce(emptyCourse(), 1, now);
const rec = (ok_: boolean, sid: string, o: Partial<Parameters<typeof record>[2]> = {}) => { c = record(c, 1, { ok: ok_, how: "recall", now, sid, ...o }); return c.items[1]; };
assert.equal(statusOf(undefined, now), "new");
assert.equal(statusOf(c.items[1], now), "learning");
assert.equal(rec(true, "a", { aided: true }).box, 0, "a hinted answer isn't recall");
assert.equal(rec(true, "a", { how: "fill" }).box, 0, "filling a gap isn't recall");
assert.equal(rec(true, "a").box, 1);
assert.equal(statusOf(c.items[1], now), "learning", "one right answer never masters");
assert.equal(rec(true, "a").box, 1, "again the same day changes nothing");
now = inDays(now, 1) + 7 * 3_600_000; // next morning, less than 24 hours later
assert.equal(statusOf(c.items[1], now), "review");
let prev = 0;
let steps = 0;
while (statusOf(c.items[1], now) !== "mastered") {
  const m = rec(true, `s${steps++}`);
  assert.ok(m.due - now > prev * 0.9, "intervals grow");
  prev = m.due - now;
  if (statusOf(m, now) !== "mastered") now = m.due + 1000;
  assert.ok(steps < 10);
}
assert.equal(steps, 4, "five successful checks in all, spread over weeks");
// a miss: straight into the queue, back next session, and not cleared by fixing it on the spot
const before = c.items[1].box;
rec(false, "x");
assert.equal(statusOf(c.items[1], now), "review");
assert.ok(c.items[1].box < before && dueList(c, now).includes(1));
rec(true, "x");
assert.equal(statusOf(c.items[1], now), "review");
assert.ok(dueList(c, now).includes(1), "still due in the next session");
rec(true, "y");
assert.equal(statusOf(c.items[1], now), "review", "once isn't consistent yet");
now = c.items[1].due + 1; rec(true, "z");
assert.notEqual(statusOf(c.items[1], now), "review");
// difficulty follows the last answers
assert.equal(skillOf({ recent: Array(10).fill(0) }), "support");
assert.equal(skillOf({ recent: Array(15).fill(1) }), "stretch");
assert.equal(skillOf({ recent: [1, 1] }), "steady");

// ---------------------------------------------------------------- whole sessions, simulated over weeks
function play(c0: Course, at: number, right: (n: number) => boolean, kind: "lesson" | "review" = "lesson") {
  let k = kind === "lesson" ? startLesson(c0, at) : startReview(c0, at);
  const seen: { step: string; n: number; again?: boolean; twist?: boolean }[] = [];
  let guard = 0;
  while (k.run) {
    assert.ok(guard++ < 200, "a session always ends");
    const run = k.run;
    const step = run.steps[run.step];
    const q = run.queue[run.i];
    seen.push({ step, n: q.n, again: q.again, twist: q.twist });
    assert.ok(promptOf(q).uk);
    if (step === "learn") k = introduce(k, q.n, at);
    else if (step !== "match") k = answered(k, { ok: right(q.n), how: step === "speak" ? "say" : step === "fill" ? "fill" : step === "talk" ? "talk" : "recall", now: at });
    k = advance(k, at).c;
  }
  return { c: k, seen };
}
let t = new Date(2027, 1, 1, 18, 0).getTime();
let g = emptyCourse();
const s1 = play(g, t, () => true);
assert.deepEqual([...new Set(s1.seen.map((x) => x.step))], LESSON_STEPS, "Learn → Match → Recall → Speak → Fill → Conversation → Review");
assert.deepEqual(s1.seen.filter((x) => x.step === "learn").map((x) => x.n), UNITS[0].ids);
for (const st of ["recall", "speak", "fill", "review"]) assert.deepEqual([...new Set(s1.seen.filter((x) => x.step === st).map((x) => x.n))].sort((a, b) => a - b), [...UNITS[0].ids].sort((a, b) => a - b), st);
g = s1.c;
assert.equal(nextUnit(g)!.id, 2);
assert.equal(dueList(g, t).length, 0);
assert.equal(dueList(g, inDays(t, 1)).length, 5, "everything new comes back tomorrow");
assert.equal(stats(g, t).learned, 5);
assert.equal(stats(g, t).mastered, 0);
t = inDays(t, 1) + 18 * 3_600_000;
const s2 = play(g, t, (n) => n !== 7);
const old = new Set(s2.seen.filter((x) => UNITS[0].ids.includes(x.n)).map((x) => x.step));
for (const st of ["recall", "speak", "fill", "talk", "review"]) assert.ok(old.has(st), `old sentences mixed into ${st}`);
assert.ok(s2.seen.filter((x) => x.step === "recall" && x.n === 7).length >= 2, "a miss comes back in the same step");
assert.ok(s2.seen.some((x) => x.again));
for (const x of [s1, s2]) x.seen.forEach((q, i) => i && x.seen[i - 1].step === q.step && q.step !== "match" && assert.notEqual(x.seen[i - 1].n, q.n, "never the same sentence twice in a row"));
g = s2.c;
assert.ok(dueList(g, t).includes(7), "and in the next session");
assert.equal(play(g, t, () => true, "review").seen[0].n, 7, "misses are asked first");
// a diligent student, one session every day: everything mastered in the end, with new sentences along the way
let twists = 0;
for (let d = 0; d < 150; d++) {
  t = inDays(t, 1) + 18 * 3_600_000;
  if (nextUnit(g)) { const x = play(g, t, () => true); g = x.c; twists += x.seen.filter((y) => y.twist).length; }
  else if (dueList(g, t).length) { const x = play(g, t, () => true, "review"); g = x.c; twists += x.seen.filter((y) => y.twist).length; }
}
assert.equal(stats(g, t).mastered, 60, JSON.stringify(stats(g, t)));
assert.ok(twists > 20, "known sentences return inside new ones");
// a struggling student: sessions still end, nothing gets mastered, difficulty drops
let h = emptyCourse();
let u = t;
for (let d = 0; d < 12; d++) { u = inDays(u, 1) + 18 * 3_600_000; h = play(h, u, () => false).c; }
assert.equal(stats(h, u).mastered + stats(h, u).learned, 0);
assert.equal(skillOf(h), "support");
assert.equal(stats(h, u).pct, 0);

// streak
const days = { [dayKey(t)]: { r: 1, w: 0, said: 0 }, [dayKey(t - DAY)]: { r: 1, w: 0, said: 0 }, [dayKey(t - 3 * DAY)]: { r: 1, w: 0, said: 0 } };
assert.equal(streak(days, t), 2);
assert.equal(streak(days, t + DAY), 2, "today isn't lost until it's over");
assert.equal(streak(days, t + 2 * DAY), 0);
// two devices
const base = play(emptyCourse(), t, () => true).c;
const phone = record(base, 1, { ok: false, how: "recall", now: t + 1000, sid: "p" });
const laptop = record(base, 2, { ok: false, how: "recall", now: t + 2000, sid: "l" });
const both = merge(phone, laptop);
assert.equal(both.items[1].last, 0);
assert.equal(both.items[2].last, 0);
assert.deepEqual(merge(laptop, phone).items, both.items);
// speech feedback
assert.deepEqual(heardWords("Дай мені знати, як усе пройде.", "дай мені знать все пройде").map((x) => x.state), ["ok", "ok", "unclear", "missing", "ok", "ok"]);

console.log(`course: 60 sentences, ${ITEMS.reduce((n, e) => n + variants(e).length + variants(twistOf(e.n)).length, 0)} accepted answers, 12 sessions, 5 months simulated OK`);
if (process.argv.includes("--print")) for (const e of [...ITEMS.slice(32), ...ITEMS.map((x) => twistOf(x.n))]) { const v = variants(e); const st = Math.max(1, Math.floor(v.length / 5)); console.log(e.n, v.filter((_, i) => i % st === st - 1).slice(0, 5).map((x) => pretty(x.w, e)).join(" / ")); }
if (process.argv.includes("--print")) for (const e of ITEMS) console.log(e.n, formalTalk(e.n) ? "ВИ" : "ти", e.reg, EXTRA[e.n].qa.q[0], "→", say(EXTRA[e.n].qa.a, e, "m").uk);
