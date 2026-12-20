import { test } from "node:test";
import assert from "node:assert/strict";
import { tokenize } from "../src/core/codeify.js";
import { buildProgram } from "../src/core/program.js";
import { getDialect } from "../src/core/dialects/index.js";
import { DEFAULT_SETTINGS } from "../src/core/settings.js";

// Lines written for this test. They cover the shapes that used to go wrong: a pronoun right
// after a comma, a pronoun after a long method name, possessives, numbers, conjunctions.
const LINES = [
  "You lost it, oh-oh, you lost the key again",
  "Sister, you light the room like nobody can",
  "But when you stare at the floor, it is easy to see",
  "Right now I'm standing near you and I can't move",
  "(You lost it, oh-oh) you lost the key again (oh)",
  "Give me two more days, darling",
  "I keep calling his name until the sun comes up over the hills tonight",
  "Ketika hujan turun di kota kecil",
  "So l-listen up, we made it",
];

const KEYWORDS = new Set(["fn", "def", "function", "return", "let", "const", "self", "none", "null"]);

function codeWords(row) {
  const text = row.tokens.map((t) => t.text).join("");
  return text
    .replace(/([A-Z])/g, "_$1")
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w && !KEYWORDS.has(w));
}

for (const language of ["rust", "javascript", "python"]) {
  test(`${language}: every sung word appears once, in order, with nothing added`, () => {
    const lines = LINES.map((text, i) => ({ startMs: i * 4000, endMs: i * 4000 + 4000, text }));
    const program = buildProgram({
      meta: { title: "Test Song", artist: "Someone" },
      lyrics: { lines },
      status: "ok",
      dialect: getDialect(language),
      settings: { ...DEFAULT_SETTINGS, language },
    });
    const lyricRows = program.rows.filter((r) => r.lyricLength);
    assert.equal(lyricRows.length, LINES.length);
    lyricRows.forEach((row, i) => {
      const expected = tokenize(LINES[i]).flatMap((t) => t.w.split(/[^\p{L}\p{N}]+/u)).filter(Boolean);
      assert.deepEqual(codeWords(row), expected, `line ${i + 1}: ${LINES[i]}`);
    });
  });
}
