// Lyrics normalization. Every source ends up as:
// { synced: boolean, lines: [{ startMs, endMs, text, syllables? }] }
// syllables, when present, is [{ startMs, endMs, chars }] in lyric-text characters.

const TIME_TAG = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
const OFFSET_TAG = /^\[offset:\s*([+-]?\d+)\s*\]$/i;
const META_TAG = /^\[[a-z]+:.*\]$/i;

function tagToMs(min, sec, frac) {
  let ms = 0;
  if (frac) ms = Number(frac.padEnd(3, "0").slice(0, 3));
  return Number(min) * 60000 + Number(sec) * 1000 + ms;
}

export function parseLrc(text) {
  const out = [];
  let offset = 0;
  let sawTag = false;
  const plain = [];

  for (const raw of String(text ?? "").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;

    const off = line.match(OFFSET_TAG);
    if (off) {
      offset = Number(off[1]);
      continue;
    }

    TIME_TAG.lastIndex = 0;
    const stamps = [];
    let m;
    let lastEnd = 0;
    while ((m = TIME_TAG.exec(line)) && m.index === lastEnd) {
      stamps.push(tagToMs(m[1], m[2], m[3]));
      lastEnd = TIME_TAG.lastIndex;
    }

    if (stamps.length) {
      sawTag = true;
      const lyric = line.slice(lastEnd).trim();
      for (const s of stamps) out.push({ startMs: s, text: lyric });
      continue;
    }
    if (META_TAG.test(line)) continue;
    plain.push(line);
  }

  if (!sawTag) return { synced: false, lines: plain.map((t) => ({ startMs: 0, text: t })) };

  // LRC offset: positive value means lyrics should appear earlier.
  for (const l of out) l.startMs = Math.max(0, l.startMs - offset);
  out.sort((a, b) => a.startMs - b.startMs);
  return { synced: true, lines: out };
}

// Fill in endMs. The last line ends with the track (or 6s later if unknown).
export function finalizeLines(lines, durationMs) {
  const sorted = [...lines].sort((a, b) => a.startMs - b.startMs);
  return sorted.map((l, i) => {
    const next = sorted[i + 1];
    const fallbackEnd = durationMs > l.startMs ? durationMs : l.startMs + 6000;
    return { ...l, endMs: next ? next.startMs : fallbackEnd };
  });
}

// Unsynced lyrics: spread lines evenly over the track so they still get typed out.
export function spreadPlainLines(texts, durationMs) {
  const usable = texts.filter((t) => t.trim());
  if (!usable.length) return [];
  const total = durationMs > 0 ? durationMs : usable.length * 4000;
  const lead = Math.min(8000, total * 0.05);
  const step = (total - lead * 2) / usable.length;
  return usable.map((text, i) => {
    const startMs = Math.round(lead + i * step);
    return { startMs, endMs: Math.round(startMs + step), text };
  });
}

export function linesFromLrc(text, durationMs) {
  const parsed = parseLrc(text);
  if (!parsed.lines.length) return null;
  if (!parsed.synced) {
    return { synced: false, lines: spreadPlainLines(parsed.lines.map((l) => l.text), durationMs) };
  }
  return { synced: true, lines: finalizeLines(parsed.lines, durationMs) };
}

// Spotify color-lyrics v2 payload ({ lyrics: { syncType, lines: [...] } }).
export function linesFromSpotify(body, durationMs) {
  const lyrics = body?.lyrics;
  if (!lyrics || !Array.isArray(lyrics.lines) || !lyrics.lines.length) return null;

  if (lyrics.syncType === "UNSYNCED") {
    return { synced: false, lines: spreadPlainLines(lyrics.lines.map((l) => l.words ?? ""), durationMs) };
  }

  const lines = lyrics.lines
    .map((l) => {
      const startMs = Number(l.startTimeMs);
      const text = String(l.words ?? "").trim();
      const line = { startMs, text };
      const syl = toSyllables(l.syllables, startMs);
      if (syl) line.syllables = syl;
      return line;
    })
    .filter((l) => Number.isFinite(l.startMs));

  return { synced: true, lines: finalizeLines(lines, durationMs) };
}

// Syllable timing is only used when every entry carries a start time and a char count.
function toSyllables(list, lineStart) {
  if (!Array.isArray(list) || !list.length) return null;
  const out = [];
  for (const s of list) {
    const startMs = Number(s.startTimeMs);
    const chars = Number(s.numChars ?? s.charCount);
    if (!Number.isFinite(startMs) || !Number.isFinite(chars) || chars <= 0) return null;
    out.push({ startMs: Math.max(startMs, lineStart), chars });
  }
  for (let i = 0; i < out.length; i++) {
    const next = out[i + 1];
    out[i].endMs = next ? next.startMs : out[i].startMs + 400;
  }
  return out;
}
