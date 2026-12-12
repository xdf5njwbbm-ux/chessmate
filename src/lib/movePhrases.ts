// Turns every chess move into a short, level-appropriate Ukrainian lesson.
// Pure functions: no React, no I/O. Tested in movePhrases.test.ts.
import { Chess, type Move, type Square } from "chess.js";

export type Level = "A1" | "A2" | "B1" | "B2";
export type Forms = "m" | "f";
export type Speaker = "me" | "ai" | "opponent";
export type Word = { ru: string; en: string };
export type Phrase = { ru: string; en: string; words: Word[] };
export type VocabItem = { ru: string; stressed: string; en: string };
export type Reaction = "best" | "good" | "inaccuracy" | "mistake" | "blunder";

export type MoveCard = {
  key: string;
  speaker: Speaker;
  level: Level;
  phrase: Phrase;
  reaction?: Phrase;   // AI's comment on the learner's previous move
  plan?: Phrase;       // AI's stated plan ("Я буду захищати центр.")
  question?: Phrase;   // a question about the opponent's move (A2+)
  prompt?: Phrase;     // "Твій хід!"
  vocab: VocabItem[];
  grammar?: { title: string; body: string };
  exercise?: { before: string; after: string; answer: string; options: string[]; en: string };
};

// ---------------------------------------------------------------- pieces
type PieceForms = {
  nom: string; acc: string; gen: string; ins: string; dat: string;
  g: "m" | "f"; en: string; stressed: string;
};
// In chess Ukrainian the masculine pieces are animate: беру пішака, коня, слона, ферзя.
const PIECES: Record<string, PieceForms> = {
  p: { nom: "пішак", acc: "пішака", gen: "пішака", ins: "пішаком", dat: "пішакові", g: "m", en: "pawn", stressed: "піша́к" },
  n: { nom: "кінь", acc: "коня", gen: "коня", ins: "конем", dat: "коневі", g: "m", en: "knight", stressed: "кінь" },
  b: { nom: "слон", acc: "слона", gen: "слона", ins: "слоном", dat: "слонові", g: "m", en: "bishop", stressed: "слон" },
  r: { nom: "тура", acc: "туру", gen: "тури", ins: "турою", dat: "турі", g: "f", en: "rook", stressed: "ту́ра" },
  q: { nom: "ферзь", acc: "ферзя", gen: "ферзя", ins: "ферзем", dat: "ферзеві", g: "m", en: "queen", stressed: "ферзь" },
  k: { nom: "король", acc: "короля", gen: "короля", ins: "королем", dat: "королеві", g: "m", en: "king", stressed: "коро́ль" },
};
const VALUE: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

// possessives that agree with the piece (accusative is animate for masculine pieces)
const MY_ACC = (p: PieceForms) => (p.g === "m" ? "мого" : "мою");
const YOUR_ACC = (p: PieceForms) => (p.g === "m" ? "твого" : "твою");
const HE_SHE = (p: PieceForms) => (p.g === "m" ? "він" : "вона");
const HIM_HER = (p: PieceForms) => (p.g === "m" ? "його" : "її");
const WAS = (p: PieceForms) => (p.g === "m" ? "був" : "була");

const VOCAB: Record<string, VocabItem> = {
  ходити: { ru: "ходити", stressed: "ходи́ти", en: "to move (a piece)" },
  рухати: { ru: "рухати", stressed: "ру́хати", en: "to move, to push" },
  вперед: { ru: "вперед", stressed: "впере́д", en: "forward" },
  брати: { ru: "брати", stressed: "бра́ти", en: "to take, to capture" },
  взяти: { ru: "взяти", stressed: "взя́ти", en: "to take (perfective)" },
  шах: { ru: "шах", stressed: "шах", en: "check" },
  мат: { ru: "мат", stressed: "мат", en: "checkmate" },
  рокіровка: { ru: "рокіровка", stressed: "рокіро́вка", en: "castling" },
  коротка: { ru: "коротка рокіровка", stressed: "коро́тка рокіро́вка", en: "kingside castling" },
  довга: { ru: "довга рокіровка", stressed: "до́вга рокіро́вка", en: "queenside castling" },
  центр: { ru: "центр", stressed: "центр", en: "center" },
  контролювати: { ru: "контролювати", stressed: "контролюва́ти", en: "to control" },
  захищати: { ru: "захищати", stressed: "захища́ти", en: "to protect, to defend" },
  захистити: { ru: "захистити", stressed: "захисти́ти", en: "to protect (perfective)" },
  напасти: { ru: "напасти", stressed: "напа́сти", en: "to attack" },
  нападати: { ru: "нападати", stressed: "напада́ти", en: "to attack" },
  виводити: { ru: "виводити", stressed: "виво́дити", en: "to bring out, to develop" },
  розвивати: { ru: "розвивати", stressed: "розвива́ти", en: "to develop" },
  перетворюватися: { ru: "перетворюватися", stressed: "перетво́рюватися", en: "to turn into" },
  ставати: { ru: "ставати", stressed: "става́ти", en: "to become" },
  прохід: { ru: "на проході", stressed: "на прохо́ді", en: "en passant" },
  відступати: { ru: "відступати", stressed: "відступа́ти", en: "to retreat" },
  загроза: { ru: "загроза", stressed: "загро́за", en: "threat" },
  безпека: { ru: "безпека", stressed: "безпе́ка", en: "safety" },
  перевага: { ru: "перевага", stressed: "перева́га", en: "advantage" },
  суперник: { ru: "суперник", stressed: "супе́рник", en: "opponent" },
  хід: { ru: "хід", stressed: "хід", en: "move, turn" },
  помилка: { ru: "помилка", stressed: "поми́лка", en: "mistake" },
  пат: { ru: "пат", stressed: "пат", en: "stalemate" },
  нічия: { ru: "нічия", stressed: "нічия́", en: "draw" },
  поле: { ru: "поле", stressed: "по́ле", en: "square" },
  розмін: { ru: "розмін", stressed: "ро́змін", en: "exchange (of pieces)" },
};

// ---------------------------------------------------------------- phrase builder
type Tok = [string, string]; // [ukrainian, gloss]
function phrase(en: string, ...toks: (Tok | null | false | undefined)[]): Phrase {
  const words = toks.filter(Boolean) as Tok[];
  let ru = "";
  let capNext = true;
  const out: Word[] = [];
  for (const [w, e] of words) {
    const word = capNext && /\p{L}/u.test(w) ? w.charAt(0).toUpperCase() + w.slice(1) : w;
    if (!ru) ru = word;
    else if (/^[\s,.!?:;…]/.test(word)) ru += word;
    else ru += " " + word;
    if (/\p{L}|\p{N}/u.test(word)) {
      out.push({ ru: word, en: e });
      capNext = false;
    }
    if (/[.!?]$/.test(word)) capNext = true;
  }
  return { ru, en, words: out };
}
const P = (s: string): Tok => [s, ""]; // punctuation
const g = (forms: Forms, m: string, f: string) => (forms === "f" ? f : m);

// ---------------------------------------------------------------- analysis
export type MoveFacts = {
  move: Move;
  piece: PieceForms;
  captured?: PieceForms;
  promoted?: PieceForms;
  check: boolean;
  mate: boolean;
  stalemate: boolean;
  draw: boolean;
  castle?: "short" | "long";
  enPassant: boolean;
  wasInCheck: boolean;
  development: boolean;
  centerPawn: boolean;
  retreat: boolean;
  materialAfter: number; // from the mover's point of view
  materialBefore: number;
  captureWasFree: boolean; // captured piece could not be recaptured
  threat?: { square: Square; piece: PieceForms };
  pawnControls: string[];
  opensLines: boolean;
  canCastle: boolean; // the mover still has castling rights
};

function material(fen: string, color: "w" | "b"): number {
  let d = 0;
  for (const ch of fen.split(" ")[0]) {
    const v = VALUE[ch.toLowerCase()];
    if (v === undefined) continue;
    d += (ch === ch.toUpperCase()) === (color === "w") ? v : -v;
  }
  return d;
}

export function analyzeMove(move: Move, ply: number): MoveFacts {
  const before = new Chess(move.before);
  const after = new Chess(move.after);
  const me = move.color;
  const them = me === "w" ? "b" : "w";
  const piece = PIECES[move.piece];
  const fromRank = +move.from[1];
  const toRank = +move.to[1];
  const homeRank = me === "w" ? 1 : 8;

  let threat: MoveFacts["threat"];
  if (!after.isCheckmate()) {
    let best = -1;
    for (const row of after.board()) {
      for (const sq of row) {
        if (!sq || sq.color !== them || sq.type === "k") continue;
        if (!after.attackers(sq.square, me).includes(move.to as Square)) continue;
        const defended = after.attackers(sq.square, them).length > 0;
        const worth = VALUE[sq.type];
        if ((!defended || worth > VALUE[move.piece]) && worth > best) {
          best = worth;
          threat = { square: sq.square, piece: PIECES[sq.type] };
        }
      }
    }
  }

  const pawnControls: string[] = [];
  if (move.piece === "p") {
    const dir = me === "w" ? 1 : -1;
    const r = toRank + dir;
    for (const df of [-1, 1]) {
      const f = String.fromCharCode(move.to.charCodeAt(0) + df);
      if (f >= "a" && f <= "h" && r >= 1 && r <= 8) pawnControls.push(f + r);
    }
  }

  return {
    move,
    piece,
    captured: move.captured ? PIECES[move.captured] : undefined,
    promoted: move.promotion ? PIECES[move.promotion] : undefined,
    check: after.inCheck(),
    mate: after.isCheckmate(),
    stalemate: after.isStalemate(),
    draw: after.isDraw() && !after.isStalemate(),
    castle: move.isKingsideCastle() ? "short" : move.isQueensideCastle() ? "long" : undefined,
    enPassant: move.isEnPassant(),
    wasInCheck: before.inCheck(),
    development: (move.piece === "n" || move.piece === "b") && fromRank === homeRank && ply < 24 && !move.captured,
    centerPawn: move.piece === "p" && ["d4", "e4", "d5", "e5"].includes(move.to) && !move.captured,
    retreat: !move.captured && move.piece !== "p" && move.piece !== "k" && (me === "w" ? toRank < fromRank : toRank > fromRank),
    materialAfter: material(move.after, me),
    materialBefore: material(move.before, me),
    captureWasFree: !!move.captured && after.attackers(move.to as Square, them).length === 0,
    threat,
    pawnControls,
    opensLines: move.piece === "p" && ["d2", "e2", "d7", "e7"].includes(move.from),
    canCastle: /[KQ]/.test(move.before.split(" ")[2]) && me === "w" || /[kq]/.test(move.before.split(" ")[2]) && me === "b",
  };
}

// ---------------------------------------------------------------- sentences
// Subject + verb for the three speakers. "me" and "ai" speak in the first
// person; a human opponent is described in the third person (суперник).
type Ctx = { f: MoveFacts; level: Level; forms: Forms; speaker: Speaker; ply: number };

function subj(c: Ctx): Tok {
  return c.speaker === "opponent" ? ["суперник", "my_opponent"] : ["я", "I"];
}
function present(c: Ctx, first: [string, string], third: [string, string]): Tok {
  return c.speaker === "opponent" ? third : first;
}
/** Past tense: the learner uses their chosen forms; the AI is masculine; суперник is masculine. */
function past(c: Ctx, m: string, f: string, en: string): Tok {
  return [c.speaker === "me" ? g(c.forms, m, f) : m, en];
}
const who = (c: Ctx, en1: string, en3: string) => (c.speaker === "opponent" ? en3 : en1);
const sq = (s: string): Tok => [s, s];

function variant<T>(c: Ctx, list: T[]): T {
  return list[c.ply % list.length];
}

function describe(c: Ctx): { key: string; phrase: Phrase; vocab: string[] } {
  const { f, level } = c;
  const p = f.piece;
  const to = f.move.to;

  // ---- game-ending moves
  if (f.mate) {
    const byLevel: Record<Level, Phrase> = {
      A1: phrase("Checkmate!", ["шах", "check"], ["і", "and"], ["мат", "mate"], P("!")),
      A2: phrase(who(c, "It's checkmate. I won!", "It's checkmate. My opponent won."),
        ["це", "this_is"], ["мат", "checkmate"], P("."),
        subj(c), past(c, "виграв", "виграла", "won"), P("!")),
      B1: phrase("It's checkmate — the king has no moves left.",
        ["це", "this_is"], ["мат", "checkmate"], P(" —"), ["у", "by"], ["короля", "the_king"], ["більше", "anymore"], ["немає", "there_are_no"], ["ходів", "moves"], P(".")),
      B2: phrase("Checkmate. The game is over: the king can't escape the threat.",
        ["мат", "checkmate"], P("."), ["партія", "the_game"], ["закінчилася", "is_over"], P(":"), ["король", "the_king"], ["не", "not"], ["може", "can"], ["уникнути", "escape"], ["загрози", "the_threat"], P(".")),
    };
    return { key: "mate", phrase: byLevel[level], vocab: ["мат", "шах"] };
  }
  if (f.stalemate) {
    return {
      key: "stalemate",
      phrase: level === "A1"
        ? phrase("Stalemate! It's a draw.", ["пат", "stalemate"], P("!"), ["нічия", "draw"], P("."))
        : phrase("It's stalemate: the king isn't in check, but it has no moves. It's a draw.",
          ["це", "this_is"], ["пат", "stalemate"], P(":"), ["король", "the_king"], ["не", "not"], ["під", "under"], ["шахом", "check"], P(","), ["але", "but"], ["в", "by"], ["нього", "him"], ["немає", "there_are_no"], ["ходів", "moves"], P("."), ["нічия", "draw"], P(".")),
      vocab: ["пат", "нічия"],
    };
  }

  // ---- castling
  if (f.castle) {
    const short = f.castle === "short";
    const kind: Tok = short ? ["коротку", "short"] : ["довгу", "long"];
    const kindEn = short ? "kingside" : "queenside";
    const byLevel: Record<Level, Phrase> = {
      A1: phrase(who(c, "I'm castling.", "My opponent is castling."), subj(c), present(c, ["роблю", "make"], ["робить", "makes"]), ["рокіровку", "castling"], P(".")),
      A2: phrase(who(c, `I castled ${kindEn}.`, `My opponent castled ${kindEn}.`), subj(c), past(c, "зробив", "зробила", "made"), kind, ["рокіровку", "castling"], P(".")),
      B1: phrase(who(c, "I castled to hide my king.", "My opponent castled to hide his king."),
        subj(c), past(c, "зробив", "зробила", "made"), ["рокіровку", "castling"], P(","), ["щоб", "in_order_to"], ["сховати", "hide"], ["короля", "the_king"], P(".")),
      B2: phrase(`${short ? "Kingside" : "Queenside"} castling lets ${who(c, "me", "my opponent")} tuck the king away and bring the rook into play.`,
        [short ? "коротка" : "довга", short ? "short" : "long"], ["рокіровка", "castling"], ["дозволяє", "allows"], c.speaker === "opponent" ? ["суперникові", "the_opponent"] : ["мені", "me"],
        ["відвести", "to_lead_away"], ["короля", "the_king"], ["в", "to"], ["безпечне", "a_safe"], ["місце", "place"], ["і", "and"], ["ввести", "to_bring_in"], ["туру", "the_rook"], ["в", "into"], ["гру", "the_game"], P(".")),
    };
    return { key: "castle", phrase: byLevel[level], vocab: ["рокіровка", short ? "коротка" : "довга", "безпека"] };
  }

  // ---- promotion
  if (f.promoted) {
    const np = f.promoted;
    const byLevel: Record<Level, Phrase> = {
      A1: phrase(`The pawn becomes a ${np.en}!`, ["пішак", "the_pawn"], ["стає", "becomes"], [np.ins, `a_${np.en}`], P("!")),
      A2: phrase(`The pawn reached the end of the board and became a ${np.en}.`,
        ["пішак", "the_pawn"], ["дійшов", "reached"], ["до", "to"], ["кінця", "the_end"], ["дошки", "of_the_board"], ["і", "and"], ["став", "became"], [np.ins, `a_${np.en}`], P(".")),
      B1: phrase(who(c, `I'm promoting my pawn to a ${np.en}.`, `My opponent is promoting a pawn to a ${np.en}.`),
        subj(c), present(c, ["перетворюю", "turn"], ["перетворює", "turns"]), ["пішака", "the_pawn"], ["на", "into"], [np.acc, `a_${np.en}`], P(".")),
      B2: phrase(`The pawn turns into a ${np.en}, completely changing the balance of power on the board.`,
        ["пішак", "the_pawn"], ["перетворюється", "turns"], ["на", "into"], [np.acc, `a_${np.en}`], P(","), ["повністю", "completely"], ["змінюючи", "changing"], ["співвідношення", "the_balance"], ["сил", "of_power"], ["на", "on"], ["дошці", "the_board"], P(".")),
    };
    return { key: "promotion", phrase: byLevel[level], vocab: ["перетворюватися", "ставати"] };
  }

  // ---- defending the king after a check
  if (f.wasInCheck) {
    const byLevel: Record<Level, Phrase> = {
      A1: phrase(who(c, "I'm protecting the king.", "My opponent is protecting the king."), subj(c), present(c, ["захищаю", "protect"], ["захищає", "protects"]), ["короля", "the_king"], P(".")),
      A2: phrase(who(c, "I want to protect my king.", "My opponent wants to protect his king."),
        subj(c), present(c, ["хочу", "want"], ["хоче", "wants"]), ["захистити", "to_protect"], ["свого", "own"], ["короля", "king"], P(".")),
      B1: phrase(who(c, "I decided to protect the king because it's under threat.", "My opponent decided to protect the king because it's under threat."),
        subj(c), past(c, "вирішив", "вирішила", "decided"), ["захистити", "to_protect"], ["короля", "the_king"], P(","), ["тому", "because"], ["що", "(that)"], ["він", "he"], ["під", "under"], ["загрозою", "threat"], P(".")),
      B2: phrase(who(c, "I preferred to strengthen the king's position, since my opponent started creating immediate threats.", "My opponent preferred to strengthen his king's position in the face of immediate threats."),
        ...(c.speaker === "opponent"
          ? [subj(c), past(c, "волів", "воліла", "preferred"), ["зміцнити", "to_strengthen"], ["позицію", "the_position"], ["короля", "of_the_king"], P(","), ["зіткнувшись", "having_faced"], ["із", "with"], ["безпосередніми", "immediate"], ["загрозами", "threats"], P(".")] as Tok[]
          : [subj(c), past(c, "волів", "воліла", "preferred"), ["зміцнити", "to_strengthen"], ["позицію", "the_position"], ["короля", "of_the_king"], P(","), ["оскільки", "since"], ["суперник", "the_opponent"], ["почав", "began"], ["створювати", "creating"], ["безпосередні", "immediate"], ["загрози", "threats"], P(".")] as Tok[])),
    };
    return { key: "defend-king", phrase: byLevel[level], vocab: ["захищати", "захистити", "загроза"] };
  }

  // ---- en passant
  if (f.enPassant) {
    return {
      key: "en-passant",
      phrase: phrase(who(c, "I'm taking the pawn en passant.", "My opponent takes the pawn en passant."),
        subj(c), present(c, ["беру", "take"], ["бере", "takes"]), ["пішака", "the_pawn"], ["на", "in"], ["проході", "passing"], P(".")),
      vocab: ["брати", "прохід"],
    };
  }

  // ---- captures
  if (f.captured) {
    const cap = f.captured;
    const owner = c.speaker === "opponent" ? MY_ACC(cap) : YOUR_ACC(cap);
    const ownerEn = c.speaker === "opponent" ? "my" : "your";
    const ahead = f.materialAfter > 0;
    const evened = f.materialAfter === 0 && f.materialBefore < 0;
    const byLevel: Record<Level, Phrase> = {
      A1: phrase(who(c, `I'm taking ${ownerEn} ${cap.en}!`, `My opponent takes my ${cap.en}!`),
        subj(c), present(c, ["беру", "take"], ["бере", "takes"]), [owner, ownerEn], [cap.acc, cap.en], P("!")),
      A2: phrase(who(c, `I took ${ownerEn} ${cap.en} on ${to}.`, `My opponent took my ${cap.en} on ${to}.`),
        subj(c), past(c, "взяв", "взяла", "took"), [owner, ownerEn], [cap.acc, cap.en], ["на", "on"], sq(to), P(".")),
      B1: f.captureWasFree
        ? phrase(who(c, `I took the ${cap.en} because it was undefended.`, `My opponent took the ${cap.en} because it was undefended.`),
          subj(c), past(c, "взяв", "взяла", "took"), [cap.acc, `the_${cap.en}`], P(","), ["тому", "because"], ["що", "(that)"], [HE_SHE(cap), "it"], [WAS(cap), "was"], ["без", "without"], ["захисту", "protection"], P("."))
        : phrase(who(c, `I took the ${cap.en}. Let's see if there'll be an exchange.`, `My opponent took the ${cap.en}. Let's see if there'll be an exchange.`),
          subj(c), past(c, "взяв", "взяла", "took"), [cap.acc, `the_${cap.en}`], P("."), ["подивимося", "let's_see"], P(","), ["чи", "(whether)"], ["буде", "there_will_be"], ["розмін", "an_exchange"], P(".")),
      B2: ahead
        ? phrase(who(c, `I'm taking the ${cap.en}: now the material advantage is on my side.`, `My opponent takes the ${cap.en}: now the material advantage is on his side.`),
          subj(c), present(c, ["забираю", "take"], ["забирає", "takes"]), [cap.acc, `the_${cap.en}`], P(":"), ["тепер", "now"], ["матеріальна", "the_material"], ["перевага", "advantage"], ["на", "is_on"],
          c.speaker === "opponent" ? ["його", "his"] : ["моєму", "my"], ["боці", "side"], P("."))
        : evened
          ? phrase(who(c, `By taking the ${cap.en}, I restore the material balance.`, `By taking the ${cap.en}, my opponent restores the material balance.`),
            ["взявши", "having_taken"], [cap.acc, `the_${cap.en}`], P(","), subj(c), present(c, ["відновлюю", "restore"], ["відновлює", "restores"]), ["матеріальну", "the_material"], ["рівновагу", "balance"], P("."))
          : phrase(who(c, `I'm taking the ${cap.en} on ${to}, and the character of the position changes.`, `My opponent takes the ${cap.en} on ${to}, and the character of the position changes.`),
            subj(c), present(c, ["забираю", "take"], ["забирає", "takes"]), [cap.acc, `the_${cap.en}`], ["на", "on"], sq(to), P(","), ["і", "and"], ["характер", "the_character"], ["позиції", "of_the_position"], ["змінюється", "changes"], P(".")),
    };
    const vocab = level === "A1" ? ["брати"] : ["взяти", "брати"];
    if (level === "B1" && !f.captureWasFree) vocab.push("розмін");
    if (level === "B2") vocab.push("перевага");
    return { key: "capture", phrase: byLevel[level], vocab };
  }

  // ---- check (non-capturing)
  if (f.check) {
    const byLevel: Record<Level, Phrase> = {
      A1: phrase("Check! Check to the king!", ["шах", "check"], P("!"), ["шах", "check"], ["королю", "to_the_king"], P("!")),
      A2: phrase(who(c, "I'm giving check!", "My opponent gives check!"), subj(c), present(c, ["оголошую", "announce"], ["оголошує", "announces"]), ["шах", "check"], P("!")),
      B1: phrase(who(c, "I'm giving check to force the king to retreat.", "My opponent gives check to force my king to retreat."),
        subj(c), present(c, ["оголошую", "announce"], ["оголошує", "announces"]), ["шах", "check"], P(","), ["щоб", "in_order_to"], ["змусити", "force"], ["короля", "the_king"], ["відступити", "to_retreat"], P(".")),
      B2: phrase(who(c, "Check! My opponent's king will have to look for shelter.", "Check! My king will have to look for shelter."),
        ["шах", "check"], P("!"), c.speaker === "opponent" ? ["моєму", "my"] : ["королю", "the_king"], c.speaker === "opponent" ? ["королю", "king"] : ["суперника", "of_the_opponent"],
        ["доведеться", "will_have_to"], ["шукати", "look_for"], ["укриття", "shelter"], P(".")),
    };
    return { key: "check", phrase: byLevel[level], vocab: ["шах"] };
  }

  // ---- threats
  if (f.threat && level !== "A1") {
    const t = f.threat.piece;
    const targetOwner = c.speaker === "opponent" ? MY_ACC(t) : YOUR_ACC(t);
    const ownerEn = c.speaker === "opponent" ? "my" : "your";
    const byLevel: Record<Exclude<Level, "A1">, Phrase> = {
      A2: phrase(who(c, `I'm attacking ${ownerEn} ${t.en}.`, `My opponent is attacking my ${t.en}.`),
        subj(c), present(c, ["нападаю", "attack"], ["нападає", "attacks"]), ["на", "—"], [targetOwner, ownerEn], [t.acc, t.en], P(".")),
      B1: phrase(who(c, `I attacked the ${t.en}, and now my opponent has to defend it.`, `My opponent attacked my ${t.en}, and now I have to defend it.`),
        subj(c), past(c, "напав", "напала", "attacked"), ["на", "—"], [t.acc, `the_${t.en}`], P(","), ["і", "and"],
        ...(c.speaker === "opponent"
          ? [["мені", "to_me"], ["треба", "it's_necessary"], [HIM_HER(t), "it"], ["захистити", "to_protect"]] as Tok[]
          : [["суперник", "the_opponent"], ["мусить", "must"], [HIM_HER(t), "it"], ["захистити", "protect"]] as Tok[]), P(".")),
      B2: phrase(who(c, `By attacking the ${t.en}, I force my opponent to spend time on defence.`, `By attacking my ${t.en}, my opponent forces me to spend time on defence.`),
        ["атакуючи", "attacking"], [t.acc, `the_${t.en}`], P(","), subj(c), present(c, ["змушую", "force"], ["змушує", "forces"]),
        c.speaker === "opponent" ? ["мене", "me"] : ["суперника", "the_opponent"], ["витрачати", "to_spend"], ["час", "time"], ["на", "on"], ["захист", "defence"], P(".")),
    };
    return { key: "threat", phrase: byLevel[level as Exclude<Level, "A1">], vocab: [level === "A2" ? "нападати" : "напасти", "загроза"] };
  }

  // ---- center pawns
  if (f.centerPawn) {
    const ctrl = f.pawnControls;
    const byLevel: Record<Level, Phrase> = {
      A1: phrase(who(c, "I'm moving the pawn forward.", "My opponent moves a pawn forward."),
        subj(c), present(c, ["рухаю", "move"], ["рухає", "moves"]), ["пішака", "the_pawn"], ["вперед", "forward"], P(".")),
      A2: phrase(who(c, "I want to control the center.", "My opponent wants to control the center."),
        subj(c), present(c, ["хочу", "want"], ["хоче", "wants"]), ["контролювати", "to_control"], ["центр", "the_center"], P(".")),
      B1: phrase(who(c, "I put a pawn in the center because the center is the most important part of the board.", "My opponent put a pawn in the center: the center is the most important part of the board."),
        subj(c), past(c, "поставив", "поставила", "put"), ["пішака", "a_pawn"], ["в", "in"], ["центр", "the_center"], P(","), ["тому", "because"], ["що", "(that)"],
        ["центр", "the_center"], P(" —"), ["найважливіша", "the_most_important"], ["частина", "part"], ["дошки", "of_the_board"], P(".")),
      B2: f.opensLines && ctrl.length === 2
        ? phrase(`The pawn on ${to} controls the key squares ${ctrl[0]} and ${ctrl[1]} and opens the way for the bishop and queen.`,
          ["пішак", "the_pawn"], ["на", "on"], sq(to), ["контролює", "controls"], ["ключові", "the_key"], ["поля", "squares"], sq(ctrl[0]), ["і", "and"], sq(ctrl[1]),
          ["і", "and"], ["звільняє", "clears"], ["дорогу", "the_way"], ["слонові", "for_the_bishop"], ["й", "and"], ["ферзеві", "the_queen"], P("."))
        : phrase(`The pawn on ${to} fights for the center and cramps the opponent's pieces.`,
          ["пішак", "the_pawn"], ["на", "on"], sq(to), ["бореться", "fights"], ["за", "for"], ["центр", "the_center"], ["і", "and"], ["сковує", "cramps"], ["фігури", "the_pieces"], ["суперника", "of_the_opponent"], P(".")),
    };
    return { key: "center", phrase: byLevel[level], vocab: level === "A1" ? ["рухати", "вперед"] : ["центр", "контролювати"] };
  }

  // ---- development
  if (f.development) {
    const byLevel: Record<Level, Phrase> = {
      A1: phrase(who(c, `I'm moving my ${p.en}.`, `My opponent moves a ${p.en}.`), subj(c), present(c, ["ходжу", "move"], ["ходить", "moves"]), [p.ins, `(with)_the_${p.en}`], P(".")),
      A2: phrase(who(c, `I'm developing my ${p.en}.`, `My opponent is developing a ${p.en}.`),
        subj(c), present(c, ["виводжу", "bring_out"], ["виводить", "brings_out"]), [p.acc, `the_${p.en}`], P(".")),
      B1: f.canCastle
        ? phrase(who(c, `I'm developing the ${p.en} to prepare to castle.`, `My opponent develops the ${p.en} to prepare to castle.`),
          subj(c), present(c, ["розвиваю", "develop"], ["розвиває", "develops"]), [p.acc, `the_${p.en}`], P(","), ["щоб", "in_order_to"], ["підготувати", "prepare"], ["рокіровку", "castling"], P("."))
        : phrase(who(c, `I'm developing the ${p.en} to bring it into the game.`, `My opponent develops the ${p.en} to bring it into the game.`),
          subj(c), present(c, ["розвиваю", "develop"], ["розвиває", "develops"]), [p.acc, `the_${p.en}`], P(","), ["щоб", "in_order_to"], ["ввести", "bring"], ["його", "it"], ["в", "into"], ["гру", "the_game"], P(".")),
      B2: f.canCastle
        ? phrase(who(c, "By developing my minor pieces, I'm preparing to castle and fight for the center.", "By developing his minor pieces, my opponent prepares to castle and fight for the center."),
          ["розвиваючи", "developing"], ["легкі", "the_minor"], ["фігури", "pieces"], P(","), subj(c), present(c, ["готуюся", "prepare"], ["готується", "prepares"]),
          ["до", "for"], ["рокіровки", "castling"], ["і", "and"], ["боротьби", "the_fight"], ["за", "for"], ["центр", "the_center"], P("."))
        : phrase(who(c, "By developing my last minor pieces, I'm completing the mobilisation of my forces.", "By developing his minor pieces, my opponent completes the mobilisation of his forces."),
          ["розвиваючи", "developing"], ["легкі", "the_minor"], ["фігури", "pieces"], P(","), subj(c), present(c, ["завершую", "complete"], ["завершує", "completes"]),
          ["мобілізацію", "the_mobilisation"], ["сил", "of_forces"], P(".")),
    };
    return { key: "develop", phrase: byLevel[level], vocab: level === "A1" ? ["ходити"] : level === "A2" ? ["виводити"] : ["розвивати"] };
  }

  // ---- retreats
  if (f.retreat && level !== "A1") {
    const byLevel: Record<Exclude<Level, "A1">, Phrase> = {
      A2: phrase(who(c, `The ${p.en} retreats.`, `The opponent's ${p.en} retreats.`), [p.nom, `the_${p.en}`], ["відступає", "retreats"], P(".")),
      B1: phrase(who(c, `I'm pulling the ${p.en} back so I don't lose it.`, `My opponent pulls the ${p.en} back so as not to lose it.`),
        subj(c), present(c, ["відводжу", "pull"], ["відводить", "pulls"]), [p.acc, `the_${p.en}`], ["назад", "back"], P(","), ["щоб", "so_that"], ["не", "not"], ["втратити", "to_lose"], [HIM_HER(p), "it"], P(".")),
      B2: phrase(who(c, `By retreating with the ${p.en}, I keep the piece and regroup.`, `By retreating with the ${p.en}, my opponent keeps the piece and regroups.`),
        ["відступивши", "having_retreated"], [p.ins, `with_the_${p.en}`], P(","), subj(c), present(c, ["зберігаю", "keep"], ["зберігає", "keeps"]), ["фігуру", "the_piece"], ["і", "and"],
        present(c, ["перегруповую", "regroup"], ["перегруповує", "regroups"]), ["сили", "forces"], P(".")),
    };
    return { key: "retreat", phrase: byLevel[level as Exclude<Level, "A1">], vocab: ["відступати"] };
  }

  // ---- everything else
  const pawnA1 = f.move.piece === "p";
  const byLevel: Record<Level, Phrase> = {
    A1: pawnA1
      ? phrase(who(c, "I'm moving the pawn forward.", "My opponent moves a pawn forward."), subj(c), present(c, ["рухаю", "move"], ["рухає", "moves"]), ["пішака", "the_pawn"], ["вперед", "forward"], P("."))
      : phrase(who(c, `I move the ${p.en} to ${to}.`, `My opponent moves the ${p.en} to ${to}.`), subj(c), present(c, ["ходжу", "move"], ["ходить", "moves"]), [p.ins, `(with)_the_${p.en}`], ["на", "to"], sq(to), P(".")),
    A2: variant(c, [
      phrase(who(c, `I moved my ${p.en} to ${to}.`, `My opponent moved the ${p.en} to ${to}.`), subj(c), past(c, "пішов", "пішла", "went"), [p.ins, `(with)_the_${p.en}`], ["на", "to"], sq(to), P(".")),
      phrase(who(c, `I put my ${p.en} on ${to}.`, `My opponent put the ${p.en} on ${to}.`), subj(c), past(c, "поставив", "поставила", "put"), [p.acc, `the_${p.en}`], ["на", "on"], sq(to), P(".")),
    ]),
    B1: variant(c, [
      phrase(who(c, `I moved the ${p.en} to ${to} to improve its position.`, `My opponent moved the ${p.en} to ${to} to improve its position.`),
        subj(c), past(c, "перевів", "перевела", "moved_over"), [p.acc, `the_${p.en}`], ["на", "to"], sq(to), P(","), ["щоб", "in_order_to"], ["покращити", "improve"], [p.g === "m" ? "його" : "її", "its"], ["позицію", "position"], P(".")),
      phrase(who(c, `I think the ${p.en} is more active on ${to}.`, `My opponent thinks the ${p.en} is more active on ${to}.`),
        c.speaker === "opponent" ? ["суперник", "my_opponent"] : ["мені", "to_me"], c.speaker === "opponent" ? ["вважає", "thinks"] : ["здається", "it_seems"], P(","),
        ["що", "that"], ["на", "on"], sq(to), [p.nom, `the_${p.en}`], [p.g === "m" ? "активніший" : "активніша", "is_more_active"], P(".")),
    ]),
    B2: variant(c, [
      phrase(`The ${p.en} on ${to} takes up a more active post.`, [p.nom, `the_${p.en}`], ["на", "on"], sq(to), ["займає", "takes_up"], ["більш", "a_more"], ["активну", "active"], ["позицію", "position"], P(".")),
      phrase(who(c, `Moving the ${p.en} to ${to}, I'm strengthening control over the key squares.`, `Moving the ${p.en} to ${to}, my opponent strengthens control over the key squares.`),
        ["переводячи", "moving_over"], [p.acc, `the_${p.en}`], ["на", "to"], sq(to), P(","), subj(c), present(c, ["посилюю", "strengthen"], ["посилює", "strengthens"]),
        ["контроль", "control"], ["над", "over"], ["ключовими", "the_key"], ["полями", "squares"], P(".")),
    ]),
  };
  return { key: "move", phrase: byLevel[level], vocab: level === "A1" ? (pawnA1 ? ["рухати", "вперед"] : ["ходити"]) : ["хід", "поле"] };
}

// ---------------------------------------------------------------- AI talk
export function reactionPhrase(r: Reaction, level: Level, forms: Forms): Phrase {
  const t: Record<Reaction, Record<Level, Phrase>> = {
    best: {
      A1: phrase("Good move!", ["гарний", "good"], ["хід", "move"], P("!")),
      A2: phrase("Good move! I didn't expect that.", ["гарний", "good"], ["хід", "move"], P("!"), ["я", "I"], ["цього", "this"], ["не", "not"], ["очікував", "expected"], P(".")),
      B1: phrase("Excellent move — you found a strong continuation.", ["чудовий", "excellent"], ["хід", "move"], P(" —"), ["ти", "you"], [g(forms, "знайшов", "знайшла"), "found"], ["сильне", "a_strong"], ["продовження", "continuation"], P(".")),
      B2: phrase("A strong move: you assessed the position precisely.", ["сильний", "a_strong"], ["хід", "move"], P(":"), ["ти", "you"], ["точно", "precisely"], [g(forms, "оцінив", "оцінила"), "assessed"], ["позицію", "the_position"], P(".")),
    },
    good: {
      A1: phrase("Okay. Good.", ["добре", "good"], P(".")),
      A2: phrase("A normal move.", ["нормальний", "a_normal"], ["хід", "move"], P(".")),
      B1: phrase("A sensible move.", ["розумний", "a_sensible"], ["хід", "move"], P(".")),
      B2: phrase("A perfectly reasonable decision.", ["цілком", "perfectly"], ["розумне", "reasonable"], ["рішення", "decision"], P(".")),
    },
    inaccuracy: {
      A1: phrase("Hmm… interesting.", ["хм", "hmm"], P("…"), ["цікаво", "interesting"], P(".")),
      A2: phrase("An interesting move, but there's a better one.", ["цікавий", "an_interesting"], ["хід", "move"], P(","), ["але", "but"], ["є", "there_is"], ["кращий", "a_better_one"], P(".")),
      B1: phrase("Not bad, but I think there was a stronger move.", ["непогано", "not_bad"], P(","), ["але", "but"], ["мені", "to_me"], ["здається", "it_seems"], P(","), ["був", "there_was"], ["сильніший", "a_stronger"], ["хід", "move"], P(".")),
      B2: phrase("A playable move, though not the most accurate.", ["хід", "the_move"], ["можливий", "is_possible"], P(","), ["хоча", "although"], ["й", "—"], ["не", "not"], ["найточніший", "the_most_accurate"], P(".")),
    },
    mistake: {
      A1: phrase("That's a mistake!", ["це", "this_is"], ["помилка", "a_mistake"], P("!")),
      A2: phrase("I think that's a mistake.", ["мені", "to_me"], ["здається", "it_seems"], P(","), ["це", "this_is"], ["помилка", "a_mistake"], P(".")),
      B1: phrase("I think this is a mistake.", ["я", "I"], ["думаю", "think"], P(","), ["що", "that"], ["це", "this_is"], ["помилка", "a_mistake"], P(".")),
      B2: phrase("I'm afraid this move makes your position worse.", ["боюся", "I'm_afraid"], P(","), ["цей", "this"], ["хід", "move"], ["погіршує", "worsens"], ["твою", "your"], ["позицію", "position"], P(".")),
    },
    blunder: {
      A1: phrase("Oh! A big mistake!", ["ой", "oh"], P("!"), ["велика", "a_big"], ["помилка", "mistake"], P("!")),
      A2: phrase("That's a blunder!", ["це", "this_is"], ["груба", "a_gross"], ["помилка", "mistake"], P("!")),
      B1: phrase("That's a blunder — now I can win material.", ["це", "this_is"], ["груба", "a_gross"], ["помилка", "mistake"], P(" —"), ["тепер", "now"], ["я", "I"], ["можу", "can"], ["виграти", "win"], ["матеріал", "material"], P(".")),
      B2: phrase("That's a serious oversight: the position has swung sharply in my favour.", ["це", "this_is"], ["серйозний", "a_serious"], ["промах", "oversight"], P(":"), ["позиція", "the_position"], ["різко", "sharply"], ["змінилася", "changed"], ["на", "in"], ["мою", "my"], ["користь", "favour"], P(".")),
    },
  };
  return t[r][level];
}

function planPhrase(key: string, level: Level): Phrase | undefined {
  if (level === "A1") return undefined;
  const plans: Record<string, Phrase> = {
    center: phrase("I'll defend the center.", ["я", "I"], ["буду", "will"], ["захищати", "defend"], ["центр", "the_center"], P(".")),
    develop: phrase("I'll develop my pieces.", ["я", "I"], ["буду", "will"], ["розвивати", "develop"], ["фігури", "the_pieces"], P(".")),
    castle: phrase("Now my king is safe.", ["тепер", "now"], ["мій", "my"], ["король", "king"], ["у", "in"], ["безпеці", "safety"], P(".")),
    threat: phrase("I'm going on the attack.", ["я", "I"], ["переходжу", "go_over"], ["в", "to"], ["атаку", "the_attack"], P(".")),
    capture: phrase("Material matters!", ["матеріал", "material"], ["важливий", "matters"], P("!")),
    "defend-king": phrase("I have to be careful.", ["мені", "to_me"], ["треба", "it's_necessary"], ["бути", "to_be"], ["обережним", "careful"], P(".")),
  };
  return plans[key];
}

export function yourMovePhrase(level: Level): Phrase {
  switch (level) {
    case "A1": return phrase("Your move!", ["твій", "your"], ["хід", "move"], P("!"));
    case "A2": return phrase("Now it's your move.", ["тепер", "now"], ["твій", "your"], ["хід", "move"], P("."));
    case "B1": return phrase("Your move — what will you do?", ["твій", "your"], ["хід", "move"], P(" —"), ["що", "what"], ["ти", "you"], ["будеш", "will"], ["робити", "do"], P("?"));
    case "B2": return phrase("Your move. What are you planning to do next?", ["твій", "your"], ["хід", "move"], P("."), ["що", "what"], ["ти", "you"], ["збираєшся", "are_planning"], ["робити", "to_do"], ["далі", "next"], P("?"));
  }
}

function questionPhrase(level: Level): Phrase | undefined {
  switch (level) {
    case "A1": return undefined;
    case "A2": return phrase("Why did my opponent make this move?", ["чому", "why"], ["суперник", "the_opponent"], ["зробив", "made"], ["цей", "this"], ["хід", "move"], P("?"));
    case "B1": return phrase("What do you think — why did my opponent play this?", ["як", "how"], ["ти", "you"], ["думаєш", "think"], P(","), ["навіщо", "what_for"], ["суперник", "the_opponent"], ["зробив", "made"], ["цей", "this"], ["хід", "move"], P("?"));
    case "B2": return phrase("What goal is this move pursuing, in your view?", ["яку", "what"], ["мету", "goal"], P(","), ["на", "in"], ["твою", "your"], ["думку", "opinion"], P(","), ["переслідує", "pursues"], ["цей", "this"], ["хід", "move"], P("?"));
  }
}

// ---------------------------------------------------------------- grammar notes
const GRAMMAR: Record<string, Partial<Record<Level, { title: string; body: string }>>> = {
  move: {
    A1: { title: "Moving “with” a piece", body: "Ukrainian says you move *with* a piece, so the piece takes the instrumental case: пішак → пішаком, кінь → конем, слон → слоном, тура → турою, ферзь → ферзем, король → королем. «Ходжу конем на f3» = “I move my knight to f3.” Note ходити → я ходжу (д → дж)." },
    A2: { title: "Past tense and поставити", body: "Пішов / пішла are the past tense of піти — a man says пішов, a woman says пішла. With поставити (to put), the piece is the direct object: поставив коня, поставила туру. In chess the masculine pieces use the animate accusative (пішака, коня, слона, ферзя)." },
    B1: { title: "Щоб + infinitive", body: "«Щоб» introduces a purpose: перевів коня, щоб покращити його позицію — “in order to improve its position”. When both parts have the same subject, use the infinitive after щоб." },
    B2: { title: "Verbal adverbs (-учи/-ючи)", body: "«Переводячи коня» means “while moving the knight”. Imperfective verbal adverbs (дієприслівники) end in -учи/-ючи or -ачи/-ячи and describe an action happening at the same time as the main verb. They share the subject of the main clause." },
  },
  develop: {
    A2: { title: "Виводити фігури", body: "Chess players say виводити фігури — literally “to bring the pieces out” — for development. The piece is in the accusative: виводжу коня, виводжу слона. In the я form д becomes дж: виводити → виводжу." },
    B1: { title: "Розвивати + щоб", body: "Розвивати (to develop) takes the accusative: розвиваю коня. The second half explains why: щоб підготувати рокіровку — “in order to prepare castling”." },
    B2: { title: "Розвиваючи… — at the same time", body: "«Розвиваючи легкі фігури» (“developing the minor pieces”) is an imperfective verbal adverb. Легкі фігури (light pieces) = knights and bishops; важкі фігури (heavy pieces) = rooks and queens." },
  },
  center: {
    A1: { title: "Пішак as an object", body: "Пішак (pawn) is masculine. In chess it is treated as animate, so as the object of a verb it takes the -а ending: рухаю пішака. Вперед means “forward”." },
    A2: { title: "Хотіти + infinitive", body: "Хочу / хочеш / хоче + infinitive: хочу контролювати центр. Хотіти: я хочу, ти хочеш, він хоче, ми хочемо, ви хочете, вони хочуть." },
    B1: { title: "Тому що", body: "«Тому що» means “because”. Put a comma before it. The dash in «центр — найважливіша частина» replaces “is” between two nouns. Най- makes a superlative: важливіша → найважливіша (the most important)." },
    B2: { title: "Dative after дорогу", body: "Звільняти дорогу кому? — the dative: слонові, ферзеві (the shorter слону, ферзю are also correct). Ключові поля = key squares; поле (square) is neuter, plural поля. Between two vowels і often becomes й: слонові й ферзеві." },
  },
  capture: {
    A1: { title: "Беру / бере", body: "Брати (to take): я беру, ти береш, він бере. The captured piece is in the accusative: беру туру, беру коня. “Your” agrees too: твою туру, твого коня." },
    A2: { title: "Взяв / взяла", body: "Взяти is the perfective partner of брати. Past tense: взяв (man), взяла (woman), взяли (plural). «Взяв слона на d5» = “took the bishop on d5”." },
    B1: { title: "Без + genitive", body: "Без (without) takes the genitive: без захисту — “undefended”. Був / була agrees with the piece: кінь був, тура була." },
    B2: { title: "Матеріальна перевага", body: "На моєму боці — “on my side”. Відновлювати рівновагу — “to restore the balance”. Взявши (having taken) is a perfective verbal adverb in -вши: the capture happens before the main action." },
  },
  check: {
    A1: { title: "Шах королю", body: "You give check *to* the king, so король goes into the dative: шах королю. Шах і мат = checkmate." },
    A2: { title: "Оголошувати шах", body: "In Ukrainian you “announce” check: оголошую шах, оголошує шах; past tense оголосив / оголосила шах. You'll also hear ставити шах." },
    B1: { title: "Змусити + infinitive", body: "Змусити (to force) is followed by the person in the accusative and an infinitive: змусити короля відступити." },
    B2: { title: "Доведеться", body: "«Комусь доведеться + infinitive» = “someone will have to”. The person is in the dative: королю доведеться шукати укриття." },
  },
  castle: {
    A1: { title: "Робити рокіровку", body: "Рокіровка (castling) is feminine. You “make” castling: роблю рокіровку — accusative -у." },
    A2: { title: "Коротка і довга", body: "Коротка рокіровка = kingside (O-O); довга рокіровка = queenside (O-O-O). Adjectives agree in the accusative: зробив коротку рокіровку." },
    B1: { title: "Щоб сховати", body: "Сховати (to hide) — щоб сховати короля. Masculine pieces take the animate accusative: короля." },
    B2: { title: "Дозволяти + dative + infinitive", body: "Дозволяти кому? що робити? — рокіровка дозволяє мені відвести короля. Ввести туру в гру = to bring the rook into play." },
  },
  promotion: {
    A1: { title: "Ставати + instrumental", body: "Ставати (to become) takes the instrumental: стає ферзем." },
    A2: { title: "Дійти до кінця", body: "Дійшов до кінця дошки — “reached the end of the board”. До takes the genitive: кінця, дошки. Пішак is masculine, so the verbs are masculine too: дійшов, став." },
    B1: { title: "Перетворювати на + accusative", body: "Перетворювати що на що? — перетворюю пішака на ферзя. Ukrainian uses на here. Ферзь is masculine and animate in chess, so the accusative is ферзя." },
    B2: { title: "Співвідношення сил", body: "Співвідношення сил = balance of power. «Змінюючи» is an imperfective verbal adverb: “changing”." },
  },
  "defend-king": {
    A1: { title: "Захищати короля", body: "Захищати (to protect) + accusative. Король is masculine and treated as animate: короля." },
    A2: { title: "Свій", body: "«Свого короля» — свій means “one's own” and refers back to the subject." },
    B1: { title: "Під загрозою", body: "Під (under) takes the instrumental: під загрозою — “under threat”. No verb “to be” is needed in the present: він під загрозою." },
    B2: { title: "Оскільки and воліти", body: "Оскільки (since, because) is more formal than тому що. Воліти + infinitive = to prefer to do something: волів зміцнити. Безпосередні загрози = immediate threats." },
  },
  threat: {
    A2: { title: "Нападати на", body: "Нападати на + accusative: нападаю на ферзя, нападаю на твою туру." },
    B1: { title: "Мусити and треба", body: "Мусить = must (мушу, мусиш, мусить). «Мені треба» = I need to. The object pronoun agrees with the piece: його (пішак, кінь, слон, ферзь), її (тура)." },
    B2: { title: "Атакуючи… змушую", body: "«Атакуючи» (attacking) is a verbal adverb. Змушувати кого? що робити? — to force someone to do something." },
  },
  retreat: {
    A2: { title: "Відступати", body: "Відступати = to retreat. In the present tense: відступаю, відступаєш, відступає." },
    B1: { title: "Щоб не", body: "«Щоб не втратити його» — “so as not to lose it”. Negation goes between щоб and the infinitive." },
    B2: { title: "Відступивши", body: "«Відступивши конем» — a perfective verbal adverb (-вши): the retreat is completed before the main action." },
  },
  mate: {
    A1: { title: "Шах і мат", body: "Шах = check, мат = checkmate. You'll also hear «Це мат!»." },
    A2: { title: "Виграв / виграла", body: "Виграти = to win. Past tense agrees with the speaker: виграв (man), виграла (woman)." },
    B1: { title: "Більше немає", body: "«Більше немає ходів» — “there are no more moves”. Немає takes the genitive plural: ходів." },
    B2: { title: "Уникнути + genitive", body: "Уникнути чого? — уникнути загрози. Партія закінчилася = the game is over." },
  },
};

// ---------------------------------------------------------------- exercises
function exerciseFor(ph: Phrase, piece?: PieceForms) {
  if (!piece) return undefined;
  const forms = [piece.nom, piece.acc, piece.gen, piece.ins, piece.dat];
  const target = ph.words.find((w) => forms.includes(w.ru.toLowerCase()));
  if (!target) return undefined;
  const answer = target.ru.toLowerCase();
  const options = Array.from(new Set([answer, ...forms])).slice(0, 4);
  if (options.length < 3) return undefined;
  const idx = ph.ru.toLowerCase().indexOf(answer);
  if (idx < 0) return undefined;
  const sorted = [...options].sort();
  return { before: ph.ru.slice(0, idx), after: ph.ru.slice(idx + answer.length), answer, options: sorted, en: ph.en };
}

// ---------------------------------------------------------------- public API
export type DescribeOptions = {
  move: Move;
  ply: number;
  level: Level;
  forms: Forms;
  speaker: Speaker;
  reactionToPrevious?: Reaction | null;
};

export function describeMove(o: DescribeOptions): MoveCard {
  const facts = analyzeMove(o.move, o.ply);
  const ctx: Ctx = { f: facts, level: o.level, forms: o.forms, speaker: o.speaker, ply: o.ply };
  const d = describe(ctx);
  const piece = d.key === "capture" ? facts.captured : d.key === "promotion" ? facts.promoted : d.key === "threat" ? facts.threat?.piece : facts.piece;
  const vocab: VocabItem[] = [];
  if (piece && d.phrase.words.some((w) => [piece.nom, piece.acc, piece.gen, piece.ins, piece.dat].includes(w.ru.toLowerCase()))) {
    vocab.push({ ru: piece.nom, stressed: piece.stressed, en: piece.en });
  }
  for (const k of d.vocab) if (VOCAB[k]) vocab.push(VOCAB[k]);
  if (o.speaker === "opponent" && d.phrase.words.some((w) => w.ru.toLowerCase() === "суперник")) vocab.push(VOCAB["суперник"]);

  const over = facts.mate || facts.stalemate || facts.draw;
  return {
    key: d.key,
    speaker: o.speaker,
    level: o.level,
    phrase: d.phrase,
    reaction: o.speaker === "ai" && o.reactionToPrevious ? reactionPhrase(o.reactionToPrevious, o.level, o.forms) : undefined,
    plan: o.speaker === "ai" && !over ? planPhrase(d.key, o.level) : undefined,
    question: o.speaker === "opponent" && !over ? questionPhrase(o.level) : undefined,
    prompt: o.speaker !== "me" && !over ? yourMovePhrase(o.level) : undefined,
    vocab,
    grammar: GRAMMAR[d.key]?.[o.level],
    exercise: exerciseFor(d.phrase, piece),
  };
}

/** Classify the learner's move from engine evaluations (centipawns, from the learner's side). */
export function classifyLoss(cpLoss: number): Reaction {
  if (cpLoss <= 10) return "best";
  if (cpLoss <= 50) return "good";
  if (cpLoss <= 120) return "inaccuracy";
  if (cpLoss <= 300) return "mistake";
  return "blunder";
}

// ---------------------------------------------------------------- chat suggestions
export const CHAT_PHRASES: Record<Level, { ru: string; en: string }[]> = {
  A1: [
    { ru: "Привіт! Удачі!", en: "Hi! Good luck!" },
    { ru: "Гарний хід!", en: "Good move!" },
    { ru: "Дякую!", en: "Thanks!" },
    { ru: "Ой!", en: "Oops!" },
    { ru: "Гарна партія!", en: "Good game!" },
    { ru: "Дякую за гру!", en: "Thanks for the game!" },
  ],
  A2: [
    { ru: "Гарної гри!", en: "Have a good game!" },
    { ru: "Чому ти зробив цей хід?", en: "Why did you make that move?" },
    { ru: "Мені здається, це помилка.", en: "I think that's a mistake." },
    { ru: "Я не очікував цього ходу!", en: "I didn't expect that move!" },
    { ru: "Зіграємо ще?", en: "Shall we play again?" },
    { ru: "Гарна партія! Дякую!", en: "Good game! Thanks!" },
  ],
  B1: [
    { ru: "Я думаю, що це помилка.", en: "I think this is a mistake." },
    { ru: "У тебе гарний план.", en: "You have a good plan." },
    { ru: "Цікава позиція!", en: "Interesting position!" },
    { ru: "Давай потім розберемо партію.", en: "Let's go over the game afterwards." },
    { ru: "Ти класно граєш у дебюті.", en: "You play the opening really well." },
    { ru: "Гарна партія! Було цікаво.", en: "Good game! It was interesting." },
  ],
  B2: [
    { ru: "Сміливе рішення!", en: "A bold decision!" },
    { ru: "Позиція гостра для обох сторін.", en: "The position is double-edged." },
    { ru: "Ти мене добряче спантеличив цим ходом.", en: "You really puzzled me with that move." },
    { ru: "Чудова боротьба, дякую за партію!", en: "A great fight, thanks for the game!" },
    { ru: "Давай після партії обговоримо ендшпіль.", en: "Let's discuss the endgame after the game." },
  ],
};
