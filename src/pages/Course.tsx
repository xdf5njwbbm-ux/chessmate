import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Brain, Check, ChevronDown, ChevronRight, Flame, Lock, MessagesSquare, Mic, PencilLine, Play, Puzzle, Repeat2, X } from "lucide-react";
import { sayAs } from "../lib/expressions/data";
import { COURSE_ORDER, EXTRA, UNITS, item, unitOf, type Unit } from "../lib/course/content";
import {
  LADDER, LESSON_STEPS, STATUS_LABEL, STEP_LABEL, advance, answered, dayKey, dueList, inDays, introduce, nextUnit, say as line, skillOf, startLesson, startReview, stats, statusOf,
  type Course as State, type How, type Run, type Status, type StepKind,
} from "../lib/course/engine";
import { api } from "../lib/api";
import { stopSpeaking } from "../lib/speech";
import { courseGet, courseUpdate, useCourse } from "../state/courseStore";
import { AudioButtons } from "../components/Audio";
import { Button, Confirm, LevelBadge, PageHeader, Ring, SectionTitle, Sheet, Stat } from "../components/ui";
import { Fold, Pair, RegTag, Rich, Uk, VoiceNotice, useForms } from "../components/expressions/parts";
import { Fill, Learn, Match, Recall, Speak, Talk } from "../components/course/Steps";

const HUB = "/learn/course";
const PLAY = "/learn/course/play";

const STEP_ICON: Record<StepKind, typeof BookOpen> = { learn: BookOpen, match: Puzzle, recall: Brain, speak: Mic, fill: PencilLine, talk: MessagesSquare, review: Repeat2 };
const HOW: Partial<Record<StepKind, How>> = { recall: "recall", review: "recall", speak: "say", fill: "fill", talk: "talk" };

/**
 * The guided course. Each session: learn five sentences → match → recall from English → speak →
 * fill in the blanks → conversation → review. Every sentence has its own memory: misses come
 * back in the same session and the next one, and correct recall spreads the checks further apart.
 */
export default function Course() {
  const c = useCourse();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [end, setEnd] = useState<Run | null>(null);
  const [sheet, setSheet] = useState<number | null>(null);
  const [replace, setReplace] = useState<"lesson" | "review" | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const top = () => {
    const el = root.current?.closest(".overflow-y-auto");
    if (el) el.scrollTo(0, 0);
    else window.scrollTo(0, 0);
  };
  const where = c.run ? `${c.run.id}:${c.run.step}:${c.run.i}` : "";
  useEffect(top, [where, end]);

  const go = (kind: "lesson" | "review") => {
    courseUpdate((s) => (kind === "lesson" ? startLesson(s, Date.now()) : startReview(s, Date.now())));
    setEnd(null);
    navigate(PLAY);
  };
  const start = (kind: "lesson" | "review") => {
    if (c.run) setReplace(kind);
    else go(kind);
  };

  if (pathname.startsWith(PLAY)) {
    if (end) return <div ref={root}><Finished run={end} c={c} onHub={() => navigate(HUB, { replace: true })} onLesson={() => go("lesson")} /></div>;
    if (!c.run) return <Navigate to={HUB} replace />;
    return <div ref={root}><Session key={where} c={c} run={c.run} onExit={() => navigate(HUB, { replace: true })} onEnd={setEnd} /></div>;
  }
  return (
    <div ref={root}>
      <Hub c={c} start={start} resume={() => { setEnd(null); navigate(PLAY); }} open={setSheet} />
      <ItemSheet n={sheet} c={c} onClose={() => setSheet(null)} />
      <Confirm open={!!replace} onClose={() => setReplace(null)} title="Start something new?" confirmLabel="Start new"
        body="You have a session in progress. What you've remembered so far is saved either way, but your place in it isn't." onConfirm={() => { if (replace) go(replace); }} />
    </div>
  );
}

// ---------------------------------------------------------------- one question at a time

function Session({ c, run, onExit, onEnd }: { c: State; run: Run; onExit: () => void; onEnd: (r: Run) => void }) {
  const step = run.steps[run.step];
  const q = run.queue[run.i];
  const skill = useRef(skillOf(c)).current;
  const mem = useRef(c.items[q.n]).current; // as it was when the question came up
  const [ready, setReady] = useState(false);
  const last = run.i >= run.queue.length - 1;

  const done = (ok: boolean | null, o: { aided?: boolean } = {}) => {
    if (ready) return;
    setReady(true);
    const now = Date.now();
    const how = HOW[step];
    if (step === "learn") return courseUpdate((s) => introduce(s, q.n, now));
    if (!how || ok == null) return;
    courseUpdate((s) => answered(s, { ok, how, aided: o.aided, now }));
    api.recordPractice(how === "say" ? "speaking" : "phrase", ok, `course:${q.n}`).catch(() => {});
  };
  const next = () => {
    stopSpeaking();
    const out = advance(courseGet(), Date.now());
    courseUpdate(() => out.c);
    if (out.finished) onEnd(out.finished);
  };
  /** Leaving after answering: come back to the next question, not the same one. */
  const exit = () => {
    stopSpeaking();
    if (ready && !(last && run.step === run.steps.length - 1)) courseUpdate(() => advance(courseGet(), Date.now()).c);
    onExit();
  };
  const p = { q, skill, done };
  const title = run.unit ? `Session ${run.unit} · ${UNITS[run.unit - 1].title}` : "Review session";
  return (
    <div className="mx-auto max-w-2xl" data-step={step}>
      <Stepper run={run} title={title} onExit={exit} />
      {step === "learn" && <Learn {...p} i={run.i} n={run.queue.length} />}
      {step === "match" && <Match ids={run.ids} done={done} />}
      {(step === "recall" || step === "review") && <Recall {...p} />}
      {step === "speak" && <Speak {...p} />}
      {step === "fill" && <Fill {...p} mem={mem} />}
      {step === "talk" && <Talk {...p} />}
      <div className="mt-4 flex justify-end"><Button size="lg" disabled={!ready} onClick={next} data-next>{!last ? "Next" : run.step < run.steps.length - 1 ? `Continue to ${STEP_LABEL[run.steps[run.step + 1]]}` : "Finish"} <ArrowRight className="size-4" /></Button></div>
    </div>
  );
}

function Stepper({ run, title, onExit }: { run: Run; title: string; onExit: () => void }) {
  const step = run.steps[run.step];
  return (
    <div className="mb-5" data-stepper={run.step + 1}>
      <div className="flex items-center gap-3">
        <button className="grid size-9 shrink-0 place-items-center rounded-xl text-mist hover:bg-white/5" onClick={onExit} aria-label="Pause and go back" title="Pause: your place is saved"><X className="size-5" /></button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-xs text-mist">{title}</div>
          <div className="truncate font-semibold">{STEP_LABEL[step]} <span className="font-normal text-mist">· step {run.step + 1} of {run.steps.length}</span></div>
        </div>
        {step !== "match" && <span className="shrink-0 text-sm tabular-nums text-mist">{run.i + 1}/{run.queue.length}</span>}
      </div>
      <div className="mt-3 flex gap-1" role="progressbar" aria-valuemin={0} aria-valuemax={run.steps.length} aria-valuenow={run.step} aria-label="Session progress">
        {run.steps.map((s, k) => (
          <div key={s} className="min-w-0 flex-1">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/[0.08]"><div className="h-full rounded-full bg-accent transition-all duration-500" style={{ width: `${k < run.step ? 100 : k === run.step ? (100 * run.i) / run.queue.length : 0}%` }} /></div>
            <div className={`mt-1 hidden truncate text-center text-[11px] sm:block ${k === run.step ? "font-semibold text-white" : "text-faint"}`}>{STEP_LABEL[s]}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function when(due: number, now: number): string {
  if (due <= now) return "next session";
  const days = Math.round((inDays(due, 0) - inDays(now, 0)) / 86_400_000);
  return days <= 1 ? "tomorrow" : days < 14 ? `in ${days} days` : `in ${Math.round(days / 7)} weeks`;
}

function Finished({ run, c, onHub, onLesson }: { run: Run; c: State; onHub: () => void; onLesson: () => void }) {
  const now = Date.now();
  const forms = useForms();
  const s = stats(c, now);
  const seen = run.kind === "lesson" ? run.ids : [...new Set(run.old)];
  const tomorrow = dueList(c, inDays(now, 1)).length;
  const u = nextUnit(c);
  return (
    <div className="mx-auto max-w-xl pt-4" data-finished>
      <div className="text-center">
        <div className="font-display text-3xl font-semibold">{run.total && run.right / run.total >= 0.8 ? "Чудово!" : "Гарна робота!"}</div>
        <p className="mt-2 text-mist">You remembered <b className="text-white">{run.right} of {run.total}</b> without help. You can now recall <b className="text-white">{s.learned}</b> {s.learned === 1 ? "sentence" : "sentences"}.</p>
      </div>
      <SectionTitle>When each one comes back</SectionTitle>
      <div className="card divide-y divide-white/[0.06]">
        {seen.map((n) => {
          const m = c.items[n];
          return (
            <div key={n} className="flex items-center gap-3 px-4 py-3">
              <span className="min-w-0 flex-1"><Uk text={sayAs(item(n), forms)} className="block text-lg leading-snug" /><span className="block text-sm text-mist">{item(n).en}</span></span>
              <span className="shrink-0 text-right"><StatusTag s={statusOf(m, now)} /><span className="mt-1 block text-xs text-mist">{m ? when(m.due, now) : ""}</span></span>
            </div>
          );
        })}
      </div>
      <p className="mt-4 text-center text-sm text-mist">{tomorrow ? `${tomorrow} ${tomorrow === 1 ? "sentence" : "sentences"} to check tomorrow. Sleeping on it is part of remembering.` : "Nothing is due tomorrow."}</p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Button onClick={onHub}>Done for today</Button>
        {u && run.kind === "lesson" && <Button variant="secondary" onClick={onLesson}>Learn 5 more</Button>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- the course page

const STATUS_STYLE: Record<Status, string> = { new: "bg-white/[0.06] text-mist", learning: "bg-sky/10 text-sky", review: "bg-warn/10 text-warn", almost: "bg-accent/10 text-accent-soft", mastered: "bg-gold/15 text-gold-bright" };
const STATUS_BAR: Record<Status, string> = { mastered: "bg-gold", almost: "bg-accent", learning: "bg-sky", review: "bg-warn", new: "bg-white/10" };
function StatusTag({ s }: { s: Status }) {
  return <span className={`inline-block rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[s]}`} data-status={s}>{STATUS_LABEL[s]}</span>;
}

function Hub({ c, start, resume, open }: { c: State; start: (k: "lesson" | "review") => void; resume: () => void; open: (n: number) => void }) {
  const now = Date.now();
  const s = stats(c, now);
  const u = nextUnit(c);
  const run = c.run;
  const today = c.days[dayKey(now)];
  return (
    <div data-course>
      <PageHeader back="/learn" title="Your Ukrainian course" subtitle="Five sentences at a time, until you can say them without looking." />
      <VoiceNotice />

      <div className="card relative overflow-hidden p-5" data-today>
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/[0.09] via-transparent to-gold/[0.06]" />
        <div className="relative">
          {run ? (
            <>
              <div className="text-xs font-semibold uppercase tracking-wider text-gold-bright">In progress</div>
              <div className="mt-1 font-display text-2xl font-semibold">{run.unit ? UNITS[run.unit - 1].title : "Review session"}</div>
              <p className="mt-1 text-mist">You're at step {run.step + 1} of {run.steps.length}: {STEP_LABEL[run.steps[run.step]].toLowerCase()}.</p>
              <Button size="lg" className="mt-4" onClick={resume} data-resume><Play className="size-4" /> Continue</Button>
            </>
          ) : u ? (
            <>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mist">Session {u.id} of {UNITS.length} <LevelBadge level={u.level} /></div>
              <div className="mt-1 font-display text-2xl font-semibold">{u.title}</div>
              <p className="mt-1 text-mist">5 new sentences{s.due ? `, plus ${s.due} to bring back` : ""} · about 15 minutes</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button size="lg" onClick={() => start("lesson")} data-start-lesson><Play className="size-4" /> Start session {u.id}</Button>
                {s.due > 0 && <Button size="lg" variant="secondary" onClick={() => start("review")} data-start-review><Repeat2 className="size-4" /> Just review {s.due}</Button>}
              </div>
            </>
          ) : (
            <>
              <div className="font-display text-2xl font-semibold">All 60 sentences introduced</div>
              <p className="mt-1 text-mist">{s.due ? `${s.due} ${s.due === 1 ? "is" : "are"} ready to check.` : "Nothing is due right now. An extra round never hurts."}</p>
              <Button size="lg" className="mt-4" onClick={() => start("review")} data-start-review><Repeat2 className="size-4" /> {s.due ? `Review ${s.due}` : "Practise anyway"}</Button>
            </>
          )}
          <ol className="mt-5 grid grid-cols-7 gap-1 border-t border-white/[0.06] pt-4">
            {LESSON_STEPS.map((k) => { const I = STEP_ICON[k]; return <li key={k} className="flex min-w-0 flex-col items-center gap-1 text-center"><I className={`size-[18px] ${k === "recall" ? "text-accent" : "text-mist"}`} /><span className={`text-[10px] leading-tight sm:text-xs ${k === "recall" ? "font-semibold text-accent-soft" : "text-mist"}`}>{k === "talk" ? "Talk" : STEP_LABEL[k]}</span></li>; })}
          </ol>
        </div>
      </div>

      <SectionTitle>What you can remember</SectionTitle>
      <div className="card p-5" data-dashboard>
        <div className="flex items-center gap-5">
          <Ring value={(100 * s.learned) / s.total} size={92} stroke={8}><span className="text-center leading-none"><span className="block text-xl font-semibold tabular-nums">{s.learned}</span><span className="text-[11px] text-mist">of {s.total}</span></span></Ring>
          <div className="min-w-0"><div className="font-display text-xl font-semibold leading-tight">Sentences you can recall</div><p className="mt-1 text-sm text-mist">You saw only the English and produced the Ukrainian with no hint, last time you were asked.</p></div>
        </div>
        <div className="mt-5 flex h-2.5 gap-0.5 overflow-hidden rounded-full">
          {([["mastered", s.mastered], ["almost", s.almost], ["learning", s.learning], ["review", s.review], ["new", s.fresh]] as const).map(([k, n]) => n > 0 && <div key={k} className={STATUS_BAR[k]} style={{ flexGrow: n }} />)}
        </div>
        <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mist">
          {([["mastered", s.mastered], ["almost", s.almost], ["learning", s.learning], ["review", s.review], ["new", s.fresh]] as const).map(([k, n]) => <span key={k} className="flex items-center gap-1.5"><span className={`size-2 rounded-full ${STATUS_BAR[k]}`} />{STATUS_LABEL[k]} <b className="font-semibold tabular-nums text-fog">{n}</b></span>)}
        </div>
        <div className="mt-6 grid grid-cols-2 gap-x-5 gap-y-5 sm:grid-cols-3">
          <Stat label="Learned" value={s.learned} sub="recalled last time" tone="accent" />
          <Stat label="Mastered" value={s.mastered} sub="recalled over weeks" tone="gold" />
          <Stat label="Needing review" value={s.review} sub={s.due ? `${s.due} ready now` : "none due now"} />
          <Stat label="Recall accuracy" value={s.pct == null ? "–" : `${s.pct}%`} sub={`from memory, ${s.tries} ${s.tries === 1 ? "try" : "tries"}`} />
          <Stat label="Day streak" value={<span className="inline-flex items-center gap-1.5">{s.streak}<Flame className={`size-5 ${s.streak ? "text-gold" : "text-faint"}`} /></span>} sub={today ? "practised today" : s.streak ? "practise today to keep it" : "starts today"} />
          <Stat label="Speaking practice" value={s.said} sub="sentences said" />
          <Stat label="Review sessions" value={s.reviews} sub="completed" />
        </div>
      </div>

      <SectionTitle right={<span className="text-xs text-mist">{s.lessons}/{UNITS.length} sessions</span>}>The path</SectionTitle>
      <div className="grid gap-2">{UNITS.map((x) => <UnitRow key={x.id} u={x} c={c} next={u?.id === x.id} open={open} />)}</div>
      <p className="mt-6 text-xs text-faint">Mastered takes at least five correct recalls over about four weeks: {LADDER.slice(1, 5).join(", ")}, then {LADDER[5]} and {LADDER[6]} days apart. Your progress is saved to your account.</p>
    </div>
  );
}

function UnitRow({ u, c, next, open }: { u: Unit; c: State; next: boolean; open: (n: number) => void }) {
  const now = Date.now();
  const forms = useForms();
  const [show, setShow] = useState(false);
  const met = u.ids.some((n) => c.items[n]);
  const done = !!c.units[u.id];
  return (
    <div className="card overflow-hidden" data-unit={u.id}>
      <button className="flex w-full items-center gap-3 p-4 text-left disabled:opacity-60" disabled={!met} onClick={() => setShow(!show)} aria-expanded={show}>
        <span className={`grid size-9 shrink-0 place-items-center rounded-xl text-sm font-semibold ${done ? "bg-accent/15 text-accent" : next ? "bg-gold/15 text-gold-bright" : "bg-white/[0.06] text-mist"}`}>{done ? <Check className="size-4" /> : u.id}</span>
        <span className="min-w-0 flex-1"><span className="block font-semibold">{u.title}</span><span className="block text-sm text-mist"><span className="ru text-base">{u.uk}</span> · {u.level}</span></span>
        {met ? <><span className="flex gap-1">{u.ids.map((n) => <span key={n} className={`size-2 rounded-full ${STATUS_BAR[statusOf(c.items[n], now)]}`} />)}</span><ChevronDown className={`size-5 shrink-0 text-mist transition-transform ${show ? "rotate-180" : ""}`} /></> : next ? <span className="text-xs font-semibold text-gold-bright">Next</span> : <Lock className="size-4 shrink-0 text-faint" />}
      </button>
      {show && <div className="divide-y divide-white/[0.06] border-t border-white/[0.06]">
        {u.ids.filter((n) => c.items[n]).map((n) => (
          <button key={n} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03]" onClick={() => open(n)}>
            <span className="min-w-0 flex-1"><Uk text={sayAs(item(n), forms)} className="block text-lg leading-snug" /><span className="block text-sm text-mist">{item(n).en}</span></span>
            <StatusTag s={statusOf(c.items[n], now)} /><ChevronRight className="size-4 shrink-0 text-mist" />
          </button>
        ))}
      </div>}
    </div>
  );
}

function ItemSheet({ n, c, onClose }: { n: number | null; c: State; onClose: () => void }) {
  const forms = useForms();
  if (n == null) return null;
  const e = item(n);
  const x = EXTRA[n];
  const m = c.items[n];
  const now = Date.now();
  return (
    <Sheet open onClose={onClose} title={<span className="text-base text-mist">{unitOf(n).title}</span>} wide>
      <div data-item-sheet={n}>
        <div className="flex flex-wrap gap-1.5"><StatusTag s={statusOf(m, now)} /><RegTag reg={e.reg} /></div>
        <Uk text={sayAs(e, forms)} className="mt-3 block text-2xl leading-snug" />
        <div className="mt-1 text-mist">{e.en}</div>
        <div className="mt-4"><AudioButtons text={sayAs(e, forms)} /></div>
        {m && <div className="mt-4 grid grid-cols-3 gap-3 rounded-2xl bg-white/[0.03] p-4"><Stat label="From memory" value={`${m.r}/${m.r + m.w}`} /><Stat label="Said aloud" value={m.said} /><Stat label="Next check" value={<span className="text-base">{when(m.due, now)}</span>} /></div>}
        <p className="mt-4 text-[15px] leading-relaxed text-fog"><Rich>{x.pattern}</Rich></p>
        <div className="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4">
          <Fold title="In a conversation" open><div className="grid gap-3">{[x.ex.a, x.ex.b, x.qa.q, x.qa.a].map((l, k) => { const y = line(l, e, forms); return <div key={k} className={k === 2 ? "border-t border-white/[0.06] pt-3" : ""}><Pair uk={y.uk} en={y.en} size="text-lg" /></div>; })}</div></Fold>
          <Fold title="Word by word"><div className="grid gap-2.5">{e.words.map(([w, en, g], k) => <div key={k} className="grid grid-cols-[minmax(6.5rem,auto)_1fr] gap-x-3"><div className="ru text-lg leading-tight text-white">{w.replace("/", " / ")}</div><div className="text-sm"><span className="text-white">{en}</span><span className="block text-mist"><Rich>{g}</Rich></span></div></div>)}</div></Fold>
        </div>
      </div>
    </Sheet>
  );
}

/** The course at a glance, for the Learn page and Home. */
export function CourseCard({ className = "" }: { className?: string }) {
  const c = useCourse();
  const navigate = useNavigate();
  const s = stats(c, Date.now());
  const u = nextUnit(c);
  return (
    <button onClick={() => navigate(HUB)} className={`card card-hover relative flex w-full items-center gap-4 overflow-hidden border-accent/30 p-5 text-left ${className}`} data-course-card>
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-accent/[0.09] via-transparent to-gold/[0.05]" />
      <Ring value={(100 * s.learned) / COURSE_ORDER.length} size={60} stroke={6}><span className="text-sm font-semibold tabular-nums">{s.learned}</span></Ring>
      <span className="relative min-w-0 flex-1">
        <span className="block text-xs font-semibold uppercase tracking-wider text-accent-soft">Your Ukrainian course</span>
        <span className="mt-0.5 block font-display text-xl font-semibold leading-tight">{c.run ? "Continue your session" : u ? (s.met ? `Session ${u.id}: ${u.title}` : "Learn five sentences today") : "Keep it fresh"}</span>
        <span className="mt-0.5 block text-sm text-mist">{s.due ? `${s.due} to review · ` : ""}{s.met ? `${s.learned} of ${COURSE_ORDER.length} from memory` : "Learn, recall, speak, and have it stick"}</span>
      </span>
      <ArrowRight className="relative size-5 shrink-0 text-accent" />
    </button>
  );
}
