// The chess tutor: every lesson can be taught, blocks stay on one topic for at least five
// questions and get harder, misses come back, and the progress record adds up.
import assert from "node:assert/strict";
import fs from "node:fs";
import { Tutor, TIER, MIN_BLOCK, grade, setTutorRandom, validState, type Bank, type Ctx, type Question } from "./engine.ts";
import { setRandom } from "../verbs/logic.ts";

const bank: Bank = JSON.parse(fs.readFileSync(new URL("../../generated/tutor.json", import.meta.url), "utf8"));

let seed = 7;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
setTutorRandom(rnd);
setRandom(rnd);

let fails = 0;
function test(name: string, fn: () => void) {
  try {
    fn();
  } catch (e) {
    fails++;
    console.error("✗ " + name + "\n  " + (e as Error).message);
  }
}

const allIds = bank.lessons.map((l) => l.id);
const ctx = (level: Ctx["level"], taught: string[] = allIds, forms: Ctx["forms"] = "m"): Ctx => ({ level, forms, taught });

function checkQuestion(q: Question, where: string) {
  assert.ok(q.prompt && q.ask && q.answer, `${where}: empty question`);
  assert.ok(q.explain, `${where}: no explanation`);
  assert.equal(q.tier >= TIER[q.kind], true, `${where}: tier below its kind`);
  if (q.input === "choice") {
    assert.ok(q.options && q.options.length >= 2, `${where}: needs at least two choices`);
    assert.ok(q.options.includes(q.answer), `${where}: the answer «${q.answer}» isn't among the choices ${q.options.join(" / ")}`);
    assert.equal(new Set(q.options).size, q.options.length, `${where}: repeated choice`);
    for (const k of Object.keys(q.why ?? {})) assert.ok(q.options.includes(k) || k === q.mark, `${where}: an explanation for «${k}», which isn't a choice`);
  }
  if (q.hintOptions) assert.ok(q.hintOptions.some((o) => o.toLowerCase() === q.answer.toLowerCase()), `${where}: the hint choices miss the answer`);
  if (q.input === "tiles") {
    const have = [...q.tokens!];
    for (const w of q.answer.split(" ")) {
      const i = have.indexOf(w);
      assert.ok(i >= 0, `${where}: no tile for «${w}»`);
      have.splice(i, 1);
    }
  }
  if (q.ask.includes("___")) assert.equal(q.ask.split("___").length, 2, `${where}: more than one gap`);
  // the right answer is graded right
  assert.equal(grade(q, q.answer).ok, true, `${where}: its own answer is graded wrong`);
  if (q.input === "choice") {
    const wrong = q.options!.find((o) => o !== q.answer);
    if (wrong) assert.equal(grade(q, wrong).ok, false, `${where}: a wrong choice is graded right`);
  }
}

test("every lesson (and the verbs) can be taught at every level of question", () => {
  for (const level of ["A1", "B2"] as const) {
    for (const forms of ["m", "f"] as const) {
      const t = new Tutor(bank, ctx(level, allIds, forms));
      for (const topic of t.topics) {
        const kinds = t.kindsFor(topic);
        assert.ok(kinds.length >= (topic.aspect ? 1 : 4), `${topic.id}: only ${kinds.join(", ")}`);
        const tiers = new Set(kinds.map((k) => TIER[k]));
        if (!topic.aspect) assert.ok(tiers.size >= 3, `${topic.id}: too few levels of question (${[...tiers]})`);
        for (const kind of kinds) {
          for (let i = 0; i < 6; i++) {
            const q = (t as any).make(topic, kind, null, 3) as Question | null;
            assert.ok(q, `${topic.id}/${kind}: no question`);
            checkQuestion(q, `${level}/${forms} ${topic.id}/${kind}/${q.item}`);
          }
        }
      }
    }
  }
});

test("a block stays on one topic for at least five questions and gets harder", () => {
  const t = new Tutor(bank, ctx("B2"));
  for (let block = 0; block < 25; block++) {
    const first = t.next()!;
    assert.ok(first.intro?.startsWith("New topic:"), "a block starts with its topic");
    const lesson = first.lesson;
    let q: Question | null = first;
    let n = 0;
    let lastTier = 0;
    while (q) {
      assert.equal(q.lesson, lesson, "changed topic in the middle of a block");
      if (n > 0) assert.equal(q.intro, undefined);
      assert.ok(q.tier >= lastTier, `got easier after a right answer (${lastTier} → ${q.tier})`);
      lastTier = q.tier;
      const r = t.answer(q.answer)!;
      assert.equal(r.ok, true);
      n++;
      if (r.blockDone) break;
      q = t.next();
    }
    assert.ok(n >= MIN_BLOCK, `block of ${n}`);
    assert.equal(t.s.block!.right, n);
  }
  // the topics change from block to block
  assert.ok(new Set(t.s.past).size >= 4);
});

test("all right at B2: from understanding to writing it yourself", () => {
  const t = new Tutor(bank, ctx("B2", ["b2-15", "b2-16", "b2-17"]));
  const q1 = t.next()!;
  const tiers = [q1.tier];
  t.answer(q1.answer);
  for (let i = 1; i < 5; i++) {
    const q = t.next()!;
    tiers.push(q.tier);
    t.answer(q.answer);
  }
  assert.ok(tiers[4] >= 5 || tiers.at(-1)! > tiers[0], `tiers ${tiers}`);
  assert.ok(tiers.some((x) => x === 5), `never asked to produce Ukrainian: ${tiers}`);
});

test("a miss: the tutor explains, asks it again in the block, and again in a later block", () => {
  const t = new Tutor(bank, ctx("A2", ["a1-01", "a1-02", "a1-03"]));
  const q = t.next()!;
  const wrong = q.input === "choice" ? q.options!.find((o) => o !== q.answer)! : "щось не те";
  const r = t.answer(wrong)!;
  assert.equal(r.ok, false);
  assert.ok(r.say.startsWith("Не зовсім."), r.say);
  assert.ok(r.say.length > 20, "the explanation is missing");
  assert.ok(t.s.review.some((x) => x.item === q.item), "not in the review queue");
  const tierAfter = t.s.block!.tier;
  assert.ok(tierAfter <= Math.max(q.tier, 2), "got harder after a miss");
  // later in the same block
  let again: Question | null = null;
  for (let i = 0; i < 7 && !again; i++) {
    const n = t.next()!;
    if (n.item === q.item) again = n;
    const res = t.answer(n.answer)!;
    if (res.blockDone) break;
  }
  assert.ok(again, "the missed question didn't come back in the block");
  assert.equal(again!.again, "block");
  // and in a later block on the same lesson
  let back: Question | null = null;
  for (let i = 0; i < 120 && !back; i++) {
    const n = t.next()!;
    if (n.lesson === q.lesson && n.item === q.item && n.again === "review") back = n;
    t.answer(n.answer);
  }
  assert.ok(back, "the missed question never came back in a later block");
  assert.ok(!t.s.review.some((x) => x.item === q.item && x.lesson === q.lesson), "right in a later block, but still queued");
});

test("two misses in a row make it easier; the block runs longer, never past eight", () => {
  const t = new Tutor(bank, ctx("B1", ["b1-01", "b1-02", "b1-03"]));
  let q = t.next()!;
  const start = t.s.block!.tier;
  let n = 0;
  for (;;) {
    const r = t.answer("ні")!;
    n++;
    if (r.blockDone) break;
    q = t.next()!;
  }
  assert.ok(n > MIN_BLOCK && n <= 8, `block of ${n}`);
  assert.ok(t.s.block!.tier <= start, "got harder while every answer was wrong");
  assert.equal(t.s.block!.right, 0);
  assert.ok(q);
});

test("the level limits the topics, and A1 learners get choices and tiles, not typing", () => {
  const t = new Tutor(bank, ctx("A1"));
  for (let i = 0; i < 60; i++) {
    const q = t.next()!;
    assert.equal(bank.lessons.find((l) => l.id === q.lesson)?.level ?? "A2", "A1", `${q.lesson} for an A1 learner`);
    assert.notEqual(q.input, "type");
    t.answer(q.answer);
  }
  const b = new Tutor(bank, ctx("B1"));
  let typed = 0;
  for (let i = 0; i < 40; i++) {
    const q = b.next()!;
    if (q.input === "type") typed++;
    assert.ok(["A1", "A2", "B1"].includes(b.topic(q.lesson)!.level));
    b.answer(q.answer);
  }
  assert.ok(typed >= 10, `only ${typed} typed answers at B1`);
});

test("the record: right and wrong answers, per item and per topic, mastery and struggles", () => {
  const t = new Tutor(bank, ctx("A1", ["a1-01", "a1-02", "a1-03"]));
  let missedWord = "";
  for (let i = 0; i < 60; i++) {
    const q = t.next()!;
    const miss = i % 5 === 1;
    if (miss && q.item.startsWith("v:")) missedWord = q.item.slice(2);
    t.answer(miss ? "zzz" : q.answer);
  }
  const all = Object.values(t.s.items);
  assert.equal(all.reduce((a, x) => a + x.a, 0), 60);
  assert.equal(all.reduce((a, x) => a + x.c, 0), 48);
  assert.equal(Object.values(t.s.topics).reduce((a, x) => a + x.a, 0), 60);
  const sum = t.summary();
  assert.ok(sum.rolling != null && sum.rolling > 0.7 && sum.rolling < 0.9, `rolling ${sum.rolling}`);
  assert.ok(sum.toRepeat > 0 || Object.keys(t.s.grammar).length > 0 || missedWord === "");
  if (missedWord) assert.ok(t.s.words[missedWord] >= 1);
  // all right for a while: topics get mastered
  for (let i = 0; i < 80; i++) {
    const q = t.next()!;
    t.answer(q.answer);
  }
  assert.ok(t.summary().mastered.length >= 1, "nothing mastered after 80 right answers");
});

test("the state saves and carries on where it left off", () => {
  const t = new Tutor(bank, ctx("B2"));
  for (let i = 0; i < 7; i++) {
    t.next();
    t.answer(t.s.current!.answer);
  }
  const q = t.next()!;
  const saved = JSON.parse(JSON.stringify(t.s));
  assert.ok(validState(saved));
  const u = new Tutor(bank, ctx("B2"), saved);
  const same = u.question()!;
  assert.equal(same.id, q.id);
  assert.equal(same.ask, q.ask);
  assert.equal(u.answer(q.answer)!.ok, true);
  // a saved B2 block for someone now at A1 starts over
  const v = new Tutor(bank, ctx("A1"), JSON.parse(JSON.stringify(t.s)));
  if (v.topic(t.s.block!.lesson)!.level !== "A1") assert.equal(v.s.block, null);
  assert.equal(validState({ v: 2 }), false);
});

test("typed answers: punctuation, case, word order, a left-out pronoun and small slips", () => {
  const q = { input: "type", shape: "sentence", answer: "Я хочу купити диван.", accept: ["Я хочу купити диван."] } as Question;
  assert.equal(grade(q, "я хочу купити диван").ok, true);
  assert.equal(grade(q, "Хочу купити диван!").ok, true);
  assert.equal(grade(q, "Купити диван я хочу").ok, true);
  assert.equal(grade(q, "я хочу купити дивван").ok, true);
  const bad = grade(q, "я хочу продати диван");
  assert.equal(bad.ok, false);
  assert.deepEqual(bad.words!.map((w) => w.ok), [true, true, false, true]);
  const w = { input: "type", shape: "word", answer: "звідси", accept: ["звідси"] } as Question;
  assert.equal(grade(w, "Звідси").ok, true);
  assert.equal(grade(w, "звидси").ok, true);
  assert.equal(grade(w, "звідти").ok, false);
  const end = { input: "type", shape: "word", answer: "купила", accept: ["купила"] } as Question;
  assert.equal(grade(end, "купило").ok, false, "a wrong ending is a grammar mistake, not a slip");
});

test("Ukrainian typed in Latin letters is read as Ukrainian", () => {
  const t = new Tutor(bank, ctx("B2"));
  const topic = t.topic("a1-01")!;
  const i = topic.lines.findIndex((l) => l.ru === "Привіт! Як справи?");
  t.next();
  t.s.current = { ...(t as any).make(topic, "write", `s:${i}`, 5), id: t.s.count };
  const r = t.answer("Pryvit! Yak spravy?")!;
  assert.equal(r.ok, true, r.say);
  assert.ok(r.read?.startsWith("Привіт"), r.read);
});

test("the women's forms: a female learner is asked and graded in the feminine", () => {
  const t = new Tutor(bank, ctx("B2", allIds, "f"));
  const topic = t.topic("b2-19")!;
  const line = topic.lines.find((l) => l.f)!;
  assert.ok(line, "no line with a feminine form");
  const i = topic.lines.indexOf(line);
  const q = (t as any).make(topic, "write", `s:${i}`, 5) as Question;
  assert.equal(q.answer, line.f);
  assert.equal(grade(q, line.f!).ok, true);
});

test("only lessons you've done, the one you're on, and the levels below yours; only levels your plan opens", () => {
  const t = new Tutor(bank, { level: "B1", forms: "m", taught: ["b1-02"], current: "b1-05" });
  const seen = new Set<string>();
  for (let i = 0; i < 200; i++) {
    const q = t.next()!;
    seen.add(q.lesson);
    t.answer(q.answer);
  }
  for (const id of seen) {
    const lv = t.topic(id)!.level;
    assert.ok(lv !== "B2", id);
    if (lv === "B1" && !id.startsWith("verbs")) assert.ok(["b1-01", "b1-02", "b1-03", "b1-05"].includes(id), `${id} wasn't taught`);
  }
  assert.ok(seen.has("b1-05") && seen.has("b1-02"));
  const free = new Tutor(bank, { level: "B1", forms: "m", taught: [], levels: ["A1"] });
  for (let i = 0; i < 40; i++) {
    const q = free.next()!;
    assert.equal(free.topic(q.lesson)!.level, "A1");
    free.answer(q.answer);
  }
});

if (fails) {
  console.error(`\n${fails} tutor test(s) failed`);
  process.exit(1);
}
console.log("tutor: all tests passed");
