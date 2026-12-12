import { useMemo, useState } from "react";
import { Blocks, Check, Headphones, ListChecks, Mic, PenLine, Shuffle, Square, TextCursorInput, Undo2, X } from "lucide-react";
import type { Memory, State } from "../lib/roleplay/engine";
import { buildTask, fillTask, pickTask, PRACTICES, sameWords, type Practice } from "../lib/roleplay/practice";
import type { T } from "../lib/roleplay/types";
import { api } from "../lib/api";
import { canRecognize, listen } from "../lib/speech";
import { useLive } from "../state/live";
import { useToast } from "../state/toast";
import { AudioButtons } from "./Audio";

const ICON: Record<Practice, typeof Check> = { pick: ListChecks, build: Blocks, fill: TextCursorInput, listen: Headphones, say: Mic, type: PenLine };

type Props = {
  kind: Exclude<Practice, "type">;
  st: State;
  mem: Memory;
  myName: string | null;
  models: T[];
  /** The question's message id: the same question always gets the same options. */
  seed: number;
  busy: boolean;
  onAnswer: (text: string, via: "text" | "voice") => void;
  onOther: () => void;
};

/** The answer area for one of the partner's questions when it isn't plain typing. */
export default function RoleplayPractice(p: Props) {
  const Icon = ICON[p.kind];
  const info = PRACTICES.find((x) => x.v === p.kind)!;
  return (
    <div className="rounded-2xl border border-accent/25 bg-accent/[0.04] p-3" data-practice={p.kind}>
      <div className="mb-2 flex items-center gap-2">
        <Icon className="size-4 shrink-0 text-accent" />
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">{info.label}</div>
          <div className="text-xs text-mist">{info.about}</div>
        </div>
        <button className="flex shrink-0 items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-mist hover:bg-white/5 hover:text-fog" onClick={p.onOther} data-practice-other>
          <Shuffle className="size-3.5" /> Another way
        </button>
      </div>
      {p.kind === "pick" || p.kind === "listen" ? (
        <Pick {...p} />
      ) : p.kind === "build" ? (
        <Build {...p} />
      ) : p.kind === "fill" ? (
        <Fill {...p} />
      ) : (
        <Say {...p} />
      )}
    </div>
  );
}

function useRecord(kind: Practice) {
  const { celebrate } = useLive();
  return (firstTry: boolean) =>
    api.recordPractice(kind === "listen" ? "listening" : "phrase", firstTry, `roleplay-${kind}`).then((r) => celebrate(r.new_achievements)).catch(() => {});
}

// ---------------------------------------------------------------- pick / listen

function Pick({ kind, st, mem, myName, models, seed, busy, onAnswer }: Props) {
  const opts = useMemo(() => pickTask(st, mem, myName, models, seed), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [wrong, setWrong] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const record = useRecord(kind);
  if (!opts) return null;
  const choose = (o: (typeof opts)[number]) => {
    if (done || busy || wrong.includes(o.ru)) return;
    if (!o.ok) return setWrong([...wrong, o.ru]);
    setDone(true);
    record(!wrong.length);
    setTimeout(() => onAnswer(o.ru, "text"), 500);
  };
  const reveal = wrong.length >= 2;
  return (
    <div className="grid gap-1.5">
      {opts.map((o) => {
        const bad = wrong.includes(o.ru);
        const good = o.ok && (done || reveal);
        return (
          <button
            key={o.ru}
            onClick={() => choose(o)}
            disabled={done || bad}
            data-option={o.ok ? "right" : "wrong"}
            className={`rounded-xl border px-3 py-2 text-left transition-colors ${
              good ? "border-accent bg-accent/15" : bad ? "border-danger/40 bg-danger/[0.07] opacity-80" : "border-white/10 bg-white/[0.03] hover:bg-white/[0.07]"
            }`}
          >
            <div className="flex items-start gap-2">
              <span className={`ru min-w-0 flex-1 text-[16px] leading-snug ${bad ? "text-fog line-through decoration-danger/60" : ""}`}>{o.ru}</span>
              {good && <Check className="mt-0.5 size-4 shrink-0 text-accent" />}
              {bad && <X className="mt-0.5 size-4 shrink-0 text-danger" />}
            </div>
            {bad && <div className="mt-0.5 text-xs text-mist">That answers a different question: “{o.en}”</div>}
          </button>
        );
      })}
      {kind === "listen" && !done && <div className="text-xs text-faint">Tap 🔊 on the question to hear it again.</div>}
    </div>
  );
}

// ---------------------------------------------------------------- build

function Build({ models, seed, busy, onAnswer }: Props) {
  const task = useMemo(() => buildTask(models, seed), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [placed, setPlaced] = useState<number[]>([]);
  const [tries, setTries] = useState(0);
  const [state, setState] = useState<"building" | "wrong" | "right">("building");
  const record = useRecord("build");
  if (!task) return null;
  const { target, tiles } = task;
  const sentence = (idx: number[]) => idx.map((i) => tiles[i]).join(" ");

  const check = (idx: number[]) => {
    if (sameWords(sentence(idx), target.ru)) {
      setState("right");
      record(tries === 0);
      setTimeout(() => onAnswer(target.ru, "text"), 600);
    } else {
      setState("wrong");
      setTries((n) => n + 1);
    }
  };
  const add = (i: number) => {
    if (state === "right" || busy) return;
    const next = [...placed, i];
    setPlaced(next);
    setState("building");
    if (next.length === tiles.length) check(next);
  };
  const remove = (pos: number) => {
    if (state === "right") return;
    setPlaced(placed.filter((_, k) => k !== pos));
    setState("building");
  };
  const showAnswer = () => {
    // put the tiles in the right order (tiles may repeat a word, so match them one by one)
    const left = tiles.map((w, i) => ({ w, i }));
    const order: number[] = [];
    for (const w of target.ru.trim().split(/\s+/)) {
      const k = left.findIndex((x) => x.w === w);
      if (k >= 0) order.push(left.splice(k, 1)[0].i);
    }
    setPlaced(order);
    setState("right");
    record(false);
    setTimeout(() => onAnswer(target.ru, "text"), 1400);
  };

  return (
    <div>
      <div className="mb-2 text-sm text-fog">Say: <span className="text-white">“{target.en}”</span></div>
      <div
        className={`flex min-h-[52px] flex-wrap items-center gap-1.5 rounded-xl border px-2 py-2 ${
          state === "right" ? "border-accent bg-accent/10" : state === "wrong" ? "border-danger/50 bg-danger/[0.06]" : "border-dashed border-white/15"
        }`}
        data-build-line
      >
        {placed.length === 0 && <span className="px-1 text-xs text-faint">Tap the words below in order</span>}
        {placed.map((i, pos) => (
          <button key={`${i}-${pos}`} onClick={() => remove(pos)} className="ru rounded-lg bg-white/10 px-2 py-1 text-[16px]">{tiles[i]}</button>
        ))}
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5" data-build-tiles>
        {tiles.map((w, i) => (
          <button
            key={i}
            onClick={() => add(i)}
            disabled={placed.includes(i)}
            className={`ru rounded-lg border px-2 py-1 text-[16px] ${placed.includes(i) ? "border-transparent bg-transparent text-transparent" : "border-white/15 bg-white/[0.05] hover:bg-white/[0.1]"}`}
          >
            {w}
          </button>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-3 text-xs">
        {state === "wrong" && <span className="text-warn">Not quite — tap a word to take it back.</span>}
        {state === "right" && <span className="flex items-center gap-1 text-accent-soft"><Check className="size-3.5" /> {target.ru}</span>}
        <div className="flex-1" />
        {placed.length > 0 && state !== "right" && (
          <button className="flex items-center gap-1 font-semibold text-mist hover:text-fog" onClick={() => { setPlaced([]); setState("building"); }}>
            <Undo2 className="size-3.5" /> Clear
          </button>
        )}
        {tries >= 2 && state !== "right" && <button className="font-semibold text-accent-soft" onClick={showAnswer}>Show me</button>}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- fill the gap

function Fill({ models, seed, busy, onAnswer }: Props) {
  const task = useMemo(() => fillTask(models, seed), [seed]); // eslint-disable-line react-hooks/exhaustive-deps
  const [wrong, setWrong] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const record = useRecord("fill");
  if (!task) return null;
  const choose = (o: string) => {
    if (done || busy || wrong.includes(o)) return;
    if (o !== task.answer) return setWrong([...wrong, o]);
    setDone(true);
    record(!wrong.length);
    setTimeout(() => onAnswer(task.target.ru, "text"), 600);
  };
  return (
    <div>
      <div className="ru text-[18px] leading-relaxed">
        {task.before}{" "}
        <span className={`inline-block min-w-16 border-b-2 px-1 text-center ${done ? "border-accent text-accent-soft" : "border-white/40 text-transparent"}`}>{done ? task.answer : "…"}</span>
        {task.after}
      </div>
      <div className="text-xs text-mist">{task.target.en}</div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {task.options.map((o) => {
          const bad = wrong.includes(o);
          return (
            <button
              key={o}
              onClick={() => choose(o)}
              disabled={done || bad}
              data-option={o === task.answer ? "right" : "wrong"}
              className={`chip ru text-base ${done && o === task.answer ? "!border-accent !text-accent-soft" : ""} ${bad ? "!border-danger/50 !text-danger line-through" : ""}`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {wrong.length > 0 && !done && <div className="mt-1.5 text-xs text-warn">Not that one — read the whole sentence and try again.</div>}
    </div>
  );
}

// ---------------------------------------------------------------- say it out loud

function Say({ models, busy, onAnswer, onOther }: Props) {
  const toast = useToast();
  const [rec, setRec] = useState<ReturnType<typeof listen> | null>(null);
  const [heard, setHeard] = useState("");
  const [help, setHelp] = useState(false);

  const go = async () => {
    if (rec) return rec.stop();
    if (!canRecognize()) {
      toast({ title: "Speech recognition isn't available in this browser." });
      return onOther();
    }
    try {
      setHeard("");
      const l = listen(setHeard);
      setRec(l);
      const r = await l.result;
      setRec(null);
      if (!r.transcript) return toast({ title: "Nothing came through — try again closer to the mic." });
      onAnswer(r.transcript, "voice");
    } catch (e) {
      setRec(null);
      toast({ title: (e as Error).message, tone: "error" });
    }
  };

  return (
    <div>
      <div className="flex items-center gap-3">
        <button
          onClick={go}
          disabled={busy}
          aria-label={rec ? "Stop" : "Answer out loud"}
          className={`grid size-14 shrink-0 place-items-center rounded-full ${rec ? "animate-pulse bg-danger text-white" : "bg-accent text-ink-950"} disabled:opacity-40`}
        >
          {rec ? <Square className="size-5 fill-current" /> : <Mic className="size-6" />}
        </button>
        <div className="min-w-0 flex-1 text-sm">
          {rec ? (
            heard ? <span className="ru text-[17px]">{heard}</span> : <span className="text-accent-soft">Listening… answer in Ukrainian, then tap stop.</span>
          ) : (
            <span className="text-mist">Tap the mic and answer in your own words.</span>
          )}
        </div>
      </div>
      {models.length > 0 && (
        <div className="mt-2">
          {help ? (
            <div className="grid gap-1">
              {models.slice(0, 3).map((m) => (
                <div key={m.ru} className="flex items-start gap-2 rounded-xl bg-white/[0.03] px-3 py-1.5">
                  <div className="min-w-0 flex-1">
                    <div className="ru text-[15px]">{m.ru}</div>
                    <div className="text-xs text-mist">{m.en}</div>
                  </div>
                  <AudioButtons text={m.ru} compact />
                </div>
              ))}
            </div>
          ) : (
            <button className="text-xs font-semibold text-mist hover:text-fog" onClick={() => setHelp(true)}>Help me answer</button>
          )}
        </div>
      )}
    </div>
  );
}
