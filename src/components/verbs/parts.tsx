import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowRight, Check, Mic, X } from "lucide-react";
import { ASPECT_LABEL, PRONOUNS, slotLabel, verb, type Aspect, type Verb } from "../../lib/verbs/data";
import { MASTERY_LABEL, applyMark, emptySave, mastery, type Kind, type Mastery, type VerbSave } from "../../lib/verbs/logic";
import { loadSave, writeSave } from "../../lib/saved";
import { api } from "../../lib/api";
import { useSession } from "../../state/session";
import { AudioButtons, SpeakPractice } from "../Audio";
import { Button, LevelBadge, Progress, Sheet } from "../ui";

// ---------------------------------------------------------------- progress, kept on this device

const SLOT = "verbs100";

export function useVerbSave() {
  const { uid } = useSession();
  const [save, setSave] = useState<VerbSave>(() => ({ ...emptySave(), ...(loadSave<VerbSave>(uid, SLOT) ?? {}) }));
  // The latest save, written straight away: an update just before navigating (starting an
  // activity, say) must not wait for a re-render that may never come.
  const ref = useRef(save);
  useEffect(() => {
    // touching the save on every visit keeps it from expiring
    writeSave(uid, SLOT, ref.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const update = (f: (s: VerbSave) => VerbSave) => {
    const next = f(ref.current);
    ref.current = next;
    writeSave(uid, SLOT, next);
    setSave(next);
  };
  const mark = (n: number, ok: boolean, kind: Kind, picked?: string) => {
    update((s) => applyMark(s, n, ok, kind, picked));
    api.recordPractice("phrase", ok, `verbs:${n}`).catch(() => {});
  };
  return { save, update, mark };
}
export type VerbStore = ReturnType<typeof useVerbSave>;

// ---------------------------------------------------------------- small pieces

const ASPECT_STYLE: Record<Aspect, string> = {
  impf: "border-sky/30 bg-sky/10 text-sky",
  pf: "border-gold/30 bg-gold/10 text-gold-bright",
  bi: "border-white/15 bg-white/[0.06] text-fog",
};

export function AspectTag({ aspect, short }: { aspect: Aspect; short?: boolean }) {
  const label = short ? { impf: "impf.", pf: "pf.", bi: "impf. + pf." }[aspect] : ASPECT_LABEL[aspect];
  return <span className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${ASPECT_STYLE[aspect]}`} title={ASPECT_LABEL[aspect]}>{label}</span>;
}

const MASTERY_STYLE: Record<Mastery, string> = {
  new: "bg-white/[0.06] text-mist",
  learning: "bg-sky/10 text-sky",
  struggling: "bg-danger/10 text-[#ffb3b3]",
  known: "bg-accent/10 text-accent-soft",
  mastered: "bg-gold/15 text-gold-bright",
};
export const MASTERY_DOT: Record<Mastery, string> = { new: "bg-white/15", learning: "bg-sky", struggling: "bg-danger", known: "bg-accent", mastered: "bg-gold" };

export function MasteryTag({ m }: { m: Mastery }) {
  return <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${MASTERY_STYLE[m]}`}>{MASTERY_LABEL[m]}</span>;
}

/** The example sentence with its verb picked out in gold. */
export function Highlighted({ v, className = "" }: { v: Verb; className?: string }) {
  const i = v.ex.uk.toLowerCase().indexOf(v.ex.form.toLowerCase());
  return (
    <span className={className}>
      {v.ex.uk.slice(0, i)}
      <span className="rounded bg-gold/15 px-0.5 text-gold-bright">{v.ex.uk.slice(i, i + v.ex.form.length)}</span>
      {v.ex.uk.slice(i + v.ex.form.length)}
    </span>
  );
}

/** One sentence with a word picked out (for the aspect pairs). */
export function Mark({ text, className = "" }: { text: string; className?: string }) {
  const parts = text.split(/\*([^*]+)\*/);
  return (
    <span className={className}>
      {parts.map((p, i) => (i % 2 ? <span key={i} className="rounded bg-gold/15 px-0.5 text-gold-bright">{p}</span> : <span key={i}>{p}</span>))}
    </span>
  );
}

export function ConjTable({ v }: { v: Verb }) {
  const tense = v.aspect === "pf" ? "Future (simple)" : v.aspect === "bi" ? "Present / future" : "Present";
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-mist">{tense}</div>
        <table className="w-full text-sm">
          <tbody>
            {v.pres.map((f, i) => (
              <tr key={i}>
                <td className="w-20 py-0.5 text-mist">{PRONOUNS[i]}</td>
                <td className="ru py-0.5 text-base">{f}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {v.aspect === "impf" && <div className="mt-2 text-xs text-faint">Future: буду {v.inf}, будеш {v.inf}…</div>}
        {v.aspect === "pf" && <div className="mt-2 text-xs text-faint">Perfective verbs have no present tense — these forms are the future.</div>}
      </div>
      <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
        <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-mist">Past</div>
        <table className="w-full text-sm">
          <tbody>
            {[["він · я (m)", v.past[0]], ["вона · я (f)", v.past[1]], ["ми · ви · вони", v.past[2]]].map(([p, f]) => (
              <tr key={p}>
                <td className="w-28 py-0.5 text-mist">{p}</td>
                <td className="ru py-0.5 text-base">{f}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-2 text-xs text-faint">Infinitive: <span className="ru text-sm text-fog">{v.inf}</span></div>
      </div>
    </div>
  );
}

/** "вирішив ← вирішити · past · masculine" */
export function FormNote({ v, form }: { v: Verb; form?: string }) {
  const f = (form ?? v.ex.form).toLowerCase();
  const slot = v.ex.slot;
  return (
    <div className="text-sm text-fog">
      <span className="ru text-base text-gold-bright">{f}</span>
      {slot !== "inf" && <> <span className="text-mist">←</span> <span className="ru text-base">{v.inf}</span></>}
      <span className="text-mist"> · {slotLabel(v, slot)}</span> <AspectTag aspect={v.aspect} short />
    </div>
  );
}

export function VerbHead({ v, size = "lg" }: { v: Verb; size?: "lg" | "md" }) {
  return (
    <div>
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs tabular-nums text-faint">#{v.n}</span>
        <LevelBadge level={v.level} />
        <AspectTag aspect={v.aspect} />
      </div>
      <div className={`ru mt-1.5 leading-tight ${size === "lg" ? "text-4xl" : "text-2xl"}`}>
        {v.st}
        {v.hint && <span className="ml-2 align-middle text-base text-mist">({v.hint} …)</span>}
      </div>
    </div>
  );
}

export function PartnerLine({ v, onOpen }: { v: Verb; onOpen?: (n: number) => void }) {
  if (!v.partner) return <div className="text-sm text-mist">{v.aspect === "bi" ? "Works as both aspects." : `${ASPECT_LABEL[v.aspect]} only — no everyday aspect partner.`}</div>;
  const other = v.aspect === "pf" ? "Imperfective" : "Perfective";
  return (
    <div className="text-sm text-mist">
      {v.aspect === "bi" ? "Also: " : `${other} partner: `}
      {v.partnerN && onOpen ? (
        <button className="ru text-base text-fog underline decoration-white/20 underline-offset-4 hover:text-white" onClick={() => onOpen(v.partnerN!)}>{v.partner}</button>
      ) : (
        <span className="ru text-base text-fog">{v.partner}</span>
      )}
      {v.partnerN && <span className="text-faint"> · verb {v.partnerN}</span>}
    </div>
  );
}

/** Everything about one verb, in a sheet. */
export function VerbSheet({ n, store, onClose, onOpen }: { n: number | null; store: VerbStore; onClose: () => void; onOpen: (n: number) => void }) {
  const [speak, setSpeak] = useState(false);
  useEffect(() => setSpeak(false), [n]);
  if (n == null) return null;
  const v = verb(n);
  const card = store.save.cards[n];
  const m = mastery(store.save.stats[n], card);
  const setCard = (c: "known" | "hard") => store.update((s) => ({ ...s, cards: { ...s.cards, [n]: c } }));
  return (
    <Sheet open onClose={onClose} title={<span className="text-base text-mist">Verb {n} of 100</span>} wide>
      <div data-verb-sheet={n}>
        <VerbHead v={v} />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <AudioButtons text={v.inf} />
          <Button size="sm" variant={speak ? "primary" : "secondary"} onClick={() => setSpeak(!speak)}><Mic className="size-4" /> Say it</Button>
          <MasteryTag m={m} />
        </div>
        {speak && <div className="mt-3"><SpeakPractice text={v.inf} refKey={`verbs:${n}`} onResult={(ok) => store.mark(n, ok, "cards")} /></div>}
        <div className="mt-4 text-xl font-semibold">{v.en}</div>
        {v.nuance && <div className="text-sm text-mist">{v.nuance}</div>}
        <div className="mt-2"><PartnerLine v={v} onOpen={onOpen} /></div>

        <div className="mt-5 rounded-2xl border border-white/[0.07] bg-white/[0.02] p-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">Example</div>
          <div className="mt-1.5 flex items-start gap-2">
            <Highlighted v={v} className="ru min-w-0 flex-1 text-xl leading-snug" />
            <AudioButtons text={v.ex.uk} compact />
          </div>
          <div className="mt-1 text-sm text-mist">{v.ex.en}</div>
          <div className="mt-2"><FormNote v={v} /></div>
        </div>

        <div className="mt-4">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-mist">How it's used</div>
          <p className="mt-1 text-[15px] leading-relaxed text-fog">{v.use}</p>
        </div>

        <div className="mt-5"><ConjTable v={v} /></div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant={card === "hard" ? "danger" : "secondary"} onClick={() => setCard("hard")}><X className="size-4" /> Difficult</Button>
          <Button variant={card === "known" ? "primary" : "secondary"} onClick={() => setCard("known")}><Check className="size-4" /> I know it</Button>
        </div>
      </div>
    </Sheet>
  );
}

// ---------------------------------------------------------------- activity frame

export function RunHeader({ title, sub, i, n, onExit }: { title: string; sub?: string; i: number; n: number; onExit: () => void }) {
  return (
    <div className="mb-5">
      <div className="flex items-center gap-3">
        <button className="grid size-9 shrink-0 place-items-center rounded-xl text-mist hover:bg-white/5" onClick={onExit} aria-label="Pause and go back" title="Pause — your place is saved"><X className="size-5" /></button>
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-semibold">{title}</div>
          {sub && <div className="truncate text-xs text-mist">{sub}</div>}
        </div>
        <span className="shrink-0 text-sm tabular-nums text-mist">{Math.min(i + 1, n)}/{n}</span>
      </div>
      <Progress value={(i / Math.max(1, n)) * 100} className="mt-3" />
    </div>
  );
}

export function Choice({ children, state, onClick, disabled, ru, tag }: { children: ReactNode; state?: "right" | "wrong" | null; onClick: () => void; disabled?: boolean; ru?: boolean; tag?: ReactNode }) {
  return (
    <button disabled={disabled} onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-xl border px-4 py-3 text-left transition-colors ${state === "right" ? "border-accent bg-accent/10" : state === "wrong" ? "border-danger bg-danger/10" : "border-white/10 bg-white/[0.02] hover:border-white/20 disabled:hover:border-white/10"}`}>
      <span className={`min-w-0 flex-1 ${ru ? "ru text-lg" : ""}`}>{children}</span>
      {tag}
      {state === "right" && <Check className="size-5 shrink-0 text-accent" />}
      {state === "wrong" && <X className="size-5 shrink-0 text-danger" />}
    </button>
  );
}

export function Feedback({ ok, title, children }: { ok: boolean; title?: string; children?: ReactNode }) {
  return (
    <div className={`mt-4 animate-rise rounded-xl px-4 py-3 ${ok ? "bg-accent/10" : "bg-danger/10"}`}>
      <div className={`text-sm font-semibold ${ok ? "text-accent-soft" : "text-[#ffb3b3]"}`}>{title ?? (ok ? "Правильно!" : "Not quite.")}</div>
      {children && <div className="mt-1.5 grid gap-2">{children}</div>}
    </div>
  );
}

export function NextButton({ disabled, last, onClick }: { disabled?: boolean; last?: boolean; onClick: () => void }) {
  return (
    <div className="mt-4 flex justify-end">
      <Button disabled={disabled} onClick={onClick}>{last ? "Finish" : "Next"} <ArrowRight className="size-4" /></Button>
    </div>
  );
}

