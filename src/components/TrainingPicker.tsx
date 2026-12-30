import { useEffect, useMemo, useState, type ReactNode } from "react";
import { BookOpen, Check, CheckCircle2, ChevronRight, GraduationCap, Lock, MessagesSquare, RotateCcw } from "lucide-react";
import { api } from "../lib/api";
import { lessonSlot, validPractice, type LessonSave } from "../lib/lessonRun";
import { loadSave } from "../lib/saved";
import { betweenMoves, chosenLesson, setBetweenMoves, setChosenLesson, type BetweenMoves, type ChosenLesson } from "../lib/training";
import type { Curriculum, Level } from "../lib/types";
import { useSession } from "../state/session";
import { Button, Chip, Segmented, Sheet, Spinner } from "./ui";

export type Training = { mode: BetweenMoves; lesson: ChosenLesson | null };

const TUTOR = { title: "Tutor picks for me", sub: "Mixed course questions" };
const TALK = { title: "Real conversation", sub: "Someone chats with you between moves" };
const RESUME = { title: "Continue where I left off", sub: "The lesson you're on, or your next new one" };

/** Play Solo: shows what you'll train during the game; tap to change it. */
export function TrainingChoice({ disabled }: { disabled?: boolean }) {
  const { uid } = useSession();
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState<Training>(() => ({ mode: betweenMoves(), lesson: chosenLesson(uid) }));
  const Icon = now.mode === "tutor" ? GraduationCap : now.mode === "talk" ? MessagesSquare : BookOpen;
  const text = now.mode === "tutor" ? TUTOR : now.mode === "talk" ? TALK : now.lesson ? { title: now.lesson.title, sub: `${now.lesson.level} lesson · ${now.lesson.title_ru}` } : RESUME;
  return (
    <div>
      <div className="mb-2 text-sm text-mist">Training lesson</div>
      <button type="button" disabled={disabled} onClick={() => setOpen(true)} data-training-choice={now.mode}
        className="flex w-full items-center gap-3 rounded-2xl border border-accent/30 bg-accent/[0.08] px-4 py-3 text-left disabled:border-white/10 disabled:bg-white/[0.03] disabled:opacity-60">
        <Icon className="size-5 shrink-0 text-accent" />
        <span className="min-w-0 flex-1">
          <span className="block truncate font-medium">{text.title}</span>
          <span className="block truncate text-sm text-mist">{text.sub}</span>
        </span>
        <span className="flex shrink-0 items-center gap-0.5 text-sm font-semibold text-accent-soft">Change <ChevronRight className="size-4" /></span>
      </button>
      {disabled && <p className="mt-2 text-xs text-faint">Blindfold games don't have lessons. Turn Blindfold off to train a lesson while you play.</p>}
      <TrainingSheet
        open={open}
        onClose={() => setOpen(false)}
        now={now}
        onPick={(t) => {
          setBetweenMoves(t.mode);
          setNow(t);
        }}
      />
    </div>
  );
}

/** Pick the tutor, a conversation, or any lesson in the course. Remembers the lesson; `onPick` applies the mode. */
export function TrainingSheet({ open, onClose, now, onPick }: { open: boolean; onClose: () => void; now: Training; onPick: (t: Training) => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="What do you want to train?" wide>
      <Choices now={now} onPick={(t) => { onPick(t); onClose(); }} />
    </Sheet>
  );
}

function Choices({ now, onPick }: { now: Training; onPick: (t: Training) => void }) {
  const { uid } = useSession();
  const [cur, setCur] = useState<Curriculum | null>(null);
  const [failed, setFailed] = useState(false);
  const [level, setLevel] = useState<Level | null>(now.lesson?.level ?? null);
  const [cat, setCat] = useState<string | null>(null);

  const load = () => {
    setFailed(false);
    api.curriculum().then((c) => {
      setCur(c);
      setLevel((l) => l ?? c.current_level);
    }).catch(() => setFailed(true));
  };
  useEffect(load, []);

  const pick = (mode: BetweenMoves, lesson: ChosenLesson | null = null) => {
    // the tutor and conversations leave your picked lesson alone, so it's still there when you come back to it
    if (mode === "lesson") setChosenLesson(uid, lesson);
    onPick({ mode, lesson: mode === "lesson" ? lesson : now.lesson });
  };

  const lv = cur?.levels.find((l) => l.code === level);
  const cats = useMemo(() => {
    const used = new Set(lv?.lessons.map((l) => l.category_id));
    return (cur?.categories ?? []).filter((c) => used.has(c.id));
  }, [cur, lv]);
  const catName = (id: string) => cats.find((c) => c.id === id)?.name;

  return (
    <div>
      <div className="grid grid-cols-1 gap-2">
        <Option icon={<GraduationCap className="size-5 text-accent" />} {...TUTOR} on={now.mode === "tutor"} onClick={() => pick("tutor")} />
        <Option icon={<MessagesSquare className="size-5 text-accent" />} {...TALK} on={now.mode === "talk"} onClick={() => pick("talk")} />
        <Option icon={<RotateCcw className="size-5 text-accent" />} {...RESUME} on={now.mode === "lesson" && !now.lesson} onClick={() => pick("lesson")} />
      </div>

      <div className="mb-3 mt-6 text-xs font-semibold uppercase tracking-[0.14em] text-mist">Or pick a lesson</div>
      {failed ? (
        <div className="flex items-center justify-between gap-3 text-sm text-mist">
          The lesson list couldn't load. <Button size="sm" variant="secondary" onClick={load}><RotateCcw className="size-4" /> Try again</Button>
        </div>
      ) : !cur || !lv ? (
        <div className="grid place-items-center py-8"><Spinner /></div>
      ) : (
        <>
          <Segmented value={lv.code} onChange={(v) => { setLevel(v); setCat(null); }}
            options={cur.levels.map((l) => ({ v: l.code, l: <span className="inline-flex items-center gap-1">{l.locked && <Lock className="size-3" />}{l.code}</span> }))} />
          <div className="no-scrollbar -mx-5 mt-3 flex gap-1.5 overflow-x-auto px-5 pb-1">
            <Chip on={!cat} onClick={() => setCat(null)}>All topics</Chip>
            {cats.map((c) => <Chip key={c.id} on={cat === c.id} onClick={() => setCat(c.id)}>{c.name}</Chip>)}
          </div>
          {lv.locked && <p className="mt-3 text-sm text-mist">{lv.code} is part of Premium.</p>}
          <div className="mt-3 grid grid-cols-1 gap-2">
            {lv.lessons.filter((l) => !cat || l.category_id === cat).map((l) => {
              const started = validPractice(loadSave<LessonSave>(uid, lessonSlot(l.id))?.practice);
              return (
                <Option
                  key={l.id}
                  id={l.id}
                  disabled={lv.locked}
                  icon={l.completed ? <CheckCircle2 className="size-5 text-accent" /> : <BookOpen className="size-5 text-mist" />}
                  title={l.title}
                  sub={<><span className="ru">{l.title_ru}</span> · {started ? "In progress" : l.completed ? `Done${l.best_score != null ? ` · best ${l.best_score}%` : ""}` : catName(l.category_id)}</>}
                  on={now.mode === "lesson" && now.lesson?.id === l.id}
                  onClick={() => pick("lesson", { id: l.id, title: l.title, title_ru: l.title_ru, level: lv.code })}
                />
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function Option({ id, icon, title, sub, on, disabled, onClick }: { id?: string; icon: ReactNode; title: string; sub: ReactNode; on: boolean; disabled?: boolean; onClick: () => void }) {
  return (
    <button type="button" disabled={disabled} onClick={onClick} aria-pressed={on} data-training-lesson={id}
      className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left disabled:opacity-50 ${on ? "border-accent/60 bg-accent/[0.1]" : "border-white/[0.07] bg-white/[0.03] hover:border-white/20"}`}>
      <span className="shrink-0">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium">{title}</span>
        <span className="block truncate text-sm text-mist">{sub}</span>
      </span>
      {on && <Check className="size-5 shrink-0 text-accent" />}
    </button>
  );
}
