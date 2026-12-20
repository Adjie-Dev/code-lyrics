import { test } from "node:test";
import assert from "node:assert/strict";
import { cleanTitle, fetchLrclib } from "../src/core/lrclib.js";

test("cleanTitle drops Spotify edition notes", () => {
  assert.equal(cleanTitle("Night Drive - Remastered 2011"), "Night Drive");
  assert.equal(cleanTitle("Under Pressure (feat. David Bowie)"), "Under Pressure");
  assert.equal(cleanTitle("Hotel California - Live On MTV, 1994"), "Hotel California");
  assert.equal(cleanTitle("Somebody That I Used To Know"), "Somebody That I Used To Know");
  assert.equal(cleanTitle("Love - Me"), "Love - Me");
});

function fakeFetch(routes, calls) {
  return async (url) => {
    calls.push(url);
    const u = new URL(url);
    const key = `${u.pathname}|${u.searchParams.get("track_name")}`;
    const body = routes[key];
    if (body === undefined) return { ok: false, status: 404, json: async () => ({}) };
    return { ok: true, status: 200, json: async () => body };
  };
}

const meta = { title: "Night Drive - Remastered 2011", artist: "Some Band", album: "Late Hours", durationMs: 354000 };

test("falls back to the cleaned title when the raw one finds nothing", async () => {
  const calls = [];
  const fetchImpl = fakeFetch(
    {
      "/api/get|Night Drive": { duration: 354, syncedLyrics: "[00:00.50]The road is quiet now\n[00:04.00]Headlights on the hill" },
    },
    calls,
  );
  const r = await fetchLrclib(meta, { fetchImpl });
  assert.equal(r.synced, true);
  assert.equal(r.source, "LRCLIB");
  assert.equal(r.lines[0].text, "The road is quiet now");
  assert.ok(calls.some((c) => c.includes("track_name=Night+Drive&")));
});

test("search results with a far-off duration are ignored", async () => {
  const calls = [];
  const fetchImpl = fakeFetch(
    { "/api/search|Some Song": [{ duration: 400, syncedLyrics: "[00:01.00]wrong edit" }] },
    calls,
  );
  const r = await fetchLrclib({ title: "Some Song", artist: "Someone", durationMs: 200000 }, { fetchImpl });
  assert.equal(r, null);
});

test("server errors surface as exceptions", async () => {
  const fetchImpl = async () => ({ ok: false, status: 500, json: async () => ({}) });
  await assert.rejects(fetchLrclib(meta, { fetchImpl }), /LRCLIB 500/);
});
