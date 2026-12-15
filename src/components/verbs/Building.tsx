import { useEffect, useMemo, useState } from "react";
import { Lightbulb, Mic, RotateCcw, Square } from "lucide-react";
import { slotLabel, verb } from "../../lib/verbs/data";
import { checkOwn, checkTiles, checkTranslation, ownPrompt, scopeLabel, tilesFor, type Checked, type Note, type Run } from "../../lib/verbs/logic";
import { canRecognize, listen, type Listening } from "../../lib/speech";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { AudioButtons } from "../Audio";
import { Button, Segmented } from "../ui";
import { AspectTag, ConjTable, Highlighted, NextButton, RunHeader, type VerbStore } from "./parts";
import type { Finish } from "./Activities";

const NOTE_LABEL: Record<Note["kind"], string> = {
  verb: "Verb form", agree: "Agreement", aspect: "Aspect", case: "Case", grammar: "Grammar", word: "Word choice", spelling: "Spelling", gender: "Gender",
};

function Notes({ notes }: { notes: Note[] }) {
  if (!notes.length) return null;
  return (
    <ul className="grid gap-2">
      {notes.map((n, i) => (
        <li key={i} className={`rounded-xl border px-3 py-2 text-sm ${n.tip ? "border-sky/20 bg-sky/[0.06]" : "border-white/[0.07] bg-white/[0.02]"}`}>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${n.tip ? "text-sky" : "text-warn"}`}>{n.tip ? "Tip" : NOTE_LABEL[n.kind]}</span>
            {n.from && n.to ? <span className="ru text-base"><s className="text-[#ffb3b3] decoration-1">{n.from}</s> → <span className="text-accent-soft">{n.to}</span></span> : n.to ? <span className="ru text-base text-accent-soft">+ {n.to}</span> : null}
          </div>
          <p className="mt-1 text-fog">{n.why}</p>
        </li>
      ))}
    </ul>
  );
}

const VERDICT = {
  correct: { t: "Правильно!", cls: "bg-accent/10 text-accent-soft" },
  close: { t: "Almost — have a look at the notes", cls: "bg-warn/10 text-warn" },
  wrong: { t: "Not yet", cls: "bg-danger/10 text-[#ffb3b3]" },
} as const;

/** Types or dictates a Ukrainian sentence. */
function SentenceInput({ value, onChange, placeholder, disabled }: { value: string; onChange: (s: string) => void; placeholder: string; disabled?: boolean }) {
  const toast = useToast();
  const [rec, setRec] = useState<Listening | null>(null);
  useEffect(() => () => rec?.stop(), [rec]);
  const mic = async () => {
    if (rec) return rec.stop();
    try {
      const l = listen((t) => onChange(t));
      setRec(l);
      const r = await l.result;
      setRec(null);
      if (r.transcript) onChange(r.transcript);
      else toast({ title: "Nothing came through — try again, or type it." });
    } catch (e) {
      setRec(null);
      toast({ title: (e as Error).message, tone: "error" });
    }
  };
  return (
    <div className="flex items-start gap-2">
      <textarea className="field ru min-h-[88px] flex-1 resize-none !text-lg" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} disabled={disabled} lang="uk" autoCapitalize="sentences" spellCheck={false} />
      {canRecognize() && (
        <button onClick={mic} disabled={disabled} className={`grid size-11 shrink-0 place-items-center rounded-xl ${rec ? "animate-pulse-ring bg-danger text-white" : "bg-white/[0.07] text-white hover:bg-white/[0.12]"}`} aria-label={rec ? "Stop" : "Say it instead of typing"} title="Say it instead of typing">
          {rec ? <Square className="size-4 fill-current" /> : <Mic className="size-5" />}
        </button>
      )}
    </div>
  );
}

// ---------------------------------------------------------------- E. sentence building

export function Building({ run, setRun, store, onFinish, onExit }: { run: Extract<Run, { kind: "build" }>; setRun: (r: Run) => void; store: VerbStore; onFinish: Finish; onExit: () => void }) {
  const { profile } = useSession();
  const forms = (profile?.ru_forms ?? "m") as "m" | "f";
  const n = run.items[run.i];
  const v = verb(n);
  const [text, setText] = useState("");
  const [res, setRes] = useState<Checked | null>(null);
  const [tileRes, setTileRes] = useState<"exact" | "reordered" | "wrong" | null>(null);
  const [counted, setCounted] = useState(false);
  const [hint, setHint] = useState(false);
  const [table, setTable] = useState(false);
  const tiles = useMemo(() => tilesFor(v), [n]); // eslint-disable-line react-hooks/exhaustive-deps
  const [built, setBuilt] = useState<number[]>([]);
  useEffect(() => {
    setText(""); setRes(null); setTileRes(null); setHint(false); setTable(false); setBuilt([]);
  }, [run.i, run.mode]);
  // one score per sentence, whichever mode it was answered in
  useEffect(() => setCounted(false), [run.i]);

  const count = (ok: boolean) => {
    if (counted) return;
    setCounted(true);
    store.mark(n, ok, "build", ok ? undefined : run.mode === "tiles" ? "word tiles" : text.slice(0, 80));
    if (ok) setRun({ ...run, right: run.right + 1 });
  };
  const checkText = () => {
    if (!text.trim()) return;
    const r = run.mode === "own" ? checkOwn(v, text, forms) : checkTranslation(v, text, forms);
    setRes(r);
    count(r.verdict === "correct" || (r.verdict === "close" && r.usedVerb && !r.notes.some((x) => x.kind === "verb")));
  };
  const checkBuilt = () => {
    const r = checkTiles(tiles, built.map((k) => tiles.tiles[k]));
    setTileRes(r);
    count(r !== "wrong");
  };
  const next = () => {
    if (run.i < run.items.length - 1) return setRun({ ...run, i: run.i + 1 });
    onFinish({ right: run.right, total: run.items.length, missed: [] });
  };
  const done = run.mode === "tiles" ? tileRes != null : res != null;

  return (
    <div className="mx-auto max-w-2xl">
      <RunHeader title="Sentence building" sub={scopeLabel(run.scope)} i={run.i} n={run.items.length} onExit={onExit} />
      <div className="mb-4 overflow-x-auto">
        <Segmented value={run.mode} onChange={(m) => setRun({ ...run, mode: m })} options={[{ v: "type", l: "Translate" }, { v: "tiles", l: "Word tiles" }, { v: "own", l: "Your own sentence" }]} />
      </div>

      <div key={`${run.i}:${run.mode}`} className="card animate-rise p-5" data-build={run.mode}>
        {run.mode !== "own" ? (
          <>
            <div className="text-xs font-semibold uppercase tracking-wider text-mist">Say it in Ukrainian</div>
            <div className="mt-2 text-2xl font-semibold leading-snug">{v.ex.en}</div>
            <button className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gold" onClick={() => setHint(!hint)}><Lightbulb className="size-4" /> {hint ? "Hide hint" : "Hint"}</button>
            {hint && (
              <div className="mt-1 text-sm text-fog">
                Use <span className="ru text-base text-gold-bright">{v.inf}</span> — “{v.en}” <AspectTag aspect={v.aspect} short />. The sentence needs its <b>{slotLabel(v, v.ex.slot)}</b> form.
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="ru text-3xl">{v.st}</span>
              <AudioButtons text={v.inf} compact />
              <AspectTag aspect={v.aspect} short />
            </div>
            <div className="text-mist">{v.en}</div>
            <p className="mt-3 text-[15px] text-fog">{ownPrompt(v)}</p>
            <button className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-gold" onClick={() => setHint(!hint)}><Lightbulb className="size-4" /> {hint ? "Hide help" : "How is it used?"}</button>
            {hint && (
              <div className="mt-2 grid gap-3">
                <p className="text-sm leading-relaxed text-fog">{v.use}</p>
                <div className="text-sm"><span className="text-mist">For example: </span><Highlighted v={v} className="ru text-base" /></div>
                <ConjTable v={v} />
              </div>
            )}
          </>
        )}

        <div className="mt-5">
          {run.mode === "tiles" ? (
            <>
              <div className="flex min-h-[56px] flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-white/15 p-2" data-built>
                {built.length === 0 && <span className="px-1 text-sm text-faint">Tap the words in order…</span>}
                {built.map((k) => (
                  <button key={k} disabled={tileRes != null} onClick={() => setBuilt(built.filter((x) => x !== k))} className="ru rounded-lg bg-white/[0.1] px-2.5 py-1.5 text-lg">{tiles.tiles[k]}</button>
                ))}
                {built.length > 0 && <span className="ru text-lg text-mist">{tiles.end}</span>}
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {tiles.tiles.map((t, k) => (
                  <button key={k} disabled={built.includes(k) || tileRes != null} onClick={() => setBuilt([...built, k])}
                    className="ru rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-lg transition-opacity hover:border-white/25 disabled:opacity-25">{t}</button>
                ))}
              </div>
              <p className="mt-2 text-xs text-faint">One tile doesn't belong — careful with the verb form.</p>
              {tileRes == null && (
                <div className="mt-3 flex gap-2">
                  <Button variant="secondary" size="sm" onClick={() => setBuilt([])} disabled={!built.length}><RotateCcw className="size-4" /> Clear</Button>
                  <Button size="sm" onClick={checkBuilt} disabled={built.length < tiles.answer.length}>Check</Button>
                </div>
              )}
            </>
          ) : (
            <>
              <SentenceInput value={text} onChange={setText} disabled={res != null && run.mode !== "own"} placeholder={run.mode === "own" ? `Напиши речення з «${v.inf}»…` : "Напиши українською…"} />
              <div className="mt-3 flex gap-2">
                {res && <Button variant="secondary" size="sm" onClick={() => { setRes(null); }}><RotateCcw className="size-4" /> Try again</Button>}
                {!res && <Button size="sm" onClick={checkText} disabled={!text.trim()}>Check</Button>}
              </div>
            </>
          )}
        </div>

        {/* result */}
        {run.mode === "tiles" && tileRes && (
          <div className={`mt-4 animate-rise rounded-xl px-4 py-3 ${tileRes === "wrong" ? "bg-danger/10" : "bg-accent/10"}`}>
            <div className={`text-sm font-semibold ${tileRes === "wrong" ? "text-[#ffb3b3]" : "text-accent-soft"}`}>
              {tileRes === "exact" ? "Правильно!" : tileRes === "reordered" ? "Right words! Ukrainian word order is flexible — the most natural order is below." : "Not quite."}
            </div>
            {tileRes === "wrong" && built.map((k) => tiles.tiles[k]).some((t) => t.toLowerCase() === (v.ex.slot === "inf" ? v.pres[0] : v.inf)) && (
              <p className="mt-1 text-sm text-fog">The extra tile was «{v.ex.slot === "inf" ? v.pres[0] : v.inf}». Here the verb is «{v.ex.form}» — {slotLabel(v, v.ex.slot)}.</p>
            )}
            <div className="mt-2 flex items-start gap-2"><Highlighted v={v} className="ru min-w-0 flex-1 text-lg" /><AudioButtons text={v.ex.uk} compact /></div>
          </div>
        )}
        {run.mode !== "tiles" && res && (
          <div className="mt-4 grid animate-rise gap-3">
            <div className={`rounded-xl px-4 py-2.5 text-sm font-semibold ${VERDICT[res.verdict].cls}`}>{run.mode === "own" && res.verdict === "correct" ? "Looks good — no problems found." : VERDICT[res.verdict].t}</div>
            <Notes notes={res.notes} />
            {run.mode === "own" ? (
              <>
                {res.usedVerb && res.notes.some((n) => !n.tip) && (
                  <div className="rounded-xl bg-white/[0.03] p-3">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">Corrected</div>
                    <div className="mt-1 flex items-start gap-2"><span className="ru min-w-0 flex-1 text-lg">{res.corrected}</span><AudioButtons text={res.corrected} compact /></div>
                  </div>
                )}
                {res.usedVerb && !res.notes.some((n) => !n.tip) && (
                  <div className="flex items-center gap-2 text-sm text-mist"><AudioButtons text={text} compact /> Hear your sentence</div>
                )}
                <p className="text-xs text-faint">These checks look at the verb form, agreement, aspect, the case after the verb and common slips. They can't catch everything — when in doubt, ask a native speaker.</p>
              </>
            ) : (
              <div className="rounded-xl bg-white/[0.03] p-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">Model answer</div>
                <div className="mt-1 flex items-start gap-2"><Highlighted v={v} className="ru min-w-0 flex-1 text-lg" /><AudioButtons text={v.ex.uk} compact /></div>
                {res.words && res.verdict !== "correct" && (
                  <div className="ru mt-2 flex flex-wrap gap-x-2 text-base">
                    {res.words.map((w, i) => <span key={i} className={w.ok ? "text-accent-soft" : "text-[#ffb3b3] underline decoration-dotted underline-offset-4"}>{w.word}</span>)}
                  </div>
                )}
                {res.words && res.verdict !== "correct" && <p className="mt-1 text-xs text-faint">Words in red weren't in your answer. Other words can be right too — Ukrainian often has more than one way to say it.</p>}
                <button className="mt-2 text-sm font-semibold text-accent-soft" onClick={() => setTable(!table)}>{table ? "Hide" : "See"} all forms of {v.inf}</button>
                {table && <div className="mt-2"><ConjTable v={v} /></div>}
              </div>
            )}
          </div>
        )}
      </div>
      <NextButton disabled={!done && run.mode !== "own"} last={run.i === run.items.length - 1} onClick={next} />
      {run.mode === "own" && !done && <p className="mt-1 text-right text-xs text-faint">You can skip a verb with Next.</p>}
    </div>
  );
}
