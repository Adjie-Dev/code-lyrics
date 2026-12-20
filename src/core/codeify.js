// Turns a lyric line into a small language-neutral expression tree.
// Dialects decide how that tree is spelled (snake_case vs camelCase, `;`, etc).
//
//   "they already bored of me but too bad"
//   -> recv they, chain [already_bored_of(me), but(too_bad)]

export function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

const PRONOUN_ARGS = new Set(["me", "you", "him", "her", "us", "them", "it", "myself", "yourself", "ya", "u"]);
const POSSESSIVES = new Set(["my", "your", "his", "our", "their", "its", "ur"]);
const CONJUNCTIONS = new Set([
  "but", "and", "cause", "because", "so", "or", "then", "when", "if", "til", "till", "until", "while", "though",
]);
const NUMBER_WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, twenty: 20, hundred: 100, thousand: 1000, million: 1000000,
};
const MAX_METHOD_WORDS = 4;
const MAX_DEPTH = 2;

// Words keep a flag when a comma followed them in the lyric, which we use as an argument separator.
export function tokenize(text) {
  const words = [];
  const cleaned = String(text ?? "")
    .normalize("NFKC")
    .replace(/[\u2018\u2019\u02bc`]/g, "'")
    .replace(/\([^)]*\)/g, (m) => m.slice(1, -1)); // ad-libs in parens still get sung
  const re = /[\p{L}\p{N}']+|,/gu;
  let m;
  while ((m = re.exec(cleaned))) {
    if (m[0] === ",") {
      if (words.length) words[words.length - 1].comma = true;
      continue;
    }
    let w = m[0].toLocaleLowerCase().replace(/^'+|'+$/g, "");
    if (w === "cause" || m[0].toLowerCase() === "'cause" || w === "cuz" || w === "cos") w = "cause";
    w = w.replace(/'/g, "");
    if (!w) continue;
    if (w in NUMBER_WORDS) w = String(NUMBER_WORDS[w]);
    words.push({ w, comma: false });
  }
  return words;
}

const isNum = (t) => /^\d+$/.test(t.w);
const isConj = (t) => CONJUNCTIONS.has(t.w);
const isPronoun = (t) => PRONOUN_ARGS.has(t.w);
const isPossessive = (t) => POSSESSIVES.has(t.w);

function untilConj(tokens, from) {
  let i = from;
  while (i < tokens.length && !isConj(tokens[i])) i++;
  return i;
}

const ident = (words) => ({ t: "id", words });

// A number followed by a word reads as a method call on a literal: 7.summers()
function numberArg(tokens, i) {
  const next = tokens[i + 1];
  if (next && !isConj(next) && !isPronoun(next) && !isNum(next)) {
    return { arg: { t: "numcall", v: tokens[i].w, words: [next.w] }, next: i + 2, comma: next.comma };
  }
  return { arg: { t: "num", v: tokens[i].w }, next: i + 1, comma: tokens[i].comma };
}

function buildExpr(tokens, depth) {
  if (!tokens.length) return null;
  let i = 0;
  let recv = null;
  const chain = [];

  if (isConj(tokens[0])) {
    // "cause i'm sticking around" -> cause(im.sticking_around())
    const call = { t: "call", name: [tokens[0].w], args: [] };
    const rest = tokens.slice(1);
    const sub = rest.length ? conjArgs(rest, depth) : [];
    call.args = sub;
    chain.push(call);
    return { recv: null, chain };
  }

  if (isNum(tokens[0])) {
    const { arg, next } = numberArg(tokens, 0);
    recv = arg;
    i = next;
  } else if (isPossessive(tokens[0]) && tokens[1] && !isConj(tokens[1])) {
    recv = ident([tokens[0].w, tokens[1].w]);
    i = 2;
  } else {
    recv = ident([tokens[0].w]);
    i = 1;
  }

  let pending = [];
  const flush = () => {
    if (pending.length) chain.push({ t: "call", name: pending, args: [] });
    pending = [];
  };

  while (i < tokens.length) {
    const tok = tokens[i];

    if (isConj(tok)) {
      flush();
      const end = untilConj(tokens, i + 1);
      chain.push({ t: "call", name: [tok.w], args: conjArgs(tokens.slice(i + 1, end), depth) });
      i = end;
      continue;
    }

    if (isPronoun(tok) || isPossessive(tok) || isNum(tok)) {
      const next = tokens[i + 1];
      // An argument needs a call to sit in. Without words for a new method name, it goes into
      // the previous call when that one is still empty; otherwise the word simply becomes part
      // of the next method name. Never invent a word the singer does not sing.
      const lastCall = chain[chain.length - 1];
      const fillLast = !pending.length && lastCall && lastCall.t === "call" && !lastCall.args.length;
      if (!pending.length && !fillLast) {
        pending.push(tok.w);
        i++;
        continue;
      }
      // "bring me seven summers": the pronoun becomes part of the method name.
      if (isPronoun(tok) && next && (isNum(next) || isPossessive(next))) {
        pending.push(tok.w);
        i++;
        continue;
      }

      let arg;
      let after;
      let comma;
      if (isNum(tok)) {
        ({ arg, next: after, comma } = numberArg(tokens, i));
      } else if (isPossessive(tok) && next && !isConj(next)) {
        arg = ident([tok.w, next.w]);
        after = i + 2;
        comma = next.comma;
      } else {
        const restEnd = untilConj(tokens, i + 1);
        const restLen = restEnd - (i + 1);
        if (isPronoun(tok) && !tok.comma && restLen >= 1 && restLen <= 3 && depth < MAX_DEPTH) {
          // "hear me sing" -> hear(me.sing())
          arg = { t: "expr", ...buildExpr(tokens.slice(i, restEnd), depth + 1) };
          after = restEnd;
          comma = false;
        } else {
          arg = ident([tok.w]);
          after = i + 1;
          comma = tok.comma;
        }
      }

      const call = fillLast ? lastCall : { t: "call", name: pending, args: [] };
      call.args.push(arg);
      pending = [];

      // "my anchor, anchor" -> could_be(my_anchor, anchor)
      if (comma) {
        const end = untilConj(tokens, after);
        if (end - after >= 1 && end - after <= 2) {
          call.args.push(ident(tokens.slice(after, end).map((t) => t.w)));
          after = end;
        }
      }
      if (!fillLast) chain.push(call);
      i = after;
      continue;
    }

    pending.push(tok.w);
    if (pending.length >= MAX_METHOD_WORDS) flush();
    i++;
  }
  flush();

  // A lone word like "yeah" reads better as a call than as a bare identifier.
  if (!chain.length && recv && recv.t === "id") return { recv: null, chain: [{ t: "call", name: recv.words, args: [] }] };
  return { recv, chain };
}

function conjArgs(tokens, depth) {
  if (!tokens.length) return [];
  const hasStructure = tokens.some((t) => isPronoun(t) || isNum(t) || isConj(t));
  if ((tokens.length <= 2 && !hasStructure) || depth >= MAX_DEPTH) {
    return [ident(tokens.map((t) => t.w))];
  }
  return [{ t: "expr", ...buildExpr(tokens, depth + 1) }];
}

export function isInstrumental(text) {
  return !/[\p{L}\p{N}]/u.test(String(text ?? ""));
}

export function codeifyLine(text) {
  const h = hash(String(text ?? ""));
  if (isInstrumental(text)) return { kind: "comment", text: "♪", hash: h };
  const tokens = tokenize(text);
  if (!tokens.length) return { kind: "comment", text: "♪", hash: h };
  const expr = buildExpr(tokens, 0);

  let effect = null;
  if (h % 7 === 3) effect = "squiggle";
  else if (h % 9 === 4) effect = "badge";
  return { kind: "stmt", ...expr, hash: h, effect };
}

const RETURN_TYPES = ["Wish", "Song", "Feeling", "Memory", "Heart", "Dream", "Night", "Love", "Echo", "Promise"];

export function titleWords(title) {
  const clean = String(title ?? "")
    .replace(/\s*[([].*?(feat|ft\.|with|remaster|version|live|edit|mix).*?[)\]]/gi, "")
    .replace(/\s+-\s+.*$/, "");
  const words = tokenize(clean).map((t) => t.w).slice(0, 4);
  return words.length ? words : ["track"];
}

export function headerInfo(meta) {
  const words = titleWords(meta?.title);
  const h = hash(`${meta?.title ?? ""}|${meta?.artist ?? ""}`);
  return { words, returnType: RETURN_TYPES[h % RETURN_TYPES.length] };
}
