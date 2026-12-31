import { useMemo, useRef, useState } from "react";
import { ArrowLeftRight, Check, Eye, Lightbulb, Mic, RotateCcw, Square, X } from "lucide-react";
import { expr, sayAs, type Expression, type Sentence } from "../../lib/expressions/data";
import { KIND_LABEL, checkAnswer, expand, gaps, pretty, scopeLabel, shuffle, words, type Result, type Run } from "../../lib/expressions/logic";
import { canRecognize, listen, stopSpeaking, type Listening } from "../../lib/speech";
import { useToast } from "../../state/toast";
import { AudioButtons } from "../Audio";
import { Button } from "../ui";
import { Feedback, NextButton, RunHeader } from "../verbs/parts";
import { Notes, Pair, RegTag, Uk, useForms, type ExprStore } from "./parts";

type Props = { run: Run; setRun: (r: Run) => void; store: ExprStore; onFinish: (r: Run) => void; onExit: () => void };
type QProps = { e: Expression; first: (ok: boolean, counts?: boolean) => void };

/** One practice session: header, the current question, and moving on. Your place is saved after every answer. */
export function Practice({ run, setRun, store, onFinish, onExit }: Props) {
  const n = run.queue[run.i];
  const [answered, setAnswered] = useState(false);
  if (n == null) return null;
  const e = expr(n);
  const last = run.i >= run.queue.length - 1;
  /** Only the first try counts; retries are for learning. `counts` false: leave the activity's accuracy alone. */
  const first = (ok: boolean, counts = true) => {
    if (answered) {
      // got there on a retry: that completes the expression here, without touching accuracy
      if (ok && counts) store.done(n, run.kind);
      return;
    }
    setAnswered(true);
    store.mark(n, ok, counts ? run.kind : null);
    setRun({ ...run, right: run.right + (ok ? 1 : 0), missed: ok || run.missed.includes(n) ? run.missed : [...run.missed, n] });
  };
  const next = (r: Run = run) => {
    stopSpeaking();
    setAnswered(false);
    if (r.i >= r.queue.length - 1) onFinish(r);
    else setRun({ ...r, i: r.i + 1 });
  };
  /** Leaving after answering: come back to the next question, not the same one. */
  const exit = () => {
    if (answered && !last) setRun({ ...run, i: run.i + 1 });
    onExit();
  };
  const known = (ok: boolean) => {
    store.mark(n, ok, "cards");
    const again = run.missed.includes(n);
    // a card that needs practice comes back once, a few cards later
    const queue = ok || again ? run.queue : [...run.queue.slice(0, run.i + 4), n, ...run.queue.slice(run.i + 4)];
    next({ ...run, queue, right: run.right + (ok && !again ? 1 : 0), missed: ok || again ? run.missed : [...run.missed, n] });
  };
  return (
    <div className="mx-auto max-w-2xl" data-practice={run.kind}>
      <RunHeader title={KIND_LABEL[run.kind]} sub={scopeLabel(run.scope)} i={run.i} n={run.queue.length} onExit={exit} />
      {run.kind === "cards" ? (
        <Card key={run.i} e={e} rev={!!run.rev} again={run.missed.includes(n)} onRev={() => setRun({ ...run, rev: !run.rev })} onAnswer={known} />
      ) : (
        <>
          {run.kind === "translate" && <Translate key={run.i} e={e} first={first} />}
          {run.kind === "fill" && <Fill key={run.i} e={e} first={first} />}
          {run.kind === "speak" && <Speak key={run.i} e={e} first={first} />}
          <NextButton disabled={!answered} last={last} onClick={() => next()} />
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- A. flashcards

function Card({ e, rev, again, onRev, onAnswer }: { e: Expression; rev: boolean; again: boolean; onRev: () => void; onAnswer: (known: boolean) => void }) {
  const forms = useForms();
  const [flipped, setFlipped] = useState(false);
  const text = sayAs(e, forms);
  const uk = <div><Uk text={text} className="block text-2xl leading-snug" /><div className="mt-3 flex justify-center"><AudioButtons text={text} /></div></div>;
  const en = <div className="text-xl font-semibold leading-snug text-fog">{e.en}</div>;
  return (
    <div className="card animate-rise p-5 text-center" data-flashcard={e.n}>
      <div className="flex items-center justify-between gap-2">
        <RegTag reg={e.reg} />
        <button className="btn btn-ghost h-8 px-2.5 text-xs" onClick={() => { onRev(); setFlipped(false); }} data-reverse><ArrowLeftRight className="size-4" /> {rev ? "Ukrainian first" : "English first"}</button>
      </div>
      <div className="mt-6">{rev ? en : uk}</div>
      {again && <div className="mt-3 text-xs font-semibold text-warn">Again: you marked this one “needs practice”</div>}
      {!flipped ? (
        <>
          <p className="mt-6 text-sm text-mist">{rev ? "Say it in Ukrainian, then check." : "Say what it means, then check."}</p>
          <Button className="mt-3" onClick={() => setFlipped(true)}><Eye className="size-4" /> {rev ? "Show the Ukrainian" : "Show the English"}</Button>
        </>
      ) : (
        <div className="mt-6 animate-fade-in border-t border-white/[0.06] pt-6">
          {rev ? uk : en}
          <div className="mt-6 grid grid-cols-2 gap-2">
            <Button variant="secondary" className="!px-2" onClick={() => onAnswer(false)}><X className="size-4" /> Needs practice</Button>
            <Button onClick={() => onAnswer(true)}><Check className="size-4" /> Known</Button>
          </div>
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- answers explained

const TITLE: Record<Result["verdict"], string> = { correct: "Правильно!", almost: "Almost. Here's what to fix:", wrong: "Not yet. Here's why:", english: "In Ukrainian, please", empty: "" };

/** A couple of other correct ways to say it, each a word or two away from the lesson's version. */
function others(e: Sentence, said: string): string[] {
  const own = new Set(words(e.uk));
  const away = (w: string[]) => Math.abs(w.filter((x) => !own.has(x)).length - 1.5);
  const skip = new Set([words(e.uk).join(" "), words(said).join(" "), ...(e.ukF ? [words(e.ukF).join(" ")] : [])]);
  const out: string[] = [];
  for (const a of [...e.accept].sort((x, y) => Number(x.reg !== e.reg) - Number(y.reg !== e.reg))) {
    const s = expand(a.p).map(words).filter((w) => !skip.has(w.join(" ")) && w.length >= Math.min(3, own.size)).sort((x, y) => away(x) - away(y))[0];
    if (s && out.length < 2) { out.push(pretty(s, e)); skip.add(s.join(" ")); }
  }
  return out;
}

export function Explained({ e, r, said, label = "Correct answer", onRetry }: { e: Sentence; r: Result; said: string; label?: string; onRetry: () => void }) {
  const forms = useForms();
  const ok = r.verdict === "correct";
  const model = sayAs(e, forms);
  if (r.verdict === "english")
    return <Feedback ok={false} title={TITLE.english}><Notes notes={r.notes} /><div><Button size="sm" variant="secondary" onClick={onRetry}><RotateCcw className="size-4" /> Try again</Button></div></Feedback>;
  const alt = others(e, r.read);
  const fixed = r.verdict === "almost" && r.target !== model ? r.target : null;
  return (
    <Feedback ok={ok} title={r.read ? TITLE[r.verdict] : "Here's the answer:"}>
      {r.translit && <div className="text-sm text-mist">Read as: <span className="ru text-base text-fog">{r.read}</span></div>}
      <Notes notes={r.notes} />
      {fixed && <div><div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-mist">Your sentence, fixed</div><Pair uk={fixed} size="text-lg" /></div>}
      <div className="rounded-xl bg-black/20 p-3" data-answer>
        <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-mist">{label}</div>
        <Pair uk={model} en={e.en} />
        {alt.length > 0 && <div className="mt-2 border-t border-white/[0.06] pt-2 text-sm text-mist">Also correct:{alt.map((a) => <span key={a} className="ru block text-base leading-snug text-fog" lang="uk">{a}</span>)}</div>}
      </div>
      {!ok && said !== "" && <div><Button size="sm" variant="secondary" onClick={onRetry}><RotateCcw className="size-4" /> Try again</Button></div>}
    </Feedback>
  );
}

export function AnswerBox({ value, onChange, onSubmit, disabled, placeholder }: { value: string; onChange: (v: string) => void; onSubmit: () => void; disabled?: boolean; placeholder: string }) {
  return (
    <textarea className="field ru min-h-20 resize-none !text-lg" rows={2} lang="uk" autoCapitalize="sentences" autoCorrect="off" spellCheck={false} value={value} disabled={disabled} placeholder={placeholder}
      onChange={(x) => onChange(x.target.value)}
      onKeyDown={(x) => { if (x.key === "Enter" && !x.shiftKey) { x.preventDefault(); onSubmit(); } }} />
  );
}

// ---------------------------------------------------------------- D. translation

function Translate({ e, first }: QProps) {
  const forms = useForms();
  const [text, setText] = useState("");
  const [r, setR] = useState<Result | null>(null);
  const [hint, setHint] = useState(false);
  const submit = (value = text) => {
    const x = checkAnswer(e, value, forms);
    if (x.verdict === "empty") return;
    setR(x);
    if (x.verdict !== "english") first(x.verdict === "correct");
  };
  const giveUp = () => {
    setR({ verdict: "wrong", notes: [{ kind: "tip", why: "Read it aloud once or twice. It's on your practice list now, so it will come back." }], target: sayAs(e, forms), read: "", translit: false });
    first(false);
  };
  return (
    <div className="card animate-rise p-5" data-translate={e.n}>
      <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-wider text-mist">Translate into Ukrainian</span><RegTag reg={e.reg} /></div>
      <div className="mt-3 text-xl font-semibold leading-snug">{e.en}</div>
      <div className="mt-4"><AnswerBox value={text} onChange={setText} onSubmit={() => !r && submit()} disabled={!!r} placeholder="Українською…" /></div>
      {hint && <div className="mt-3 flex flex-wrap gap-1.5">{e.vocab.map(([uk, en]) => <span key={uk} className="rounded-lg bg-white/[0.05] px-2 py-1 text-sm"><span className="ru text-base">{uk}</span> <span className="text-mist">· {en}</span></span>)}</div>}
      {!r ? (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button disabled={!text.trim()} onClick={() => submit()}>Check</Button>
            {!hint && <Button variant="secondary" onClick={() => setHint(true)}><Lightbulb className="size-4" /> Hint</Button>}
            <Button variant="ghost" className="!px-3" onClick={giveUp}>Show answer</Button>
          </div>
          <p className="mt-3 text-xs text-faint">No Ukrainian keyboard? Latin letters work too: “dai meni znaty”.</p>
        </>
      ) : <Explained e={e} r={r} said={text} onRetry={() => setR(null)} />}
    </div>
  );
}

// ---------------------------------------------------------------- E. fill in the blank

function Fill({ e, first }: QProps) {
  const forms = useForms();
  const g = useMemo(() => {
    const x = gaps(e, forms);
    return { ...x, gaps: x.gaps.map((y) => ({ ...y, options: shuffle(y.options) })) };
  }, [e, forms]);
  const [pick, setPick] = useState<(string | null)[]>(() => g.gaps.map(() => null));
  const [checked, setChecked] = useState(false);
  const right = g.gaps.map((x, i) => pick[i] === x.answer);
  const ok = right.every(Boolean);
  const check = () => { setChecked(true); first(ok); };
  return (
    <div className="card animate-rise p-5" data-fill={e.n}>
      <div className="text-xs font-semibold uppercase tracking-wider text-mist">Complete the sentence</div>
      <div className="ru mt-3 text-2xl leading-relaxed" lang="uk">
        {g.gaps.map((x, i) => (
          <span key={i}>{x.before}<span className={`mx-0.5 inline-block min-w-16 border-b-2 px-1 text-center ${checked ? (right[i] ? "border-accent text-accent-soft" : "border-danger text-[#ffb3b3]") : pick[i] ? "border-gold text-gold-bright" : "border-white/30 text-faint"}`}>{pick[i] ?? (g.gaps.length > 1 ? i + 1 : "?")}</span></span>
        ))}{g.tail}
      </div>
      <div className="mt-2 text-mist">{e.en}</div>
      <div className="mt-5 grid gap-3">
        {g.gaps.map((x, i) => (
          <div key={i} className="flex items-start gap-3">
            {g.gaps.length > 1 && <span className="mt-2 w-4 shrink-0 text-sm font-semibold text-mist">{i + 1}</span>}
            <div className="flex flex-wrap gap-2">
              {x.options.map((o) => (
                <button key={o} disabled={checked} data-on={pick[i] === o} className="chip ru !text-lg !font-normal" onClick={() => setPick(pick.map((p, k) => (k === i ? o : p)))}>{o}</button>
              ))}
            </div>
          </div>
        ))}
      </div>
      {!checked ? <Button className="mt-5" disabled={pick.some((p) => !p)} onClick={check}>Check</Button> : (
        <Feedback ok={ok} title={ok ? "Правильно!" : "Not quite. Here's why:"}>
          <Notes notes={g.gaps.map((x, i) => (right[i] ? { kind: "tip" as const, why: x.why } : { kind: "form" as const, from: pick[i]!, to: x.answer, why: x.why }))} />
          {ok ? <div className="rounded-xl bg-black/20 p-3"><Pair uk={sayAs(e, forms)} en={e.en} /></div>
            : <div><Button size="sm" variant="secondary" onClick={() => { setChecked(false); setPick(pick.map((p, i) => (right[i] ? p : null))); }}><RotateCcw className="size-4" /> Try again</Button></div>}
        </Feedback>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- F. speaking

/** Tap, speak Ukrainian, get the text back. Shared by speaking practice and the role-plays. */
export function useMic(onHeard: (text: string, alternatives: string[]) => void) {
  const toast = useToast();
  const rec = useRef<Listening | null>(null);
  const [on, setOn] = useState(false);
  const [interim, setInterim] = useState("");
  const toggle = async () => {
    if (rec.current) return rec.current.stop();
    stopSpeaking();
    setInterim("");
    try {
      rec.current = listen(setInterim);
      setOn(true);
      const { transcript, alternatives } = await rec.current.result;
      if (transcript) onHeard(transcript, alternatives);
      else toast({ title: "Nothing came through. Try again closer to the mic, or type it." });
    } catch (e) {
      toast({ title: (e as Error).message, tone: "error" });
    } finally {
      rec.current = null;
      setOn(false);
      setInterim("");
    }
  };
  return { on, interim, toggle, supported: canRecognize() };
}

function Speak({ e, first }: QProps) {
  const forms = useForms();
  const [heard, setHeard] = useState("");
  const [typed, setTyped] = useState("");
  const [r, setR] = useState<{ r: Result; e: Expression } | null>(null);
  const [hint, setHint] = useState(false);
  const judge = (text: string, voice: boolean) => {
    // any lesson expression that suits the situation is a right answer
    const all = [e, ...(e.also ?? []).map(expr)].map((x) => ({ e: x, r: checkAnswer(x, text, forms) }));
    const best = all.find((x) => x.r.verdict === "correct") ?? all.find((x) => x.r.verdict === "almost") ?? all[0];
    if (best.r.verdict === "empty") return;
    setHeard(text);
    setR(best);
    const ok = best.r.verdict === "correct";
    if (best.r.verdict === "english") return;
    first(ok, voice); // typed answers say nothing about your speaking, so they don't count as it
  };
  const mic = useMic((t) => judge(t, true));
  return (
    <div className="card animate-rise p-5" data-speak={e.n}>
      <div className="text-xs font-semibold uppercase tracking-wider text-mist">Situation</div>
      <div className="mt-2 text-xl font-semibold leading-snug">{e.situation}</div>
      <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-mist">Answer in Ukrainian. <RegTag reg={e.reg} /></div>
      {hint && <div className="mt-3 rounded-xl bg-white/[0.04] px-3 py-2 text-sm text-fog">Say: “{e.en}”</div>}
      {!r ? (
        <>
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {mic.supported && (mic.on
              ? <button className="btn h-11 animate-pulse-ring bg-danger px-4 text-white" onClick={mic.toggle}><Square className="size-4 fill-white" /> Stop</button>
              : <Button onClick={mic.toggle}><Mic className="size-[18px]" /> Speak</Button>)}
            {!hint && <Button variant="secondary" onClick={() => setHint(true)}><Lightbulb className="size-4" /> Hint</Button>}
            <Button variant="ghost" className="!px-3" onClick={() => { setR({ e, r: { verdict: "wrong", notes: [{ kind: "tip", why: "Listen, then say it aloud with the audio." }], target: sayAs(e, forms), read: "", translit: false } }); first(false, false); }}>Show answer</Button>
          </div>
          {mic.on && <div className="ru mt-3 min-h-7 text-lg text-mist">{mic.interim || "Listening…"}</div>}
          <div className="mt-4 border-t border-white/[0.06] pt-4">
            <div className="mb-2 text-sm text-mist">{mic.supported ? "Can't talk right now? Type it. Typed answers aren't counted as speaking." : "This browser can't recognise speech, so type your answer. Chrome, Edge and Safari can listen."}</div>
            <AnswerBox value={typed} onChange={setTyped} onSubmit={() => judge(typed, false)} placeholder="Українською…" />
            {typed.trim() && <Button size="sm" className="mt-2" onClick={() => judge(typed, false)}>Check</Button>}
          </div>
        </>
      ) : (
        <>
          {heard && <div className="mt-4 text-sm text-mist">You said: <span className="ru text-lg text-white">{heard}</span></div>}
          <Explained e={r.e} r={r.r} said={heard || "-"} label="Expected response" onRetry={() => { setR(null); setHeard(""); }} />
        </>
      )}
    </div>
  );
}

