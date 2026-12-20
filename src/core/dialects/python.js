import { tok, spell, makeEmitter } from "./emit.js";

const base = {
  id: "python",
  label: "Python",
  case: "snake",
  stmtEnd: "",
  comment: "#",
  indent: 4,
  wrapNumberReceiver: true,
  badge: "Traceback (most recent call last)",
};

export const python = {
  ...base,
  ...makeEmitter(base),
  fileName: (h) => `${spell(h.words, "snake")}.py`,
  crumbs: (h) => ["src", `${spell(h.words, "snake")}.py`, `def ${spell(h.words, "snake")}`],
  header: (h) => [
    tok("def", "kw"),
    tok(" "),
    tok(spell(h.words, "snake"), "fn"),
    tok("(", "b0"),
    tok(")", "b0"),
    tok(" -> ", "punct"),
    tok(h.returnType, "type"),
    tok(":", "punct"),
  ],
  footer: () => null,
};
