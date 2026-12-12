import { useEffect, useMemo, useRef, useState } from "react";
import { Minus, Pause, Play, Plus, RotateCcw, SkipBack, SkipForward } from "lucide-react";
import { charOf, type State } from "../lib/roleplay/engine";
import { setLiveSpeed, speak, stopSpeaking, unlockAudio } from "../lib/speech";
import { pref, setPref } from "../lib/format";
import type { StoryLine } from "../lib/gameStory";
import type { Voice } from "../lib/types";
import { useSession } from "../state/session";
import { Segmented, Sheet } from "./ui";

export const MIN_SPEED = 0.5;
export const MAX_SPEED = 1.5;
export const SPEED_STEP = 0.05;
const clampSpeed = (v: number) => Math.round(Math.min(MAX_SPEED, Math.max(MIN_SPEED, v)) * 20) / 20; // steps of 0.05
const label = (v: number) => `${Number(v.toFixed(2))}×`;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

type Item = { id: number; who: "me" | "partner"; name: string; ru: string; en?: string; wrote?: string; voice: Voice };

/**
 * The game's conversation played back as one story: the partner's lines and
 * yours, in two voices, one after another. Tap any line to jump to it; the
 * speed goes from 0.5× to 1.5× in steps of 0.05.
 */
export default function StoryReplay({ lines, onClose }: { lines: StoryLine[]; onClose: () => void }) {
  const { profile } = useSession();
  const me = profile?.display_name?.trim().split(/\s+/)[0] || "You";
  const myVoice: Voice = profile?.ru_forms === "f" ? "female2" : "male";
  const [corrected, setCorrected] = useState<boolean>(() => pref("storyCorrected", true));
  const [speed, setSpeed] = useState<number>(() => clampSpeed(Number(pref("storySpeed", 1)) || 1));
  const [at, setAt] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const items = useMemo<Item[]>(
    () =>
      lines
        .map((l): Item => {
          if (l.who === "partner") {
            const c = charOf({ partner: l.partner, scenario: l.scenario } as State);
            return { id: l.id, who: "partner", name: c.name.ru, ru: l.ru, en: l.en, voice: c.g === "f" ? "female" : "male" };
          }
          // an answer in English is always read in its Ukrainian version
          const ru = l.english ? l.fixed ?? "" : corrected && l.fixed ? l.fixed : l.said;
          return { id: l.id, who: "me", name: me, ru, wrote: ru !== l.said ? l.said : undefined, voice: myVoice };
        })
        .filter((i) => i.ru.trim()),
    [lines, corrected, me, myVoice],
  );
  const anyFixes = lines.some((l) => l.who === "me" && !l.english && l.fixed);

  const run = useRef(0);
  const phase = useRef<"idle" | "line" | "gap">("idle");
  const atRef = useRef(0);
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const speedRef = useRef(speed);
  const restart = useRef<ReturnType<typeof setTimeout> | null>(null);

  const stop = () => {
    run.current++;
    phase.current = "idle";
    if (restart.current) clearTimeout(restart.current);
    stopSpeaking();
    setPlaying(false);
  };

  const playFrom = async (start: number) => {
    const my = ++run.current;
    setPlaying(true);
    setError(null);
    for (let i = Math.max(0, start); i < itemsRef.current.length; i++) {
      const it = itemsRef.current[i];
      atRef.current = i;
      setAt(i);
      phase.current = "line";
      let failed: string | null = null;
      await speak(it.ru, { voice: it.voice, speed: speedRef.current }).catch((e) => (failed = (e as Error).message || "Couldn't play audio."));
      if (my !== run.current) return;
      if (failed) {
        phase.current = "idle";
        setPlaying(false);
        setError(failed);
        return;
      }
      phase.current = "gap";
      const next = itemsRef.current[i + 1];
      await sleep((next && next.who === it.who ? 300 : 700) / speedRef.current);
      if (my !== run.current) return;
    }
    phase.current = "idle";
    atRef.current = itemsRef.current.length;
    setAt(itemsRef.current.length);
    setPlaying(false);
  };

  // straight from a tap, so iPhones let the whole story play
  const jump = (i: number) => {
    unlockAudio();
    if (i >= items.length) {
      stop();
      atRef.current = items.length;
      setAt(items.length);
      return;
    }
    playFrom(i);
  };
  const toggle = () => (playing ? stop() : jump(at >= items.length ? 0 : at));

  const changeSpeed = (v: number) => {
    const next = clampSpeed(v);
    setSpeed(next);
    speedRef.current = next;
    setPref("storySpeed", next);
    if (phase.current !== "line" || setLiveSpeed(next)) return; // between lines it applies to the next one
    // a device voice can't change speed mid-sentence: say the line again at the new speed
    if (restart.current) clearTimeout(restart.current);
    restart.current = setTimeout(() => phase.current === "line" && playFrom(atRef.current), 400);
  };

  const toggleCorrected = (v: "fixed" | "said") => {
    setCorrected(v === "fixed");
    setPref("storyCorrected", v === "fixed");
  };

  useEffect(() => {
    document.querySelector(`[data-story-line="${at}"]`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [at]);

  useEffect(
    () => () => {
      run.current++;
      if (restart.current) clearTimeout(restart.current);
      stopSpeaking();
    },
    [],
  );

  const done = at >= items.length;
  const partners = [...new Set(items.filter((i) => i.who === "partner").map((i) => i.name))];

  return (
    <Sheet open onClose={onClose} title="Your conversation">
      <p className="-mt-1 mb-3 text-sm text-mist">
        <span className="ru">{partners.join(", ") || "Your partner"}</span> and {me} · {items.length} line{items.length === 1 ? "" : "s"}. Tap a line to play from there.
      </p>

      <div className="grid gap-2" data-story>
        {items.map((it, i) => {
          const active = i === at && !done;
          return (
            <div key={it.id} className={`flex ${it.who === "me" ? "justify-end" : "justify-start"}`}>
              <button
                data-story-line={i}
                onClick={() => jump(i)}
                className={`max-w-[92%] rounded-2xl px-3 py-2 text-left transition-colors ${
                  active ? "bg-accent/15 ring-1 ring-accent/60" : it.who === "me" ? "bg-accent/[0.07] hover:bg-accent/[0.12]" : "bg-white/[0.05] hover:bg-white/[0.08]"
                }`}
              >
                <div className={`text-[11px] font-semibold uppercase tracking-wider ${active ? "text-accent-soft" : "text-faint"}`}>
                  <span className={it.who === "partner" ? "ru normal-case tracking-normal" : ""}>{it.name}</span>
                </div>
                <div className="ru text-[17px] leading-snug">{it.ru}</div>
                {it.en && <div className="text-xs text-mist">{it.en}</div>}
                {it.wrote && (
                  <div className="mt-0.5 text-[11px] text-faint">
                    You wrote: <span className="ru">{it.wrote}</span>
                  </div>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="sticky bottom-0 -mx-5 mt-4 border-t border-white/[0.06] bg-ink-900/95 px-5 pb-1 pt-3 backdrop-blur">
        {error && <div className="mb-2 rounded-xl border border-danger/30 bg-danger/10 px-3 py-2 text-sm">{error}</div>}
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs tabular-nums text-mist">{done ? "Finished" : `Line ${at + 1} of ${items.length}`}</span>
          {anyFixes && (
            <Segmented
              size="sm"
              value={corrected ? "fixed" : "said"}
              onChange={toggleCorrected}
              options={[{ v: "fixed", l: "Corrected" }, { v: "said", l: "As I said it" }]}
            />
          )}
        </div>

        <div className="mt-2 flex items-center justify-center gap-3">
          <button className="grid size-11 place-items-center rounded-full bg-white/[0.06] text-white hover:bg-white/[0.1] disabled:opacity-40" onClick={() => jump(Math.max(0, (done ? items.length : at) - 1))} disabled={!items.length} aria-label="Previous line">
            <SkipBack className="size-5" />
          </button>
          <button className="grid size-14 place-items-center rounded-full bg-accent text-ink-950 disabled:opacity-40" onClick={toggle} disabled={!items.length} aria-label={playing ? "Pause" : done ? "Play again" : "Play"}>
            {playing ? <Pause className="size-6 fill-current" /> : done ? <RotateCcw className="size-6" /> : <Play className="ml-0.5 size-6 fill-current" />}
          </button>
          <button className="grid size-11 place-items-center rounded-full bg-white/[0.06] text-white hover:bg-white/[0.1] disabled:opacity-40" onClick={() => jump(at + 1)} disabled={done} aria-label="Next line">
            <SkipForward className="size-5" />
          </button>
        </div>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-mist">Speed</span>
          <button className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/[0.06] hover:bg-white/[0.1] disabled:opacity-40" onClick={() => changeSpeed(speed - SPEED_STEP)} disabled={speed <= MIN_SPEED + 1e-9} aria-label="Slower">
            <Minus className="size-4" />
          </button>
          <input
            type="range"
            min={MIN_SPEED}
            max={MAX_SPEED}
            step={SPEED_STEP}
            value={speed}
            onChange={(e) => changeSpeed(Number(e.target.value))}
            className="min-w-0 flex-1 accent-accent"
            aria-label="Playback speed"
          />
          <button className="grid size-9 shrink-0 place-items-center rounded-lg bg-white/[0.06] hover:bg-white/[0.1] disabled:opacity-40" onClick={() => changeSpeed(speed + SPEED_STEP)} disabled={speed >= MAX_SPEED - 1e-9} aria-label="Faster">
            <Plus className="size-4" />
          </button>
          <span className="w-12 shrink-0 text-right font-mono text-sm font-semibold tabular-nums" data-story-speed>{label(speed)}</span>
        </div>
        <div className="mt-2 flex justify-center gap-1.5">
          {[0.5, 0.75, 1].map((v) => (
            <button key={v} onClick={() => changeSpeed(v)} className={`chip h-8 px-3 text-xs ${Math.abs(speed - v) < 1e-9 ? "!border-accent !text-accent-soft" : ""}`}>
              {label(v)}
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  );
}
