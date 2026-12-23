// The chess tutor's shared state, so the panel beside the board and the phone pop-up show the
// same question. The engine and its question bank (every lesson in the course) load on demand.
//
// Between moves: a question waits for you. Answer it whenever you like; it stays until you do,
// however many moves are played. Once it's answered, the next one comes after the opponent's
// next move (or straight away with "Next question").

import { useSyncExternalStore } from "react";
import type { Ctx, Level, Question, Result, Tutor, TutorState } from "../lib/tutor/engine";
import { api } from "../lib/api";
import { loadSave, writeSave } from "../lib/saved";
import { lessonInProgress } from "../lib/lessonRun";

export type TutorSummary = ReturnType<Tutor["summary"]>;
export type TutorSnap = {
  status: "idle" | "loading" | "ready" | "error";
  uid: string | null;
  q: Question | null;
  r: Result | null;
  sum: TutorSummary | null;
};

let snap: TutorSnap = { status: "idle", uid: null, q: null, r: null, sum: null };
let tutor: Tutor | null = null;
let key = "";
let lastPly: number | null = null;
let loading: Promise<void> | null = null;
const subs = new Set<() => void>();

function emit() {
  snap = tutor
    ? { status: "ready", uid: snap.uid, q: tutor.s.current, r: tutor.s.result, sum: tutor.summary() }
    : { ...snap, q: null, r: null, sum: null };
  subs.forEach((f) => f());
}
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
export const tutorGet = () => snap;
export const useTutor = () => useSyncExternalStore(subscribe, tutorGet, tutorGet);

const save = () => tutor && snap.uid && writeSave<TutorState>(snap.uid, "tutor", tutor.s);

/** What you've done in the course: completed lessons and the one you're on. */
async function progress(uid: string, level: Level): Promise<{ taught: string[]; current: string | null }> {
  const cur = await api.curriculum();
  const taught = cur.levels.flatMap((l) => l.lessons.filter((x) => x.completed).map((x) => x.id));
  const mine = cur.levels.find((l) => l.code === level && !l.locked);
  const current = lessonInProgress(uid) ?? mine?.lessons.find((x) => !x.completed)?.id ?? null;
  return { taught, current };
}

/** Load the tutor for this account (once; again only if your level, forms or plan change). */
export function tutorEnsure(uid: string, base: { level: Level; forms: "m" | "f"; levels?: Level[] }): Promise<void> {
  const k = `${uid}|${base.level}|${base.forms}|${base.levels?.join(",") ?? ""}`;
  if (k === key && (tutor || loading)) return loading ?? Promise.resolve();
  key = k;
  if (!tutor || snap.uid !== uid) {
    snap = { status: "loading", uid, q: null, r: null, sum: null };
    subs.forEach((f) => f());
  }
  loading = (async () => {
    try {
      const [engine, bank, prog] = await Promise.all([
        import("../lib/tutor/engine"),
        import("../generated/tutor.json").then((m) => m.default as unknown as import("../lib/tutor/engine").Bank),
        progress(uid, base.level).catch(() => ({ taught: [] as string[], current: null })),
      ]);
      if (key !== k) return;
      const ctx: Ctx = { ...base, ...prog };
      const saved = tutor && snap.uid === uid ? tutor.s : loadSave<TutorState>(uid, "tutor");
      tutor = new engine.Tutor(bank, ctx, saved);
      snap = { ...snap, uid };
      tutor.question();
      save();
      emit();
    } catch {
      if (key === k) {
        snap = { status: "error", uid, q: null, r: null, sum: null };
        subs.forEach((f) => f());
      }
    } finally {
      if (key === k) loading = null;
    }
  })();
  return loading;
}

/** After the opponent's move: once the last question is answered, the next one is ready. */
export function tutorMove(ply: number) {
  if (ply === lastPly) return;
  lastPly = ply;
  if (!tutor || !tutor.s.result) return;
  tutor.next();
  save();
  emit();
}

/** Straight on to the next question. */
export function tutorNext() {
  if (!tutor) return;
  tutor.next();
  save();
  emit();
}

/** Answers the question on screen. Missed words go into your review deck; every answer counts as practice. */
export function tutorAnswer(value: string, opts: { hinted?: boolean } = {}): { result: Result | null; practice: Promise<{ new_achievements?: string[] } | null> } {
  if (!tutor || !tutor.s.current || tutor.s.result) return { result: tutor?.s.result ?? null, practice: Promise.resolve(null) };
  const q = tutor.s.current;
  const missedBefore = q.item.startsWith("v:") ? (tutor.s.words[q.item.slice(2)] ?? 0) : 0;
  const result = tutor.answer(value, opts);
  save();
  emit();
  if (!result) return { result, practice: Promise.resolve(null) };
  // a word you missed goes into your review deck (marked "again"); getting it right later counts there too
  if (q.item.startsWith("v:")) {
    const id = q.item.slice(2);
    if (!result.ok) api.addWords([id]).then(() => api.recordReview("word", id, 0)).catch(() => {});
    else if (missedBefore > 0) api.recordReview("word", id, result.close || result.hinted ? 1 : 2).catch(() => {});
  }
  const practice = api.recordPractice("phrase", result.ok, `tutor:${q.lesson}`).catch(() => null);
  return { result, practice };
}

/** The question waiting for an answer, if any (for the phone's bottom bar). */
export const tutorPending = (s: TutorSnap) => (s.q && !s.r ? s.q : null);
