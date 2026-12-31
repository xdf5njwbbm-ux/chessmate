import { useState } from "react";
import { ArrowRight, CheckCircle2, ChevronDown } from "lucide-react";
import { STRUCTURES, type Structure, type StructQ } from "../../lib/expressions/structures";
import { AudioButtons } from "../Audio";
import { Button } from "../ui";
import { Choice, Feedback } from "../verbs/parts";
import { Rich, Slots, Uk, type ExprStore } from "./parts";

const bare = (s: string) => s.replace(/[[\]]/g, "");

/** Sentence Structure Training: five openings you can finish in a hundred ways. */
export function Structures({ store }: { store: ExprStore }) {
  const [open, setOpen] = useState<string | null>(null);
  return (
    <div>
      <p className="mb-4 text-mist">Five openings you can reuse in endless sentences. Words in <span className="rounded bg-gold/15 px-1 text-gold-bright">gold</span> are the ones you can swap.</p>
      <div className="grid gap-3">
        {STRUCTURES.map((s, i) => {
          const score = store.save.structs[s.id];
          const on = open === s.id;
          return (
            <div key={s.id} className="card overflow-hidden" data-structure={s.id}>
              <button className="flex w-full items-center gap-3 p-4 text-left" onClick={() => setOpen(on ? null : s.id)} aria-expanded={on}>
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white/[0.06] text-sm font-semibold text-mist">{i + 1}</span>
                <span className="min-w-0 flex-1"><span className="ru block text-xl leading-snug" lang="uk">{s.uk}</span><span className="block text-sm text-mist">{s.en}</span></span>
                {score != null && <span className="flex items-center gap-1 text-xs font-semibold text-accent-soft"><CheckCircle2 className="size-4" />{score}/{s.quiz.length}</span>}
                <ChevronDown className={`size-5 shrink-0 text-mist transition-transform ${on ? "rotate-180" : ""}`} />
              </button>
              {on && <Body s={s} onDone={(right) => store.update((x) => ({ ...x, structs: { ...x.structs, [s.id]: Math.max(right, x.structs[s.id] ?? 0) } }))} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const H = ({ children }: { children: string }) => <h3 className="mb-2 mt-6 text-[11px] font-semibold uppercase tracking-wider text-mist">{children}</h3>;

function Body({ s, onDone }: { s: Structure; onDone: (right: number) => void }) {
  return (
    <div className="animate-fade-in border-t border-white/[0.06] px-4 pb-5">
      <H>How it works</H>
      <div className="ru rounded-xl bg-white/[0.03] px-3 py-2.5 text-lg" lang="uk"><Slots text={s.pattern} /></div>
      <p className="mt-3 text-[15px] leading-relaxed text-fog"><Rich>{s.how}</Rich></p>
      <ul className="mt-3 grid gap-1.5 text-sm">
        {s.slots.map(([slot, what]) => <li key={slot} className="flex flex-wrap items-baseline gap-x-2"><span className={slot.includes("[") ? "ru text-base" : "text-fog"}><Slots text={slot} /></span><span className="text-mist">{what}</span></li>)}
      </ul>

      <H>More examples</H>
      <div className="grid gap-2">
        {s.examples.map((x) => (
          <div key={x.uk} className="flex items-start gap-2 rounded-xl bg-white/[0.03] px-3 py-2.5">
            <div className="min-w-0 flex-1">
              <div className="ru text-lg leading-snug" lang="uk"><Slots text={x.uk} /></div>
              <div className="mt-0.5 text-sm text-mist">{x.en}</div>
              {x.note && <div className="mt-1 text-xs text-faint"><Rich>{x.note}</Rich></div>}
            </div>
            <AudioButtons text={bare(x.uk)} compact />
          </div>
        ))}
      </div>

      <H>What happens when you change it</H>
      <div className="grid gap-3">
        {s.swaps.map((w) => (
          <div key={w.from + w.to}>
            <div className="ru flex flex-wrap items-center gap-x-2 text-lg" lang="uk"><span className="text-mist">{w.from}</span><ArrowRight className="size-4 text-faint" /><span className="text-gold-bright">{w.to}</span></div>
            <p className="text-sm leading-relaxed text-fog"><Rich>{w.why}</Rich></p>
          </div>
        ))}
      </div>

      <H>Try it</H>
      <Quiz qs={s.quiz} onDone={onDone} />
    </div>
  );
}

function Quiz({ qs, onDone }: { qs: StructQ[]; onDone: (right: number) => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [right, setRight] = useState(0);
  const q = qs[i];
  if (!q) return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent/10 px-4 py-3">
      <span className="font-semibold text-accent-soft">{right === qs.length ? "Чудово! All correct." : `${right} of ${qs.length} correct`}</span>
      <Button size="sm" variant="secondary" onClick={() => { setI(0); setRight(0); setPicked(null); }}>Try again</Button>
    </div>
  );
  const choose = (o: string) => {
    if (picked) return;
    setPicked(o);
    const r = right + (o === q.a ? 1 : 0);
    setRight(r);
    if (i === qs.length - 1) onDone(r);
  };
  return (
    <div data-structure-quiz={i}>
      <div className="ru text-xl leading-snug" lang="uk">{picked ? <Uk text={q.q.replace("___", q.a)} /> : q.q}</div>
      <div className="mt-0.5 text-sm text-mist">{q.en}</div>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {q.opts.map((o) => <Choice key={o} ru disabled={!!picked} state={picked ? (o === q.a ? "right" : o === picked ? "wrong" : null) : null} onClick={() => choose(o)}>{o}</Choice>)}
      </div>
      {picked && (
        <>
          <Feedback ok={picked === q.a}><p className="text-sm leading-relaxed text-fog"><Rich>{q.why}</Rich></p><AudioButtons text={q.q.replace("___", q.a)} /></Feedback>
          <div className="mt-3 flex justify-end"><Button size="sm" onClick={() => { setPicked(null); setI(i + 1); }}>{i < qs.length - 1 ? "Next" : "Finish"} <ArrowRight className="size-4" /></Button></div>
        </>
      )}
    </div>
  );
}
