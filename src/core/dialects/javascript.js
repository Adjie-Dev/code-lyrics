import { tok, spell, makeEmitter } from "./emit.js";

const base = {
  id: "javascript",
  label: "JavaScript",
  case: "camel",
  stmtEnd: ";",
  comment: "//",
  indent: 2,
  wrapNumberReceiver: true,
  badge: "Uncaught TypeError",
};

export const javascript = {
  ...base,
  ...makeEmitter(base),
  fileName: (h) => `${h.words.join("-")}.js`,
  crumbs: (h) => ["src", `${h.words.join("-")}.js`, `${spell(h.words, "camel")}()`],
  header: (h) => [
    tok("async", "kw"),
    tok(" "),
    tok("function", "kw"),
    tok(" "),
    tok(spell(h.words, "camel"), "fn"),
    tok("(", "b0"),
    tok(")", "b0"),
    tok(" "),
    tok("{", "b0"),
  ],
  footer: () => [tok("}", "b0")],
};
