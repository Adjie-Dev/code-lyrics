import { hash } from "../codeify.js";

export const IDENT_COLORS = 8;

export const tok = (text, cls) => ({ text, cls });

export function spell(words, style) {
  if (style === "camel") {
    return words.map((w, i) => (i === 0 ? w : w.charAt(0).toLocaleUpperCase() + w.slice(1))).join("");
  }
  return words.join("_");
}

// Same identifier text always gets the same color, like the video where `me` is always one hue.
export function identTok(words, style) {
  const text = spell(words, style);
  return tok(text, `c${hash(text) % IDENT_COLORS}`);
}

const bracket = (ch, depth) => tok(ch, `b${depth % 3}`);

export function makeEmitter(d) {
  function arg(a, depth, out) {
    if (a.t === "id") out.push(identTok(a.words, d.case));
    else if (a.t === "num") out.push(tok(a.v, "num"));
    else if (a.t === "numcall") {
      if (d.wrapNumberReceiver) out.push(bracket("(", depth), tok(a.v, "num"), bracket(")", depth));
      else out.push(tok(a.v, "num"));
      out.push(tok(".", "punct"), identTok(a.words, d.case), bracket("(", depth + 1), bracket(")", depth + 1));
    } else if (a.t === "expr") expr(a, depth, out);
  }

  function expr(e, depth, out) {
    if (e.recv) {
      arg(e.recv, depth, out);
      if (e.chain.length) out.push(tok(".", "punct"));
    }
    e.chain.forEach((call, i) => {
      if (i > 0) out.push(tok(".", "punct"));
      out.push(identTok(call.name, d.case), bracket("(", depth));
      call.args.forEach((a, j) => {
        if (j > 0) out.push(tok(", ", "punct"));
        arg(a, depth + 1, out);
      });
      out.push(bracket(")", depth));
    });
  }

  function statement(ir) {
    if (ir.kind === "comment") return [tok(`${d.comment} ${ir.text}`, "cmt")];
    const out = [];
    expr(ir, 0, out);
    if (d.stmtEnd) out.push(tok(d.stmtEnd, "punct"));
    if (ir.effect === "squiggle") {
      for (let i = out.length - 1; i >= 0; i--) {
        if (/^c\d$/.test(out[i].cls)) {
          out[i] = { ...out[i], err: true };
          break;
        }
      }
    }
    return out;
  }

  return { statement };
}

export function commentTokens(d, text) {
  return [tok(`${d.comment} ${text}`, "cmt")];
}
