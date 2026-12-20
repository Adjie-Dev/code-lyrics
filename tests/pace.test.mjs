import { test } from "node:test";
import assert from "node:assert/strict";
import { buildProgram } from "../src/core/program.js";
import { getDialect } from "../src/core/dialects/index.js";
import { DEFAULT_SETTINGS } from "../src/core/settings.js";
import { typedFraction } from "../src/core/timing.js";

// Lines of a given length and spacing; the text itself does not matter for pacing.
function song(spec) {
  let t = 5000;
  const lines = spec.map(([chars, ms]) => {
    const line = { startMs: t, endMs: t + ms, text: "a".repeat(chars - 1).replace(/(.{5})/g, "$1 ") };
    line.text = line.text.slice(0, chars);
    t += ms;
    return line;
  });
  const p = buildProgram({
    meta: { title: "Pace" },
    lyrics: { synced: true, lines },
    status: "ok",
    dialect: getDialect("rust"),
    settings: { ...DEFAULT_SETTINGS },
  });
  return p.rows.filter((r) => r.lyricLength);
}

test("slow ballad: a 23 character line over 6.5s is not finished after 2.5s", () => {
  const rows = song(Array.from({ length: 12 }, () => [23, 6500]));
  const r = rows[3];
  assert.ok(typedFraction(r, r.startMs + 2500) < 0.5, `got ${typedFraction(r, r.startMs + 2500)}`);
  assert.ok(typedFraction(r, r.endMs - 200) === 1, "done just before the next line");
});

test("fast song keeps the reference video pace: done before the next line, not long before", () => {
  // shapes of the opening lines of the reference video: [chars, line ms]
  const rows = song([[20, 2200], [28, 1900], [60, 3500], [29, 1800], [24, 1800], [37, 1600], [26, 1800], [28, 2000], [32, 2000]]);
  for (const r of rows) {
    const lineMs = r.endMs - r.startMs;
    assert.equal(typedFraction(r, r.endMs - 1), 1);
    assert.ok(typedFraction(r, r.startMs + lineMs * 0.6) < 1, "still typing at 60% of the line");
  }
});

test("a line followed by a long instrumental break types at the song's pace, not across the break", () => {
  const spec = Array.from({ length: 10 }, () => [30, 3000]);
  spec[5] = [30, 20000];
  const rows = song(spec);
  const r = rows[5];
  assert.equal(typedFraction(r, r.startMs + 4500), 1, "finished well before the break ends");
  assert.ok(typedFraction(r, r.startMs + 1500) < 1);
});

test("same pace for every line of one song", () => {
  const rows = song([[20, 3000], [40, 6000], [30, 4500], [20, 3000], [40, 6000]]);
  const speed = (r) => (r.startMs + 1000 <= r.endMs ? typedFraction(r, r.startMs + 1000) * r.lyricLength : null);
  const a = speed(rows[0]);
  for (const r of rows) assert.ok(Math.abs(speed(r) - a) < 0.6, "chars typed in the first second match");
});

test("never types faster than the steady pace, even in a dense song", () => {
  const rows = song([[54, 7900], ...Array.from({ length: 9 }, () => [40, 2400])]);
  const r = rows[0];
  const steadyMs = 54 * 75 + 400;
  assert.ok(typedFraction(r, r.startMs + steadyMs * 0.9) < 1);
});
