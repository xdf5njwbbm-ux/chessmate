// Run: npm run test:match — checks the Word Match word bank and rules.
import assert from "node:assert/strict";
import {
  WORDS, WM_LEVELS, accuracy, buildRound, fmtTime, freshSave, levelAt, mastered, matchPoints, nextDiff, plainRu, recordRound,
  roundBonus, russianOrder, struggling, trickyWords, wordById, wordsFromVocab, type WmSave, type WmWord,
} from "./wordMatch.ts";

// A small seeded generator so every run checks the same rounds.
function rng(seed: number) {
  return () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };
}

// ---- the bank
const counts = Object.fromEntries(WM_LEVELS.map((l) => [l, WORDS.filter((w) => w.level === l).length]));
for (const l of WM_LEVELS) assert.ok(counts[l] >= 80, `${l} has at least 80 words (has ${counts[l]})`);
assert.equal(new Set(WORDS.map((w) => w.id)).size, WORDS.length, "ids are unique");
assert.equal(new Set(WORDS.map((w) => w.en.toLowerCase())).size, WORDS.length, "English glosses are unique, so a round never has two right answers");
assert.equal(new Set(WORDS.map((w) => plainRu(w.ru).toLowerCase().replace(/ё/g, "е"))).size, WORDS.length, "Russian words are unique");
for (const w of WORDS) {
  assert.ok(w.en && w.ru, `${w.id} has both sides`);
  assert.match(plainRu(w.ru), /^[а-яё -]+$/i, `${w.id}: Russian is Cyrillic only`);
  assert.doesNotMatch(w.en, /[а-яё]/i, `${w.id}: English has no Cyrillic`);
  const marks = (w.ru.match(/́/g) ?? []).length;
  const words = w.ru.split(/[ ]+/);
  // every multi-syllable word carries one stress mark (ё is always stressed; "что", "до" etc. are one syllable)
  for (const part of words) {
    const vowels = (plainRu(part).match(/[аеёиоуыэюя]/gi) ?? []).length;
    const m = (part.match(/́/g) ?? []).length;
    if (vowels > 1 && !/ё/i.test(part) && !["потому", "до", "не", "тем"].includes(plainRu(part))) assert.equal(m, 1, `${w.id}: «${part}» has its stress marked`);
    if (m) assert.match(part, /[аеиоуыэюя]́/i, `${w.id}: stress mark sits on a vowel`);
    assert.ok(m <= 1, `${w.id}: at most one stress mark per word`);
  }
  assert.ok(marks <= words.length, `${w.id}: stress marks`);
}
assert.equal(wordById("a1:дом")?.en, "house");

// ---- difficulty
assert.equal(levelAt(0), "A1");
assert.equal(levelAt(1.5), "A2");
assert.equal(levelAt(9), "B2");
assert.ok(nextDiff(0, 0, 10_000) > nextDiff(0, 0, 30_000), "fast clean rounds climb faster");
assert.equal(nextDiff(0.3, 5, 40_000), 0.18, "several mistakes ease off");
assert.equal(nextDiff(0, 1, 9000), 0.05, "one mistake still inches forward");
assert.equal(nextDiff(0.05, 5, 40_000), 0, "never below zero");
assert.equal(nextDiff(1.02, 4, 40_000), 1, "never drops back below a level already reached");
assert.ok(nextDiff(3.9, 0, 5000) <= 3.99, "tops out inside B2");
let d = 0;
let rounds = 0;
while (levelAt(d) === "A1") {
  d = nextDiff(d, 0, 20_000);
  rounds++;
}
assert.ok(rounds >= 4 && rounds <= 8, `A2 takes a handful of clean rounds (took ${rounds})`);

// ---- scoring
assert.equal(matchPoints("A1", 1), 100);
assert.equal(matchPoints("A1", 3), 120, "streak adds 10 a match");
assert.equal(matchPoints("A1", 50), 200, "streak bonus is capped");
assert.equal(matchPoints("B2", 1), 200, "harder words are worth more");
assert.deepEqual(roundBonus(0, 4_000), { perfect: 200, speed: 240, total: 440 });
assert.deepEqual(roundBonus(2, 60_000), { perfect: 0, speed: 0, total: 0 });
assert.equal(accuracy(4, 0), 100);
assert.equal(accuracy(4, 4), 50);
assert.equal(accuracy(0, 0), 0);
assert.equal(fmtTime(65_400), "1:05");

// ---- the Russian column never lines up with the English
for (let s = 1; s < 300; s++) {
  const o = russianOrder(4, rng(s));
  assert.deepEqual([...o].sort(), [0, 1, 2, 3], "a permutation");
  assert.ok(o.every((v, k) => v !== k), "no Russian word sits beside its English");
}

// ---- rounds
const save0 = freshSave();
for (let s = 1; s < 400; s++) {
  const r = buildRound({ mode: "auto", save: save0, rng: rng(s) })!;
  assert.equal(r.length, 4);
  assert.ok(r.every((w) => w.level === "A1"), "a new player starts with beginner words");
  assert.equal(new Set(r.map((w) => w.en)).size, 4);
  assert.equal(new Set(r.map((w) => w.ru)).size, 4);
}
// partway to A2, A2 words start to appear — and only A1/A2
{
  const save: WmSave = { ...freshSave(), diff: 0.9 };
  const seen = new Set<string>();
  for (let s = 1; s < 300; s++) buildRound({ mode: "auto", save, rng: rng(s) })!.forEach((w) => seen.add(w.level));
  assert.deepEqual([...seen].sort(), ["A1", "A2"], "A2 words mix in near the top of A1");
}
for (const l of WM_LEVELS) {
  for (let s = 1; s < 60; s++) assert.ok(buildRound({ mode: l, save: save0, rng: rng(s) })!.every((w) => w.level === l), `${l} mode plays ${l}`);
}
// recent words are kept out when possible
{
  const first = buildRound({ mode: "A1", save: save0, rng: rng(7) })!;
  for (let s = 1; s < 60; s++) {
    const next = buildRound({ mode: "A1", save: save0, recent: first.map((w) => w.id), rng: rng(s) })!;
    assert.ok(next.every((w) => !first.some((f) => f.id === w.id)), "no repeats from the last round");
  }
}

// ---- progress
const round1: WmWord[] = ["a1:дом", "a1:вода", "a1:собака", "a1:книга"].map((id) => wordById(id)!);
let save = recordRound(freshSave(), { words: round1, missed: new Set(["a1:дом"]), mistakes: 1, ms: 12_000, points: 500, streak: 2, bestStreak: 2, auto: true }, 1000);
assert.equal(save.rounds, 1);
assert.equal(save.correct, 4);
assert.equal(save.mistakes, 1);
assert.equal(save.perfect, 0);
assert.equal(save.score, 500);
assert.equal(save.bestMs, 12_000);
assert.equal(save.diff, 0.05);
assert.ok(struggling(save.words["a1:дом"]), "a missed word is tricky");
assert.ok(!struggling(save.words["a1:вода"]));
assert.deepEqual(trickyWords(save).map((w) => w.id), ["a1:дом"]);
// tricky words come back
{
  let hits = 0;
  for (let s = 1; s < 200; s++) if (buildRound({ mode: "A1", save, rng: rng(s) })!.some((w) => w.id === "a1:дом")) hits++;
  assert.ok(hits > 80, `a tricky word comes back often (${hits}/199 rounds)`);
  for (let s = 1; s < 50; s++) {
    const r = buildRound({ mode: "tricky", save, rng: rng(s) })!;
    assert.ok(r.some((w) => w.id === "a1:дом"), "tricky mode always includes your tricky words");
    assert.ok(r.every((w) => w.level === "A1"), "and fills from the same level");
  }
}
// two clean rounds after the miss: no longer tricky, and mastered after enough
save = recordRound(save, { words: round1, missed: new Set(), mistakes: 0, ms: 8000, points: 900, streak: 6, bestStreak: 6, auto: false }, 2000);
assert.ok(struggling(save.words["a1:дом"]), "1 right, 1 wrong: still tricky until right outnumbers wrong");
assert.equal(save.diff, 0.05, "level modes don't move the Auto difficulty");
save = recordRound(save, { words: round1, missed: new Set(), mistakes: 0, ms: 9000, points: 900, streak: 10, bestStreak: 10, auto: true }, 3000);
assert.ok(!struggling(save.words["a1:дом"]), "2 right, 1 wrong, last right: not tricky any more");
assert.ok(mastered(save.words["a1:дом"]));
assert.equal(save.bestMs, 8000);
assert.equal(save.bestStreak, 10);
assert.equal(save.perfect, 2);
assert.equal(buildRound({ mode: "tricky", save, rng: rng(1) }) !== null, true, "tricky with nothing tricky still fills a round");

// ---- lesson words
const mine = wordsFromVocab([
  { id: "1", ru: "привет", stressed: "приве́т", en: "hi", level: "A1" },
  { id: "2", ru: "здравствуйте", stressed: "здра́вствуйте", en: "hello (formal)", level: "A1" },
  { id: "3", ru: "дела", stressed: "дела́", en: "things, affairs", level: "A1" },
  { id: "4", ru: "утро", stressed: "у́тро", en: "morning", level: "A1" },
  { id: "5", ru: "утро", stressed: "у́тро", en: "morning", level: "A1" },
  { id: "6", ru: "день", stressed: "день", en: "day", level: "A1" },
]);
assert.equal(mine.length, 5, "duplicates dropped");
assert.equal(mine.find((w) => w.id === "v:3")?.en, "things", "first gloss only");
assert.equal(buildRound({ mode: "mine", save: freshSave(), mine, rng: rng(3) })!.length, 4);
assert.equal(buildRound({ mode: "mine", save: freshSave(), mine: mine.slice(0, 3), rng: rng(3) }), null, "needs four words");

console.log(`wordMatch: ok — ${WORDS.length} words (${WM_LEVELS.map((l) => `${l} ${counts[l]}`).join(", ")})`);
