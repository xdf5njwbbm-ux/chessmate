import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Award, BookOpenText, Blend, ChevronRight, Hammer, Layers, ListChecks, PencilLine, Play, Puzzle, RotateCcw, Search, Shuffle, Trash2, TriangleAlert } from "lucide-react";
import { VERBS, verb, type Aspect } from "../lib/verbs/data";
import { ASPECT_PAIRS } from "../lib/verbs/aspect";
import {
  ASPECT_GROUPS, GROUPS, KIND_LABEL, MASTERY_LABEL, PASS_MARK, addResult, buildAspect, buildExam, buildFill, buildMC, buildMatchRounds, groupSummary, mastery, pairsFor,
  scopeIds, scopeLabel, shuffle, ukLabel, type Kind, type Mastery, type Run, type ScopeKey,
} from "../lib/verbs/logic";
import { ago } from "../lib/format";
import { AudioButtons } from "../components/Audio";
import { Button, Chip, Confirm, PageHeader, Progress, Ring, Segmented } from "../components/ui";
import { AspectTag, MASTERY_DOT, MasteryTag, VerbSheet, useVerbSave, type VerbStore } from "../components/verbs/parts";
import { Assessment, FillBlank, Flashcards, Matching, MultipleChoice } from "../components/verbs/Activities";
import { Building } from "../components/verbs/Building";
import { AspectDrill, AspectLesson, Grammar } from "../components/verbs/AspectLesson";

const HUB = "/vocabulary/verbs";
const PLAY = "/vocabulary/verbs/play";
type Startable = Exclude<Kind, "grammar">;

/** Builds a new activity for these verbs. Big scopes get a random sample so a session stays short. */
function makeRun(kind: Startable, scope: ScopeKey, ids: number[]): Run {
  const sample = (n: number) => (ids.length > n ? shuffle(ids).slice(0, n) : ids);
  switch (kind) {
    case "cards": {
      const queue = shuffle(ids);
      return { kind, scope, queue, total: queue.length, done: 0, again: {}, flipped: false, known: 0, hard: 0 };
    }
    case "mc": return { kind, scope, qs: buildMC(sample(20)), i: 0, ans: [] };
    case "fill": return { kind, scope, qs: buildFill(sample(20)), i: 0, ans: [] };
    case "match": {
      const rounds = buildMatchRounds(ids);
      return { kind, scope, rounds, r: 0, left: shuffle(rounds[0]), right: shuffle(rounds[0]), doneL: [], doneR: [], missed: [], right1: 0, misses: 0 };
    }
    case "build": return { kind, scope, items: shuffle(sample(10)), i: 0, right: 0, mode: "type" };
    case "aspect": {
      const pairs = scope === "all" ? undefined : pairsFor(ids);
      return { kind, scope: pairs && pairs.length ? scope : "all", qs: buildAspect(pairs && pairs.length ? pairs : undefined), i: 0, ans: [] };
    }
    case "exam": return { kind, scope: "all", qs: buildExam(), i: 0, ans: [] };
  }
}

function runProgress(r: Run): string {
  switch (r.kind) {
    case "cards": return `${r.done}/${r.total}`;
    case "match": return `round ${r.r + 1}/${r.rounds.length}`;
    case "build": return `${r.i + 1}/${r.items.length}`;
    default: return `${r.ans.filter((a) => a != null).length}/${r.qs.length}`;
  }
}

type Done = { kind: Kind; scope: ScopeKey; right: number; total: number; missed: number[]; passed?: boolean; newBadge?: boolean };

export default function Verbs() {
  const store = useVerbSave();
  const { save, update } = store;
  const navigate = useNavigate();
  const location = useLocation();
  const playing = location.pathname.startsWith(PLAY);
  const [params, setParams] = useSearchParams();
  const view = params.get("v");
  const [sheet, setSheet] = useState<number | null>(null);
  const [done, setDone] = useState<Done | null>(null);
  const [pending, setPending] = useState<{ kind: Startable; scope: ScopeKey; ids: number[] } | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // sub-views change only the query string, so scroll to the top ourselves
  useEffect(() => {
    const el = root.current?.closest(".overflow-y-auto");
    if (el) el.scrollTo(0, 0);
    else window.scrollTo(0, 0);
  }, [view]);

  const begin = (kind: Startable, scope: ScopeKey, ids: number[]) => {
    update((s) => ({ ...s, run: makeRun(kind, scope, ids), scope: kind === "exam" || kind === "aspect" ? s.scope : scope }));
    setDone(null);
    navigate(PLAY);
  };
  const start = (kind: Startable, scope: ScopeKey = save.scope, ids = scopeIds(scope, save)) => {
    const r = save.run;
    if (r && r.kind === kind && (r.scope === scope || kind === "exam" || kind === "aspect")) return navigate(PLAY); // carry on
    if (r) return setPending({ kind, scope, ids });
    begin(kind, scope, ids);
  };
  const setRun = (run: Run) => update((s) => ({ ...s, run }));
  const pause = () => navigate(HUB, { replace: true });
  const finish = (r: { right: number; total: number; missed: number[] }) => {
    const run = save.run!;
    const pct = Math.round((100 * r.right) / Math.max(1, r.total));
    let info: Done = { kind: run.kind, scope: run.scope, ...r };
    update((s) => {
      let next = addResult({ ...s, run: null }, { kind: run.kind, scope: scopeLabel(run.scope), right: r.right, total: r.total, at: Date.now() });
      if (run.kind === "exam") {
        const passed = pct >= PASS_MARK;
        info = { ...info, passed, newBadge: passed && !s.badge };
        next = { ...next, best: Math.max(s.best ?? 0, pct), badge: passed ? { at: s.badge?.at ?? Date.now(), score: Math.max(s.badge?.score ?? 0, pct) } : s.badge };
      }
      return next;
    });
    setDone(info);
  };

  // ---------------------------------------------------------------- playing an activity
  if (playing) {
    if (done) return <div ref={root}><DoneScreen d={done} store={store} onAgain={(kind, scope, ids) => begin(kind, scope, ids)} onHub={() => navigate(HUB, { replace: true })} /></div>;
    const run = save.run;
    if (!run) return <Navigate to={HUB} replace />;
    const p = { setRun, store, onFinish: finish, onExit: pause };
    return (
      <div ref={root}>
        {run.kind === "cards" && <Flashcards run={run} {...p} />}
        {run.kind === "mc" && <MultipleChoice run={run} {...p} />}
        {run.kind === "match" && <Matching run={run} {...p} />}
        {run.kind === "fill" && <FillBlank run={run} {...p} />}
        {run.kind === "build" && <Building run={run} {...p} />}
        {run.kind === "aspect" && <AspectDrill run={run} {...p} />}
        {run.kind === "exam" && <Assessment run={run} {...p} />}
      </div>
    );
  }

  const content =
    view === "aspect" ? <AspectLesson onDrill={() => start("aspect", "all", VERBS.map((v) => v.n))} onOpen={setSheet} />
    : view === "grammar" ? (
      <Grammar onBack={() => setParams({}, { replace: true })} onDone={(right, total) => {
        update((s) => addResult({ ...s, grammarRead: true }, { kind: "grammar", scope: "Infinitives", right, total, at: Date.now() }));
        setParams({}, { replace: true });
      }} />
    )
    : view === "exam" ? <ExamIntro store={store} onStart={() => start("exam", "all", VERBS.map((v) => v.n))} />
    : <Hub store={store} start={start} open={setSheet} go={(v) => setParams({ v })} onContinue={() => navigate(PLAY)} />;

  return (
    <div ref={root}>
      {content}
      <VerbSheet n={sheet} store={store} onClose={() => setSheet(null)} onOpen={setSheet} />
      <Confirm open={!!pending} onClose={() => setPending(null)} title={`Start ${pending ? KIND_LABEL[pending.kind].toLowerCase() : ""}?`}
        body={save.run && <>You have a paused <b className="text-white">{KIND_LABEL[save.run.kind].toLowerCase()}</b> ({scopeLabel(save.run.scope)}, {runProgress(save.run)}). Starting something new replaces it — your marks and progress on each verb are kept either way.</>}
        confirmLabel="Start new" onConfirm={() => { if (pending) begin(pending.kind, pending.scope, pending.ids); }} />
    </div>
  );
}

// ---------------------------------------------------------------- the hub

const ACTIVITIES: { kind: Startable | "grammar"; Icon: typeof Layers; title: string; body: string; letter: string }[] = [
  { kind: "cards", Icon: Layers, letter: "A", title: "Flashcards", body: "Ukrainian first, reveal the English, mark known or difficult" },
  { kind: "mc", Icon: ListChecks, letter: "B", title: "Multiple choice", body: "Pick the English meaning — wrong answers explained" },
  { kind: "match", Icon: Puzzle, letter: "C", title: "Matching", body: "Pair Ukrainian with English, 10 at a time" },
  { kind: "fill", Icon: PencilLine, letter: "D", title: "Fill in the blank", body: "Choose the right form and learn why" },
  { kind: "build", Icon: Hammer, letter: "E", title: "Sentence building", body: "Translate, use word tiles, or write your own" },
  { kind: "aspect", Icon: Blend, letter: "F", title: "Perfective vs imperfective", body: `${ASPECT_PAIRS.length} pairs, the rules and a drill` },
  { kind: "grammar", Icon: BookOpenText, letter: "G", title: "How infinitives work", body: "-ти, хочу + infinitive, aspect — and a quick check" },
];

function Hub({ store, start, open, go, onContinue }: { store: VerbStore; start: (k: Startable, s?: ScopeKey, ids?: number[]) => void; open: (n: number) => void; go: (v: string) => void; onContinue: () => void }) {
  const { save, update } = store;
  const navigate = useNavigate();
  const [tab, setTab] = useState<"groups" | "all" | "review" | "results">("groups");
  const all = groupSummary(save, VERBS.map((v) => v.n));
  const scope = save.scope;
  const ids = scopeIds(scope, save);
  const hard = scopeIds("hard", save).length;
  const review = Object.keys(save.review).length;
  const setScope = (s: ScopeKey) => update((x) => ({ ...x, scope: s }));
  const sum = groupSummary(save, ids);
  const sampled = (k: Startable) => (k === "mc" || k === "fill" ? 20 : k === "build" ? 10 : Infinity);

  return (
    <div>
      <nav className="mb-2 flex flex-wrap items-center gap-1 text-xs text-mist" aria-label="Breadcrumb">
        <button className="hover:text-fog" onClick={() => navigate("/learn")}>Learn Ukrainian</button>
        <ChevronRight className="size-3" />
        <button className="hover:text-fog" onClick={() => navigate("/vocabulary")}>Vocabulary</button>
        <ChevronRight className="size-3" />
        <span className="text-fog">Verbs</span>
      </nav>
      <PageHeader back="/vocabulary" title="100 Essential Ukrainian Infinitive Verbs (A2–B1)" subtitle="Hear them, learn their forms and aspect, and use them in real sentences." />

      {save.run && (
        <button onClick={onContinue} className="card card-hover mb-4 flex w-full items-center gap-3 border-gold/30 p-4 text-left" data-continue>
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-gold/15"><Play className="size-5 text-gold" /></span>
          <span className="min-w-0 flex-1">
            <span className="block font-semibold">Continue: {KIND_LABEL[save.run.kind]}</span>
            <span className="block truncate text-sm text-mist">{scopeLabel(save.run.scope)} · {runProgress(save.run)} — right where you left off</span>
          </span>
          <ChevronRight className="size-5 shrink-0 text-mist" />
        </button>
      )}

      {/* overall progress */}
      <div className="card relative overflow-hidden p-5">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-sky/[0.07] via-transparent to-gold/[0.08]" />
        <div className="relative flex flex-wrap items-center gap-5">
          <Ring value={all.pct} size={84} stroke={8} tone="gold"><span className="text-lg font-semibold tabular-nums">{all.pct}%</span></Ring>
          <div className="grid min-w-0 flex-1 grid-cols-2 gap-x-5 gap-y-2 sm:grid-cols-4">
            {([["Mastered", all.mastered, "text-gold-bright"], ["Known", all.known, "text-accent-soft"], ["Learning", all.learning, "text-sky"], ["Needs work", all.struggling, "text-[#ffb3b3]"]] as const).map(([l, n, c]) => (
              <div key={l}><div className="text-xs text-mist">{l}</div><div className={`text-2xl font-semibold tabular-nums ${c}`}>{n}<span className="text-sm font-normal text-faint">/100</span></div></div>
            ))}
          </div>
        </div>
        <div className="relative mt-4 flex h-2 overflow-hidden rounded-full bg-white/[0.06]">
          {(["mastered", "known", "learning", "struggling"] as Mastery[]).map((m) => <div key={m} className={MASTERY_DOT[m]} style={{ width: `${all[m]}%` }} />)}
        </div>
        <div className="relative mt-4">
          {save.badge ? (
            <button onClick={() => go("exam")} className="flex w-full items-center gap-3 rounded-2xl border border-gold/30 bg-gold/[0.08] p-3 text-left" data-badge>
              <Medal />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold text-gold-bright">100 Verbs — completed</span>
                <span className="block text-sm text-mist">Passed the final assessment · best {save.badge.score}% · {new Date(save.badge.at).toLocaleDateString()}</span>
              </span>
            </button>
          ) : (
            <button onClick={() => go("exam")} className="flex w-full items-center gap-3 rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3 text-left hover:border-gold/30">
              <span className="grid size-11 shrink-0 place-items-center rounded-full border border-dashed border-gold/40 text-gold/70"><Award className="size-5" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">Final assessment</span>
                <span className="block text-sm text-mist">All 100 verbs · pass with {PASS_MARK}% to earn the completion badge{save.best != null ? ` · your best: ${save.best}%` : ""}</span>
              </span>
              <ChevronRight className="size-5 shrink-0 text-mist" />
            </button>
          )}
        </div>
      </div>

      {/* what to practise */}
      <h2 className="mb-2 mt-7 text-xs font-semibold uppercase tracking-[0.14em] text-mist">Practise</h2>
      <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" data-scopes>
        <Chip on={scope === "all"} onClick={() => setScope("all")}>All 100</Chip>
        <Chip on={scope === "A2"} onClick={() => setScope("A2")}>A2</Chip>
        <Chip on={scope === "B1"} onClick={() => setScope("B1")}>B1</Chip>
        <Chip on={scope === "impf"} onClick={() => setScope("impf")}>Imperfective · {ASPECT_GROUPS[0].ids.length}</Chip>
        <Chip on={scope === "pf"} onClick={() => setScope("pf")}>Perfective · {ASPECT_GROUPS[1].ids.length}</Chip>
        {GROUPS.map((g) => <Chip key={g.g} on={scope === `g${g.g}`} onClick={() => setScope(`g${g.g}`)}>{g.from}–{g.to}</Chip>)}
        <Chip on={scope === "hard"} disabled={!hard} onClick={() => setScope("hard")}>Difficult · {hard}</Chip>
        <Chip on={scope === "review"} disabled={!review} onClick={() => setScope("review")}>Review · {review}</Chip>
      </div>
      <p className="mt-2 text-sm text-mist">
        <span className="font-semibold text-fog">{scopeLabel(scope)}</span> · {ids.length} verb{ids.length === 1 ? "" : "s"}
        {ids.length > 0 && <> · {sum.mastered} mastered, {sum.known} known</>}
      </p>

      <div className="mt-3 grid grid-cols-2 gap-2 md:grid-cols-4" data-activities>
        {ACTIVITIES.map(({ kind, Icon, title, body, letter }) => {
          const needsIds = kind !== "aspect" && kind !== "grammar";
          const off = needsIds && ids.length === 0 || (kind === "match" && ids.length < 2);
          const note = needsIds && kind !== "cards" && kind !== "match" && ids.length > sampled(kind) ? ` · ${sampled(kind)} at random` : "";
          return (
            <button key={kind} disabled={off} data-activity={kind}
              onClick={() => (kind === "grammar" ? go("grammar") : kind === "aspect" ? go("aspect") : start(kind))}
              className="card card-hover flex flex-col p-4 text-left disabled:opacity-45">
              <div className="flex items-center justify-between">
                <Icon className="size-5 text-accent" />
                <span className="text-[11px] font-bold text-faint">{letter}</span>
              </div>
              <span className="mt-2 font-semibold leading-tight">{title}</span>
              <span className="mt-0.5 text-xs text-mist">{body}{note}</span>
              {save.run?.kind === kind && <span className="mt-1.5 text-[11px] font-semibold text-gold">Paused · {runProgress(save.run)}</span>}
            </button>
          );
        })}
        <button onClick={() => go("exam")} data-activity="exam" className="card card-hover flex flex-col border-gold/25 p-4 text-left">
          <div className="flex items-center justify-between"><Award className="size-5 text-gold" /><span className="text-[11px] font-bold text-faint">★</span></div>
          <span className="mt-2 font-semibold leading-tight">Final assessment</span>
          <span className="mt-0.5 text-xs text-mist">All 100 verbs · badge at {PASS_MARK}%</span>
        </button>
      </div>

      {/* lists */}
      <div className="mt-8 overflow-x-auto">
        <Segmented value={tab} onChange={setTab} options={[
          { v: "groups", l: "Groups" },
          { v: "all", l: "All 100" },
          { v: "review", l: `Review${review ? ` · ${review}` : ""}` },
          { v: "results", l: "Results" },
        ]} />
      </div>
      <div className="mt-4">
        {tab === "groups" && <Groups store={store} open={open} pickScope={(s) => { setScope(s); scroller().scrollTo({ top: 0, behavior: "smooth" }); }} />}
        {tab === "all" && <WordList store={store} open={open} />}
        {tab === "review" && <ReviewList store={store} open={open} start={start} />}
        {tab === "results" && <Results store={store} />}
      </div>
    </div>
  );
}

/** The element that scrolls: the content pane on phones, the window on desktop. */
const scroller = (): Element | Window => {
  const el = document.querySelector("[data-docked-nav] .overflow-y-auto");
  return el && el.scrollHeight > el.clientHeight ? el : window;
};

function Medal({ size = 44 }: { size?: number }) {
  return (
    <span className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-gold-bright via-gold to-gold-deep text-ink-950 shadow-[0_0_24px_rgb(214_174_82/0.35)]" style={{ width: size, height: size }}>
      <Award style={{ width: size * 0.5, height: size * 0.5 }} />
    </span>
  );
}

function VerbPill({ n, store, open }: { n: number; store: VerbStore; open: (n: number) => void }) {
  const v = verb(n);
  const m = mastery(store.save.stats[n], store.save.cards[n]);
  return (
    <button onClick={() => open(n)} className="ru inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] px-2 py-1 text-[15px] hover:bg-white/[0.08]" title={`${v.en} · ${MASTERY_LABEL[m]}`} data-pill={n}>
      <span className={`size-1.5 rounded-full ${MASTERY_DOT[m]}`} />{v.inf}
      {v.hint && <span className="text-xs text-mist">({v.hint})</span>}
      {v.aspect === "bi" && <span className="text-[11px] text-mist">· both</span>}
    </button>
  );
}

function Groups({ store, open, pickScope }: { store: VerbStore; open: (n: number) => void; pickScope: (s: ScopeKey) => void }) {
  const { save, update } = store;
  const by = save.groupView ?? "aspect";
  return (
    <div>
      <div className="mb-3 flex items-center gap-2 text-sm">
        <span className="text-mist">Group by</span>
        <Chip on={by === "aspect"} onClick={() => update((x) => ({ ...x, groupView: "aspect" }))}>Aspect</Chip>
        <Chip on={by === "number"} onClick={() => update((x) => ({ ...x, groupView: "number" }))}>Groups of 10</Chip>
      </div>
      {by === "aspect" ? <AspectGroups store={store} open={open} pickScope={pickScope} /> : <NumberGroups store={store} open={open} pickScope={pickScope} />}
    </div>
  );
}

/** Every imperfective in one group, every perfective in another, split by level. */
function AspectGroups({ store, open, pickScope }: { store: VerbStore; open: (n: number) => void; pickScope: (s: ScopeKey) => void }) {
  const { save } = store;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {ASPECT_GROUPS.map((g) => {
        const s = groupSummary(save, g.ids);
        const impf = g.key === "impf";
        return (
          <div key={g.key} className={`card p-4 ${impf ? "border-sky/25" : "border-gold/25"}`} data-aspect-group={g.key}>
            <div className="flex flex-wrap items-center gap-2">
              <span className={`font-display text-lg font-semibold ${impf ? "text-sky" : "text-gold-bright"}`}>{g.title}</span>
              <span className="ru text-sm text-mist">{g.ru}</span>
              <span className="ml-auto text-xs tabular-nums text-mist">{g.ids.length} verbs</span>
            </div>
            <p className="mt-1.5 text-sm text-fog">
              {impf ? "Ongoing, repeated or habitual actions — the process. These have a present tense; their future is буду + infinitive." : "One completed action with a result. No present tense — their conjugated forms are the future."}
            </p>
            <div className="mt-2 flex items-center gap-2">
              <Progress value={s.pct} tone={impf ? "accent" : "gold"} />
              <span className="shrink-0 text-xs tabular-nums text-mist">{s.mastered}/{g.ids.length} mastered</span>
            </div>
            {(["A2", "B1"] as const).map((lvl) => {
              const ids = g.ids.filter((n) => verb(n).level === lvl);
              return (
                <div key={lvl} className="mt-3">
                  <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-mist">{lvl} · {ids.length}</div>
                  <div className="flex flex-wrap gap-1.5">{ids.map((n) => <VerbPill key={n} n={n} store={store} open={open} />)}</div>
                </div>
              );
            })}
            <Button size="sm" variant="secondary" className="mt-4" onClick={() => pickScope(g.key)}>Practise all {g.ids.length} {impf ? "imperfectives" : "perfectives"}</Button>
          </div>
        );
      })}
      <p className="text-xs text-faint md:col-span-2">організувати works as both aspects, so it's in both groups.</p>
    </div>
  );
}

function NumberGroups({ store, open, pickScope }: { store: VerbStore; open: (n: number) => void; pickScope: (s: ScopeKey) => void }) {
  const { save } = store;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      {GROUPS.map((g) => {
        const s = groupSummary(save, g.ids);
        const here = save.lastGroup === g.g;
        return (
          <div key={g.g} className={`card p-4 ${here ? "border-gold/30" : ""}`} data-group={g.g}>
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-semibold">Group {g.g}</span>
              <span className="tag">{g.level}</span>
              <span className="text-xs text-mist">verbs {g.from}–{g.to}</span>
              {here && <span className="ml-auto text-[11px] font-semibold text-gold">Last studied</span>}
            </div>
            <div className="mt-2 flex items-center gap-2">
              <Progress value={s.pct} tone={s.pct === 100 ? "gold" : "accent"} />
              <span className="shrink-0 text-xs tabular-nums text-mist">{s.mastered}/10 mastered</span>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {g.ids.map((n) => <VerbPill key={n} n={n} store={store} open={open} />)}
            </div>
            <Button size="sm" variant="secondary" className="mt-3" onClick={() => pickScope(`g${g.g}`)}>Practise group {g.g}</Button>
          </div>
        );
      })}
    </div>
  );
}

function WordList({ store, open }: { store: VerbStore; open: (n: number) => void }) {
  const { save } = store;
  const [q, setQ] = useState("");
  const [lvl, setLvl] = useState<"A2" | "B1" | null>(null);
  const [asp, setAsp] = useState<Aspect | null>(null);
  const [st, setSt] = useState<Mastery | null>(null);
  const list = useMemo(() => {
    const s = q.trim().toLowerCase().replace(/[’ʼ]/g, "'");
    return VERBS.filter((v) =>
      (!lvl || v.level === lvl) && (!asp || v.aspect === asp) && (!st || mastery(save.stats[v.n], save.cards[v.n]) === st) &&
      (!s || v.inf.includes(s) || v.en.toLowerCase().includes(s) || String(v.n) === s));
  }, [q, lvl, asp, st, save]);
  return (
    <div>
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-mist" />
        <input className="field !py-2.5 pl-10" placeholder="Search Ukrainian or English…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
        {(["A2", "B1"] as const).map((l) => <Chip key={l} on={lvl === l} onClick={() => setLvl(lvl === l ? null : l)}>{l}</Chip>)}
        <span className="mx-0.5 w-px shrink-0 bg-white/10" />
        {(["impf", "pf"] as const).map((a) => <Chip key={a} on={asp === a} onClick={() => setAsp(asp === a ? null : a)}>{a === "impf" ? "Imperfective" : "Perfective"}</Chip>)}
        <span className="mx-0.5 w-px shrink-0 bg-white/10" />
        {(["new", "learning", "struggling", "known", "mastered"] as Mastery[]).map((m) => <Chip key={m} on={st === m} onClick={() => setSt(st === m ? null : m)}>{MASTERY_LABEL[m]}</Chip>)}
      </div>
      <div className="card mt-3 divide-y divide-white/[0.06]">
        {list.map((v) => {
          const m = mastery(save.stats[v.n], save.cards[v.n]);
          return (
            <div key={v.n} className="flex items-center gap-3 px-3 py-2.5 hover:bg-white/[0.02]" data-row={v.n}>
              <span className="w-7 shrink-0 text-right text-xs tabular-nums text-faint">{v.n}</span>
              <button className="min-w-0 flex-1 text-left" onClick={() => open(v.n)}>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="ru text-lg">{v.st}</span>
                  {v.hint && <span className="text-xs text-mist">({v.hint})</span>}
                  <AspectTag aspect={v.aspect} short />
                  {m !== "new" && <MasteryTag m={m} />}
                </div>
                <div className="truncate text-sm text-mist">{v.en}</div>
              </button>
              <AudioButtons text={v.inf} compact />
            </div>
          );
        })}
        {!list.length && <div className="p-6 text-center text-mist">Nothing matches.</div>}
      </div>
    </div>
  );
}

function ReviewList({ store, open, start }: { store: VerbStore; open: (n: number) => void; start: (k: Startable, s?: ScopeKey, ids?: number[]) => void }) {
  const { save, update } = store;
  const items = Object.entries(save.review).map(([n, r]) => ({ n: Number(n), ...r })).sort((a, b) => b.at - a.at);
  const hard = scopeIds("hard", save);
  return (
    <div className="grid gap-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold">Answered incorrectly</h3>
            <p className="text-sm text-mist">A verb leaves this list after you get it right twice in a row.</p>
          </div>
          {items.length > 0 && (
            <div className="flex gap-2">
              <Button size="sm" onClick={() => start("mc", "review", items.map((x) => x.n))}><RotateCcw className="size-4" /> Quiz these</Button>
              <Button size="sm" variant="secondary" onClick={() => start("fill", "review", items.map((x) => x.n))}>Fill in the blank</Button>
            </div>
          )}
        </div>
        {items.length ? (
          <div className="card mt-3 divide-y divide-white/[0.06]">
            {items.map((x) => {
              const v = verb(x.n);
              return (
                <button key={x.n} onClick={() => open(x.n)} className="flex w-full items-start gap-3 px-3 py-2.5 text-left hover:bg-white/[0.02]" data-review={x.n}>
                  <TriangleAlert className="mt-1 size-4 shrink-0 text-warn" />
                  <span className="min-w-0 flex-1">
                    <span className="ru text-lg">{ukLabel(v)}</span> <span className="text-sm text-mist">— {v.en}</span>
                    <span className="block text-xs text-faint">
                      Missed in {KIND_LABEL[x.kind].toLowerCase()} {ago(new Date(x.at).toISOString())}
                      {x.picked ? <> · you chose “{x.picked}”</> : null}
                      {x.fixed ? <> · 1 of 2 right since</> : null}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="card mt-3 p-5 text-center text-mist">Nothing to review — answers you get wrong will show up here.</div>
        )}
      </div>

      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="font-semibold">Marked difficult</h3>
            <p className="text-sm text-mist">From flashcards. Mark a card known to take it off.</p>
          </div>
          {hard.length > 0 && <Button size="sm" variant="secondary" onClick={() => start("cards", "hard", hard)}><Layers className="size-4" /> Flashcards</Button>}
        </div>
        {hard.length ? (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {hard.map((n) => (
              <button key={n} onClick={() => open(n)} className="ru rounded-lg border border-danger/25 bg-danger/[0.06] px-2.5 py-1 text-[15px]">{verb(n).inf}</button>
            ))}
          </div>
        ) : <p className="mt-2 text-sm text-faint">None yet.</p>}
      </div>

      {(items.length > 0 || hard.length > 0) && (
        <button className="inline-flex items-center gap-1.5 justify-self-start text-xs text-faint hover:text-mist" onClick={() => update((s) => ({ ...s, review: {}, cards: Object.fromEntries(Object.entries(s.cards).filter(([, c]) => c !== "hard")) }))}>
          <Trash2 className="size-3.5" /> Clear both lists
        </button>
      )}
    </div>
  );
}

function Results({ store }: { store: VerbStore }) {
  const { save } = store;
  if (!save.results.length) return <div className="card p-5 text-center text-mist">Finish an activity and your score lands here.</div>;
  return (
    <div className="card divide-y divide-white/[0.06]">
      {save.results.map((r, i) => {
        const pct = Math.round((100 * r.right) / Math.max(1, r.total));
        return (
          <div key={i} className="flex items-center gap-3 px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="font-semibold">{KIND_LABEL[r.kind]}</div>
              <div className="text-xs text-mist">{r.scope} · {ago(new Date(r.at).toISOString())}</div>
            </div>
            <div className="text-right">
              <div className={`font-semibold tabular-nums ${pct >= 80 ? "text-accent-soft" : pct >= 50 ? "text-warn" : "text-[#ffb3b3]"}`}>{r.right}/{r.total}</div>
              <div className="text-xs tabular-nums text-faint">{pct}%</div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ---------------------------------------------------------------- the end of an activity

function DoneScreen({ d, store, onAgain, onHub }: { d: Done; store: VerbStore; onAgain: (k: Startable, s: ScopeKey, ids: number[]) => void; onHub: () => void }) {
  const pct = Math.round((100 * d.right) / Math.max(1, d.total));
  const title = d.kind === "exam" ? (d.passed ? "You passed!" : "Not quite there yet") : pct === 100 ? "Чудово!" : pct >= 70 ? "Гарна робота!" : "Keep going!";
  const kind = d.kind as Startable;
  const body: ReactNode = d.kind === "cards"
    ? `${d.right} known · ${d.missed.length} marked difficult. Difficult cards are saved so you can go over them again.`
    : d.kind === "build"
      ? `${d.right} of ${d.total} sentences right.`
      : d.kind === "exam"
        ? d.passed ? `${pct}% — the completion badge is yours.` : `${pct}% — you need ${PASS_MARK}%. Everything you missed is on your review list.`
        : `${d.right} of ${d.total} right.${d.missed.length ? " The ones you missed are on your review list." : ""}`;
  return (
    <div className="mx-auto max-w-xl pt-4 text-center" data-done={d.kind}>
      {d.kind === "exam" && d.passed ? (
        <div className="flex animate-pop flex-col items-center">
          <Medal size={96} />
          <div className="mt-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-gold">Completion badge</div>
          <div className="font-display text-xl font-semibold">100 Essential Ukrainian Verbs <span className="whitespace-nowrap">· A2–B1</span></div>
        </div>
      ) : (
        <div className="flex justify-center"><Ring value={pct} size={110} stroke={9} tone={pct >= 80 ? "gold" : "accent"}><span className="text-2xl font-semibold tabular-nums">{pct}%</span></Ring></div>
      )}
      <div className="mt-5 font-display text-3xl font-semibold">{title}</div>
      <p className="mt-2 text-mist">{body}</p>
      {d.missed.length > 0 && (
        <div className="card mt-5 p-4 text-left">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">{d.kind === "cards" ? "Marked difficult" : "To review"}</div>
          <div className="mt-2 grid gap-1.5">
            {d.missed.slice(0, 30).map((n) => {
              const v = verb(n);
              return <div key={n} className="flex items-baseline gap-2"><span className="ru text-lg">{ukLabel(v)}</span><span className="truncate text-sm text-mist">— {v.en}</span></div>;
            })}
            {d.missed.length > 30 && <div className="text-sm text-faint">and {d.missed.length - 30} more</div>}
          </div>
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {d.missed.length > 0 && d.kind !== "exam" && kind !== "aspect" && (
          <Button onClick={() => onAgain(kind === "build" ? "mc" : kind, d.kind === "cards" ? "hard" : "review", d.missed)}><RotateCcw className="size-4" /> Practise the ones I missed</Button>
        )}
        {d.kind !== "exam" && <Button variant="secondary" onClick={() => onAgain(kind, d.scope, scopeIds(d.scope, store.save))}><Shuffle className="size-4" /> Again</Button>}
        <Button variant={d.missed.length ? "secondary" : "primary"} onClick={onHub}>Back to the verbs</Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- the final assessment, before you start

function ExamIntro({ store, onStart }: { store: VerbStore; onStart: () => void }) {
  const { save } = store;
  const paused = save.run?.kind === "exam" ? save.run : null;
  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader back="/vocabulary/verbs" title="Final assessment" subtitle="One question on every one of the 100 verbs." />
      <div className="card relative overflow-hidden p-6 text-center">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-gold/[0.08] to-transparent" />
        <div className="relative flex flex-col items-center">
          {save.badge ? <Medal size={88} /> : <span className="grid size-[88px] place-items-center rounded-full border-2 border-dashed border-gold/40 text-gold/70"><Award className="size-10" /></span>}
          <div className="mt-4 font-display text-2xl font-semibold">{save.badge ? "Badge earned" : "Earn the completion badge"}</div>
          <p className="mt-1 text-mist">{save.badge ? `You passed with ${save.badge.score}% on ${new Date(save.badge.at).toLocaleDateString()}. Retake it any time to beat your score.` : `Score ${PASS_MARK}% or more to pass.`}</p>
        </div>
      </div>
      <ul className="mt-4 grid gap-2 text-[15px] text-fog">
        <li className="card p-3">• 100 questions, one per verb: 40 “what does it mean?”, 25 “which Ukrainian verb?”, 35 fill in the blank.</li>
        <li className="card p-3">• You see straight away whether each answer was right. Anything you miss goes on your review list.</li>
        <li className="card p-3">• It takes about 15 minutes. Your place is saved after every answer, so you can stop and come back.</li>
      </ul>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {paused ? (
          <Button size="lg" variant="gold" onClick={onStart}><Play className="size-4" /> Continue ({runProgress(paused)})</Button>
        ) : (
          <Button size="lg" variant="gold" onClick={onStart}><Play className="size-4" /> {save.best != null ? "Retake the assessment" : "Start the assessment"}</Button>
        )}
      </div>
      {save.best != null && <p className="mt-3 text-center text-sm text-mist">Best score so far: {save.best}%</p>}
    </div>
  );
}
