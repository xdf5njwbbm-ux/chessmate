// Audio for the academy: neural Ukrainian voices (Azure, via the `speech` edge
// function) with a fallback to the device's own Ukrainian voices; speech
// recognition; and microphone recording as 16 kHz WAV for playback and
// pronunciation scoring.
import { callFunction } from "./api";
import { plain, speakable } from "./ukrainian";
import type { Voice } from "./types";

export type SpeechStatus = { configured: boolean; tts: boolean; assess: boolean; lang?: string };
let status: SpeechStatus = { configured: false, tts: false, assess: false };
/** Neural voices and scoring are only used once the server speaks Ukrainian (older deployments speak Ukrainian). */
export const setSpeechStatus = (s: SpeechStatus) => {
  const uk = s.lang === "uk-UA";
  status = { ...s, tts: s.tts && uk, assess: s.assess && uk };
  return status;
};
export const speechStatus = () => status;

// ---------------------------------------------------------------- playback state
type Listener = (s: { text: string | null; word: number }) => void;
const listeners = new Set<Listener>();
let current: { text: string | null; word: number } = { text: null, word: -1 };
function emit(next: { text: string | null; word: number }) {
  current = next;
  listeners.forEach((l) => l(current));
}
export function onSpeaking(l: Listener) {
  listeners.add(l);
  l(current);
  return () => listeners.delete(l);
}

let audioEl: HTMLAudioElement | null = null;
let wordTimer: ReturnType<typeof setInterval> | null = null;
const blobCache = new Map<string, string>();
/** Bumped by every stop: a clip that finishes loading after it was stopped never plays. */
let token = 0;
/** Ends the clip or utterance in progress, so whoever awaits speak() carries on. */
let settle: (() => void) | null = null;
/** Speed the neural clip in progress was generated at (playbackRate is relative to it). */
let clipBase = 1;

// One audio element for every neural clip. iPhones only let an element play
// on its own once it has played after a tap, so reusing it lets a sequence of
// lines (the conversation replay) keep playing without a tap per line.
let shared: HTMLAudioElement | null = null;
const player = () => (shared ??= new Audio());

export function stopSpeaking() {
  token++;
  if (wordTimer) clearInterval(wordTimer);
  wordTimer = null;
  if (audioEl) {
    audioEl.pause();
    audioEl = null;
  }
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  const done = settle;
  settle = null;
  done?.();
  emit({ text: null, word: -1 });
}

let silence: string | null = null;
/**
 * Call straight from a tap before playing several lines in a row: it unlocks
 * the audio element and the device voice, which iPhones otherwise block for
 * anything that starts after a network request rather than a tap.
 */
export function unlockAudio() {
  try {
    if (!audioEl) {
      silence ??= URL.createObjectURL(new Blob([encodeWav(new Float32Array(800), 8000)], { type: "audio/wav" }));
      const a = player();
      a.src = silence;
      a.play().catch(() => {});
    }
  } catch {
    /* no audio element */
  }
  try {
    if ("speechSynthesis" in window && !window.speechSynthesis.speaking) {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      window.speechSynthesis.speak(u);
    }
  } catch {
    /* no device voice */
  }
}

/**
 * Changes the speed of the neural clip that's playing right now. Returns false
 * when nothing is playing that way (a device voice can't change speed
 * mid-sentence), so the caller can restart the line instead.
 */
export function setLiveSpeed(speed: number): boolean {
  const a = audioEl;
  if (!a || a !== shared || a.paused) return false;
  const r = speed / clipBase;
  a.defaultPlaybackRate = r;
  a.playbackRate = r;
  return true;
}

// ---------------------------------------------------------------- device voices
let voicesReady: Promise<SpeechSynthesisVoice[]> | null = null;
function deviceVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!("speechSynthesis" in window)) return Promise.resolve([]);
  voicesReady ??= new Promise((resolve) => {
    const pick = () => window.speechSynthesis.getVoices().filter((v) => v.lang.toLowerCase().startsWith("uk"));
    const now = pick();
    if (now.length) return resolve(now);
    const done = () => resolve(pick());
    window.speechSynthesis.addEventListener?.("voiceschanged", done, { once: true });
    setTimeout(done, 1500);
  });
  return voicesReady;
}
const MALE = /(ostap|male|чолов)/i;
const RANKING = [/google/i, /online|natural|neural/i, /polina|lesya|lesia|natalia|ukrain/i];
function bestDeviceVoice(list: SpeechSynthesisVoice[], voice: Voice) {
  const wantMale = voice === "male";
  const filtered = list.filter((v) => MALE.test(v.name) === wantMale);
  const pool = filtered.length ? filtered : list;
  return [...pool].sort((a, b) => score(b) - score(a))[0] ?? null;
  function score(v: SpeechSynthesisVoice) {
    return RANKING.reduce((s, re, i) => s + (re.test(v.name) ? 10 - i : 0), 0) + (v.localService ? 0 : 1);
  }
}
export async function hasDeviceVoice() {
  return (await deviceVoices()).length > 0;
}
export async function deviceVoiceNames() {
  return (await deviceVoices()).map((v) => v.name);
}

// ---------------------------------------------------------------- speak
export type SpeakOptions = {
  rate?: number;
  voice?: Voice;
  userRate?: number;
  /** An exact speed (0.5–2) that overrides rate and userRate: the conversation replay. */
  speed?: number;
};

/**
 * Speaks Ukrainian text. `rate` is 1, 0.75 or 0.5 (playback speed); `userRate`
 * is the learner's preferred base speed from Settings. Resolves when the line
 * has finished or was stopped.
 */
export async function speak(text: string, o: SpeakOptions = {}): Promise<void> {
  const clean = plain(text).trim();
  if (!clean) return;
  stopSpeaking();
  const my = token;
  const rate = o.rate ?? 1;
  const voice = o.voice ?? "female";
  const words = clean.split(/\s+/);
  emit({ text: clean, word: 0 });

  if (status.tts) {
    try {
      let rateKey: "0.5" | "0.75" | "1";
      let playback: number;
      if (o.speed != null) {
        // generate at the nearest slower preset, then speed it up to the exact value (pitch is kept)
        const eff = Math.max(0.25, Math.min(2, o.speed));
        rateKey = eff < 0.75 ? "0.5" : eff < 1 ? "0.75" : "1";
        playback = eff / Number(rateKey);
      } else {
        const eff = rate * (o.userRate ?? 1);
        rateKey = eff <= 0.6 ? "0.5" : eff < 0.9 ? "0.75" : "1";
        playback = eff > 1.05 ? Math.min(1.25, eff) : 1;
      }
      const key = `${voice}|${rateKey}|${clean}`;
      let url = blobCache.get(key);
      if (!url) {
        const blob = await callFunction<Blob>("speech", { action: "tts", text: speakable(clean), voice, rate: rateKey });
        url = URL.createObjectURL(blob);
        blobCache.set(key, url);
      }
      if (my !== token) return; // stopped while loading
      await new Promise<void>((resolve, reject) => {
        const a = player();
        audioEl = a;
        clipBase = Number(rateKey);
        settle = resolve;
        a.onended = () => resolve();
        a.onerror = () => reject(new Error("audio"));
        a.src = url;
        // a new source resets the speed to the default one, so set both
        a.defaultPlaybackRate = playback;
        a.playbackRate = playback;
        a.onloadedmetadata = () => {
          // Neural audio has no word timings here: estimate the current word by length.
          const total = a.duration * 1000;
          const lens = words.map((w) => w.length + 1);
          const sum = lens.reduce((x, y) => x + y, 0);
          const t0 = performance.now();
          wordTimer = setInterval(() => {
            const elapsed = (performance.now() - t0) * a.playbackRate;
            let acc = 0;
            let idx = 0;
            for (; idx < lens.length; idx++) {
              acc += (lens[idx] / sum) * total;
              if (elapsed < acc) break;
            }
            emit({ text: clean, word: Math.min(idx, words.length - 1) });
          }, 80);
        };
        a.play().catch(reject);
      });
      if (my === token) stopSpeaking();
      return;
    } catch {
      if (my !== token) return; // stopped: don't start the device voice instead
      if (wordTimer) clearInterval(wordTimer);
      wordTimer = null;
      settle = null;
      /* fall through to the device voice */
    }
  }

  const list = await deviceVoices();
  if (my !== token) return;
  if (!("speechSynthesis" in window)) {
    stopSpeaking();
    throw new Error("This browser can't play speech.");
  }
  await new Promise<void>((resolve) => {
    settle = resolve;
    const u = new SpeechSynthesisUtterance(speakable(clean));
    u.lang = "uk-UA";
    const v = bestDeviceVoice(list, voice);
    if (v) u.voice = v;
    u.rate = o.speed != null ? Math.max(0.1, Math.min(2, o.speed)) : Math.max(0.4, Math.min(1.3, rate * (o.userRate ?? 1)));
    u.onboundary = (e) => {
      if (e.name && e.name !== "word") return;
      const before = clean.slice(0, e.charIndex).trim();
      emit({ text: clean, word: before ? before.split(/\s+/).length : 0 });
    };
    u.onend = () => resolve();
    u.onerror = () => resolve();
    window.speechSynthesis.speak(u);
  });
  if (my === token) stopSpeaking();
}

// ---------------------------------------------------------------- recognition
type RecResult = ArrayLike<{ transcript: string; confidence: number }> & { isFinal: boolean };
type Handler = (() => void) | null;
type Recognition = {
  lang: string; interimResults: boolean; maxAlternatives: number; continuous: boolean;
  onresult: ((e: { results: ArrayLike<RecResult> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: Handler; onstart: Handler; onaudiostart: Handler; onsoundstart: Handler; onspeechstart: Handler; onspeechend: Handler; onnomatch: Handler;
  start: () => void; stop: () => void; abort: () => void;
};
function Recognizer(): (new () => Recognition) | null {
  const w = window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}
export const canRecognize = () => !!Recognizer();

/**
 * Phones and tablets (every iOS browser runs on Safari's engine, plus Android):
 * the microphone can only feed one capture at a time, so a recording made
 * alongside the speech recognizer can starve it of audio.
 */
export function micIsExclusive(): boolean {
  if (typeof navigator === "undefined") return false;
  return /iPhone|iPad|iPod|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/** What the recognizer did during one attempt (events, error, where the words came from). */
export type ListenDiag = {
  ev: string[]; // event@ms since start
  err?: string;
  from: "final" | "interim" | "none"; // where the transcript came from
  finals: number;
  updates: number;
  ms: number;
  ua: string;
};
export type Heard = { transcript: string; alternatives: string[]; diag: ListenDiag };
export type Listening = { stop: () => void; result: Promise<Heard> };

/** Stop by ourselves once the words have stopped changing for this long (Safari often never ends on its own). */
const QUIET_MS = 2000;
/** Hard limit for one attempt. */
const MAX_MS = 15000;
/** After stop(), how long to wait for the recognizer's "end" before using what we have. */
const END_GRACE_MS = 1500;

export function listen(onInterim?: (t: string) => void): Listening {
  const R = Recognizer();
  if (!R) throw new Error("Speech recognition isn't available in this browser. Try Chrome, Edge or Safari.");
  const r = new R();
  r.lang = "uk-UA";
  r.interimResults = true;
  r.maxAlternatives = 3;
  r.continuous = false;

  const t0 = performance.now();
  const diag: ListenDiag = { ev: [], from: "none", finals: 0, updates: 0, ms: 0, ua: navigator.userAgent.slice(0, 200) };
  const mark = (name: string) => {
    if (diag.ev.length < 40) diag.ev.push(`${name}@${Math.round(performance.now() - t0)}`);
  };

  let finalText = "";
  // Last non-empty transcript, final or not. Safari on iPhone often never marks
  // results final, and its final result after stop() can come back blank — the
  // words it already showed are still the best answer we have.
  let latest = "";
  let alts: string[] = [];
  let quiet: ReturnType<typeof setTimeout> | null = null;
  let grace: ReturnType<typeof setTimeout> | null = null;
  let cap: ReturnType<typeof setTimeout> | null = null;
  let stopping = false;
  let settle: (err?: Error) => void = () => {};

  const result = new Promise<Heard>((resolve, reject) => {
    let done = false;
    settle = (err) => {
      if (done) return;
      done = true;
      [quiet, grace, cap].forEach((t) => t && clearTimeout(t));
      diag.ms = Math.round(performance.now() - t0);
      if (err) return reject(err);
      const fin = finalText.replace(/\s+/g, " ").trim();
      diag.from = fin ? "final" : latest ? "interim" : "none";
      resolve({ transcript: fin || latest, alternatives: fin ? alts : [], diag });
    };
  });

  const finish = () => {
    if (stopping) return;
    stopping = true;
    mark("stop");
    try {
      r.stop();
    } catch {
      /* already stopped */
    }
    grace = setTimeout(() => {
      mark("no-end");
      try {
        r.abort();
      } catch {
        /* ignore */
      }
      settle();
    }, END_GRACE_MS);
  };
  cap = setTimeout(finish, MAX_MS);

  r.onstart = () => mark("start");
  r.onaudiostart = () => mark("audio");
  r.onsoundstart = () => mark("sound");
  r.onspeechstart = () => mark("speech");
  r.onspeechend = () => mark("speechend");
  r.onnomatch = () => mark("nomatch");
  r.onresult = (e) => {
    // Rebuild from the full list each time (it holds every result so far).
    let fin = "";
    let interim = "";
    let finals = 0;
    let lastAlts: string[] = [];
    for (let i = 0; i < e.results.length; i++) {
      const res = e.results[i];
      if (res.isFinal) {
        fin += " " + res[0].transcript;
        finals++;
        lastAlts = Array.from({ length: res.length }, (_, k) => res[k].transcript);
      } else interim += " " + res[0].transcript;
    }
    if (!diag.updates) mark("result");
    diag.updates++;
    diag.finals = finals;
    finalText = fin;
    alts = finals === 1 ? lastAlts : [];
    const all = `${fin} ${interim}`.replace(/\s+/g, " ").trim();
    if (all && all !== latest) {
      latest = all;
      onInterim?.(all);
      if (quiet) clearTimeout(quiet);
      quiet = setTimeout(() => {
        mark("quiet");
        finish();
      }, QUIET_MS);
    }
  };
  r.onerror = (e) => {
    mark("error:" + e.error);
    diag.err = e.error;
    if (e.error === "not-allowed" || e.error === "service-not-allowed")
      settle(new Error("The microphone or speech recognition is blocked. Allow the microphone for this site — on iPhone, Siri and Dictation also need to be on."));
    else if (e.error === "no-speech" || e.error === "aborted" || latest || finalText.trim()) settle();
    else settle(new Error("Speech recognition stopped (" + e.error + "). Try again."));
  };
  r.onend = () => {
    mark("end");
    settle();
  };

  try {
    r.start();
  } catch (e) {
    mark("start-failed");
    settle(new Error("Couldn't start listening: " + ((e as Error).message || "unknown error") + ". Try again."));
  }
  return { stop: finish, result };
}

/** True while a voice (neural or device) is playing. */
export const isSpeaking = () => current.text != null || ("speechSynthesis" in window && window.speechSynthesis.speaking);

// ---------------------------------------------------------------- recording (16 kHz WAV)
export type Recording = { blob: Blob; url: string; base64: string; durationMs: number };
export type Recorder = { stop: () => Promise<Recording>; cancel: () => void; level: () => number };

export const canRecord = () => !!navigator.mediaDevices?.getUserMedia && !!(window.AudioContext || (window as unknown as { webkitAudioContext?: unknown }).webkitAudioContext);

export async function startRecording(): Promise<Recorder> {
  if (!canRecord()) throw new Error("Recording isn't supported in this browser.");
  let stream: MediaStream;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, channelCount: 1 } });
  } catch {
    throw new Error("Microphone access was blocked. Allow it in your browser settings to practise speaking.");
  }
  const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new Ctx();
  const src = ctx.createMediaStreamSource(stream);
  const proc = ctx.createScriptProcessor(4096, 1, 1);
  const chunks: Float32Array[] = [];
  let peak = 0;
  proc.onaudioprocess = (e) => {
    const data = e.inputBuffer.getChannelData(0);
    chunks.push(new Float32Array(data));
    let m = 0;
    for (let i = 0; i < data.length; i += 16) m = Math.max(m, Math.abs(data[i]));
    peak = m;
  };
  src.connect(proc);
  proc.connect(ctx.destination);
  const started = performance.now();
  const cleanup = () => {
    proc.disconnect();
    src.disconnect();
    stream.getTracks().forEach((t) => t.stop());
    ctx.close().catch(() => {});
  };
  return {
    level: () => peak,
    cancel: cleanup,
    stop: async () => {
      cleanup();
      const total = chunks.reduce((n, c) => n + c.length, 0);
      const pcm = new Float32Array(total);
      let off = 0;
      for (const c of chunks) {
        pcm.set(c, off);
        off += c.length;
      }
      const wav = encodeWav(downsample(pcm, ctx.sampleRate, 16000), 16000);
      const blob = new Blob([wav], { type: "audio/wav" });
      return { blob, url: URL.createObjectURL(blob), base64: toBase64(new Uint8Array(wav)), durationMs: Math.round(performance.now() - started) };
    },
  };
}

function downsample(input: Float32Array, from: number, to: number): Float32Array {
  if (from === to) return input;
  const ratio = from / to;
  const out = new Float32Array(Math.floor(input.length / ratio));
  for (let i = 0; i < out.length; i++) {
    const start = Math.floor(i * ratio);
    const end = Math.min(input.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    for (let j = start; j < end; j++) sum += input[j];
    out[i] = sum / Math.max(1, end - start);
  }
  return out;
}

function encodeWav(samples: Float32Array, rate: number): ArrayBuffer {
  const buf = new ArrayBuffer(44 + samples.length * 2);
  const v = new DataView(buf);
  const str = (o: number, s: string) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, "RIFF");
  v.setUint32(4, 36 + samples.length * 2, true);
  str(8, "WAVE");
  str(12, "fmt ");
  v.setUint32(16, 16, true);
  v.setUint16(20, 1, true);
  v.setUint16(22, 1, true);
  v.setUint32(24, rate, true);
  v.setUint32(28, rate * 2, true);
  v.setUint16(32, 2, true);
  v.setUint16(34, 16, true);
  str(36, "data");
  v.setUint32(40, samples.length * 2, true);
  for (let i = 0; i < samples.length; i++) {
    const s = Math.max(-1, Math.min(1, samples[i]));
    v.setInt16(44 + i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return buf;
}

function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

export function playUrl(url: string) {
  stopSpeaking();
  const a = new Audio(url);
  audioEl = a;
  return a.play();
}
