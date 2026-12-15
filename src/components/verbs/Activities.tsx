import { useEffect, useState } from "react";
import { Check, Eye, ListChecks, X } from "lucide-react";
import { verb } from "../../lib/verbs/data";
import { blanked, explainFill, explainMC, matches, scopeLabel, shuffle, ukLabel, type ExamQ, type Run } from "../../lib/verbs/logic";
import { AudioButtons, useSay } from "../Audio";
import { Button } from "../ui";
import { AspectTag, Choice, ConjTable, Feedback, FormNote, Highlighted, NextButton, PartnerLine, RunHeader, VerbHead, type VerbStore } from "./parts";

export type Finish = (r: { right: number; total: number; missed: number[] }) => void;
type Props<K extends Run["kind"]> = { run: Extract<Run, { kind: K }>; setRun: (r: Run) => void; store: VerbStore; onFinish: Finish; onExit: () => void };

// ---------------------------------------------------------------- A. flashcards

export function Flashcards({ run, setRun, store, onFinish, onExit }: Props<"cards">) {
  const n = run.queue[0];
  if (n == null) return null;
  const v = verb(n);
  const answer = (known: boolean) => {
    store.update((s) => ({ ...s, cards: { ...s.cards, [n]: known ? "known" : "hard" } }));
    store.mark(n, known, "cards");
    const rest = run.queue.slice(1);
    if (known) {
      const next = { ...run, queue: rest, done: run.done + 1, flipped: false, known: run.known + 1 };
      if (!rest.length) return onFinish({ right: next.known, total: run.total, missed: Object.keys(run.again).map(Number) });
      return setRun(next);
    }
    // a difficult card comes back a few cards later (at most twice)
    const times = (run.again[n] ?? 0) + 1;
    const back = times <= 2;
    const queue = back ? [...rest.slice(0, 3), n, ...rest.slice(3)] : rest;
    const next = { ...run, queue, again: { ...run.again, [n]: times }, flipped: false, hard: run.hard + (times === 1 ? 1 : 0), done: run.done + (back ? 0 : 1) };
    if (!queue.length) return onFinish({ right: run.known, total: run.total, missed: Object.keys(next.again).map(Number) });
    setRun(next);
  };
  return (
    <div className="mx-auto max-w-2xl">
      <RunHeader title="Flashcards" sub={scopeLabel(run.scope)} i={run.done} n={run.total} onExit={onExit} />
      <div key={`${n}:${run.again[n] ?? 0}`} className="card animate-rise p-6 text-center" data-flashcard={n}>
        <div className="flex justify-center"><VerbHead v={v} /></div>
        <div className="mt-4 flex justify-center"><AudioButtons text={v.inf} /></div>
        {run.again[n] ? <div className="mt-3 text-xs font-semibold text-warn">Again — you marked this one difficult</div> : null}
        {!run.flipped ? (
          <>
            <p className="mt-5 text-sm text-mist">Say what it means, then check.</p>
            <Button className="mt-3" onClick={() => setRun({ ...run, flipped: true })}><Eye className="size-4" /> Show the English</Button>
          </>
        ) : (
          <div className="mt-6 border-t border-white/[0.06] pt-5 text-left">
            <div className="text-center text-2xl font-semibold">{v.en}</div>
            {v.nuance && <div className="text-center text-sm text-mist">{v.nuance}</div>}
            <div className="mt-4 rounded-xl bg-white/[0.03] p-3">
              <div className="flex items-start gap-2">
                <Highlighted v={v} className="ru min-w-0 flex-1 text-lg leading-snug" />
                <AudioButtons text={v.ex.uk} compact />
              </div>
              <div className="mt-1 text-sm text-mist">{v.ex.en}</div>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-fog">{v.use}</p>
            <div className="mt-2"><PartnerLine v={v} /></div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => answer(false)}><X className="size-4" /> Difficult</Button>
              <Button onClick={() => answer(true)}><Check className="size-4" /> Known</Button>
            </div>
          </div>
        )}
      </div>
      <p className="mt-3 text-center text-xs text-faint">{run.known} known · {run.hard} difficult so far. Your marks are saved.</p>
    </div>
  );
}

// ---------------------------------------------------------------- B. multiple choice

export function MultipleChoice({ run, setRun, store, onFinish, onExit }: Props<"mc">) {
  const say = useSay();
  const q = run.qs[run.i];
  const picked = run.ans[run.i];
  useEffect(() => {
    if (picked == null) {
      const t = setTimeout(() => say(verb(q.v).inf), 300);
      return () => clearTimeout(t);
    }
  }, [run.i]); // eslint-disable-line react-hooks/exhaustive-deps
  const v = verb(q.v);
  const choose = (o: number) => {
    if (picked != null) return;
    const ans = [...run.ans];
    ans[run.i] = o;
    setRun({ ...run, ans });
    store.mark(q.v, o === q.v, "mc", verb(o).en);
  };
  const next = () => {
    if (run.i < run.qs.length - 1) return setRun({ ...run, i: run.i + 1 });
    const missed = run.qs.filter((x, k) => run.ans[k] !== x.v).map((x) => x.v);
    onFinish({ right: run.qs.length - missed.length, total: run.qs.length, missed });
  };
  return (
    <div className="mx-auto max-w-2xl">
      <RunHeader title="Multiple choice" sub={`${scopeLabel(run.scope)} · choose the English meaning`} i={run.i} n={run.qs.length} onExit={onExit} />
      <div key={run.i} className="card animate-rise p-5" data-mc={q.v}>
        <VerbHead v={v} />
        <div className="mt-3"><AudioButtons text={v.inf} /></div>
        <div className="mt-5 grid gap-2">
          {q.opts.map((o) => (
            <Choice key={o} disabled={picked != null} onClick={() => choose(o)} state={picked == null ? null : o === q.v ? "right" : o === picked ? "wrong" : null}>
              {verb(o).en}
            </Choice>
          ))}
        </div>
        {picked != null && (
          <Feedback ok={picked === q.v}>
            {picked !== q.v && <p className="text-sm text-fog">{explainMC(v, verb(picked))}</p>}
            <div className="flex items-start gap-2">
              <div className="min-w-0 flex-1"><Highlighted v={v} className="ru text-lg" /><div className="text-sm text-mist">{v.ex.en}</div></div>
              <AudioButtons text={v.ex.uk} compact />
            </div>
          </Feedback>
        )}
      </div>
      <NextButton disabled={picked == null} last={run.i === run.qs.length - 1} onClick={next} />
    </div>
  );
}

// ---------------------------------------------------------------- C. matching

export function Matching({ run, setRun, store, onFinish, onExit }: Props<"match">) {
  const say = useSay();
  const [selL, setSelL] = useState<number | null>(null);
  const [selR, setSelR] = useState<number | null>(null);
  const [bad, setBad] = useState<[number, number] | null>(null);
  const round = run.rounds[run.r];
  const total = run.rounds.reduce((a, r) => a + r.length, 0);
  const doneBefore = run.rounds.slice(0, run.r).reduce((a, r) => a + r.length, 0);
  const roundDone = run.doneL.length === round.length;

  const tryPair = (l: number, r: number) => {
    setSelL(null);
    setSelR(null);
    if (matches(l, r)) {
      const first = !run.missed.includes(l);
      store.mark(l, first, "match");
      say(verb(l).inf);
      setRun({ ...run, doneL: [...run.doneL, l], doneR: [...run.doneR, r], right1: run.right1 + (first ? 1 : 0) });
    } else {
      setBad([l, r]);
      setTimeout(() => setBad(null), 650);
      setRun({ ...run, missed: run.missed.includes(l) ? run.missed : [...run.missed, l], misses: run.misses + 1 });
    }
  };
  const pickL = (l: number) => {
    if (run.doneL.includes(l)) return;
    if (selR != null) return tryPair(l, selR);
    setSelL(selL === l ? null : l);
  };
  const pickR = (r: number) => {
    if (run.doneR.includes(r)) return;
    if (selL != null) return tryPair(selL, r);
    setSelR(selR === r ? null : r);
  };
  const nextRound = () => {
    if (run.r < run.rounds.length - 1) {
      const nr = run.rounds[run.r + 1];
      return setRun({ ...run, r: run.r + 1, left: shuffle(nr), right: shuffle(nr), doneL: [], doneR: [] });
    }
    onFinish({ right: run.right1, total, missed: run.missed });
  };
  const cell = (on: boolean, done: boolean, wrong: boolean) =>
    `min-h-12 w-full rounded-xl border px-3 py-2 text-left leading-tight transition-all ${done ? "border-accent/30 bg-accent/[0.07] text-accent-soft opacity-60" : wrong ? "animate-pulse border-danger bg-danger/10" : on ? "border-gold bg-gold/10" : "border-white/10 bg-white/[0.02] hover:border-white/20"}`;

  return (
    <div className="mx-auto max-w-3xl">
      <RunHeader title="Matching" sub={`${scopeLabel(run.scope)} · round ${run.r + 1} of ${run.rounds.length}`} i={doneBefore + run.doneL.length} n={total} onExit={onExit} />
      <p className="mb-3 text-sm text-mist">Tap a Ukrainian verb, then its English meaning. {run.misses ? <span className="text-warn">{run.misses} miss{run.misses === 1 ? "" : "es"} so far.</span> : null}</p>
      <div className="grid grid-cols-2 gap-2" data-match-round={run.r}>
        <div className="grid content-start gap-2">
          {run.left.map((l) => (
            <button key={l} className={cell(selL === l, run.doneL.includes(l), bad?.[0] === l)} onClick={() => pickL(l)} disabled={run.doneL.includes(l)} data-left={l}>
              <span className="ru text-[17px]">{ukLabel(verb(l))}</span>
            </button>
          ))}
        </div>
        <div className="grid content-start gap-2">
          {run.right.map((r) => (
            <button key={r} className={cell(selR === r, run.doneR.includes(r), bad?.[1] === r)} onClick={() => pickR(r)} disabled={run.doneR.includes(r)} data-right={r}>
              <span className="text-[14px]">{verb(r).en}</span>
            </button>
          ))}
        </div>
      </div>
      {roundDone && (
        <div className="card mt-4 animate-rise p-4 text-center">
          <div className="font-semibold">Round {run.r + 1} done{run.missed.filter((m) => round.includes(m)).length === 0 ? " — no misses!" : "."}</div>
          <Button className="mt-3" onClick={nextRound}>{run.r < run.rounds.length - 1 ? `Next round (${run.r + 2}/${run.rounds.length})` : "Finish"}</Button>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- D. fill in the blank

export function FillBlank({ run, setRun, store, onFinish, onExit }: Props<"fill">) {
  const [table, setTable] = useState(false);
  const q = run.qs[run.i];
  const v = verb(q.v);
  const picked = run.ans[run.i];
  const right = v.ex.form.toLowerCase();
  const ok = picked != null && picked.toLowerCase() === right;
  const choose = (o: string) => {
    if (picked != null) return;
    const ans = [...run.ans];
    ans[run.i] = o;
    setRun({ ...run, ans });
    store.mark(q.v, o.toLowerCase() === right, "fill", o);
  };
  const next = () => {
    setTable(false);
    if (run.i < run.qs.length - 1) return setRun({ ...run, i: run.i + 1 });
    const missed = run.qs.filter((x, k) => (run.ans[k] ?? "").toLowerCase() !== verb(x.v).ex.form.toLowerCase()).map((x) => x.v);
    onFinish({ right: run.qs.length - missed.length, total: run.qs.length, missed });
  };
  return (
    <div className="mx-auto max-w-2xl">
      <RunHeader title="Fill in the blank" sub={`${scopeLabel(run.scope)} · choose the right form`} i={run.i} n={run.qs.length} onExit={onExit} />
      <div key={run.i} className="card animate-rise p-5" data-fill={q.v}>
        <div className="text-xs font-semibold uppercase tracking-wider text-mist">Complete the sentence</div>
        <div className="ru mt-3 text-2xl leading-snug">{picked == null ? blanked(v) : <Highlighted v={v} />}</div>
        <div className="mt-1 text-mist">{v.ex.en}</div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {q.opts.map((o) => (
            <Choice key={o} ru disabled={picked != null} onClick={() => choose(o)} state={picked == null ? null : o.toLowerCase() === right ? "right" : o === picked ? "wrong" : null}>{o}</Choice>
          ))}
        </div>
        {picked != null && (
          <Feedback ok={ok}>
            {!ok && <p className="text-sm text-fog">{explainFill(v, picked)}</p>}
            <FormNote v={v} />
            <div className="flex items-center gap-2 text-sm text-mist"><AudioButtons text={v.ex.uk} compact /> Hear the whole sentence</div>
            <button className="justify-self-start text-sm font-semibold text-accent-soft" onClick={() => setTable(!table)}>{table ? "Hide" : "See"} all forms of {v.inf}</button>
            {table && <ConjTable v={v} />}
          </Feedback>
        )}
      </div>
      <NextButton disabled={picked == null} last={run.i === run.qs.length - 1} onClick={next} />
    </div>
  );
}

// ---------------------------------------------------------------- final assessment

const isRight = (q: ExamQ, a: string | null) => a != null && a.toLowerCase() === q.answer.toLowerCase();

export function Assessment({ run, setRun, store, onFinish, onExit }: Props<"exam">) {
  const q = run.qs[run.i];
  const v = verb(q.v);
  const picked = run.ans[run.i];
  const answered = run.ans.filter((a) => a != null).length;
  const score = run.qs.filter((x, k) => isRight(x, run.ans[k])).length;
  const choose = (o: string) => {
    if (picked != null) return;
    const ans = [...run.ans];
    ans[run.i] = o;
    setRun({ ...run, ans });
    store.mark(q.v, isRight(q, o), "exam", o);
  };
  const next = () => {
    if (run.i < run.qs.length - 1) return setRun({ ...run, i: run.i + 1 });
    const missed = run.qs.filter((x, k) => !isRight(x, run.ans[k])).map((x) => x.v);
    onFinish({ right: run.qs.length - missed.length, total: run.qs.length, missed });
  };
  const prompt = q.t === "mc" ? "What does it mean?" : q.t === "rev" ? "Which Ukrainian verb is it?" : "Complete the sentence";
  return (
    <div className="mx-auto max-w-2xl">
      <RunHeader title="Final assessment" sub={`${score} right of ${answered} answered · pass mark 80`} i={run.i} n={run.qs.length} onExit={onExit} />
      <div key={run.i} className="card animate-rise p-5" data-exam={q.t}>
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mist"><ListChecks className="size-4" /> {prompt}</div>
        {q.t === "mc" && (
          <div className="mt-3">
            <div className="ru text-4xl">{ukLabel(v)}</div>
            <div className="mt-3"><AudioButtons text={v.inf} /></div>
          </div>
        )}
        {q.t === "rev" && <div className="mt-3 text-2xl font-semibold">{v.en}{v.nuance && <span className="block text-sm font-normal text-mist">{v.nuance}</span>}</div>}
        {q.t === "fill" && (
          <div className="mt-3">
            <div className="ru text-2xl leading-snug">{picked == null ? blanked(v) : <Highlighted v={v} />}</div>
            <div className="mt-1 text-mist">{v.ex.en}</div>
          </div>
        )}
        <div className={`mt-5 grid gap-2 ${q.t === "mc" ? "" : "sm:grid-cols-2"}`}>
          {q.opts.map((o) => (
            <Choice key={o} ru={q.t !== "mc"} disabled={picked != null} onClick={() => choose(o)}
              state={picked == null ? null : o.toLowerCase() === q.answer.toLowerCase() ? "right" : o === picked ? "wrong" : null}>{o}</Choice>
          ))}
        </div>
        {picked != null && (
          <Feedback ok={isRight(q, picked)} title={isRight(q, picked) ? "Правильно!" : `The answer: ${q.answer}`}>
            <div className="flex flex-wrap items-center gap-2 text-sm"><span className="ru text-base">{v.st}</span><span className="text-mist">— {v.en}</span><AspectTag aspect={v.aspect} short /></div>
            {!isRight(q, picked) && <p className="text-xs text-faint">It's been added to your review list.</p>}
          </Feedback>
        )}
      </div>
      <NextButton disabled={picked == null} last={run.i === run.qs.length - 1} onClick={next} />
    </div>
  );
}
