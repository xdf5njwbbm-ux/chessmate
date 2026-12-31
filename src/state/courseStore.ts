// The guided course's progress: one shared copy for every screen, saved on this device straight
// away and to your account a moment later, so reviews still come back weeks from now or on
// another phone. If the account copy can't be reached, the device copy carries on alone.

import { useSyncExternalStore } from "react";
import { supabase } from "../lib/supabase";
import { pref, setPref } from "../lib/format";
import type { Course } from "../lib/course/engine";
import { useSession } from "./session";

const KEY = "course";
const local = (uid: string) => `course:${uid}`;
const empty = (): Course => ({ v: 1, items: {}, units: {}, days: {}, reviews: 0, said: 0, recent: [], run: null, t: 0 });
const valid = (x: unknown): x is Course => !!x && typeof x === "object" && (x as Course).v === 1 && !!(x as Course).items;

type Snap = { uid: string | null; c: Course; synced: boolean };
let snap: Snap = { uid: null, c: empty(), synced: false };
const subs = new Set<() => void>();
const set = (p: Partial<Snap>) => {
  snap = { ...snap, ...p };
  subs.forEach((f) => f());
};

let timer: ReturnType<typeof setTimeout> | null = null;
/** Something here isn't in the account copy yet. */
let dirty = false;
let pushing = false;
async function push() {
  if (timer) clearTimeout(timer);
  timer = null;
  const { uid, c, synced } = snap;
  // never overwrite the account copy before we've seen it
  if (!uid || !synced || !dirty || pushing) return;
  pushing = true;
  const { error } = await supabase.from("learning_state").upsert({ user_id: uid, key: KEY, data: c, updated_at: new Date().toISOString() });
  pushing = false;
  if (error || snap.uid !== uid) return;
  if (snap.c === c) dirty = false;
  else later(); // answered something while saving
}
const later = () => {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => push().catch(() => { pushing = false; }), 1500);
};

/** Fetches the account copy and joins it with this device's. */
async function pull(uid: string) {
  const { data, error } = await supabase.from("learning_state").select("data").eq("user_id", uid).eq("key", KEY).maybeSingle();
  if (error || snap.uid !== uid) return;
  const theirs = data?.data;
  if (valid(theirs)) {
    const { merge } = await import("../lib/course/engine");
    if (snap.uid !== uid) return;
    const before = snap.c;
    // a session open here stays as it is, whatever the other device was doing
    const c = { ...merge(theirs, before), ...(before.run ? { run: before.run } : {}) };
    if (JSON.stringify(c) !== JSON.stringify(before)) {
      setPref(local(uid), c);
      set({ c });
    }
    dirty = JSON.stringify(c) !== JSON.stringify(theirs);
  } else dirty = snap.c.t > 0;
  set({ synced: true });
  if (dirty) later();
}

export function ensureCourse(uid: string | null) {
  if (!uid || snap.uid === uid) return;
  const saved = pref<unknown>(local(uid), null);
  dirty = false;
  snap = { uid, c: valid(saved) ? { ...empty(), ...saved } : empty(), synced: false };
  queueMicrotask(() => subs.forEach((f) => f()));
  pull(uid).catch(() => {});
}

export const courseGet = () => snap.c;
export function courseUpdate(f: (c: Course) => Course) {
  const c = f(snap.c);
  if (c === snap.c) return;
  if (snap.uid) setPref(local(snap.uid), c);
  set({ c });
  dirty = true;
  later();
}

if (typeof document !== "undefined")
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") push().catch(() => {});
    else if (snap.uid) pull(snap.uid).catch(() => {});
  });

const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
/** The course for the signed-in account, live. */
export function useCourse(): Course {
  const { uid } = useSession();
  ensureCourse(uid); // loads this device's copy at once, so a reload mid-session lands right back in it
  const s = useSyncExternalStore(subscribe, () => snap, () => snap);
  return s.uid === uid ? s.c : EMPTY;
}
const EMPTY = empty();
