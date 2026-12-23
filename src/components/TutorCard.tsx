import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, Check, ChevronDown, ChevronUp, Delete, GraduationCap, Lightbulb, ListChecks, RotateCcw, Send, Target, Volume2, X } from "lucide-react";
import type { Question, Result } from "../lib/tutor/engine";
import { plain } from "../lib/ukrainian";
import { useSession, useEntitlements } from "../state/session";
import { useLive } from "../state/live";
import { tutorAnswer, tutorEnsure, tutorNext, useTutor, type TutorSummary } from "../state/tutorStore";
import { SpeakPractice, useSay } from "./Audio";
import { WhyWrong } from "./WhyWrong";
import { revealInPanel } from "./MoveQuestion";
import { LevelBadge, Spinner } from "./ui";

/** Starts (or picks up) the tutor for this account. */
export function useTutorSetup(enabled: boolean) {
  const { uid, profile } = useSession();
  const ent = useEntitlements();
  useEffect(() => {
    if (!enabled || !uid || !profile) return;
    tutorEnsure(uid, { level: profile.ru_level ?? "A1", forms: profile.ru_forms === "f" ? "f" : "m", levels: ent.levels }).catch(() => {});
  }, [enabled, uid, profile?.ru_level, profile?.ru_forms, ent.levels.join(",")]); // eslint-disable-line react-hooks/exhaustive-deps
}

const EN_OPTIONS = new Set(["meaning", "ua-en"]);

/**
 * The tutor between moves: one lesson topic at a time, five or more questions that get harder
 * as you get them right, with the reason and an example whenever you don't.
 */
export function TutorCard() {
  const t = useTutor();
  const [notes, setNotes] = useState(false);
  if (t.status === "loading" || t.status === "idle") {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-white/10 p-3 text-sm text-mist">
        <Spinner className="size-4" /> Your tutor is getting the next question ready…
      </div>
    );
  }
  if (t.status === "error" || !t.q || !t.sum) {
    return <div className="rounded-2xl border border-white/10 p-3 text-sm text-mist">The tutor couldn't load. Check your connection, then switch to Talk or Lesson and back.</div>;
  }
  return (
    <div className="rounded-2xl border border-accent/25 bg-accent/[0.05] p-3" data-tutor={t.q.kind}>
      <Header sum={t.sum} r={t.r} />
      <QuestionView key={t.q.id} q={t.q} r={t.r} />
      <button className="mt-3 flex items-center gap-1 text-xs font-semibold text-mist hover:text-fog" onClick={() => setNotes(!notes)} data-tutor-notes>
        <ListChecks className="size-3.5" /> Your progress {notes ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
      </button>
      {notes && <Notes sum={t.sum} />}
    </div>
  );
}

function Header({ sum, r }: { sum: TutorSummary; r: Result | null }) {
  const dots = Array.from({ length: sum.planned }, (_, i) => sum.results[i]);
  return (
    <div className="flex items-center gap-2">
      <GraduationCap className="size-4 shrink-0 text-accent-soft" />
      <div className="min-w-0 flex-1">
        <div className="truncate text-[11px] font-semibold uppercase tracking-wider text-accent-soft">
          Tutor · {sum.topic?.title}
        </div>
      </div>
      {sum.topic && <LevelBadge level={sum.topic.level} />}
      <div className="flex shrink-0 items-center gap-1" aria-label={`Question ${sum.n} of ${sum.planned}${r?.blockDone ? ", topic done" : ""}`}>
        {dots.map((d, i) => (
          <span key={i} className={`size-2 rounded-full ${d === 1 ? "bg-accent" : d === 0 ? "bg-warn" : i === sum.n - 1 && !r ? "bg-white/60" : "bg-white/15"}`} />
        ))}
      </div>
    </div>
  );
}

/** The question text, with the gap drawn as a blank and the word to correct highlighted. */
function Ask({ q }: { q: Question }) {
  const uk = q.askLang === "uk";
  let body: React.ReactNode = q.ask;
  if (q.ask.includes("___")) {
    const [a, b] = q.ask.split("___");
    body = <>{a}<span className="mx-0.5 inline-block min-w-12 border-b-2 border-white/40 text-center">&nbsp;</span>{b}</>;
  } else if (q.mark) {
    const i = q.ask.indexOf(q.mark);
    if (i >= 0) body = <>{q.ask.slice(0, i)}<span className="rounded bg-warn/20 px-0.5 text-warn underline decoration-wavy decoration-warn/70 underline-offset-4">{q.mark}</span>{q.ask.slice(i + q.mark.length)}</>;
  }
  return <div className={`${uk ? "ru text-xl" : "text-lg font-medium"} leading-snug`}>{body}</div>;
}

function QuestionView({ q, r }: { q: Question; r: Result | null }) {
  const say = useSay();
  const { celebrate } = useLive();
  const [choices, setChoices] = useState(q.input === "choice");
  const [hint, setHint] = useState(false);
  const [text, setText] = useState("");
  const [built, setBuilt] = useState<number[]>([]);
  const fb = useRef<HTMLDivElement>(null);
  const done = !!r;
  const ukOptions = !EN_OPTIONS.has(q.kind);
  const options = q.input === "choice" ? q.options! : q.hintOptions;

  useEffect(() => {
    if (!done || !fb.current) return;
    const el = fb.current;
    const id = setTimeout(() => revealInPanel(el), 80);
    return () => clearTimeout(id);
  }, [done]);

  const submit = (value: string, hinted = false) => {
    if (done || !value.trim()) return;
    const { practice } = tutorAnswer(value, { hinted: hinted || (hint && q.input !== "choice") });
    practice.then((x) => x && celebrate(x.new_achievements ?? [])).catch(() => {});
  };

  return (
    <div className="mt-2">
      {q.intro && (
        <div className="mb-2 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2 text-[13px] leading-snug text-fog" data-tutor-intro>
          <Target className="mr-1 inline size-3.5 text-accent-soft" />
          {q.intro}
        </div>
      )}
      {q.again && (
        <div className="mb-1.5 inline-flex items-center gap-1 rounded-full bg-gold/10 px-2 py-0.5 text-[11px] font-semibold text-gold">
          <RotateCcw className="size-3" /> {q.again === "block" ? "You missed this one — try it again" : "Review: you missed this last time"}
        </div>
      )}
      <div className="text-sm font-semibold text-fog">{q.prompt}</div>
      <div className="mt-1.5 flex items-start gap-2">
        <div className="min-w-0 flex-1"><Ask q={q} /></div>
        {q.askLang === "uk" && !q.ask.includes("___") && !q.mark && (
          <button className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/[0.07]" aria-label="Listen" onClick={() => say(plain(q.ask))}><Volume2 className="size-4" /></button>
        )}
      </div>
      {q.sub && <div className="mt-0.5 text-sm text-mist">{q.askLang === "uk" ? `“${q.sub}”` : q.sub}</div>}

      {/* ---- answering */}
      {(choices || q.input === "choice") && options ? (
        <div className="mt-3 grid gap-1.5">
          {options.map((o) => {
            const isAns = o === q.answer || (q.input !== "choice" && o.toLowerCase() === q.answer.toLowerCase());
            const picked = r?.picked === o;
            const tone = !done ? "border-white/10 hover:border-white/25" : isAns ? "border-accent bg-accent/15 text-accent-soft" : picked ? "border-danger/70 bg-danger/10 text-danger" : "border-white/5 opacity-60";
            return (
              <button key={o} disabled={done} onClick={() => submit(o, q.input !== "choice")}
                className={`flex min-h-11 items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors ${tone} ${ukOptions ? "ru text-[17px]" : "text-[15px]"}`}>
                <span className="flex-1">{o}</span>
                {done && isAns && <Check className="size-4 shrink-0" />}
                {done && picked && !isAns && <X className="size-4 shrink-0" />}
              </button>
            );
          })}
        </div>
      ) : q.input === "tiles" ? (
        <Tiles q={q} built={built} setBuilt={setBuilt} done={done} onCheck={(s) => submit(s)} />
      ) : (
        !done && (
          <form className="mt-3 flex items-center gap-1.5" onSubmit={(e) => { e.preventDefault(); submit(text); }}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder={q.shape === "word" ? "Напиши слово…" : "Напиши українською…"}
              lang="uk"
              autoCapitalize={q.shape === "word" ? "none" : "sentences"}
              autoComplete="off"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="send"
              className="ru h-11 min-w-0 flex-1 rounded-xl border border-white/10 bg-white/[0.04] px-3 text-[17px] outline-none placeholder:text-faint focus:border-accent/50"
              aria-label="Your answer in Ukrainian"
              data-tutor-input
            />
            <button type="submit" disabled={!text.trim()} aria-label="Check" className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-ink-950 disabled:opacity-40">
              <Send className="size-5" />
            </button>
          </form>
        )
      )}
      {q.input === "type" && !done && (
        <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
          {q.hint && (hint
            ? <span className="text-gold"><Lightbulb className="mr-1 inline size-3.5" />{q.hint}</span>
            : <button className="font-semibold text-mist hover:text-fog" onClick={() => setHint(true)}><Lightbulb className="mr-1 inline size-3.5 text-gold" />Hint</button>)}
          {q.hintOptions && !choices && <button className="font-semibold text-mist hover:text-fog" onClick={() => setChoices(true)} data-tutor-choices>Show choices</button>}
          <span className="text-faint">Latin letters work too (pryvit → привіт)</span>
        </div>
      )}

      {/* ---- the tutor's answer */}
      {r && <div ref={fb}><Feedback q={q} r={r} /></div>}
    </div>
  );
}

function Tiles({ q, built, setBuilt, done, onCheck }: { q: Question; built: number[]; setBuilt: (b: number[]) => void; done: boolean; onCheck: (s: string) => void }) {
  const toks = q.tokens!;
  const sentence = built.map((i) => toks[i]).join(" ");
  return (
    <div className="mt-3">
      <div className="ru flex min-h-12 flex-wrap items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-2 py-1.5 text-[17px]" data-tutor-built>
        {built.length === 0 && <span className="px-1 text-sm text-faint">Tap the words in order</span>}
        {built.map((i, k) => (
          <button key={k} disabled={done} onClick={() => setBuilt(built.filter((_, j) => j !== k))} className="rounded-lg bg-accent/15 px-2 py-1 text-accent-soft">{toks[i]}</button>
        ))}
      </div>
      {!done && (
        <>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {toks.map((w, i) => (
              <button key={i} disabled={built.includes(i)} onClick={() => setBuilt([...built, i])} className="chip ru text-base disabled:opacity-25">{w}</button>
            ))}
          </div>
          <div className="mt-2 flex gap-2">
            <button className="btn btn-primary h-10 flex-1 text-sm" disabled={!built.length} onClick={() => onCheck(sentence)}><Check className="size-4" /> Check</button>
            <button className="btn btn-secondary h-10 px-3 text-sm" disabled={!built.length} onClick={() => setBuilt(built.slice(0, -1))} aria-label="Undo"><Delete className="size-4" /></button>
          </div>
        </>
      )}
    </div>
  );
}

function Feedback({ q, r }: { q: Question; r: Result }) {
  const say = useSay();
  const [rule, setRule] = useState(false);
  const full = q.full;
  const showFull = full && plain(full.ru) !== plain(q.ask);
  // what to say out loud: the whole sentence, or the Ukrainian word
  const sayText = full?.ru ?? (EN_OPTIONS.has(q.kind) ? q.ask : q.answer);
  const why = !r.ok ? q.why?.[r.picked] : undefined;
  const ukAnswer = !EN_OPTIONS.has(q.kind);
  return (
    <div className="mt-3 animate-rise" data-tutor-result={r.ok ? "right" : "wrong"}>
      <div className={`rounded-xl border px-3 py-2.5 ${r.ok ? "border-accent/30 bg-accent/[0.08]" : "border-warn/30 bg-warn/[0.07]"}`}>
        <div className={`flex items-center gap-1.5 text-[15px] font-semibold ${r.ok ? "text-accent-soft" : "text-warn"}`}>
          {r.ok ? <Check className="size-4" /> : <X className="size-4" />}
          {r.ok ? r.say : "Не зовсім."}
        </div>
        {r.read && <div className="mt-1 text-xs text-mist">Read as: <span className="ru text-sm text-fog">{r.read}</span></div>}
        {r.words && (
          <div className="ru mt-1.5 flex flex-wrap gap-x-1.5 text-base" aria-label="Your answer, word by word">
            {r.words.map((w, i) => <span key={i} className={w.ok ? "text-accent-soft" : "text-danger line-through decoration-danger/60"}>{w.w}</span>)}
          </div>
        )}
        {!r.ok && (
          <>
            {!why && <p className="mt-1 text-[15px] leading-snug text-fog">{q.explain}</p>}
            <div className="mt-1.5 text-sm text-mist">
              Correct answer: <span className={ukAnswer ? "ru text-base font-semibold text-fog" : "font-semibold text-fog"}>{q.answer}</span>
            </div>
          </>
        )}
        {r.notes?.map((n) => <div key={n} className="mt-1 text-[13px] text-mist">• {n}</div>)}
      </div>
      {why && <WhyWrong picked={r.picked} note={why} ru={ukAnswer} />}

      {showFull && (
        <div className="mt-2 flex items-start gap-2 rounded-xl bg-white/[0.03] px-3 py-2">
          <div className="min-w-0 flex-1">
            <div className="ru text-[17px] leading-snug">{full.ru}</div>
            <div className="text-xs text-mist">{full.en}</div>
            {!r.ok && full.gloss && (
              <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1">
                {full.gloss.map(([w, g], i) => (
                  <div key={i} className="text-center"><div className="ru text-sm">{w}</div><div className="text-[10px] text-faint">{g}</div></div>
                ))}
              </div>
            )}
          </div>
          <button className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.07]" aria-label="Listen" onClick={() => say(plain(full.ru))}><Volume2 className="size-4" /></button>
        </div>
      )}

      {!r.ok && q.example && (
        <div className="mt-2 flex items-start gap-2 rounded-xl border border-sky/20 bg-sky/[0.06] px-3 py-2">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-sky">Another example</div>
            <div className="ru text-base leading-snug">{q.example.ru}</div>
            <div className="text-xs text-mist">{q.example.en}</div>
          </div>
          <button className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.07]" aria-label="Listen" onClick={() => say(plain(q.example!.ru))}><Volume2 className="size-4" /></button>
        </div>
      )}

      {q.rule && (
        <div className="mt-2">
          <button className="flex items-center gap-1 text-xs font-semibold text-mist hover:text-fog" onClick={() => setRule(!rule)}>
            <Lightbulb className="size-3.5 text-gold" /> The rule {rule ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
          </button>
          {rule && <p className="mt-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5 text-[13px] leading-relaxed text-fog">{q.rule}</p>}
        </div>
      )}

      {sayText && (
        <div className="mt-2.5">
          <SpeakPractice key={q.id} compact text={plain(sayText)} refKey={`tutor:${q.lesson}`} label="Say it" />
        </div>
      )}

      <div className="mt-3 flex items-center gap-2">
        <div className="min-w-0 flex-1 text-xs text-mist">
          {r.blockDone
            ? <>Topic done: <b className="text-fog">{r.blockDone.right}/{r.blockDone.total}</b> right. A new topic comes after the next move.</>
            : r.ok && r.harder ? "The next one is a step harder — it comes after the next move."
            : !r.ok ? "You'll get this one again in a moment. Next question after the next move."
            : "Next question after the next move."}
        </div>
        <button className="btn btn-secondary h-9 shrink-0 px-3 text-sm" onClick={tutorNext} data-tutor-next>
          Next <ArrowRight className="size-4" />
        </button>
      </div>
    </div>
  );
}

function Notes({ sum }: { sum: TutorSummary }) {
  const pct = sum.rolling == null ? null : Math.round(sum.rolling * 100);
  const items = useMemo(() => sum.mastered.slice(0, 8), [sum.mastered]);
  return (
    <div className="mt-2 grid gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 text-[13px]" data-tutor-progress>
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-mist">
        <span><b className="text-fog">{sum.answered >= 40 ? "40+" : sum.answered}</b> answered lately</span>
        {pct != null && <span><b className="text-fog">{pct}%</b> right lately</span>}
        <span><b className="text-fog">{sum.practised}</b> topics practised</span>
        <span><b className="text-fog">{sum.itemsMastered}</b> words & phrases solid</span>
        <span><b className="text-fog">{sum.toRepeat}</b> to repeat</span>
      </div>
      {items.length > 0 && (
        <div>
          <div className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-accent-soft">Mastered</div>
          <div className="text-fog">{items.join(" · ")}{sum.mastered.length > items.length ? ` +${sum.mastered.length - items.length}` : ""}</div>
        </div>
      )}
      {sum.words.length > 0 && (
        <div>
          <div className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-gold">Words to work on</div>
          <div className="flex flex-wrap gap-1.5">
            {sum.words.map((w) => (
              <span key={w.id} className="rounded-lg bg-white/[0.04] px-2 py-0.5"><span className="ru text-sm">{w.ru}</span> <span className="text-mist">— {w.en}</span></span>
            ))}
          </div>
        </div>
      )}
      {sum.grammar.length > 0 && (
        <div>
          <div className="mb-0.5 text-[11px] font-semibold uppercase tracking-wider text-gold">Grammar to work on</div>
          <div className="text-fog">{sum.grammar.map((g) => g.title).join(" · ")}</div>
        </div>
      )}
      {!items.length && !sum.words.length && !sum.grammar.length && <div className="text-mist">Answer a few questions and your tutor's notes on what's solid and what needs work show up here.</div>}
    </div>
  );
}
