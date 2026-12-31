import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, CheckCircle2, ChevronRight, Mic, Send, Square, Target, Volume2 } from "lucide-react";
import { SCENES, type Reply, type Scene, type SceneTurn } from "../../lib/expressions/scenarios";
import { checkReply, shuffle, type Note, type ReplyCheck } from "../../lib/expressions/logic";
import { api, callFunction } from "../../lib/api";
import { speak, stopSpeaking } from "../../lib/speech";
import { useSession } from "../../state/session";
import { Button, Segmented, Spinner } from "../ui";
import { RunHeader } from "../verbs/parts";
import { useMic } from "./Practice";
import { Notes, Pair, RegTag, Rich, Uk, useForms, type ExprStore } from "./parts";

export function SceneList({ store, onPlay }: { store: ExprStore; onPlay: (id: string) => void }) {
  return (
    <div>
      <p className="mb-4 text-mist">Short role-plays with the expressions from this lesson. Pick a reply, or write or say your own, and find out how natural it sounds.</p>
      <div className="grid gap-3 md:grid-cols-2">
        {SCENES.map((s) => {
          const d = store.save.scenes[s.id];
          return (
            <button key={s.id} onClick={() => onPlay(s.id)} className="card card-hover flex items-center gap-3 p-4 text-left" data-scene={s.id}>
              <Avatar s={s} />
              <span className="min-w-0 flex-1">
                <span className="block font-semibold">{s.title}</span>
                <span className="block text-sm text-mist">{s.setting}</span>
              </span>
              {d ? <span className="flex items-center gap-1 text-xs font-semibold text-accent-soft"><CheckCircle2 className="size-4" />{d.best}/{d.total}</span> : <ChevronRight className="size-5 shrink-0 text-mist" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const Avatar = ({ s }: { s: Scene }) => <span className="grid size-10 shrink-0 place-items-center rounded-full bg-accent/15 font-display text-lg font-semibold text-accent-soft">{s.who.replace(/^(Пан|Пані) /, "")[0]}</span>;

type Said = { uk: string; en?: string };
type Verdict = { tone: "good" | "ok" | "bad"; title: string; notes: Note[]; corrected?: string | null; by: "choice" | "ai" | "local"; said: Said };

export type AiReply = { correction: { corrected: string; explanation: string; natural: string; why: string } | null; understood: boolean };

/** Claude's opinion of a reply the learner wrote themselves (only when the AI tutor is on). */
export function useAiCheck() {
  const conv = useRef<string | null>(null);
  const { profile } = useSession();
  const forms = useForms();
  return async (s: Pick<Scene, "who" | "g" | "setting" | "vy" | "title">, t: Pick<SceneTurn, "goal" | "uk">, text: string): Promise<AiReply> => {
    conv.current ??= await api.startConversation(null, profile?.ru_level ?? "B1", "ai");
    const { reply } = await callFunction<{ reply: AiReply }>("tutor", {
      action: "roleplay", conversation_id: conv.current, message: text,
      context: {
        mode: "roleplay", level: profile?.ru_level ?? "B1", forms,
        partner: { name: s.who, gender: s.g, about: s.setting, vy: s.vy },
        scenario: { title: s.title, about: s.setting, goal: t.goal },
        question: t.uk, memory: {}, recent: [],
      },
    });
    return reply;
  };
}

/** Speech comes back without a capital letter. */
const cap = (x: string) => x.trim().replace(/^./u, (c) => c.toUpperCase());

const LOCAL_TONE: Record<ReplyCheck["verdict"], Verdict["tone"]> = { natural: "good", good: "ok", fix: "bad", english: "bad", empty: "bad" };

export function ScenePlay({ id, store, onExit, onNext }: { id: string; store: ExprStore; onExit: () => void; onNext: (id: string) => void }) {
  const s = SCENES.find((x) => x.id === id)!;
  const forms = useForms();
  const { profile, tutorAI } = useSession();
  const [i, setI] = useState(0);
  const [log, setLog] = useState<Said[]>([]);
  const [how, setHow] = useState<"pick" | "own">("pick");
  const [text, setText] = useState("");
  const [v, setV] = useState<Verdict | null>(null);
  const [first, setFirst] = useState<Record<number, boolean>>({});
  const [busy, setBusy] = useState(false);
  const askAi = useAiCheck();
  const end = useRef<HTMLDivElement>(null);
  const t = s.turns[i] as SceneTurn | undefined;
  const say = (r: Reply) => (forms === "f" && r.ukF ? r.ukF : r.uk);
  const options = useMemo(() => (t ? shuffle(t.replies) : []), [t]);
  const voice = (line: string) => speak(line, { voice: s.g === "m" ? "male" : "female", userRate: Number(profile?.speech_rate ?? 1) }).catch(() => {});

  useEffect(() => {
    const x = setTimeout(() => voice(t ? t.uk : s.end.uk), 350);
    if (i > 0) end.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    return () => clearTimeout(x);
  }, [i]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => stopSpeaking(), []);

  const settle = (x: Verdict) => {
    setV(x);
    if (!(i in first)) setFirst({ ...first, [i]: x.tone === "good" });
  };
  const pick = (r: Reply) => settle({
    tone: r.q === "best" ? "good" : r.q === "ok" ? "ok" : "bad",
    title: r.q === "best" ? "Natural and correct" : r.q === "ok" ? "Correct, but not the best fit" : "Not correct",
    notes: [{ kind: "tip", why: r.why }], by: "choice", said: { uk: say(r), en: r.q === "off" ? undefined : r.en },
  });
  const own = async (value: string) => {
    if (!t || busy || !value.trim()) return;
    stopSpeaking();
    const local = checkReply(t, value, { forms, vy: s.vy });
    if (local.verdict === "empty") return;
    let out: Verdict = { tone: LOCAL_TONE[local.verdict], title: local.headline, notes: local.notes, corrected: local.corrected, by: "local", said: { uk: cap(local.read) } };
    // an exact match with the lesson needs no second opinion; anything else goes to the AI tutor when it's on
    if (tutorAI && local.verdict !== "natural" && local.verdict !== "english") {
      setBusy(true);
      try {
        const a = await askAi(s, t, value);
        const c = a.correction;
        out = c
          ? { tone: "bad", title: "Something to improve", by: "ai", said: { uk: cap(local.read) }, corrected: c.corrected, notes: [{ kind: "grammar", why: c.explanation }, ...(c.natural && c.natural !== c.corrected ? [{ kind: "tip" as const, why: `More natural: «${c.natural}». ${c.why}` }] : [])] }
          : { tone: a.understood === false ? "bad" : "good", title: a.understood === false ? "The tutor couldn't follow that" : "Natural and correct", by: "ai", said: { uk: cap(local.read) }, notes: [] };
      } catch {
        /* the built-in check still stands */
      }
      setBusy(false);
    }
    settle(out);
  };
  const mic = useMic((x) => { setText(x); own(x); });

  const best = t?.replies[0];
  const cont = () => {
    if (!t || !v || !best) return;
    stopSpeaking();
    const line = v.tone === "bad" ? (v.corrected && v.by !== "choice" ? { uk: v.corrected } : { uk: say(best), en: best.en }) : v.said;
    setLog([...log, line]);
    setV(null);
    setText("");
    if (i === s.turns.length - 1) {
      const right = Object.values(first).filter(Boolean).length;
      store.update((x) => ({ ...x, scenes: { ...x.scenes, [s.id]: { best: Math.max(right, x.scenes[s.id]?.best ?? 0), total: s.turns.length, at: Date.now() } } }));
      api.recordPractice("phrase", true, `expressions:scene:${s.id}`).catch(() => {});
    }
    setI(i + 1);
  };
  const next = SCENES[(SCENES.indexOf(s) + 1) % SCENES.length];

  return (
    <div className="mx-auto max-w-2xl" data-scene-play={s.id}>
      <RunHeader title={s.title} sub={s.setting} i={i} n={s.turns.length} onExit={onExit} />
      <div className="grid gap-3">
        {s.turns.slice(0, i + 1).map((x, k) => (
          <div key={k} className="grid gap-3">
            <Partner s={s} uk={x.uk} en={x.en} onPlay={() => voice(x.uk)} />
            {log[k] && <Me line={log[k]} />}
          </div>
        ))}
        {!t && <Partner s={s} uk={s.end.uk} en={s.end.en} onPlay={() => voice(s.end.uk)} />}
      </div>
      <div ref={end} />

      {t && best && (
        <div className="card mt-4 animate-rise p-4" key={i}>
          <div className="flex gap-2 text-[15px] font-semibold"><Target className="mt-0.5 size-4 shrink-0 text-gold" /> <span>{t.goal}</span></div>
          <div className="mt-2"><RegTag reg={s.vy ? "vy" : "ty"} /></div>

          {!v && (
            <>
              <div className="mt-4"><Segmented size="sm" value={how} onChange={setHow} options={[{ v: "pick", l: "Choose a reply" }, { v: "own", l: "Write or say my own" }]} /></div>
              {how === "pick" ? (
                <div className="mt-3 grid gap-2">
                  {options.map((r) => (
                    <button key={r.uk} onClick={() => pick(r)} data-reply={r.q} className="rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-left transition-colors hover:border-white/20">
                      <span className="ru text-lg leading-snug" lang="uk">{say(r)}</span>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="mt-3">
                  <textarea className="field ru min-h-20 resize-none !text-lg" rows={2} lang="uk" autoCorrect="off" spellCheck={false} value={mic.on ? mic.interim : text} placeholder="Ваша відповідь…"
                    onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); own(text); } }} />
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <Button disabled={!text.trim() || busy || mic.on} onClick={() => own(text)}>{busy ? <Spinner className="size-5 !text-ink-950" /> : <Send className="size-4" />} Check</Button>
                    {mic.supported && (mic.on
                      ? <button className="btn h-11 animate-pulse-ring bg-danger px-4 text-white" onClick={mic.toggle}><Square className="size-4 fill-white" /> Stop</button>
                      : <Button variant="secondary" onClick={mic.toggle}><Mic className="size-4" /> Speak</Button>)}
                  </div>
                  <p className="mt-2 text-xs text-faint">{tutorAI ? "The AI tutor reads your reply and explains what to improve." : "Checked by the built-in tutor: lesson expressions, common mistakes, Russian words and ти/ви."}</p>
                </div>
              )}
            </>
          )}

          {v && (
            <div className="mt-4 animate-rise" data-verdict={v.tone}>
              <div className="ru text-lg leading-snug" lang="uk">{v.said.uk}</div>
              <div className={`mt-3 rounded-xl px-4 py-3 ${v.tone === "good" ? "bg-accent/10" : v.tone === "ok" ? "bg-warn/10" : "bg-danger/10"}`}>
                <div className={`text-sm font-semibold ${v.tone === "good" ? "text-accent-soft" : v.tone === "ok" ? "text-warn" : "text-[#ffb3b3]"}`}>{v.title}{v.by !== "choice" && <span className="font-normal text-mist"> · {v.by === "ai" ? "AI tutor" : "built-in tutor"}</span>}</div>
                <div className="mt-1.5">{v.by === "choice" ? <p className="text-sm leading-relaxed text-fog"><Rich>{v.notes[0].why}</Rich></p> : <Notes notes={v.notes} />}</div>
                {v.corrected && <div className="mt-3"><div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-mist">Corrected</div><Pair uk={v.corrected} size="text-lg" /></div>}
              </div>
              {!(v.by === "choice" && v.tone === "good") && (
                <div className="mt-3 rounded-xl bg-white/[0.03] p-3">
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-mist">A natural reply</div>
                  <Pair uk={say(best)} en={best.en} size="text-lg" />
                </div>
              )}
              <div className="mt-4 flex flex-wrap justify-between gap-2">
                <Button variant="secondary" onClick={() => setV(null)}>Try another</Button>
                <Button onClick={cont}>Continue <ArrowRight className="size-4" /></Button>
              </div>
            </div>
          )}
        </div>
      )}

      {!t && (
        <div className="card mt-4 animate-rise p-5 text-center" data-scene-done>
          <div className="font-display text-2xl font-semibold">Гарна розмова!</div>
          <p className="mt-1 text-mist">{Object.values(first).filter(Boolean).length} of {s.turns.length} replies were natural on the first try.</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <Button variant="secondary" onClick={onExit}>All role-plays</Button>
            <Button onClick={() => onNext(next.id)}>Next: {next.title} <ArrowRight className="size-4" /></Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Partner({ s, uk, en, onPlay }: { s: Scene; uk: string; en: string; onPlay: () => void }) {
  const [show, setShow] = useState(false);
  return (
    <div className="flex items-start gap-2">
      <Avatar s={s} />
      <div className="min-w-0 max-w-[85%] rounded-2xl rounded-tl-md bg-white/[0.05] px-4 py-2.5">
        <div className="text-xs text-mist"><span className="ru text-sm text-fog">{s.who}</span></div>
        <Uk text={uk} className="block text-lg leading-snug" />
        {show && <div className="mt-1 text-sm text-mist">{en}</div>}
        <div className="mt-1.5 flex items-center gap-3 text-xs font-semibold text-mist">
          <button className="flex items-center gap-1 py-1 hover:text-fog" onClick={onPlay}><Volume2 className="size-4" /> Listen</button>
          <button className="py-1 hover:text-fog" onClick={() => setShow(!show)}>{show ? "Hide English" : "English"}</button>
        </div>
      </div>
    </div>
  );
}

function Me({ line }: { line: Said }) {
  return (
    <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-md bg-accent/15 px-4 py-2.5">
      <Uk text={line.uk} className="block text-lg leading-snug" />
      {line.en && <div className="mt-0.5 text-sm text-mist">{line.en}</div>}
    </div>
  );
}
