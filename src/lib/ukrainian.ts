// Small Ukrainian-language helpers shared by lessons, games and speech.

// Learner-friendly romanization, close to the official Ukrainian system (2010).
const LAT: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ye", ж: "zh", з: "z", и: "y", і: "i", ї: "yi", й: "y",
  к: "k", л: "l", м: "m", н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts", ч: "ch",
  ш: "sh", щ: "shch", ь: "'", ю: "yu", я: "ya", "'": "", "’": "", "ʼ": "",
};

/** Romanization for learners ("Як справи?" → "Yak spravy?"). */
export function translit(text: string): string {
  const s = text.replace(/́/g, "");
  let out = "";
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    const lower = ch.toLowerCase();
    let r = LAT[lower];
    if (r === undefined) {
      out += ch;
      continue;
    }
    if (ch !== lower && r) r = r[0].toUpperCase() + r.slice(1);
    out += r;
  }
  return out;
}

/** Removes stress marks. */
export const plain = (s: string) => s.replace(/́/g, "");

/** Strips punctuation around a word ("«Мат»." → "Мат"). Keeps the apostrophe inside words (п'ять). */
export const bare = (s: string) => s.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

const FILES: Record<string, string> = { a: "а", b: "бе", c: "це", d: "де", e: "е", f: "еф", g: "же", h: "аш" };
const RANKS = ["", "один", "два", "три", "чотири", "п'ять", "шість", "сім", "вісім"];

/** Makes chess notation pronounceable for a Ukrainian voice: "на e4" → "на е-чотири". */
export function speakable(text: string): string {
  return plain(text)
    .replace(/\bO-O-O\b/g, "довга рокіровка")
    .replace(/\bO-O\b/g, "коротка рокіровка")
    .replace(/\b([a-h])([1-8])\b/g, (_, f: string, r: string) => `${FILES[f]}-${RANKS[+r]}`);
}

const VOWEL = "аеєиіїоуюяАЕЄИІЇОУЮЯ";

/** Vowel positions → a simple syllable split for display ("пішак" → "пі·шак"). Approximate by design. */
export function syllables(word: string): string[] {
  const w = word.replace(/́/g, "\u0001"); // keep stress marks attached
  const isV = (c: string) => VOWEL.includes(c);
  const chars = [...w];
  const vowelIdx = chars.map((c, i) => (isV(c) ? i : -1)).filter((i) => i >= 0);
  if (vowelIdx.length <= 1) return [word];
  const cuts: number[] = [];
  for (let k = 0; k < vowelIdx.length - 1; k++) {
    const a = vowelIdx[k];
    const b = vowelIdx[k + 1];
    let consonants = 0;
    for (let i = a + 1; i < b; i++) if (/[^\u0001ь'’ʼ]/.test(chars[i])) consonants++;
    // one consonant goes with the next vowel; in a cluster, й/в/sonorants close the syllable
    let cut = a + 1;
    while (cut < b && /[\u0001]/.test(chars[cut])) cut++;
    if (consonants >= 2) {
      const first = chars[cut];
      if (/[йвлмнрЙВЛМНР]/.test(first)) cut++;
      while (cut < b && /[ь'’ʼ\u0001]/.test(chars[cut])) cut++;
    }
    cuts.push(cut);
  }
  const parts: string[] = [];
  let start = 0;
  for (const c of cuts) {
    parts.push(chars.slice(start, c).join(""));
    start = c;
  }
  parts.push(chars.slice(start).join(""));
  return parts.map((p) => p.replace(/\u0001/g, "́"));
}

/** Pronunciation tips for a single word, from spelling rules (not from audio analysis). */
export function pronunciationTips(stressed: string): string[] {
  const w = stressed.toLowerCase();
  const p = plain(w);
  const tips: string[] = [];
  const stressIdx = w.indexOf("́") - 1;
  if (stressIdx >= 0) tips.push(`Stress falls on «${w[stressIdx]}» — say that syllable a little longer and louder.`);
  if (stressIdx >= 0 && [...w].some((c, i) => c === "о" && i !== stressIdx)) tips.push("Ukrainian «о» stays a clear «о» even when unstressed — don't turn it into «а».");
  if (stressIdx >= 0 && [...w].some((c, i) => (c === "е" || c === "и") && i !== stressIdx)) tips.push("Unstressed «е» and «и» drift toward each other — keep them short and relaxed.");
  if (p.includes("и")) tips.push("«и» is a short, relaxed sound like the i in \"sit\" — not \"ee\".");
  if (p.includes("і")) tips.push("«і» is a clear \"ee\" and softens the consonant before it.");
  if (p.includes("ї")) tips.push("«ї» is always \"yee\".");
  if (p.includes("є")) tips.push("«є» is \"ye\" as in \"yes\".");
  if (p.includes("г")) tips.push("«г» is a soft, voiced \"h\" from the throat — not a \"g\".");
  if (p.includes("ґ")) tips.push("«ґ» is a hard \"g\" as in \"go\".");
  if (p.includes("щ")) tips.push("«щ» is «ш» + «ч» together — like \"fresh cheese\" said fast.");
  if (p.includes("ч")) tips.push("«ч» is a firm \"ch\" as in \"church\".");
  if (p.includes("ж") || p.includes("ш")) tips.push("«ж» and «ш» are hard, with the tongue pulled back.");
  if (p.includes("ц")) tips.push("«ц» is \"ts\".");
  if (p.includes("ь")) tips.push("«ь» softens the consonant before it: raise the middle of your tongue.");
  if (/['’ʼ]/.test(p)) tips.push("The apostrophe keeps the consonant hard and adds a \"y\" before the vowel: п'ять → [пйать].");
  if (p.includes("р")) tips.push("«р» is a tapped or rolled r, made with the tip of the tongue.");
  if (/в($|[бвгґджзклмнпрстфхцчшщ])/.test(p)) tips.push("«в» before a consonant or at the end of a word sounds like a short \"w\": вовк → [воўк].");
  if (/[бгґдзж]$/.test(p)) tips.push("Ukrainian keeps final consonants voiced: хліб ends in a real «б», not «п».");
  if (/ться$|шся$/.test(p)) tips.push("«-ться» sounds like a long soft «ц»: [ц':а].");
  return tips;
}

/** Normalizes text for comparing what someone said with what they should have said. */
export function normalizeRu(s: string): string {
  return plain(s)
    .toLowerCase()
    .replace(/['’ʼ`]/g, "")
    .replace(/ґ/g, "г")
    .replace(/ё/g, "е")
    .replace(/[^\p{L}\p{N}\s-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Word-level comparison of a spoken attempt with the target sentence. */
export function compareWords(target: string, heard: string): { word: string; ok: boolean }[] {
  const t = normalizeRu(target).split(" ").filter(Boolean);
  const h = normalizeRu(heard).split(" ").filter(Boolean);
  const pool = [...h];
  return normalizeRu(target)
    .split(" ")
    .filter(Boolean)
    .map((w, i) => {
      const idx = pool.findIndex((x) => x === w || similarity(x, w) >= 0.8);
      if (idx >= 0) pool.splice(idx, 1);
      return { word: t[i], ok: idx >= 0 };
    });
}

/** Normalized Levenshtein similarity in [0, 1]. */
export function similarity(a: string, b: string): number {
  if (a === b) return 1;
  const m = a.length;
  const n = b.length;
  if (!m || !n) return 0;
  const d = Array.from({ length: m + 1 }, (_, i) => [i, ...new Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return 1 - d[m][n] / Math.max(m, n);
}
