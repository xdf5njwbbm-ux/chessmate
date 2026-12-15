import { useState } from "react";
import { ArrowRight, Play } from "lucide-react";
import { verb } from "../../lib/verbs/data";
import { ASPECT_PAIRS, ASPECT_RULES, INFINITIVE_CHECK, INFINITIVE_EXAMPLES, INFINITIVE_POINTS } from "../../lib/verbs/aspect";
import { aspectForm, scopeLabel, shuffle, type Run } from "../../lib/verbs/logic";
import { AudioButtons } from "../Audio";
import { Button, PageHeader } from "../ui";
import { AspectTag, Choice, Feedback, Mark, NextButton, RunHeader, type VerbStore } from "./parts";
import type { Finish } from "./Activities";

const plain = (s: string) => s.replace(/\*/g, "");

// ---------------------------------------------------------------- F. perfective vs imperfective — the lesson

export function AspectLesson({ onDrill, onOpen }: { onDrill: (pairIds?: number[]) => void; onOpen: (n: number) => void }) {
  const [shown, setShown] = useState<"A2" | "B1" | "all">("all");
  const pairs = ASPECT_PAIRS.filter((p) => shown === "all" || verb(p.impf).level === shown || verb(p.pf).level === shown);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader back="/vocabulary/verbs" title="Perfective vs imperfective" subtitle="Most Ukrainian verbs come in pairs: one for the process or a habit, one for a single finished action. Here's how to choose." />

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-sky/25 bg-sky/[0.06] p-4">
          <AspectTag aspect="impf" />
          <div className="mt-2 font-semibold">Ongoing, repeated, or the process</div>
          <p className="mt-1 text-sm text-fog">What was happening, what usually happens, how long it took. Has a present tense. Future: буду + infinitive.</p>
          <div className="ru mt-2 text-lg">вирішувати · пояснювати · брати</div>
        </div>
        <div className="rounded-2xl border border-gold/25 bg-gold/[0.06] p-4">
          <AspectTag aspect="pf" />
          <div className="mt-2 font-semibold">Completed, once, with a result</div>
          <p className="mt-1 text-sm text-fog">Got it done, one time, the moment it happened. No present tense — its conjugated forms are the future.</p>
          <div className="ru mt-2 text-lg">вирішити · пояснити · взяти</div>
        </div>
      </div>

      <h2 className="mb-3 mt-8 font-display text-2xl font-semibold">When to use which</h2>
      <div className="grid gap-3">
        {ASPECT_RULES.map((r, i) => (
          <div key={r.title} className="card p-4" data-aspect-rule={i}>
            <div className="font-semibold">{i + 1}. {r.title}</div>
            <p className="mt-1 text-sm text-fog">{r.body}</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {([["impf", r.impf], ["pf", r.pf]] as const).map(([a, ex]) => (
                <div key={a} className={`rounded-xl border p-3 ${a === "impf" ? "border-sky/20 bg-sky/[0.04]" : "border-gold/20 bg-gold/[0.04]"}`}>
                  <div className="flex items-start gap-2"><span className="ru min-w-0 flex-1 text-lg leading-snug">{ex.uk}</span><AudioButtons text={ex.uk} compact /></div>
                  <div className="mt-0.5 text-sm text-mist">{ex.en}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mb-3 mt-8 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-2xl font-semibold">The pairs in your 100 verbs</h2>
          <p className="text-sm text-mist">{ASPECT_PAIRS.length} pairs, each with a sentence that needs the imperfective and one that needs the perfective.</p>
        </div>
        <div className="flex gap-1.5">
          {(["all", "A2", "B1"] as const).map((l) => (
            <button key={l} onClick={() => setShown(l)} data-on={shown === l} className="chip !px-3 !py-1.5">{l === "all" ? "All" : l}</button>
          ))}
        </div>
      </div>
      <div className="grid gap-3">
        {pairs.map((p) => {
          const i = verb(p.impf), f = verb(p.pf);
          return (
            <div key={p.id} className="card p-4" data-pair={p.id}>
              <div className="grid grid-cols-2 gap-2">
                {[i, f].map((v) => (
                  <button key={v.n} onClick={() => onOpen(v.n)} className={`rounded-xl border p-3 text-left hover:bg-white/[0.03] ${v.aspect === "pf" ? "border-gold/25" : "border-sky/25"}`}>
                    <AspectTag aspect={v.aspect} short />
                    <div className="ru mt-1 break-words text-lg sm:text-xl">{v.st}</div>
                    <div className="text-xs text-mist">#{v.n} · {v.en}</div>
                  </button>
                ))}
              </div>
              {p.kind === "related" && <div className="mt-2 text-[11px] font-semibold uppercase tracking-wider text-gold">Related verbs, not a strict pair</div>}
              <p className="mt-2 text-sm text-fog">{p.note}</p>
              <div className="mt-3 grid gap-2">
                {p.items.map((it, k) => (
                  <div key={k} className="flex items-start gap-2">
                    <span className={`mt-1.5 size-2 shrink-0 rounded-full ${k === 0 ? "bg-sky" : "bg-gold"}`} />
                    <div className="min-w-0 flex-1">
                      <Mark text={it.uk} className="ru text-lg leading-snug" />
                      <div className="text-sm text-mist">{it.en}</div>
                    </div>
                    <AudioButtons text={plain(it.uk)} compact />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-3 mt-6 flex justify-center">
        <Button size="lg" onClick={() => onDrill()} className="shadow-2xl"><Play className="size-4" /> Practise choosing the aspect ({ASPECT_PAIRS.length * 2})</Button>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- F. the drill

export function AspectDrill({ run, setRun, store, onFinish, onExit }: { run: Extract<Run, { kind: "aspect" }>; setRun: (r: Run) => void; store: VerbStore; onFinish: Finish; onExit: () => void }) {
  const q = run.qs[run.i];
  const pair = ASPECT_PAIRS.find((p) => p.id === q.p)!;
  const it = pair.items[q.k];
  const right = aspectForm(q.p, q.k);
  const own = verb(q.k === 0 ? pair.impf : pair.pf);
  const other = verb(q.k === 0 ? pair.pf : pair.impf);
  const picked = run.ans[run.i];
  const ok = picked === right;
  const sentence = it.uk.replace(/\*[^*]+\*/, "_____");
  const choose = (o: string) => {
    if (picked != null) return;
    const ans = [...run.ans];
    ans[run.i] = o;
    setRun({ ...run, ans });
    store.mark(own.n, o === right, "aspect", o);
  };
  const next = () => {
    if (run.i < run.qs.length - 1) return setRun({ ...run, i: run.i + 1 });
    const wrong = run.qs.filter((x, k) => run.ans[k] !== aspectForm(x.p, x.k));
    const missed = [...new Set(wrong.map((x) => { const p = ASPECT_PAIRS.find((y) => y.id === x.p)!; return x.k === 0 ? p.impf : p.pf; }))];
    onFinish({ right: run.qs.length - wrong.length, total: run.qs.length, missed });
  };
  const tagFor = (o: string) => (o.toLowerCase() === right.toLowerCase() ? own.aspect : other.aspect);
  return (
    <div className="mx-auto max-w-2xl">
      <RunHeader title="Perfective or imperfective?" sub={scopeLabel(run.scope)} i={run.i} n={run.qs.length} onExit={onExit} />
      <div key={run.i} className="card animate-rise p-5" data-aspect-q={`${q.p}.${q.k}`}>
        <div className="text-xs font-semibold uppercase tracking-wider text-mist">Which one fits?</div>
        <div className="ru mt-3 text-2xl leading-snug">{picked == null ? sentence : <Mark text={it.uk} />}</div>
        <div className="mt-1 text-mist">{it.en}</div>
        <div className="mt-5 grid gap-2 sm:grid-cols-2">
          {q.opts.map((o) => (
            <Choice key={o} ru disabled={picked != null} onClick={() => choose(o)} tag={<AspectTag aspect={tagFor(o)} short />}
              state={picked == null ? null : o === right ? "right" : o === picked ? "wrong" : null}>{o}</Choice>
          ))}
        </div>
        {picked != null && (
          <Feedback ok={ok}>
            <p className="text-sm text-fog">{it.why}</p>
            <div className="flex items-center gap-2 text-sm text-mist"><AudioButtons text={plain(it.uk)} compact /> Hear it</div>
            <div className="rounded-lg bg-white/[0.03] p-2.5 text-sm">
              <span className="text-mist">Compare: </span>
              <Mark text={pair.items[q.k === 0 ? 1 : 0].uk} className="ru text-base" />
              <span className="text-mist"> — {pair.items[q.k === 0 ? 1 : 0].en}</span>
            </div>
          </Feedback>
        )}
      </div>
      <NextButton disabled={picked == null} last={run.i === run.qs.length - 1} onClick={next} />
    </div>
  );
}

// ---------------------------------------------------------------- how infinitives work

export function Grammar({ onBack, onDone }: { onBack: () => void; onDone: (right: number, total: number) => void }) {
  const [qs] = useState(() => shuffle(INFINITIVE_CHECK).map((q) => ({ ...q, opts: shuffle([q.answer, q.wrong]) })));
  const [ans, setAns] = useState<(string | null)[]>(() => qs.map(() => null));
  const [reported, setReported] = useState(false);
  const right = qs.filter((q, i) => ans[i] === q.answer).length;
  const all = ans.every((a) => a != null);
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader back="/vocabulary/verbs" title="How infinitives work" subtitle="The infinitive is the 'to …' form. Here's where it shows up in everyday Ukrainian, and how aspect changes it." />

      <div className="card overflow-hidden">
        <div className="border-b border-white/[0.06] bg-gradient-to-r from-sky/[0.08] to-gold/[0.08] px-4 py-3">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">Eight everyday sentences</div>
        </div>
        <div className="divide-y divide-white/[0.06]">
          {INFINITIVE_EXAMPLES.map((e) => {
            const k = e.uk.indexOf(e.inf);
            return (
              <div key={e.uk} className="flex items-start gap-3 px-4 py-3" data-inf-example>
                <div className="min-w-0 flex-1">
                  <div className="ru text-xl">{e.uk.slice(0, k)}<span className="rounded bg-gold/15 px-0.5 text-gold-bright">{e.inf}</span>{e.uk.slice(k + e.inf.length)}</div>
                  <div className="text-sm text-mist">{e.en}</div>
                  <div className="mt-1 text-sm text-fog">{e.note}</div>
                </div>
                <AudioButtons text={e.uk} compact />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 grid gap-3">
        {INFINITIVE_POINTS.map((p, i) => (
          <div key={p.title} className="card p-4">
            <div className="font-semibold">{i + 1}. {p.title}</div>
            <p className="mt-1 text-[15px] leading-relaxed text-fog">{p.body}</p>
            {p.ex && (
              <div className="mt-2 grid gap-1.5">
                {p.ex.map((x) => (
                  <div key={x.uk} className="flex items-start gap-2">
                    <div className="min-w-0 flex-1"><span className="ru text-lg">{x.uk}</span> <span className="text-sm text-mist">— {x.en}</span></div>
                    <AudioButtons text={x.uk.replace(/→.*/, "")} compact />
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

      <h2 className="mb-1 mt-8 font-display text-2xl font-semibold">Check yourself</h2>
      <p className="mb-3 text-sm text-mist">Infinitive or a conjugated form? Tap one.</p>
      <div className="grid gap-3">
        {qs.map((q, i) => (
          <div key={q.uk} className="card p-4" data-inf-check={i}>
            <div className="ru text-xl">{q.uk}</div>
            <div className="text-sm text-mist">{q.en}</div>
            <div className="mt-3 grid grid-cols-2 gap-2">
              {q.opts.map((o) => (
                <Choice key={o} ru disabled={ans[i] != null} onClick={() => setAns(ans.map((a, k) => (k === i ? o : a)))}
                  state={ans[i] == null ? null : o === q.answer ? "right" : o === ans[i] ? "wrong" : null}>{o}</Choice>
              ))}
            </div>
            {ans[i] != null && <p className={`mt-2 text-sm ${ans[i] === q.answer ? "text-accent-soft" : "text-fog"}`}>{q.why}</p>}
          </div>
        ))}
      </div>
      {all && (
        <div className="card mt-4 animate-rise p-5 text-center">
          <div className="font-display text-3xl font-semibold">{right}/{qs.length}</div>
          <p className="mt-1 text-mist">{right === qs.length ? "Чудово! You've got the infinitive." : "Read the notes on the ones you missed, then try the activities."}</p>
          <Button className="mt-4" onClick={() => { if (!reported) { setReported(true); onDone(right, qs.length); } else onBack(); }}>{reported ? "Back to the verbs" : "Save and go back"} <ArrowRight className="size-4" /></Button>
        </div>
      )}
    </div>
  );
}
