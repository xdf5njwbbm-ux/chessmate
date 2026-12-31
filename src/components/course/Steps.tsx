import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Check, Eye, Lightbulb, MessageCircle, Mic, RotateCcw, Sparkles, Square, Volume2 } from "lucide-react";
import { sayAs, type Sentence } from "../../lib/expressions/data";
import { checkAnswer, checkReply, words, type Note, type Result } from "../../lib/expressions/logic";
import { EXTRA, TOPIC_LABEL, item } from "../../lib/course/content";
import {
  blanksFor, checkGaps, formalTalk, heardWords, promptOf, say as line, shuffle, type Mem, type Q, type Skill,
} from "../../lib/course/engine";
import { low, sim } from "../../lib/roleplay/understand";
import { useSession } from "../../state/session";
import { AudioButtons, SpeakPractice, useSay } from "../Audio";
import { Button, Spinner } from "../ui";
import { Feedback } from "../verbs/parts";
import { AnswerBox, Explained, useMic } from "../expressions/Practice";
import { useAiCheck } from "../expressions/Scenes";
import { Fold, Notes, Pair, RegTag, Rich, Uk, useForms } from "../expressions/parts";

/** First answers only: `ok`, whether help was used, and nothing recorded when we can't judge (null). */
export type Done = (ok: boolean | null, o?: { aided?: boolean }) => void;
type P = { q: Q; skill: Skill; done: Done };

const Kicker = ({ children, right }: { children: ReactNode; right?: ReactNode }) => (
  <div className="flex items-center justify-between gap-2"><span className="text-xs font-semibold uppercase tracking-wider text-mist">{children}</span>{right}</div>
);
const NewTag = () => <span className="inline-flex items-center gap-1 rounded-md bg-gold/15 px-1.5 py-0.5 text-[11px] font-semibold text-gold-bright"><Sparkles className="size-3" /> New sentence</span>;

/** The dictionary pieces of a sentence, picked out in gold. */
function goldFor(e: Sentence, forms: "m" | "f") {
  const keys = new Set(e.blanks.map((b) => words(forms === "f" && b.wF ? b.wF : b.w)[0]));
  return (w: string) => keys.has(words(w)[0]);
}

// ---------------------------------------------------------------- 1. learn

export function Learn({ q, i, n, done }: P & { i: number; n: number }) {
  const forms = useForms();
  const say = useSay();
  const [shown, setShown] = useState(false);
  const [speak, setSpeak] = useState(false);
  const e = item(q.n);
  const x = EXTRA[q.n];
  const text = sayAs(e, forms);
  useEffect(() => {
    const t = setTimeout(() => say(text), 400);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const a = line(x.ex.a, e, forms);
  const b = line(x.ex.b, e, forms);
  return (
    <div className="card animate-rise p-5" data-learn={q.n}>
      <Kicker right={<RegTag reg={e.reg} />}>New sentence {i + 1} of {n}</Kicker>
      <Uk text={text} gold={goldFor(e, forms)} className="mt-4 block text-[26px] leading-snug" />
      <div className="mt-3"><AudioButtons text={text} /></div>
      {!shown ? (
        <div className="mt-6 border-t border-white/[0.06] pt-5 text-center">
          <p className="text-sm text-mist">What do you think it means? Take a guess first.</p>
          <Button className="mt-3" onClick={() => { setShown(true); done(true); }}><Eye className="size-4" /> Show the meaning</Button>
        </div>
      ) : (
        <div className="mt-5 animate-fade-in">
          <div className="text-xl font-semibold leading-snug">{e.en}</div>
          <p className="mt-1 text-[15px] text-mist">{x.simple}</p>
          <div className="mt-4 flex gap-2 rounded-xl border border-gold/25 bg-gold/[0.06] px-3 py-2.5 text-[15px] leading-relaxed text-fog">
            <Lightbulb className="mt-1 size-4 shrink-0 text-gold" /><span><Rich>{x.pattern}</Rich></span>
          </div>
          <div className="mt-5 text-[11px] font-semibold uppercase tracking-wider text-mist">In a conversation</div>
          <div className="mt-2 grid gap-2">
            <div className="mr-8 rounded-2xl rounded-tl-md bg-white/[0.05] px-3.5 py-2.5"><Pair uk={a.uk} en={a.en} size="text-lg" /></div>
            <div className="ml-8 rounded-2xl rounded-tr-md bg-accent/15 px-3.5 py-2.5"><Pair uk={b.uk} en={b.en} size="text-lg" /></div>
          </div>
          <div className="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4">
            <Fold title="Word by word">
              <div className="grid gap-2.5">
                {e.words.map(([w, en, g], k) => (
                  <div key={k} className="grid grid-cols-[minmax(6.5rem,auto)_1fr] gap-x-3">
                    <div className="ru text-lg leading-tight text-white">{w.replace("/", " / ")}</div>
                    <div className="text-sm"><span className="text-white">{en}</span><span className="block text-mist"><Rich>{g}</Rich></span></div>
                  </div>
                ))}
              </div>
            </Fold>
          </div>
          {speak ? <div className="mt-4"><SpeakPractice text={text} refKey={`course:${q.n}`} label="Repeat it" /></div>
            : <Button className="mt-4" size="sm" variant="secondary" onClick={() => setSpeak(true)}><Mic className="size-4" /> Repeat it aloud</Button>}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 2. match

export function Match({ ids, done }: { ids: number[]; done: Done }) {
  const forms = useForms();
  const say = useSay();
  const [round, setRound] = useState(0);
  const left = useMemo(() => shuffle(ids), [ids, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const right = useMemo(() => {
    // a pair never sits side by side: that would give it away
    for (let k = 0; k < 30; k++) {
      const r = shuffle(ids);
      if (r.every((n, i) => n !== left[i])) return r;
    }
    return left.map((_, i) => left[(i + 1) % left.length]);
  }, [ids, left]);
  const [en, setEn] = useState<number | null>(null);
  const [uk, setUk] = useState<number | null>(null);
  const [ok, setOk] = useState<number[]>([]);
  const [wrong, setWrong] = useState<{ en: number; uk: number } | null>(null);
  const [misses, setMisses] = useState(0);
  const all = ok.length === ids.length;
  const text = (n: number) => sayAs(item(n), forms);
  const judge = (e: number, u: number) => {
    setEn(null);
    setUk(null);
    if (e !== u) { setWrong({ en: e, uk: u }); setMisses(misses + 1); return; }
    setWrong(null);
    say(text(e));
    const next = [...ok, e];
    setOk(next);
    if (next.length === ids.length) done(true);
  };
  const cell = (n: number, side: "en" | "uk") => {
    const matched = ok.includes(n);
    const on = side === "en" ? en === n : uk === n;
    const bad = wrong?.[side] === n;
    return (
      <button key={`${side}${n}`} disabled={matched} data-match={`${side}-${n}`} aria-pressed={on}
        onClick={() => { setWrong(null); if (side === "en") { if (uk != null) judge(n, uk); else setEn(on ? null : n); } else if (en != null) judge(en, n); else setUk(on ? null : n); }}
        className={`flex min-h-[4.75rem] w-full min-w-0 items-center rounded-xl border px-2.5 py-2 min-[360px]:px-3 text-left leading-snug transition-colors ${matched ? "border-accent/40 bg-accent/10 opacity-60" : bad ? "border-danger bg-danger/10" : on ? "border-gold bg-gold/10" : "border-white/10 bg-white/[0.02] hover:border-white/20"} ${side === "uk" ? "ru text-[15px] min-[360px]:text-[16px]" : "text-[14px] font-medium"}`}
        lang={side}>
        {side === "en" ? item(n).en : text(n)}
      </button>
    );
  };
  return (
    <div className="card animate-rise p-4" data-matching>
      <Kicker right={<span className="text-xs tabular-nums text-mist">{ok.length}/{ids.length}</span>}>Match the meanings</Kicker>
      <p className="mt-1 text-sm text-mist">Tap an English sentence, then its Ukrainian.</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <div className="grid min-w-0 content-start gap-2">{left.map((n) => cell(n, "en"))}</div>
        <div className="grid min-w-0 content-start gap-2">{right.map((n) => cell(n, "uk"))}</div>
      </div>
      {wrong && (
        <Feedback ok={false} title="Not a pair">
          <p className="text-sm leading-relaxed text-fog"><Rich>{`«${text(wrong.uk)}» means “${item(wrong.uk).en}”`}</Rich></p>
          <p className="text-sm leading-relaxed text-fog"><Rich>{`“${item(wrong.en).en}” is «${text(wrong.en)}»`}</Rich></p>
        </Feedback>
      )}
      {all && (
        <Feedback ok title={misses ? `All matched, with ${misses} miss${misses === 1 ? "" : "es"} on the way.` : "Чудово! All matched first time."}>
          <p className="text-sm text-fog">Recognising them is the easy part. Next, you'll remember them on your own.</p>
          <div><Button size="sm" variant="secondary" onClick={() => { setRound(round + 1); setOk([]); setMisses(0); }}><RotateCcw className="size-4" /> Shuffle and repeat</Button></div>
        </Feedback>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 3 and 7. recall from English

/** Extra help after a miss: the pattern to hold on to, in simple words. */
const Anchor = ({ n }: { n: number }) => (
  <div className="flex gap-2 rounded-xl border border-gold/25 bg-gold/[0.06] px-3 py-2.5 text-sm leading-relaxed text-fog"><Lightbulb className="mt-0.5 size-4 shrink-0 text-gold" /><span><Rich>{EXTRA[n].pattern}</Rich></span></div>
);

export function Recall({ q, skill, done }: P) {
  const forms = useForms();
  const e = promptOf(q);
  const [text, setText] = useState("");
  const [hint, setHint] = useState(0);
  const [r, setR] = useState<Result | null>(null);
  const [tries, setTries] = useState(0);
  const submit = () => {
    const x = checkAnswer(e, text, forms);
    if (x.verdict === "empty") return;
    setR(x);
    if (x.verdict === "english") return;
    if (!tries) done(x.verdict === "correct", { aided: hint > 0 });
    setTries(tries + 1);
  };
  const giveUp = () => {
    setR({ verdict: "wrong", notes: [{ kind: "tip", why: "Read it aloud twice, then try to type it from memory. It will come back soon." }], target: sayAs(e, forms), read: "", translit: false });
    if (!tries) done(false);
    setTries(tries + 1);
  };
  const first = sayAs(e, forms).split(" ").slice(0, 2).join(" ");
  return (
    <div className="card animate-rise p-5" data-recall={q.n} data-twist={q.twist ? "" : undefined}>
      <Kicker right={<span className="flex items-center gap-1.5">{q.twist && <NewTag />}<RegTag reg={e.reg} /></span>}>{q.again ? "Once more" : "Say it in Ukrainian"}</Kicker>
      <div className="mt-3 text-[22px] font-semibold leading-snug">{e.en}</div>
      {q.twist && <p className="mt-1 text-sm text-mist">Built from pieces you already know.</p>}
      <div className="mt-4"><AnswerBox value={text} onChange={setText} onSubmit={() => !r && submit()} disabled={!!r} placeholder="Українською, з пам'яті…" /></div>
      {hint > 0 && !r && (
        <div className="mt-3 flex flex-wrap items-center gap-1.5" data-hint>
          {e.vocab.map(([uk, en]) => <span key={uk} className="rounded-lg bg-white/[0.05] px-2 py-1 text-sm"><span className="ru text-base">{uk}</span> <span className="text-mist">· {en}</span></span>)}
          {hint > 1 && <span className="rounded-lg bg-gold/10 px-2 py-1 text-sm text-mist">Starts with <span className="ru text-base text-gold-bright">{first}…</span></span>}
        </div>
      )}
      {!r ? (
        <>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button disabled={!text.trim()} onClick={submit}>Check</Button>
            {hint < 2 && <Button variant="secondary" onClick={() => setHint(hint + 1)}><Lightbulb className="size-4" /> {hint ? "Another hint" : "Hint"}</Button>}
            <Button variant="ghost" className="!px-3" onClick={giveUp}>I don't remember</Button>
          </div>
          <p className="mt-3 text-xs text-faint">{hint ? "Answers with a hint are good practice, but don't count as remembered." : "Try from memory first. Latin letters work too."}</p>
        </>
      ) : (
        <>
          <Explained e={e} r={r} said={r.read || "-"} onRetry={() => { setR(null); setText(""); }} />
          {r.verdict !== "correct" && r.verdict !== "english" && <div className="mt-3 grid gap-2">{!q.twist && <Anchor n={q.n} />}{skill === "support" && <p className="text-sm text-mist">In simple words: {EXTRA[q.n].simple}</p>}</div>}
        </>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 4. speak

export function Speak({ q, done }: P) {
  const forms = useForms();
  const e = promptOf(q);
  const model = sayAs(e, forms);
  const [r, setR] = useState<{ r: Result; heard: string } | null>(null);
  const [shown, setShown] = useState(false);
  const [rated, setRated] = useState(false);
  const [tries, setTries] = useState(0);
  const mic = useMic((heard, alts) => {
    // the recogniser offers a few readings: take the kindest one
    const all = [heard, ...alts].map((h) => ({ heard: h, r: checkAnswer(e, h, forms) }));
    const best = all.find((x) => x.r.verdict === "correct") ?? all.find((x) => x.r.verdict === "almost") ?? all[0];
    setR(best);
    if (!tries && !rated) done(best.r.verdict === "correct");
    setTries(tries + 1);
  });
  const rate = (ok: boolean) => {
    setRated(true);
    done(ok, { aided: true }); // your own judgement: it counts as practice, not as proof
  };
  const ok = r?.r.verdict === "correct";
  return (
    <div className="card animate-rise p-5" data-say={q.n}>
      <Kicker right={<RegTag reg={e.reg} />}>{q.again ? "Say it once more" : "Say it aloud in Ukrainian"}</Kicker>
      <div className="mt-3 text-[22px] font-semibold leading-snug">{e.en}</div>
      {!r && !shown && (
        <>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            {mic.supported && (mic.on
              ? <button className="btn h-12 animate-pulse-ring bg-danger px-5 text-white" onClick={mic.toggle}><Square className="size-4 fill-white" /> Stop</button>
              : <Button size="lg" onClick={mic.toggle}><Mic className="size-5" /> Speak</Button>)}
            {!mic.on && <Button variant="secondary" className={mic.supported ? "" : "!h-12"} onClick={() => setShown(true)}><Eye className="size-4" /> Reveal the answer</Button>}
          </div>
          {mic.on && <div className="ru mt-4 min-h-7 text-lg text-mist">{mic.interim || "Listening…"}</div>}
          <p className="mt-4 text-xs text-faint">{mic.supported ? "Say the whole sentence from memory, at your own pace." : "This browser can't listen. Say it aloud from memory, then reveal it and compare."}</p>
        </>
      )}
      {shown && !r && (
        <div className="mt-5 animate-fade-in">
          <div className="rounded-xl bg-white/[0.04] p-4"><Uk text={model} className="block text-2xl leading-snug" /><div className="mt-3"><AudioButtons text={model} /></div></div>
          {!rated ? (
            <div className="mt-4">
              <p className="text-sm text-fog">Did you say it correctly before you looked?</p>
              <div className="mt-2 grid grid-cols-2 gap-2"><Button variant="secondary" onClick={() => rate(false)}>Not yet</Button><Button onClick={() => rate(true)}><Check className="size-4" /> Yes, I said it</Button></div>
            </div>
          ) : <p className="mt-4 text-sm text-mist">Now listen and say it along with the voice, once or twice.</p>}
          {mic.supported && rated && <Button className="mt-3" size="sm" variant="secondary" onClick={() => { setShown(false); }}><Mic className="size-4" /> Try saying it from memory</Button>}
        </div>
      )}
      {r && (
        <Feedback ok={ok} title={ok ? "Правильно! Clear and correct." : r.r.verdict === "english" ? "That sounded like English" : "Almost there"}>
          <div data-heard>
            <div className="ru flex flex-wrap gap-x-2 gap-y-1 text-xl leading-snug" lang="uk">
              {heardWords(ok ? r.heard : r.r.target, r.heard).map((w, k) => <span key={k} className={w.state === "ok" ? "text-accent-soft" : w.state === "unclear" ? "text-warn underline decoration-dotted underline-offset-4" : "text-faint line-through"}>{w.word}</span>)}
            </div>
            {!ok && <p className="mt-1 text-xs text-mist"><span className="text-accent-soft">Green</span> came through, <span className="text-warn">yellow</span> sounded different, <span className="line-through">crossed out</span> wasn't heard.</p>}
            <p className="mt-1 text-sm text-mist">The phone heard: <span className="ru text-base text-fog">{r.heard}</span></p>
          </div>
          {heardWords(r.r.target, r.heard).filter((w) => w.state === "unclear" && !ok).slice(0, 2).map((w) => <p key={w.word} className="text-sm text-fog">Work on <span className="ru text-base text-white">«{w.word.replace(/[.,!?…]/g, "")}»</span>: it came through as <span className="ru text-base text-warn">«{w.as}»</span>. Listen, then copy it slowly.</p>)}
          {!ok && <Notes notes={r.r.notes.filter((n) => n.kind !== "form" || tries > 1).slice(0, 3)} />}
          <div className="rounded-xl bg-black/20 p-3"><Uk text={model} className="block text-xl leading-snug" /><div className="mt-2"><AudioButtons text={model} /></div></div>
          <div className="flex flex-wrap gap-2"><Button size="sm" variant="secondary" onClick={() => setR(null)}><RotateCcw className="size-4" /> Say it again</Button></div>
        </Feedback>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 5. fill in the missing words

export function Fill({ q, skill, mem, done }: P & { mem: Mem | undefined }) {
  const forms = useForms();
  const { tokens, gaps } = useMemo(() => blanksFor(q.n, mem, skill, q.seed, forms), [q.n, q.seed, forms]); // eslint-disable-line react-hooks/exhaustive-deps
  const e = item(q.n);
  const [typed, setTyped] = useState<string[]>(() => gaps.map(() => ""));
  const [hint, setHint] = useState(skill === "support");
  const [res, setRes] = useState<ReturnType<typeof checkGaps> | null>(null);
  const [tries, setTries] = useState(0);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);
  const check = (vals = typed) => {
    const x = checkGaps(q.n, tokens, gaps, vals, forms);
    setRes(x);
    if (!tries) done(x.ok);
    setTries(tries + 1);
  };
  return (
    <div className="card animate-rise p-5" data-gap={q.n}>
      <Kicker>{gaps.length > 1 ? "Two words are missing" : "One word is missing"}</Kicker>
      <div className="ru mt-4 flex flex-wrap items-baseline gap-x-[0.35em] gap-y-2 text-2xl leading-relaxed" lang="uk">
        {tokens.map((t, i) => {
          const k = gaps.findIndex((g) => g.at === i);
          if (k < 0) return <span key={i}>{t}</span>;
          const [pre, post] = t.split(gaps[k].word);
          const state = res ? (res.each[k].ok ? "border-accent text-accent-soft" : "border-danger text-[#ffb3b3]") : "border-gold/60 text-gold-bright focus:border-gold";
          return (
            <span key={i} className="whitespace-nowrap">{pre}
              <input ref={(el) => { inputs.current[k] = el; }} value={typed[k]} disabled={!!res} aria-label={`Missing word ${k + 1}`} data-gap-input={k} lang="uk" autoCapitalize="off" autoCorrect="off" autoComplete="off" spellCheck={false}
                placeholder={hint ? `${gaps[k].word.slice(0, Math.max(1, Math.ceil(gaps[k].word.length / 3)))}…` : ""}
                onChange={(x) => setTyped(typed.map((v, j) => (j === k ? x.target.value : v)))}
                onKeyDown={(x) => { if (x.key !== "Enter") return; const empty = typed.findIndex((v) => !v.trim()); if (empty >= 0) inputs.current[empty]?.focus(); else check(); }}
                style={{ width: `${Math.max(4, gaps[k].word.length + 1.5)}ch`, fontSize: "inherit" }}
                className={`border-0 border-b-2 bg-transparent px-1 text-center outline-none placeholder:text-faint ${state}`} />{post}</span>
          );
        })}
      </div>
      <div className="mt-3 text-mist">{e.en}</div>
      {!res ? (
        <div className="mt-5 flex flex-wrap gap-2">
          <Button disabled={typed.some((v) => !v.trim())} onClick={() => check()}>Check</Button>
          {!hint && <Button variant="secondary" onClick={() => setHint(true)}><Lightbulb className="size-4" /> First letters</Button>}
          <Button variant="ghost" className="!px-3" onClick={() => check(gaps.map(() => ""))}>I don't know</Button>
        </div>
      ) : (
        <Feedback ok={res.ok} title={res.ok ? "Правильно!" : "Not quite. Here's why:"}>
          <Notes notes={res.each.map((x): Note => (x.ok ? { kind: "tip", why: x.why } : { kind: !x.from ? "missing" : sim(low(x.from), low(x.to)) >= 0.5 ? "form" : "word", from: x.from || undefined, to: x.to, why: x.why }))} />
          <div className="rounded-xl bg-black/20 p-3"><Pair uk={sayAs(e, forms)} en={e.en} /></div>
          {!res.ok && <div><Button size="sm" variant="secondary" onClick={() => { setTyped(typed.map((v, k) => (res.each[k].ok ? v : ""))); setRes(null); }}><RotateCcw className="size-4" /> Try again</Button></div>}
        </Feedback>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- 6. conversation

type Judged = { tone: "good" | "ok" | "bad"; title: string; notes: Note[]; corrected: string | null; said: string; ai?: boolean };

export function Talk({ q, skill, done }: P) {
  const forms = useForms();
  const say = useSay();
  const { tutorAI } = useSession();
  const askAi = useAiCheck();
  const e = item(q.n);
  const x = EXTRA[q.n];
  const vy = formalTalk(q.n);
  const [en, setEn] = useState(skill === "support");
  const [text, setText] = useState("");
  const [hint, setHint] = useState(false);
  const [v, setV] = useState<Judged | null>(null);
  const [busy, setBusy] = useState(false);
  const [tries, setTries] = useState(0);
  const natural = line(x.qa.a, e, forms);
  useEffect(() => {
    const t = setTimeout(() => say(x.qa.q[0]), 400);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const judge = async (value: string) => {
    if (busy || !value.trim()) return;
    const c = checkReply({ target: [q.n], replies: [] as never }, value, { forms, vy });
    if (c.verdict === "empty") return;
    const used = c.used === q.n;
    let out: Judged = { tone: c.verdict === "natural" ? "good" : c.verdict === "good" ? "ok" : "bad", title: c.verdict === "good" ? "No mistakes found, but not today's sentence" : c.headline, notes: c.notes, corrected: c.corrected, said: c.read };
    let ok: boolean | null = c.verdict === "natural" ? true : c.verdict === "fix" && used ? false : null;
    if (tutorAI && c.verdict !== "natural" && c.verdict !== "english") {
      setBusy(true);
      try {
        const a = await askAi({ who: "Співрозмовник", g: "f", vy, title: TOPIC_LABEL[x.topic], setting: "A short everyday conversation." }, { uk: x.qa.q[0], goal: x.qa.goal }, value);
        const k = a.correction;
        out = k ? { tone: "bad", title: "Something to improve", ai: true, said: c.read, corrected: k.corrected, notes: [{ kind: "grammar", why: k.explanation }, ...(k.natural && k.natural !== k.corrected ? [{ kind: "tip" as const, why: `More natural: «${k.natural}». ${k.why}` }] : [])] }
          : { tone: "good", title: "Natural and correct", ai: true, said: c.read, corrected: null, notes: [] };
      } catch { /* the built-in check still stands */ }
      setBusy(false);
    }
    setV(out);
    if (c.verdict === "english") return;
    if (!tries) done(ok, { aided: hint });
    setTries(tries + 1);
  };
  const mic = useMic((t) => { setText(t); judge(t); });
  return (
    <div className="card animate-rise p-5" data-talk={q.n}>
      <Kicker right={<span className="flex items-center gap-1.5"><span className="tag">{TOPIC_LABEL[x.topic]}</span></span>}>Conversation</Kicker>
      <div className="mt-4 mr-6 rounded-2xl rounded-tl-md bg-white/[0.05] px-4 py-3">
        <Uk text={x.qa.q[0]} className="block text-xl leading-snug" />
        {en && <div className="mt-1 text-sm text-mist">{x.qa.q[1]}</div>}
        <div className="mt-2 flex items-center gap-3 text-xs font-semibold text-mist">
          <button className="flex items-center gap-1 py-1 hover:text-fog" onClick={() => say(x.qa.q[0])}><Volume2 className="size-4" /> Listen</button>
          <button className="py-1 hover:text-fog" onClick={() => setEn(!en)}>{en ? "Hide English" : "English"}</button>
        </div>
      </div>
      <div className="mt-4 flex items-start gap-2 text-[15px] font-medium text-fog"><MessageCircle className="mt-0.5 size-4 shrink-0 text-gold" /><span>{x.qa.goal}</span></div>
      <div className="mt-2"><RegTag reg={vy ? "vy" : "ty"} /></div>
      {!v ? (
        <>
          <div className="mt-4"><AnswerBox value={mic.on ? mic.interim : text} onChange={setText} onSubmit={() => judge(text)} disabled={mic.on || busy} placeholder="Ваша відповідь…" /></div>
          {hint && <div className="mt-3 flex flex-wrap gap-1.5">{e.vocab.map(([uk, m]) => <span key={uk} className="rounded-lg bg-white/[0.05] px-2 py-1 text-sm"><span className="ru text-base">{uk}</span> <span className="text-mist">· {m}</span></span>)}</div>}
          <div className="mt-3 flex flex-wrap gap-2">
            <Button disabled={!text.trim() || busy || mic.on} onClick={() => judge(text)}>{busy ? <Spinner className="size-5 !text-ink-950" /> : "Reply"}</Button>
            {mic.supported && (mic.on ? <button className="btn h-11 animate-pulse-ring bg-danger px-4 text-white" onClick={mic.toggle}><Square className="size-4 fill-white" /> Stop</button>
              : <Button variant="secondary" onClick={mic.toggle}><Mic className="size-4" /> Speak</Button>)}
            {!hint && <Button variant="secondary" onClick={() => setHint(true)}><Lightbulb className="size-4" /> Hint</Button>}
            <Button variant="ghost" className="!px-3" onClick={() => { setV({ tone: "bad", title: "Here's a natural reply", notes: [], corrected: null, said: "" }); if (!tries) done(false); setTries(tries + 1); }}>Show a reply</Button>
          </div>
        </>
      ) : (
        <div className="mt-4 animate-rise" data-judged={v.tone}>
          {v.said && <div className="ml-6 rounded-2xl rounded-tr-md bg-accent/15 px-4 py-2.5"><span className="ru text-lg leading-snug" lang="uk">{v.said}</span></div>}
          <div className={`mt-3 rounded-xl px-4 py-3 ${v.tone === "good" ? "bg-accent/10" : v.tone === "ok" ? "bg-warn/10" : "bg-danger/10"}`}>
            <div className={`text-sm font-semibold ${v.tone === "good" ? "text-accent-soft" : v.tone === "ok" ? "text-warn" : "text-[#ffb3b3]"}`}>{v.title}{v.ai && <span className="font-normal text-mist"> · AI tutor</span>}</div>
            {v.notes.length > 0 && <div className="mt-1.5"><Notes notes={v.notes} /></div>}
            {v.corrected && <div className="mt-3"><Pair uk={v.corrected} size="text-lg" /></div>}
            <div className="mt-3 rounded-xl bg-black/20 p-3"><div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-mist">A natural reply</div><Pair uk={natural.uk} en={natural.en} size="text-lg" /></div>
            {v.tone !== "good" && <Button className="mt-3" size="sm" variant="secondary" onClick={() => { setV(null); setText(""); }}><RotateCcw className="size-4" /> Reply again</Button>}
          </div>
        </div>
      )}
    </div>
  );
}
