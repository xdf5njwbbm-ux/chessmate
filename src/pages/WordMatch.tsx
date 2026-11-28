import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookmarkCheck, BookmarkPlus, Check, Flame, Sparkles, Star, Timer, Volume2, VolumeX, X } from "lucide-react";
import { api, isPremiumError } from "../lib/api";
import { pref, setPref } from "../lib/format";
import { loadSave, writeSave } from "../lib/saved";
import { speak } from "../lib/speech";
import {
  WM_LEVELS, WM_SLOT, accuracy, buildRound, fmtTime, freshSave, levelAt, mastered, matchPoints, plainRu, recordRound, roundBonus, russianOrder,
  trickyWords, wordsFromVocab, type WmLevel, type WmMode, type WmSave, type WmWord,
} from "../lib/wordMatch";
import { useSession } from "../state/session";
import { useLive } from "../state/live";
import { useToast } from "../state/toast";
import { AudioButtons, useSay } from "../components/Audio";
import { BackButton, Button, Chip, LevelBadge, Progress, SectionTitle, Stat } from "../components/ui";

const LEVEL_NAME: Record<WmLevel, string> = { A1: "Beginner", A2: "Elementary", B1: "Intermediate", B2: "Upper-intermediate" };

type Round = { key: number; words: WmWord[]; ru: number[]; mode: WmMode };
type Result = {
  ms: number; mistakes: number; matchPts: number; bonus: ReturnType<typeof roundBonus>; total: number; acc: number; levelUp: WmLevel | null;
};
type Gain = { k: number; wi: number; pts: number; streak: number };

/** Russian words get smaller as they get longer, so even «ответственность» fits a phone-width card. */
function ruSize(ru: string) {
  const n = plainRu(ru).length;
  return n <= 7 ? "text-[21px]" : n <= 10 ? "text-[18px]" : n <= 13 ? "text-[16px]" : "text-[14.5px]";
}
function enSize(en: string) {
  const n = en.length;
  return n <= 9 ? "text-[18px]" : n <= 14 ? "text-[16px]" : "text-[14.5px]";
}

const buzz = (p: number | number[]) => {
  try {
    navigator.vibrate?.(p);
  } catch {
    /* not supported */
  }
};

/**
 * Word Match · Подбери пару. Four English words on the left, their Russian translations
 * shuffled on the right: tap a word, then its match. Right pairs turn green and lock; wrong
 * pairs flash red. Points, a running streak, an adaptive Auto level and a list of the words
 * you keep missing (kept on this device, per account).
 */
export default function WordMatch() {
  const navigate = useNavigate();
  const { uid, profile } = useSession();
  const { celebrate } = useLive();
  const toast = useToast();
  const say = useSay();

  const [save, setSave] = useState<WmSave>(() => ({ ...freshSave(), ...(loadSave<WmSave>(uid, WM_SLOT) ?? {}) }));
  const [mode, setMode] = useState<WmMode>(() => pref<WmMode>("wm:mode", "auto"));
  const [autoSay, setAutoSay] = useState(() => pref("wm:say", true));
  const [mine, setMine] = useState<WmWord[] | null>(null);

  const [round, setRound] = useState<Round | null>(null);
  const [matched, setMatched] = useState<boolean[]>([]);
  const [sel, setSel] = useState<{ side: "en" | "ru"; wi: number } | null>(null);
  const [wrong, setWrong] = useState<{ en: number; ru: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [matchPts, setMatchPts] = useState(0);
  const [gains, setGains] = useState<Gain[]>([]);
  const [result, setResult] = useState<Result | null>(null);
  const [, tick] = useState(0);

  const missed = useRef(new Set<string>());
  const recent = useRef<string[]>([]);
  const roundBest = useRef(0);
  const clock = useRef({ start: 0, paused: 0, hiddenAt: 0 });
  const gainKey = useRef(0);
  const summaryRef = useRef<HTMLDivElement>(null);

  const persist = useCallback((next: WmSave) => {
    setSave(next);
    writeSave(uid, WM_SLOT, next);
  }, [uid]);

  // the words from your lessons (for "My words")
  useEffect(() => {
    api.vocabulary().then((v) => setMine(wordsFromVocab(v.words))).catch(() => setMine([]));
  }, []);

  const startRound = useCallback((m: WmMode, s: WmSave = save) => {
    let used = m;
    let words = buildRound({ mode: m, save: s, recent: recent.current, mine: mine ?? [] });
    if (!words) {
      used = "auto";
      words = buildRound({ mode: "auto", save: s, recent: recent.current })!;
      setMode("auto");
    }
    recent.current = [...words.map((w) => w.id), ...recent.current].slice(0, 8);
    setRound((r) => ({ key: (r?.key ?? 0) + 1, words: words!, ru: russianOrder(words!.length), mode: used }));
    setMatched(words.map(() => false));
    setSel(null);
    setWrong(null);
    setMistakes(0);
    setMatchPts(0);
    setGains([]);
    setResult(null);
    missed.current = new Set();
    roundBest.current = s.streak;
    clock.current = { start: performance.now(), paused: 0, hiddenAt: 0 };
  }, [save, mine]);

  // first round (waits for your lesson words if you left off in "My words")
  const started = useRef(false);
  useEffect(() => {
    if (started.current || (mode === "mine" && mine === null)) return;
    started.current = true;
    startRound(mode);
  }, [mode, mine, startRound]);

  // the clock: ticks while a round is running, pauses while the app is in the background
  const elapsed = () => {
    const c = clock.current;
    return performance.now() - c.start - c.paused - (c.hiddenAt ? performance.now() - c.hiddenAt : 0);
  };
  useEffect(() => {
    if (!round || result) return;
    const t = setInterval(() => tick((n) => n + 1), 250);
    return () => clearInterval(t);
  }, [round, result]);
  useEffect(() => {
    const onVis = () => {
      const c = clock.current;
      if (document.hidden) c.hiddenAt = performance.now();
      else if (c.hiddenAt) {
        c.paused += performance.now() - c.hiddenAt;
        c.hiddenAt = 0;
      }
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Enter (or space) starts the next round on a keyboard
  useEffect(() => {
    if (!result) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        startRound(mode);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [result, mode, startRound]);

  useEffect(() => {
    if (result) setTimeout(() => summaryRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 120);
  }, [result]);

  const quietSay = (ru: string) => {
    speak(ru, { voice: profile?.voice ?? "female", userRate: Number(profile?.speech_rate ?? 1) }).catch(() => {});
  };

  const finish = (words: WmWord[], pts: number, streak: number) => {
    const ms = Math.round(elapsed());
    const bonus = roundBonus(mistakes, ms);
    const total = pts + bonus.total;
    const auto = round!.mode === "auto";
    const next = recordRound(save, { words, missed: missed.current, mistakes, ms, points: total, streak, bestStreak: roundBest.current, auto });
    persist(next);
    setResult({
      ms, mistakes, matchPts: pts, bonus, total, acc: accuracy(words.length, mistakes),
      levelUp: auto && levelAt(next.diff) !== levelAt(save.diff) ? levelAt(next.diff) : null,
    });
    // counts toward today's objectives and your streak, like the other drills
    Promise.all(words.map((w) => api.recordPractice("phrase", !missed.current.has(w.id), `match:${w.id}`)))
      .then((rs) => celebrate(rs.flatMap((r) => r.new_achievements ?? [])))
      .catch(() => {});
  };

  const tap = (side: "en" | "ru", wi: number) => {
    if (!round || result || wrong || matched[wi]) return;
    if (!sel || sel.side === side) {
      setSel(sel?.side === side && sel.wi === wi ? null : { side, wi });
      return;
    }
    const en = side === "en" ? wi : sel.wi;
    const ru = side === "ru" ? wi : sel.wi;
    const word = round.words[en];
    if (en === ru) {
      const streak = save.streak + 1;
      roundBest.current = Math.max(roundBest.current, streak);
      const pts = matchPoints(word.level, streak);
      persist({ ...save, streak, bestStreak: Math.max(save.bestStreak, streak) });
      const m = matched.map((v, k) => v || k === en);
      setMatched(m);
      setSel(null);
      setMatchPts(matchPts + pts);
      const k = ++gainKey.current;
      setGains((g) => [...g, { k, wi: en, pts, streak }]);
      setTimeout(() => setGains((g) => g.filter((x) => x.k !== k)), 1000);
      buzz(12);
      if (autoSay) quietSay(word.ru);
      if (m.every(Boolean)) finish(round.words, matchPts + pts, streak);
    } else {
      // the miss counts against the word you were trying to match
      missed.current.add(round.words[sel.wi].id);
      setMistakes(mistakes + 1);
      if (save.streak) persist({ ...save, streak: 0 });
      setSel(null);
      setWrong({ en, ru });
      buzz([30, 40, 30]);
      setTimeout(() => setWrong(null), 560);
    }
  };

  const pickMode = (m: WmMode) => {
    setMode(m);
    setPref("wm:mode", m);
    startRound(m);
  };

  const tricky = useMemo(() => trickyWords(save), [save]);
  const nMastered = useMemo(() => Object.values(save.words).filter(mastered).length, [save]);
  const autoLevel = levelAt(save.diff);
  const autoNext = WM_LEVELS[WM_LEVELS.indexOf(autoLevel) + 1];
  const autoPct = Math.round((save.diff - Math.floor(save.diff)) * 100);
  const done = matched.filter(Boolean).length;
  const secs = round ? (result ? result.ms : elapsed()) : 0;
  const shownScore = save.score + (result ? 0 : matchPts);

  const modes: { v: WmMode; l: string; disabled?: boolean }[] = [
    { v: "auto", l: `Auto · ${autoLevel}` },
    ...WM_LEVELS.map((l) => ({ v: l as WmMode, l })),
    { v: "tricky", l: `Tricky · ${tricky.length}`, disabled: !tricky.length },
    ...(mine && mine.length >= 4 ? [{ v: "mine" as WmMode, l: `My words · ${mine.length}` }] : []),
  ];

  return (
    <div className="mx-auto max-w-2xl">
      {/* header */}
      <div className="mb-3 flex items-center gap-2">
        <BackButton to="/learn" />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-[24px] font-semibold leading-tight tracking-tight md:text-[28px]">Word Match</h1>
          <div className="ru -mt-0.5 text-sm text-mist">Подбери пару</div>
        </div>
        <span title="Matches in a row" className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-sm font-bold tabular-nums transition-colors ${save.streak >= 3 ? "bg-warn/15 text-warn" : "bg-white/[0.05] text-fog"}`}>
          <Flame className={`size-4 ${save.streak >= 3 ? "fill-warn/40" : ""}`} /> <span key={save.streak} className="motion-safe:animate-pop">{save.streak}</span>
        </span>
        <span title="Score" className="inline-flex items-center gap-1 rounded-xl bg-gold/10 px-2.5 py-1.5 text-sm font-bold tabular-nums text-gold-bright">
          <Star className="size-4 fill-gold/40" /> {shownScore.toLocaleString()}
        </span>
      </div>

      {/* modes */}
      <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 pb-1" role="tablist" aria-label="Word level">
        {modes.map((m) => (
          <Chip key={m.v} on={mode === m.v} disabled={m.disabled} onClick={() => pickMode(m.v)}>{m.l}</Chip>
        ))}
      </div>

      {/* round status */}
      <div className="mt-3 flex items-center gap-3 text-sm text-mist">
        {round?.mode === "auto" ? (
          <span className="flex min-w-0 flex-1 items-center gap-2" title={autoNext ? `${autoPct}% of the way to ${autoNext} — its words mix in as you go` : LEVEL_NAME[autoLevel]}>
            <LevelBadge level={autoLevel} />
            {autoNext ? (
              <>
                <Progress value={autoPct} className="max-w-28" />
                <span className="shrink-0 text-xs font-semibold text-faint">{autoNext}</span>
              </>
            ) : <span className="truncate text-xs">{LEVEL_NAME[autoLevel]}</span>}
          </span>
        ) : (
          <span className="min-w-0 flex-1 truncate text-xs">
            {round?.mode === "tricky" ? "Words you've missed" : round?.mode === "mine" ? "Words from your lessons" : round ? `${round.mode} · ${LEVEL_NAME[round.mode as WmLevel]}` : ""}
          </span>
        )}
        <span className="inline-flex items-center gap-1 tabular-nums"><Timer className="size-4" /> {fmtTime(secs)}</span>
        <span className={`inline-flex items-center gap-1 tabular-nums ${mistakes ? "text-[#ffb3b3]" : ""}`}><X className="size-4" /> {mistakes}</span>
        <span className="flex gap-1" aria-label={`${done} of 4 matched`}>
          {matched.map((m, k) => <span key={k} className={`size-2 rounded-full transition-colors duration-300 ${m ? "bg-accent" : "bg-white/15"}`} />)}
        </span>
      </div>

      {/* board */}
      {round && (
        <div key={round.key} className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5 sm:gap-x-4" data-board>
          {round.words.map((_, row) => {
            // left column: English in round order; right column: the shuffled Russian
            const enWi = row;
            const ruWi = round.ru[row];
            const stateOf = (side: "en" | "ru", wi: number): CardState =>
              matched[wi] ? "matched" : (side === "en" ? wrong?.en : wrong?.ru) === wi ? "wrong" : sel?.side === side && sel.wi === wi ? "selected" : "idle";
            return (
              <RowPair key={row}
                left={<WordCard side="en" word={round.words[enWi]} delay={row} state={stateOf("en", enWi)} onTap={() => tap("en", enWi)} gains={gains.filter((g) => g.wi === enWi)} />}
                right={<WordCard side="ru" word={round.words[ruWi]} delay={row} state={stateOf("ru", ruWi)} onTap={() => tap("ru", ruWi)} onSay={() => say(round.words[ruWi].ru)} />}
              />
            );
          })}
        </div>
      )}

      {/* hint / summary */}
      {!result && round && (
        <div className="mt-4 flex items-center justify-between gap-3 text-sm text-mist">
          <span>{sel ? (sel.side === "en" ? "Now tap its Russian match." : "Now tap its English meaning.") : save.rounds < 2 ? "Tap an English word, then its Russian match." : done ? `${done}/4 matched` : "Tap a word to start."}</span>
          <button onClick={() => { const v = !autoSay; setAutoSay(v); setPref("wm:say", v); }} className="inline-flex shrink-0 items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-mist hover:text-fog" aria-pressed={autoSay}>
            {autoSay ? <Volume2 className="size-4" /> : <VolumeX className="size-4" />} Say on match
          </button>
        </div>
      )}

      {result && (
        <div ref={summaryRef} className="card mt-5 scroll-mb-6 p-5 motion-safe:animate-pop" data-summary>
          <div className="flex items-center gap-3">
            <div className={`grid size-11 shrink-0 place-items-center rounded-2xl ${result.mistakes === 0 ? "bg-gold/15 text-gold" : "bg-accent/15 text-accent"}`}>
              {result.mistakes === 0 ? <Sparkles className="size-5" /> : <Check className="size-5" />}
            </div>
            <div className="min-w-0 flex-1">
              <div className="ru text-xl font-semibold">{result.mistakes === 0 ? "Отлично!" : result.mistakes <= 2 ? "Хорошо!" : "Неплохо!"}</div>
              <div className="text-sm text-mist">{result.mistakes === 0 ? "Perfect round — no mistakes." : `${result.mistakes} mistake${result.mistakes === 1 ? "" : "s"} — those words will come back.`}</div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold tabular-nums text-gold-bright">+{result.total}</div>
              <div className="text-xs text-mist">points</div>
            </div>
          </div>
          <div className="mt-4 grid grid-cols-3 gap-3 rounded-2xl bg-white/[0.03] p-3 text-center">
            <div><div className="text-lg font-semibold tabular-nums">{fmtTime(result.ms)}</div><div className="text-xs text-mist">time{save.bestMs === result.ms && save.rounds > 1 ? " · best!" : ""}</div></div>
            <div><div className="text-lg font-semibold tabular-nums">{result.acc}%</div><div className="text-xs text-mist">accuracy</div></div>
            <div><div className="text-lg font-semibold tabular-nums">{save.streak}</div><div className="text-xs text-mist">streak</div></div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-mist">
            <span>Matches +{result.matchPts}</span>
            {result.bonus.perfect > 0 && <span className="text-gold">Perfect +{result.bonus.perfect}</span>}
            {result.bonus.speed > 0 && <span>Speed +{result.bonus.speed}</span>}
          </div>
          {result.levelUp && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/[0.08] px-3 py-2 text-sm text-gold-bright">
              <Sparkles className="size-4" /> Level up — Auto now plays {result.levelUp} words ({LEVEL_NAME[result.levelUp]}).
            </div>
          )}
          <Button size="lg" className="mt-4 w-full" autoFocus onClick={() => startRound(mode)}>
            Next round <ArrowRight className="size-5" />
          </Button>
        </div>
      )}

      <ProgressPanel save={save} tricky={tricky} nMastered={nMastered} onTricky={() => pickMode("tricky")} onReview={() => navigate("/practice/review")} toast={toast} />
    </div>
  );
}

function RowPair({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return <>{left}{right}</>;
}

type CardState = "idle" | "selected" | "wrong" | "matched";

function WordCard({ side, word, state, onTap, onSay, gains = [], delay }: {
  side: "en" | "ru"; word: WmWord; state: CardState; onTap: () => void; onSay?: () => void; gains?: Gain[]; delay: number;
}) {
  const ru = side === "ru";
  const look = {
    idle: "border-white/10 bg-ink-800 hover:border-white/20 active:scale-[0.97]",
    selected: "-translate-y-0.5 border-gold bg-gold/[0.12] shadow-lg shadow-gold/10 ring-2 ring-gold/25",
    wrong: "border-danger bg-danger/15 motion-safe:animate-shake",
    matched: "border-accent/60 bg-accent/[0.12] motion-safe:animate-match",
  }[state];
  return (
    <div className="relative motion-safe:animate-rise" style={{ animationDelay: `${delay * 45 + (ru ? 25 : 0)}ms` }}>
      <button
        type="button"
        onClick={onTap}
        disabled={state === "matched"}
        aria-pressed={state === "selected"}
        aria-label={ru ? `${plainRu(word.ru)}${state === "matched" ? ` — ${word.en}` : ""}` : word.en}
        data-card={side}
        data-state={state}
        className={`flex min-h-[72px] w-full touch-manipulation select-none flex-col justify-center rounded-2xl border py-2.5 pl-3.5 text-left transition-[transform,background-color,border-color,box-shadow] duration-200 sm:min-h-[80px] sm:pl-4 ${ru ? "pr-12" : "pr-9"} ${look}`}
      >
        {ru ? (
          <span lang="ru" className={`ru block font-medium leading-tight [overflow-wrap:anywhere] ${ruSize(word.ru)} ${state === "matched" ? "text-accent-soft" : "text-white"}`}>{word.ru}</span>
        ) : (
          <span className={`block font-semibold leading-tight ${enSize(word.en)} ${state === "matched" ? "text-accent-soft" : "text-white"}`}>{word.en}</span>
        )}
        {ru && state === "matched" && <span className="mt-1 block text-xs font-medium leading-tight text-mist motion-safe:animate-fade-in">{word.en}</span>}
      </button>
      {ru ? (
        <button type="button" onClick={onSay} aria-label={`Hear «${plainRu(word.ru)}»`} title="Listen"
          className="absolute right-1.5 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-xl text-fog transition-colors hover:bg-white/[0.08] hover:text-white active:scale-95">
          <Volume2 className="size-[18px]" />
        </button>
      ) : state === "matched" ? (
        <Check className="pointer-events-none absolute right-3 top-1/2 size-5 -translate-y-1/2 text-accent" />
      ) : null}
      {gains.map((g) => (
        <span key={g.k} className="pointer-events-none absolute -top-2 right-2 z-10 rounded-lg bg-ink-950/80 px-1.5 py-0.5 text-sm font-bold tabular-nums text-gold-bright motion-safe:animate-float-up">
          +{g.pts}{g.streak >= 3 ? <span className="ml-1 text-warn">×{g.streak}</span> : null}
        </span>
      ))}
    </div>
  );
}

function ProgressPanel({ save, tricky, nMastered, onTricky, onReview, toast }: {
  save: WmSave; tricky: ReturnType<typeof trickyWords>; nMastered: number; onTricky: () => void; onReview: () => void; toast: ReturnType<typeof useToast>;
}) {
  const [added, setAdded] = useState<Set<string>>(new Set());
  const addToReview = (w: WmWord) => {
    api.savePhrase(w.ru, w.en, "practice")
      .then(() => {
        setAdded((s) => new Set(s).add(w.id));
        toast({ title: "Added to Review", body: `«${plainRu(w.ru)}» will come back in your spaced reviews.` });
      })
      .catch((e) => toast({ title: isPremiumError(e) ? (e as Error).message : "Couldn't add it right now.", tone: "error" }));
  };
  return (
    <div className="mt-8">
      <SectionTitle>Your progress</SectionTitle>
      <div className="card grid grid-cols-2 gap-5 p-5 sm:grid-cols-3">
        <Stat label="Rounds" value={save.rounds} sub={`${save.perfect} perfect`} />
        <Stat label="Accuracy" value={save.correct + save.mistakes ? `${accuracy(save.correct, save.mistakes)}%` : "—"} sub={`${save.correct} matched · ${save.mistakes} missed`} />
        <Stat label="Best time" value={save.bestMs == null ? "—" : fmtTime(save.bestMs)} sub={save.rounds ? `avg ${fmtTime(save.totalMs / save.rounds)}` : undefined} />
        <Stat label="Best streak" value={save.bestStreak} sub="matches in a row" tone={save.bestStreak >= 10 ? "gold" : undefined} />
        <Stat label="Words mastered" value={nMastered} sub={`${Object.keys(save.words).length} practised`} tone="accent" />
        <Stat label="Score" value={save.score.toLocaleString()} tone="gold" />
      </div>

      <SectionTitle right={tricky.length > 0 ? <Button size="sm" variant="secondary" onClick={onTricky}>Practise these</Button> : undefined}>
        Tricky words{tricky.length ? ` · ${tricky.length}` : ""}
      </SectionTitle>
      {tricky.length === 0 ? (
        <div className="card p-5 text-sm text-mist">Words you pair wrongly land here, so you can come back to them. They also turn up more often in your rounds until you've got them right a few times.</div>
      ) : (
        <div className="card divide-y divide-white/[0.06]" data-tricky>
          {tricky.slice(0, 30).map((w) => (
            <div key={w.id} className="flex items-center gap-3 px-4 py-3">
              <AudioButtons text={w.ru} compact />
              <div className="min-w-0 flex-1">
                <div className="ru truncate text-lg leading-tight" lang="ru">{w.ru}</div>
                <div className="truncate text-sm text-mist">{w.en}</div>
              </div>
              <div className="hidden text-right text-xs text-mist sm:block">missed {w.stat.w}×<br />right {w.stat.r}×</div>
              <LevelBadge level={w.level} />
              <button onClick={() => addToReview(w)} disabled={added.has(w.id)} title="Add to your spaced reviews" aria-label={`Add «${plainRu(w.ru)}» to Review`}
                className="grid size-10 shrink-0 place-items-center rounded-xl text-fog hover:bg-white/[0.06] hover:text-white disabled:text-accent">
                {added.has(w.id) ? <BookmarkCheck className="size-5" /> : <BookmarkPlus className="size-5" />}
              </button>
            </div>
          ))}
          {added.size > 0 && (
            <button onClick={onReview} className="flex w-full items-center justify-between px-4 py-3 text-sm font-semibold text-accent-soft">
              Open Review <ArrowRight className="size-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
