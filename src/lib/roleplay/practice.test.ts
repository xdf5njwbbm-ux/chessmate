// node --experimental-strip-types src/lib/roleplay/practice.test.ts
import assert from "node:assert/strict";
import { BANK } from "./bank.ts";
import { newMemory, newState, open, type State } from "./engine.ts";
import { buildTask, fillTask, modelsFor, nextPractice, pickTask, possible, practiceFor, PRACTICE_CYCLE, sameWords, type Can, type Practice } from "./practice.ts";
import { tokens } from "./understand.ts";

let passed = 0;
const t = (name: string, fn: () => void) => {
  try {
    fn();
    passed++;
  } catch (e) {
    console.error(`✗ ${name}`);
    throw e;
  }
};

const ALL = PRACTICE_CYCLE;
const mem = newMemory();
const first = (): State => open(newState({ mode: "normal", partner: "nastya", forms: "m", level: "A1" }), mem, { myName: "Грант", rand: () => 0.1 }).st;

t("rotation: six answers in a row use six different practices", () => {
  const can: Can = { models: [{ ru: "Хорошо, спасибо! А у тебя?", en: "" }], voice: true, structured: true };
  const kinds = Array.from({ length: 6 }, (_, n) => practiceFor(n, ALL, can));
  assert.equal(new Set(kinds).size, 6, kinds.join(","));
  assert.equal(practiceFor(6, ALL, can), kinds[0]);
});

t("rotation: skips what can't work here, falls back to typing", () => {
  const none: Can = { models: [], voice: false, structured: true };
  for (let n = 0; n < 6; n++) assert.equal(practiceFor(n, ALL, none), "type");
  const noVoice: Can = { models: [{ ru: "Хорошо, спасибо! А у тебя?", en: "" }], voice: false, structured: true };
  for (let n = 0; n < 12; n++) assert.notEqual(practiceFor(n, ALL, noVoice), "say");
  // challenge and quick modes: only your own words (typed or spoken)
  const free: Can = { models: [{ ru: "Хорошо, спасибо! А у тебя?", en: "" }], voice: true, structured: false };
  for (let n = 0; n < 12; n++) assert.ok(["type", "say"].includes(practiceFor(n, ALL, free)));
  // switched off in settings
  const only: Practice[] = ["type", "build"];
  for (let n = 0; n < 6; n++) assert.ok(only.includes(practiceFor(n, only, noVoice)));
});

t("another way: cycles through every possible kind and comes back", () => {
  const can: Can = { models: [{ ru: "Я живу во Флориде с другом.", en: "" }], voice: true, structured: true };
  let k: Practice = "pick";
  const seen = new Set<Practice>([k]);
  for (let i = 0; i < 6; i++) seen.add((k = nextPractice(k, ALL, can)));
  assert.equal(seen.size, 6);
  assert.equal(possible("build", { models: [{ ru: "Да.", en: "" }], voice: false, structured: true }), false);
});

t("pick: one right reply and two from other conversations, stable for the same question", () => {
  const st = first();
  const models = modelsFor(st, mem, "Грант");
  assert.ok(models.length >= 2, "the first question has example answers");
  const opts = pickTask(st, mem, "Грант", models, 12345)!;
  assert.equal(opts.length, 3);
  assert.equal(opts.filter((o) => o.ok).length, 1);
  assert.ok(models.some((m) => m.ru === opts.find((o) => o.ok)!.ru));
  for (const o of opts.filter((x) => !x.ok)) {
    assert.ok(!models.some((m) => sameWords(m.ru, o.ru)), "a wrong option isn't also an example answer");
    assert.ok(tokens(o.ru).length >= 3 && o.en, o.ru);
    assert.ok(!/[{}[\]]/.test(o.ru), o.ru);
  }
  assert.deepEqual(pickTask(st, mem, "Грант", models, 12345), opts);
});

t("pick: works for questions across the whole bank", () => {
  let ok = 0;
  let tried = 0;
  for (const s of BANK.scenarios.slice(0, 20)) {
    for (const beat of s.beats.slice(0, 3)) {
      const st: State = { ...first(), cur: beat };
      const models = modelsFor(st, mem, "Грант");
      if (!models.length) continue;
      tried++;
      const opts = pickTask(st, mem, "Грант", models, beat.id.length * 7919);
      if (opts && opts.length === 3 && opts.filter((o) => o.ok).length === 1) ok++;
    }
  }
  assert.ok(tried > 30 && ok === tried, `${ok}/${tried}`);
});

t("build: tiles are the answer's words, never already in order", () => {
  for (let seed = 1; seed < 200; seed++) {
    const b = buildTask([{ ru: "Хорошо, спасибо! А у тебя?", en: "Fine, thanks! And you?" }], seed)!;
    assert.deepEqual([...b.tiles].sort(), ["Хорошо,", "спасибо!", "А", "у", "тебя?"].sort());
    assert.ok(!sameWords(b.tiles.join(" "), b.target.ru), b.tiles.join(" "));
  }
  assert.equal(buildTask([{ ru: "Да, конечно.", en: "" }, { ru: "Нет.", en: "" }], 1), null);
});

t("fill: blanks a real word (not the first), punctuation stays outside, three different options", () => {
  for (let seed = 1; seed < 100; seed++) {
    const f = fillTask([{ ru: "Я живу во Флориде с другом.", en: "I live in Florida with a friend." }], seed)!;
    assert.equal(f.answer, "Флориде");
    assert.equal(`${f.before} ${f.answer}${f.after}`, "Я живу во Флориде с другом.");
    assert.equal(new Set(f.options).size, 3);
    assert.ok(f.options.includes(f.answer));
  }
  const g = fillTask([{ ru: "Хорошо, спасибо! А у тебя?", en: "" }], 3)!;
  assert.equal(g.answer, "спасибо");
  assert.equal(`${g.before} ${g.answer}${g.after}`, "Хорошо, спасибо! А у тебя?");
});

t("fill and build: every scenario's first question has something to practise", () => {
  let n = 0;
  for (const s of BANK.scenarios) {
    const st: State = { ...first(), cur: s.beats[0] };
    const models = modelsFor(st, mem, "Грант");
    if (!models.length) continue;
    if (buildTask(models, 7) || fillTask(models, 7)) n++;
  }
  assert.ok(n >= BANK.scenarios.length * 0.9, `${n}/${BANK.scenarios.length}`);
});

console.log(`${passed} practice tests passed`);
