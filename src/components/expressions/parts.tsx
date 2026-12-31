import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bookmark, BookmarkCheck, ChevronDown, ChevronLeft, ChevronRight, Info, Lightbulb, Mic, VolumeX } from "lucide-react";
import { EXPRESSIONS, REG_LABEL, expr, sayAs, type Expression, type Reg } from "../../lib/expressions/data";
import { STATUS_LABEL, emptySave, mark as markSave, statusOf, type Kind, type Note, type Save, type Status } from "../../lib/expressions/logic";
import { api } from "../../lib/api";
import { pref, setPref } from "../../lib/format";
import { hasDeviceVoice } from "../../lib/speech";
import { normalizeRu } from "../../lib/ukrainian";
import { courseGet, courseUpdate, ensureCourse } from "../../state/courseStore";
import { useSession } from "../../state/session";
import { useToast } from "../../state/toast";
import { AudioButtons, SpeakPractice, useSpeaking } from "../Audio";
import { Button, Sheet } from "../ui";

// ---------------------------------------------------------------- progress, kept on this device per account

const key = (uid: string | null) => `expressions:${uid}`;

export function useExprStore() {
  const { uid } = useSession();
  ensureCourse(uid);
  const [save, setSave] = useState<Save>(() => {
    const old = pref<Partial<Save> | null>(key(uid), null);
    const base = emptySave();
    return old?.v === 1 ? { ...base, ...old, tally: { ...base.tally, ...old.tally } } : base;
  });
  const ref = useRef(save);
  const update = (f: (s: Save) => Save) => {
    ref.current = f(ref.current);
    if (uid) setPref(key(uid), ref.current);
    setSave(ref.current);
  };
  const mark = (n: number, ok: boolean, kind: Kind | null) => {
    update((s) => markSave(s, n, ok, kind));
    // anything already met in the course: a miss here brings it back there too, and producing it counts
    if ((kind === "translate" || kind === "speak") && courseGet().items[n]) {
      import("../../lib/course/engine").then(({ record }) =>
        courseUpdate((c) => record(c, n, { ok, how: kind === "speak" ? "say" : "recall", now: Date.now(), sid: `expr-${new Date().toDateString()}` })));
    }
    // counts towards today's objectives and the streak, like every other practice
    api.recordPractice(kind === "speak" ? "speaking" : "phrase", ok, `expressions:${n}`).catch(() => {});
  };
  const read = (n: number) => update((s) => (s.did[n]?.read ? s : { ...s, did: { ...s.did, [n]: { ...s.did[n], read: 1 } } }));
  /** Counts an activity as done for an expression without adding a try. */
  const done = (n: number, kind: Kind) => update((s) => ({ ...s, did: { ...s.did, [n]: { ...s.did[n], [kind]: 1 } } }));
  return { save, update, mark, read, done };
}
export type ExprStore = ReturnType<typeof useExprStore>;

export function useForms(): "m" | "f" {
  return useSession().profile?.ru_forms === "f" ? "f" : "m";
}

// ---------------------------------------------------------------- small pieces

/** Ukrainian text that lights up word by word while it's being spoken. */
export function Uk({ text, className = "", gold }: { text: string; className?: string; gold?: (word: string) => boolean }) {
  const playing = useSpeaking();
  const on = playing.text != null && normalizeRu(playing.text) === normalizeRu(text);
  return (
    <span className={`ru ${className}`} lang="uk">
      {text.split(" ").map((w, i) => <span key={i}>{i > 0 && " "}<span className={`word ${gold?.(w) ? "text-gold-bright" : ""}`} data-active={on && playing.word === i}>{w}</span></span>)}
    </span>
  );
}

/** «Ukrainian» words inside an English explanation, set in the Ukrainian typeface; *stars* for emphasis. */
export function Rich({ children }: { children: string }) {
  return (
    <>
      {children.split(/(«[^»]*»)/).map((p, i) => {
        const inner = p.split(/\*([^*]+)\*/).map((x, k) => (k % 2 ? <b key={k} className="font-semibold text-white">{x}</b> : x));
        return p.startsWith("«") ? <span key={i} className="ru text-[1.06em] text-white" lang="uk">{inner}</span> : <span key={i}>{inner}</span>;
      })}
    </>
  );
}

/** "Якщо [тобі] …" with the replaceable part picked out in gold. */
export function Slots({ text }: { text: string }) {
  return <>{text.split(/\[([^\]]+)\]/).map((p, i) => (i % 2 ? <span key={i} className="rounded bg-gold/15 px-1 text-gold-bright">{p}</span> : <span key={i}>{p}</span>))}</>;
}

const STATUS_STYLE: Record<Status, string> = { new: "bg-white/[0.06] text-mist", learning: "bg-sky/10 text-sky", practice: "bg-danger/10 text-[#ffb3b3]", learned: "bg-accent/10 text-accent-soft" };
export function StatusTag({ s }: { s: Status }) {
  return <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${STATUS_STYLE[s]}`}>{STATUS_LABEL[s]}</span>;
}
const REG_STYLE: Record<Reg, string> = { ty: "border-sky/30 bg-sky/10 text-sky", vy: "border-gold/30 bg-gold/10 text-gold-bright", any: "border-white/15 bg-white/[0.06] text-fog" };
export function RegTag({ reg }: { reg: Reg }) {
  return <span className={`inline-flex items-center rounded-md border px-1.5 py-0.5 text-[11px] font-semibold ${REG_STYLE[reg]}`}>{REG_LABEL[reg]}</span>;
}

/** Shown only when nothing on this device can speak Ukrainian: another language's voice would teach a wrong accent. */
export function VoiceNotice() {
  const { speech } = useSession();
  const [voice, setVoice] = useState<boolean | null>(null);
  useEffect(() => {
    hasDeviceVoice().then(setVoice).catch(() => setVoice(false));
  }, []);
  if (speech.tts || voice !== false) return null;
  return (
    <div className="mb-4 flex gap-3 rounded-2xl border border-warn/30 bg-warn/[0.06] px-4 py-3 text-sm text-fog" data-voice-notice>
      <VolumeX className="mt-0.5 size-4 shrink-0 text-warn" />
      <div><b className="text-white">No Ukrainian voice on this device yet.</b> Audio may be silent or have the wrong accent. Add Ukrainian in your device's text-to-speech settings, or open this page in Microsoft Edge or on an iPhone.</div>
    </div>
  );
}

const NOTE_LABEL: Record<Note["kind"], string> = { tip: "Tip", spelling: "Spelling", form: "Ending", word: "Word choice", missing: "Missing word", extra: "Extra word", order: "Word order", register: "ти / ви", russian: "Russian word", grammar: "Grammar" };
export function Notes({ notes }: { notes: Note[] }) {
  if (!notes.length) return null;
  return (
    <ul className="grid gap-2">
      {notes.map((n, i) => (
        <li key={i} className="text-sm leading-relaxed text-fog" data-note={n.kind}>
          <span className="mr-1.5 rounded bg-white/[0.08] px-1.5 py-0.5 text-[11px] font-semibold text-fog">{NOTE_LABEL[n.kind]}</span>
          {n.from && n.to && n.kind !== "tip" && <span className="mr-1.5"><span className="ru text-base text-[#ffb3b3] line-through decoration-1">{n.from}</span> → <span className="ru text-base text-accent-soft">{n.to}</span></span>}
          <Rich>{n.why}</Rich>
        </li>
      ))}
    </ul>
  );
}

/** Two clearly different lines: Ukrainian (serif, bright) and English (sans, grey), with audio. */
export function Pair({ uk, en, size = "text-xl" }: { uk: string; en?: string; size?: string }) {
  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <Uk text={uk} className={`block leading-snug ${size}`} />
        {en && <div className="mt-0.5 text-sm text-mist">{en}</div>}
      </div>
      <AudioButtons text={uk} compact />
    </div>
  );
}

export function Fold({ title, children, open: first = false }: { title: string; children: ReactNode; open?: boolean }) {
  const [open, setOpen] = useState(first);
  return (
    <div className="border-b border-white/[0.06] last:border-0">
      <button className="flex w-full items-center justify-between gap-3 py-3 text-left font-semibold" onClick={() => setOpen(!open)} aria-expanded={open}>
        {title} <ChevronDown className={`size-4 shrink-0 text-mist transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="animate-fade-in pb-4 text-[15px] leading-relaxed text-fog">{children}</div>}
    </div>
  );
}

// ---------------------------------------------------------------- everything about one expression

export function ExprSheet({ n, store, onClose, onOpen }: { n: number | null; store: ExprStore; onClose: () => void; onOpen: (n: number) => void }) {
  const [speak, setSpeak] = useState(false);
  useEffect(() => {
    setSpeak(false);
    if (n != null) store.read(n);
  }, [n]); // eslint-disable-line react-hooks/exhaustive-deps
  if (n == null) return null;
  const e = expr(n);
  return (
    <Sheet open onClose={onClose} title={<span className="text-base text-mist">Expression {n} of 32</span>} wide>
      <div key={n} data-expr-sheet={n}>
        <div className="flex flex-wrap items-center gap-1.5"><RegTag reg={e.reg} /><StatusTag s={statusOf(store.save.s[n])} /></div>
        <Uk text={e.uk} className="mt-3 block text-2xl leading-snug" />
        <div className="mt-1 text-mist">{e.en}</div>
        {e.ukF && <OtherForm e={e} />}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <AudioButtons text={e.uk} />
          <Button size="sm" variant={speak ? "primary" : "secondary"} onClick={() => setSpeak(!speak)}><Mic className="size-4" /> Say it</Button>
          <SaveButton e={e} />
        </div>
        {speak && <div className="mt-3"><SpeakPractice text={e.uk} refKey={`expressions:${n}`} onResult={(ok) => store.update((s) => markSave(s, n, ok, "speak"))} /></div>}

        {e.natural && (
          <div className="mt-4 flex gap-2 rounded-xl border border-gold/25 bg-gold/[0.06] px-3 py-2.5 text-sm leading-relaxed text-fog">
            <Lightbulb className="mt-0.5 size-4 shrink-0 text-gold" /> <span><Rich>{e.natural}</Rich></span>
          </div>
        )}

        <div className="mt-4 rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4">
          <Fold title="Important vocabulary" open>
            <dl className="grid gap-1.5">
              {e.vocab.map(([uk, en]) => <div key={uk} className="flex flex-wrap items-baseline gap-x-2"><dt className="ru text-lg text-white">{uk}</dt><dd className="text-sm text-mist">{en}</dd></div>)}
            </dl>
          </Fold>
          <Fold title="Word by word">
            <div className="grid gap-2.5">
              {e.words.map(([w, en, g], i) => (
                <div key={i} className="grid grid-cols-[minmax(6.5rem,auto)_1fr] gap-x-3">
                  <div className="ru text-lg leading-tight text-white">{w.replace("/", " / ")}</div>
                  <div className="text-sm"><span className="text-white">{en}</span> <span className="block text-mist"><Rich>{g}</Rich></span></div>
                </div>
              ))}
            </div>
          </Fold>
          <Fold title="Verb tense and forms"><Rich>{e.tense}</Rich></Fold>
          <Fold title="Cases"><Rich>{e.cases}</Rich></Fold>
          <Fold title="Why this word order"><Rich>{e.order}</Rich></Fold>
          <Fold title="Formal or informal?"><Rich>{e.register}</Rich></Fold>
          <Fold title="When Ukrainians say it"><Rich>{e.when}</Rich></Fold>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2">
          <Button variant="secondary" disabled={n === 1} onClick={() => onOpen(n - 1)}><ChevronLeft className="size-4" /> Previous</Button>
          <Button variant="secondary" disabled={n === EXPRESSIONS.length} onClick={() => onOpen(n + 1)}>Next <ChevronRight className="size-4" /></Button>
        </div>
      </div>
    </Sheet>
  );
}

function OtherForm({ e }: { e: Expression }) {
  return (
    <div className="mt-2 flex items-center gap-2 text-sm">
      <span className="min-w-0 flex-1"><span className="text-mist">A woman says:</span> <Uk text={e.ukF!} className="text-base" /></span>
      <AudioButtons text={e.ukF!} compact />
    </div>
  );
}

function SaveButton({ e }: { e: Expression }) {
  const toast = useToast();
  const forms = useForms();
  const [saved, setSaved] = useState(false);
  const save = () =>
    api.savePhrase(sayAs(e, forms), e.en, "practice")
      .then(() => { setSaved(true); toast({ title: "Saved to your phrases", body: "It will come back in your reviews.", tone: "success" }); })
      .catch((x) => toast({ title: (x as Error).message, tone: "error" }));
  return <Button size="sm" variant="ghost" disabled={saved} onClick={save}>{saved ? <BookmarkCheck className="size-4 text-accent" /> : <Bookmark className="size-4" />} {saved ? "Saved" : "Add to reviews"}</Button>;
}

// ---------------------------------------------------------------- expression card in the library

export function ExprCard({ e, status, onOpen }: { e: Expression; status: Status; onOpen: () => void }) {
  return (
    <div className="card p-4" data-expression={e.n}>
      <Uk text={e.uk} className="block text-xl leading-snug" />
      <div className="mt-1 text-[15px] text-mist">{e.en}</div>
      {e.ukF && <div className="mt-1.5 text-sm text-faint">A woman says: <Uk text={e.ukF} className="text-base text-fog" /></div>}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <AudioButtons text={e.uk} />
        <button className="btn h-8 rounded-lg bg-white/[0.05] px-2.5 text-xs text-fog hover:bg-white/[0.1]" onClick={onOpen}><Info className="size-4" /> Explain</button>
        <span className="ml-auto flex items-center gap-1.5"><RegTag reg={e.reg} />{status !== "new" && <StatusTag s={status} />}</span>
      </div>
    </div>
  );
}

