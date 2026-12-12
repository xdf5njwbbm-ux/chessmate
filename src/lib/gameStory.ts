// The conversation from one game, kept line by line so it can be replayed as a
// story when the game ends. The shared conversation (state/rpStore) carries on
// across games and only keeps its last 80 messages; this log starts with the
// game, keeps everything said during it, and survives a reload on this device.

import { useEffect, useRef, useState } from "react";
import { loadSave, writeSave } from "./saved";
import { useRp, type Msg, type RpSession } from "../state/rpStore";

export type StoryLine =
  | { id: number; at: number; who: "partner"; ru: string; en: string; partner: string; scenario: string | null }
  /** `fixed`: the corrected sentence when there was a real mistake (or the Ukrainian for an English answer). */
  | { id: number; at: number; who: "me"; said: string; fixed: string | null; english: boolean };

type Story = { v: 1; ref: string; from: number; lines: StoryLine[] };

function toLine(m: Msg, s: RpSession): StoryLine | null {
  if (m.who === "ai") {
    if (m.line.kind === "note" || !m.line.ru.trim()) return null;
    return { id: m.id, at: m.at, who: "partner", ru: m.line.ru, en: m.line.en, partner: s.st.partner, scenario: s.st.scenario };
  }
  const t = m.turn;
  if (!t.said.trim()) return null;
  const mistake = t.fixes.some((f) => !f.soft) && t.corrected.trim() && t.corrected !== t.said;
  return { id: m.id, at: m.at, who: "me", said: t.said, fixed: t.english ? t.natural?.ru ?? null : mistake ? t.corrected : null, english: t.english };
}

/** Adds what was said since the last look; your own line is updated when the tutor's correction arrives. */
function absorb(story: Story, s: RpSession): Story {
  let changed = false;
  const lines = [...story.lines];
  const index = new Map(lines.map((l, i) => [l.id, i]));
  for (const m of s.msgs) {
    const i = index.get(m.id);
    if (i == null && m.at < story.from) continue;
    const line = toLine(m, s);
    if (!line) continue;
    if (i == null) {
      index.set(line.id, lines.length);
      lines.push(line);
      changed = true;
    } else if (line.who === "me" && JSON.stringify(lines[i]) !== JSON.stringify(line)) {
      lines[i] = line;
      changed = true;
    }
  }
  return changed ? { ...story, lines } : story;
}

/**
 * Everything you and your conversation partner said during the game `ref`.
 * A new log only starts while the game is `live`, so opening a finished game
 * later never invents one.
 */
export function useGameStory(uid: string | null | undefined, slot: "computer" | "online", ref: string | null, live: boolean): StoryLine[] {
  const { s } = useRp();
  const box = useRef<Story | null>(null);
  const [lines, setLines] = useState<StoryLine[]>([]);
  const key = `story:${slot}`;

  useEffect(() => {
    if (!uid || !ref) {
      box.current = null;
      setLines([]);
      return;
    }
    let story = box.current?.ref === ref ? box.current : null;
    if (!story) {
      const saved = loadSave<Story>(uid, key);
      story = saved?.v === 1 && saved.ref === ref && Array.isArray(saved.lines) ? saved : null;
    }
    if (!story) {
      if (!s || !live) {
        box.current = null;
        setLines([]);
        return;
      }
      // the game opens with whatever the partner said after your last answer (usually their first question)
      const lastMine = s.msgs.map((m) => m.who).lastIndexOf("me");
      const seed = s.msgs.slice(lastMine + 1).map((m) => toLine(m, s)).filter((l): l is StoryLine => !!l);
      story = { v: 1, ref, from: Date.now(), lines: seed };
    }
    const next = s ? absorb(story, s) : story;
    if (next !== box.current) {
      box.current = next;
      writeSave(uid, key, next);
      setLines(next.lines);
    }
  }, [s, uid, key, ref, live]);

  return lines;
}
