import { test } from "node:test";
import assert from "node:assert/strict";
import { codeifyLine, tokenize, headerInfo } from "../src/core/codeify.js";
import { DIALECTS } from "../src/core/dialects/index.js";
import { buildProgram } from "../src/core/program.js";
import { normalizeSettings } from "../src/core/settings.js";
import { linesFromLrc } from "../src/core/lrc.js";
import { LRC, META } from "../dev/fixture.js";
import { findActiveIndex } from "../src/core/timing.js";

const code = (line, lang = "rust") => DIALECTS[lang].statement({ ...codeifyLine(line), effect: null }).map((t) => t.text).join("");

test("sentence shapes come out as calls, arguments and chains", () => {
  assert.equal(code("Nobody calls for me"), "nobody.calls_for(me);");
  assert.equal(code("They don't wanna watch me fall"), "they.dont_wanna_watch(me.fall());");
  assert.equal(code("They already bored of me, but too bad"), "they.already_bored_of(me).but(too_bad);");
  assert.equal(code("You could be my anchor, anchor"), "you.could_be(my_anchor, anchor);");
  assert.equal(code("'Cause I'm holding on"), "cause(im.holding_on());");
  assert.equal(code("Come bring me seven summers, darling"), "come.bring_me(7.summers(), darling);");
  assert.equal(
    code("Everybody just wants me to sit still and hope for an easy day"),
    "everybody.just_wants(me.to_sit_still()).and(hope.for_an_easy_day());",
  );
});

test("dialects spell the same line differently", () => {
  assert.equal(code("They don't wanna watch me fall", "javascript"), "they.dontWannaWatch(me.fall());");
  assert.equal(code("They don't wanna watch me fall", "python"), "they.dont_wanna_watch(me.fall())");
  assert.equal(code("Come bring me seven summers", "javascript"), "come.bringMe((7).summers());");
});

test("instrumental and symbol-only lines become comments", () => {
  assert.equal(code("♪"), "// ♪");
  assert.equal(code(""), "// ♪");
  assert.equal(code("♪", "python"), "# ♪");
});

test("single words are calls, long method names get split", () => {
  assert.equal(code("Yeah"), "yeah();");
  assert.equal(code("I keep on running down the empty road tonight"), "i.keep_on_running_down().the_empty_road_tonight();");
});

test("tokenize handles curly apostrophes, commas and non-latin text", () => {
  assert.deepEqual(
    tokenize("Don’t stop, now").map((t) => [t.w, t.comma]),
    [
      ["dont", false],
      ["stop", true],
      ["now", false],
    ],
  );
  assert.equal(tokenize("Aku cinta kamu").length, 3);
  assert.ok(code("夜に駆ける").endsWith(";"));
});

test("output is deterministic per line", () => {
  const a = codeifyLine("You could be my anchor, anchor");
  const b = codeifyLine("You could be my anchor, anchor");
  assert.deepEqual(a, b);
});

test("header comes from the title and strips feature tags", () => {
  assert.deepEqual(headerInfo({ title: "Anchor" }).words, ["anchor"]);
  assert.deepEqual(headerInfo({ title: "Some Song (feat. Another Artist) - Remastered 2011" }).words, ["some", "song"]);
});

test("program for the fixture has header, every lyric line and a footer, in time order", () => {
  const lyrics = linesFromLrc(LRC, META.durationMs);
  for (const lang of Object.keys(DIALECTS)) {
    const p = buildProgram({
      meta: META,
      lyrics,
      status: "ok",
      dialect: DIALECTS[lang],
      settings: normalizeSettings({ language: lang }),
    });
    assert.equal(p.rows[0].kind, "header");
    assert.equal(p.rows.filter((r) => r.kind === "lyric").length, lyrics.lines.length);
    for (let i = 1; i < p.rows.length; i++) assert.ok(p.rows[i].startMs >= p.rows[i - 1].startMs);
    for (const r of p.rows) {
      assert.equal(r.tokens.reduce((n, t) => n + t.text.length, 0), r.indentLength + r.typeLength);
    }
  }
  const rust = buildProgram({ meta: META, lyrics, status: "ok", dialect: DIALECTS.rust, settings: normalizeSettings({}) });
  assert.equal(rust.fileName, "anchor.rs");
  assert.deepEqual(rust.crumbs, ["src", "anchor.rs", "fn anchor"]);
  assert.equal(rust.rows[0].tokens.map((t) => t.text).join(""), `fn anchor() -> ${headerInfo(META).returnType} {`);
  assert.equal(rust.rows.at(-1).kind, "footer");
});

test("turning errors off removes squiggles and badges", () => {
  const lyrics = linesFromLrc(LRC, META.durationMs);
  const p = buildProgram({ meta: META, lyrics, status: "ok", dialect: DIALECTS.rust, settings: normalizeSettings({ errors: false }) });
  assert.ok(p.rows.every((r) => !r.badge && r.tokens.every((t) => !t.err)));
});

test("status rows explain missing lyrics", () => {
  const p = buildProgram({ meta: META, lyrics: null, status: "none", dialect: DIALECTS.rust, settings: normalizeSettings({}) });
  assert.match(p.rows[1].tokens.map((t) => t.text).join(""), /no lyrics found for "Anchor"/);
  // cursor rests on the status comment, the closing brace never becomes active
  assert.equal(findActiveIndex(p.rows, 10 * 60 * 1000), 1);
});
