import { tok, spell, makeEmitter } from "./emit.js";

const base = {
  id: "rust",
  label: "Rust",
  case: "snake",
  stmtEnd: ";",
  comment: "//",
  indent: 4,
  wrapNumberReceiver: false,
  badge: "thread 'main' panicked",
};

export const rust = {
  ...base,
  ...makeEmitter(base),
  fileName: (h) => `${spell(h.words, "snake")}.rs`,
  crumbs: (h) => ["src", `${spell(h.words, "snake")}.rs`, `fn ${spell(h.words, "snake")}`],
  header: (h) => [
    tok("fn", "kw"),
    tok(" "),
    tok(spell(h.words, "snake"), "fn"),
    tok("(", "b0"),
    tok(")", "b0"),
    tok(" -> ", "punct"),
    tok(h.returnType, "type"),
    tok(" "),
    tok("{", "b0"),
  ],
  footer: () => [tok("}", "b0")],
};
