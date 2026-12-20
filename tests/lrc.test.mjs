import { test } from "node:test";
import assert from "node:assert/strict";
import { parseLrc, linesFromLrc, linesFromSpotify, spreadPlainLines } from "../src/core/lrc.js";
import { findActiveIndex, typedFraction, visibleChars } from "../src/core/timing.js";

test("parses common timestamp shapes and skips metadata", () => {
  const r = parseLrc("[ar:Someone]\n[00:01.5]a\n[00:02.25]b\n[00:03.125]c\n[01:04]d\n[00:05:50]e");
  assert.equal(r.synced, true);
  assert.deepEqual(
    r.lines.map((l) => [l.startMs, l.text]),
    [
      [1500, "a"],
      [2250, "b"],
      [3125, "c"],
      [5500, "e"],
      [64000, "d"],
    ],
  );
});

test("repeated timestamps on one line expand and sort", () => {
  const r = parseLrc("[00:10.00][00:30.00]chorus\n[00:20.00]verse");
  assert.deepEqual(
    r.lines.map((l) => l.text),
    ["chorus", "verse", "chorus"],
  );
});

test("offset tag shifts lines earlier", () => {
  const r = parseLrc("[offset:+500]\n[00:02.00]x");
  assert.equal(r.lines[0].startMs, 1500);
});

test("text without tags is treated as unsynced and spread over the track", () => {
  const r = linesFromLrc("first\nsecond\n\nthird", 60000);
  assert.equal(r.synced, false);
  assert.equal(r.lines.length, 3);
  assert.ok(r.lines.every((l, i, a) => i === 0 || l.startMs > a[i - 1].startMs));
  assert.ok(r.lines.at(-1).endMs <= 60000);
});

test("end of each line is the next line start, last one ends with the track", () => {
  const r = linesFromLrc("[00:01.00]a\n[00:04.00]b", 10000);
  assert.deepEqual(
    r.lines.map((l) => [l.startMs, l.endMs]),
    [
      [1000, 4000],
      [4000, 10000],
    ],
  );
});

test("Spotify payload: line synced", () => {
  const body = {
    lyrics: {
      syncType: "LINE_SYNCED",
      lines: [
        { startTimeMs: "1200", words: "Nobody calls for me", syllables: [] },
        { startTimeMs: "3400", words: "They don't wanna watch me fall", syllables: [] },
      ],
    },
  };
  const r = linesFromSpotify(body, 9000);
  assert.equal(r.synced, true);
  assert.deepEqual(
    r.lines.map((l) => [l.startMs, l.endMs, l.text]),
    [
      [1200, 3400, "Nobody calls for me"],
      [3400, 9000, "They don't wanna watch me fall"],
    ],
  );
  assert.equal(r.lines[0].syllables, undefined);
});

test("Spotify payload: unsynced and empty", () => {
  const r = linesFromSpotify({ lyrics: { syncType: "UNSYNCED", lines: [{ startTimeMs: "0", words: "a" }] } }, 10000);
  assert.equal(r.synced, false);
  assert.equal(linesFromSpotify({}, 1000), null);
  assert.equal(linesFromSpotify({ lyrics: { lines: [] } }, 1000), null);
});

test("spreadPlainLines handles unknown duration", () => {
  const r = spreadPlainLines(["a", "b"], 0);
  assert.equal(r.length, 2);
  assert.ok(r[1].startMs > r[0].startMs);
});

test("findActiveIndex picks the last started row", () => {
  const rows = [{ startMs: -Infinity }, { startMs: 1000 }, { startMs: 3000 }];
  assert.equal(findActiveIndex(rows, 0), 0);
  assert.equal(findActiveIndex(rows, 1000), 1);
  assert.equal(findActiveIndex(rows, 2999), 1);
  assert.equal(findActiveIndex(rows, 99999), 2);
});

test("typing finishes before the next line and never goes backwards", () => {
  const row = { startMs: 1000, endMs: 3000, lyricLength: 20, typeLength: 24, indentLength: 4 };
  let prev = -1;
  for (let t = 0; t <= 3500; t += 50) {
    const n = visibleChars(row, t);
    assert.ok(n >= prev);
    prev = n;
  }
  assert.equal(visibleChars(row, 999), 4);
  assert.equal(visibleChars(row, 1000 + 2000 * 0.85), 28);
});

test("syllable timing drives the fraction when present", () => {
  const row = {
    startMs: 0,
    endMs: 2000,
    syllables: [
      { startMs: 0, endMs: 1000, chars: 2 },
      { startMs: 1000, endMs: 2000, chars: 2 },
    ],
  };
  assert.equal(typedFraction(row, 1000), 0.5);
  assert.equal(typedFraction(row, 500), 0.25);
});
