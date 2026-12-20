import { linesFromLrc } from "./lrc.js";

const BASE = "https://lrclib.net/api";

function score(entry, meta) {
  const durSec = meta.durationMs / 1000;
  let s = 0;
  if (entry.syncedLyrics) s += 100;
  else if (entry.plainLyrics) s += 20;
  if (durSec > 0 && entry.duration) s -= Math.min(60, Math.abs(entry.duration - durSec) * 4);
  return s;
}

function toResult(entry, meta) {
  if (!entry) return null;
  if (entry.instrumental) return { synced: true, lines: [], instrumental: true, source: "LRCLIB" };
  const text = entry.syncedLyrics || entry.plainLyrics;
  if (!text) return null;
  const parsed = linesFromLrc(text, meta.durationMs);
  return parsed ? { ...parsed, source: "LRCLIB" } : null;
}

async function getJson(fetchImpl, url, signal) {
  const res = await fetchImpl(url, { signal, headers: { Accept: "application/json" } });
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`LRCLIB ${res.status}`);
  return res.json();
}

// Spotify titles carry edition notes ("- Remastered 2011", "(feat. X)") that LRCLIB often lacks.
export function cleanTitle(title) {
  return String(title ?? "")
    .replace(/\s*[([][^)\]]*\b(feat\.?|ft\.|with|remaster(ed)?|version|live|edit|mix|mono|stereo|demo|acoustic)\b[^)\]]*[)\]]/gi, "")
    .replace(/\s+-\s+.*\b(remaster(ed)?|version|live|edit|mix|mono|stereo|demo|acoustic|from|single|radio)\b.*$/i, "")
    .trim();
}

// meta: { title, artist, album, durationMs }. Returns normalized lyrics or null.
export async function fetchLrclib(meta, opts = {}) {
  if (!meta?.title) return null;
  const first = await fetchForTitle(meta, meta.title, opts);
  if (first?.synced) return first;
  const cleaned = cleanTitle(meta.title);
  if (cleaned && cleaned !== meta.title) {
    const second = await fetchForTitle(meta, cleaned, opts);
    if (second && (second.synced || !first)) return second;
  }
  return first;
}

async function fetchForTitle(meta, title, { fetchImpl = fetch, signal } = {}) {
  const q = (o) => new URLSearchParams(Object.entries(o).filter(([, v]) => v !== undefined && v !== "")).toString();

  if (meta.artist && meta.durationMs > 0) {
    const exact = await getJson(
      fetchImpl,
      `${BASE}/get?${q({
        track_name: title,
        artist_name: meta.artist,
        album_name: meta.album,
        duration: Math.round(meta.durationMs / 1000),
      })}`,
      signal,
    );
    const r = toResult(exact, meta);
    if (r && r.synced) return r;
  }

  const list = await getJson(fetchImpl, `${BASE}/search?${q({ track_name: title, artist_name: meta.artist })}`, signal);
  if (!Array.isArray(list) || !list.length) return null;
  // Synced lyrics from a different edit of the song drift badly, so drop far-off durations.
  const durSec = meta.durationMs / 1000;
  const close = durSec > 0 ? list.filter((e) => !e.duration || Math.abs(e.duration - durSec) <= 8) : list;
  if (!close.length) return null;
  const best = [...close].sort((a, b) => score(b, meta) - score(a, meta))[0];
  return toResult(best, meta);
}
