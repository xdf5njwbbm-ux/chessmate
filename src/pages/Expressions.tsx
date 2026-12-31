import { useEffect, useRef, useState } from "react";
import { Navigate, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { ChevronRight, Languages, Layers, Mic, PencilLine, Play, RotateCcw, TriangleAlert } from "lucide-react";
import { CATEGORIES, EXPRESSIONS, expr, type CatId } from "../lib/expressions/data";
import { STRUCTURES } from "../lib/expressions/structures";
import { SCENES } from "../lib/expressions/scenarios";
import {
  KIND_LABEL, accuracy, completion, emptySave, idsWith, makeRun, parts, scopeIds, scopeLabel, statusOf, type Kind, type Run, type Scope,
} from "../lib/expressions/logic";
import { ago } from "../lib/format";
import { canRecognize } from "../lib/speech";
import { Button, Chip, Confirm, LevelBadge, PageHeader, Progress, Ring, SectionTitle, Stat } from "../components/ui";
import { ExprCard, ExprSheet, Uk, VoiceNotice, useExprStore, type ExprStore } from "../components/expressions/parts";
import { Practice } from "../components/expressions/Practice";
import { Structures } from "../components/expressions/Structures";
import { SceneList, ScenePlay } from "../components/expressions/Scenes";

const HUB = "/learn/expressions";
const PLAY = "/learn/expressions/play";
type Tab = "learn" | "practice" | "structures" | "scenes" | "progress";
const TABS: { v: Tab; l: string }[] = [
  { v: "learn", l: "Expressions" },
  { v: "practice", l: "Practice" },
  { v: "structures", l: "Sentence structures" },
  { v: "scenes", l: "Role-plays" },
  { v: "progress", l: "Progress" },
];

/**
 * "Natural Ukrainian Expressions": 32 expressions in four categories, each with audio and a
 * full explanation, plus flashcards, translation, fill-in-the-blank and speaking practice,
 * five sentence structures and eight role-plays. Progress is kept per account on this device.
 */
export default function Expressions() {
  const store = useExprStore();
  const { save, update } = store;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((t) => t.v === params.get("t"))?.v ?? "learn") as Tab;
  const scene = params.get("scene");
  const [sheet, setSheet] = useState<number | null>(null);
  const [done, setDone] = useState<Run | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // tabs only change the query string, so scroll to the top ourselves
  useEffect(() => {
    const el = root.current?.closest(".overflow-y-auto");
    if (el) el.scrollTo(0, 0);
    else window.scrollTo(0, 0);
  }, [tab, scene, done]);

  // on a phone the tab row scrolls sideways: keep the current one in view
  useEffect(() => {
    root.current?.querySelector('[role="tablist"] [data-on="true"]')?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [tab, pathname]);

  const begin = (kind: Kind, scope: Scope, ids?: number[]) => {
    update((s) => ({ ...s, run: makeRun(kind, scope, s, ids) }));
    setDone(null);
    navigate(PLAY);
  };
  const finish = (r: Run) => {
    update((s) => ({ ...s, run: null, log: r.kind === "cards" ? [{ at: Date.now(), scope: r.scope, known: r.right, practice: r.missed.length }, ...s.log].slice(0, 30) : s.log }));
    setDone(r);
  };
  const hub = (t: Tab) => navigate(t === "learn" ? HUB : `${HUB}?t=${t}`, { replace: true });

  const sheetEl = <ExprSheet n={sheet} store={store} onClose={() => setSheet(null)} onOpen={setSheet} />;

  if (pathname.startsWith(PLAY)) {
    if (scene) return SCENES.some((s) => s.id === scene)
      ? <div ref={root}><ScenePlay key={scene} id={scene} store={store} onExit={() => hub("scenes")} onNext={(id) => navigate(`${PLAY}?scene=${id}`, { replace: true })} /></div>
      : <Navigate to={HUB} replace />;
    if (done) return <div ref={root}><Done r={done} onAgain={begin} onHub={() => hub("practice")} open={setSheet} />{sheetEl}</div>;
    if (!save.run) return <Navigate to={HUB} replace />;
    return <div ref={root}><Practice run={save.run} setRun={(run) => update((s) => ({ ...s, run }))} store={store} onFinish={finish} onExit={() => hub("practice")} /></div>;
  }

  return (
    <div ref={root}>
      <nav className="mb-2 flex flex-wrap items-center gap-1 text-xs text-mist" aria-label="Breadcrumb">
        <button className="hover:text-fog" onClick={() => navigate("/learn")}>Learn Ukrainian</button>
        <ChevronRight className="size-3" />
        <span className="text-fog">Natural expressions</span>
      </nav>
      <PageHeader back="/learn" title={<>Natural Ukrainian Expressions: <span className="block font-sans text-[15px] font-medium leading-snug tracking-normal text-fog md:text-lg">Everyday, Professional &amp; Advanced Communication</span></>}
        subtitle={tab === "learn" ? "Communicate naturally, politely and with confidence: with friends, at work and in more demanding conversations." : undefined} />
      <div className="no-scrollbar -mx-4 mb-5 flex gap-1.5 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0" role="tablist">
        {TABS.map((t) => <Chip key={t.v} on={tab === t.v} onClick={() => setParams(t.v === "learn" ? {} : { t: t.v }, { replace: true })}>{t.l}</Chip>)}
      </div>
      {save.run && tab !== "progress" && (
        <button onClick={() => { setDone(null); navigate(PLAY); }} className="card card-hover mb-4 flex w-full items-center gap-3 border-gold/30 p-4 text-left" data-continue>
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gold/15"><Play className="size-5 text-gold" /></span>
          <span className="min-w-0 flex-1"><span className="block font-semibold">Continue: {KIND_LABEL[save.run.kind]}</span><span className="block truncate text-sm text-mist">{scopeLabel(save.run.scope)} · {save.run.i + 1} of {save.run.queue.length}</span></span>
          <ChevronRight className="size-5 shrink-0 text-mist" />
        </button>
      )}
      {(tab === "learn" || tab === "practice") && <VoiceNotice />}
      {tab === "learn" && <Library store={store} open={setSheet} />}
      {tab === "practice" && <PracticeHub store={store} begin={begin} />}
      {tab === "structures" && <Structures store={store} />}
      {tab === "scenes" && <SceneList store={store} onPlay={(id) => navigate(`${PLAY}?scene=${id}`)} />}
      {tab === "progress" && <ProgressTab store={store} begin={begin} open={setSheet} />}
      {sheetEl}
    </div>
  );
}

// ---------------------------------------------------------------- the 32 expressions

function Library({ store, open }: { store: ExprStore; open: (n: number) => void }) {
  const [cat, setCat] = useState<CatId | null>(null);
  const shown = CATEGORIES.filter((c) => !cat || c.id === cat);
  return (
    <div>
      <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
        {CATEGORIES.map((c) => {
          const es = EXPRESSIONS.filter((e) => e.cat === c.id);
          const learned = es.filter((e) => statusOf(store.save.s[e.n]) === "learned").length;
          const on = cat === c.id;
          return (
            <button key={c.id} onClick={() => setCat(on ? null : c.id)} aria-pressed={on} data-cat={c.id}
              className={`card card-hover flex flex-col p-3.5 text-left ${on ? "!border-accent/70 !bg-accent/[0.08]" : ""}`}>
              <LevelBadge level={c.level} className="self-start" />
              <span className="mt-2 text-[15px] font-semibold leading-tight">{c.title}</span>
              <span className="mt-auto flex items-center gap-2 pt-3 text-xs tabular-nums text-mist"><Progress value={(100 * learned) / es.length} /> {learned}/{es.length}</span>
            </button>
          );
        })}
      </div>
      {cat && <button className="mt-3 text-sm font-semibold text-mist hover:text-fog" onClick={() => setCat(null)}>Show all four categories</button>}
      {shown.map((c) => (
        <section key={c.id} className="mt-7">
          <div className="flex flex-wrap items-center gap-2"><h2 className="font-display text-xl font-semibold">{c.id}. {c.title}</h2><LevelBadge level={c.level} /></div>
          <p className="mb-3 mt-0.5 text-sm text-mist"><span className="ru text-base text-fog">{c.uk}.</span> {c.blurb}</p>
          <div className="grid gap-3 md:grid-cols-2">
            {EXPRESSIONS.filter((e) => e.cat === c.id).map((e) => <ExprCard key={e.n} e={e} status={statusOf(store.save.s[e.n])} onOpen={() => open(e.n)} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------- choosing what to practise

const ACTIVITIES: { kind: Kind; Icon: typeof Layers; body: string }[] = [
  { kind: "cards", Icon: Layers, body: "Ukrainian first or English first. Mark each one known or needs practice." },
  { kind: "translate", Icon: Languages, body: "English to Ukrainian. Other correct versions count, and mistakes are explained." },
  { kind: "fill", Icon: PencilLine, body: "Put the missing words back and learn why they fit." },
  { kind: "speak", Icon: Mic, body: "Read a situation and answer aloud in Ukrainian." },
];

function PracticeHub({ store, begin }: { store: ExprStore; begin: (k: Kind, s: Scope) => void }) {
  const { save } = store;
  const [scope, setScope] = useState<Scope>("all");
  const need = idsWith(save, "practice").length;
  const ids = scopeIds(scope, save);
  const scopes: Scope[] = ["all", ...(need ? ["need" as const] : []), "c1", "c2", "c3", "c4"];
  return (
    <div>
      <SectionTitle>What to practise</SectionTitle>
      <div className="flex flex-wrap gap-1.5">
        {scopes.map((s) => <Chip key={s} on={scope === s} onClick={() => setScope(s)}>{s === "need" && <TriangleAlert className="size-3.5 text-warn" />}{scopeLabel(s)}{s === "need" && ` (${need})`}</Chip>)}
      </div>
      <SectionTitle>Choose an activity</SectionTitle>
      <div className="grid gap-3 md:grid-cols-2">
        {ACTIVITIES.map(({ kind, Icon, body }) => (
          <button key={kind} onClick={() => begin(kind, scope)} disabled={!ids.length} className="card card-hover flex items-center gap-3 p-4 text-left" data-start={kind}>
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-accent/10"><Icon className="size-5 text-accent" /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{KIND_LABEL[kind]}</span>
              <span className="block text-sm text-mist">{body}</span>
              <span className="mt-1 block text-xs tabular-nums text-faint">{ids.filter((n) => save.did[n]?.[kind]).length} of {ids.length} done</span>
            </span>
            <ChevronRight className="size-5 shrink-0 text-mist" />
          </button>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- after a session

function Done({ r, onAgain, onHub, open }: { r: Run; onAgain: (k: Kind, s: Scope, ids?: number[]) => void; onHub: () => void; open: (n: number) => void }) {
  const total = r.total;
  return (
    <div className="mx-auto max-w-xl pt-4 text-center" data-done>
      <div className="font-display text-3xl font-semibold">{r.right === total ? "Чудово!" : r.right >= total * 0.7 ? "Гарна робота!" : "Гарний початок!"}</div>
      <p className="mt-2 text-mist">{KIND_LABEL[r.kind]}: {r.right} of {total} {r.kind === "cards" ? "known" : "right on the first try"}.</p>
      {r.missed.length > 0 && (
        <div className="mt-6 text-left">
          <SectionTitle>To work on</SectionTitle>
          <div className="card divide-y divide-white/[0.06]">{r.missed.map((n) => <Row key={n} n={n} onOpen={() => open(n)} />)}</div>
        </div>
      )}
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Button variant="secondary" onClick={onHub}>Back to practice</Button>
        {r.missed.length > 0 && <Button onClick={() => onAgain(r.kind, "need", r.missed)}><RotateCcw className="size-4" /> {r.missed.length === 1 ? "Practise it again" : `Practise these ${r.missed.length}`}</Button>}
      </div>
    </div>
  );
}

function Row({ n, onOpen }: { n: number; onOpen: () => void }) {
  const e = expr(n);
  return (
    <button className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-white/[0.03]" onClick={onOpen} data-row={n}>
      <span className="min-w-0 flex-1"><Uk text={e.uk} className="block text-lg leading-snug" /><span className="block text-sm text-mist">{e.en}</span></span>
      <ChevronRight className="size-4 shrink-0 text-mist" />
    </button>
  );
}

// ---------------------------------------------------------------- progress

function ProgressTab({ store, begin, open }: { store: ExprStore; begin: (k: Kind, s: Scope) => void; open: (n: number) => void }) {
  const { save, update } = store;
  const [reset, setReset] = useState(false);
  const speech = canRecognize();
  const ps = parts(save, speech, STRUCTURES.length, SCENES.length);
  const pct = completion(ps);
  const need = idsWith(save, "practice");
  const pctText = (k: Kind) => { const a = accuracy(save.tally[k]); return a == null ? "–" : `${a}%`; };
  const tries = (k: Kind) => save.tally[k].r + save.tally[k].w;
  const reviews = Object.values(save.cards).reduce((a, b) => a + b, 0);
  return (
    <div data-progress={pct}>
      <div className="card p-5">
        <div className="flex items-center gap-5">
          <Ring value={pct} size={84} stroke={8}><span className="text-lg font-semibold tabular-nums">{pct}%</span></Ring>
          <div><div className="font-display text-xl font-semibold">Lesson completion</div><p className="text-sm text-mist">{pct === 100 ? "You've finished everything. Come back to keep it fresh." : "It goes up as you read, practise and role-play."}</p></div>
        </div>
        <div className="mt-5 grid gap-2.5">
          {ps.map((p) => (
            <div key={p.key} className="grid grid-cols-[10.5rem_1fr_3rem] items-center gap-3 text-sm">
              <span className="text-fog">{p.label}</span><Progress value={(100 * p.done) / p.total} /><span className="text-right tabular-nums text-mist">{p.done}/{p.total}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card mt-3 grid grid-cols-2 gap-5 p-5 md:grid-cols-4">
        <Stat label="Learned" value={`${idsWith(save, "learned").length}/32`} tone="accent" sub="known, or right twice in a row" />
        <Stat label="Need practice" value={need.length} />
        <Stat label="Translation accuracy" value={pctText("translate")} sub={`first tries: ${tries("translate")}`} />
        <Stat label="Speaking accuracy" value={speech ? pctText("speak") : "–"} sub={speech ? `spoken answers: ${tries("speak")}` : "not supported in this browser"} />
      </div>

      <SectionTitle right={need.length > 0 && <Button size="sm" onClick={() => begin("cards", "need")}><RotateCcw className="size-4" /> Practise</Button>}>Needs practice</SectionTitle>
      {need.length ? <div className="card divide-y divide-white/[0.06]">{need.map((n) => <Row key={n} n={n} onOpen={() => open(n)} />)}</div>
        : <p className="text-sm text-mist">Nothing right now. Expressions you miss will be listed here, so you can go over just those.</p>}

      <SectionTitle>Flashcard history</SectionTitle>
      {save.log.length ? (
        <>
          <div className="card divide-y divide-white/[0.06]">
            {save.log.slice(0, 8).map((l) => (
              <div key={l.at} className="flex items-center gap-3 px-4 py-3 text-sm">
                <span className="min-w-0 flex-1"><span className="block font-medium">{scopeLabel(l.scope)}</span><span className="text-mist">{ago(new Date(l.at).toISOString())}</span></span>
                <span className="tabular-nums text-accent-soft">{l.known} known</span><span className="tabular-nums text-[#ffb3b3]">{l.practice} to practise</span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-xs text-faint">{reviews} card reviews in total.</p>
        </>
      ) : <p className="text-sm text-mist">{reviews ? `${reviews} cards reviewed so far. Finished sessions appear here.` : "Your finished flashcard sessions will appear here."}</p>}

      <div className="mt-8 flex flex-wrap items-center justify-between gap-2 text-xs text-faint">
        <span>Lesson progress is kept on this device.</span>
        <button className="font-semibold hover:text-fog" onClick={() => setReset(true)}>Reset this lesson</button>
      </div>
      <Confirm open={reset} onClose={() => setReset(false)} title="Reset this lesson?" danger confirmLabel="Reset" onConfirm={() => update(() => emptySave())}
        body="Your progress in Natural Ukrainian Expressions starts from zero. Your other lessons, reviews and streak aren't affected." />
    </div>
  );
}
