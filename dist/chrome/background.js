(() => {
  // src/core/lrc.js
  var TIME_TAG = /\[(\d{1,3}):(\d{1,2})(?:[.:](\d{1,3}))?\]/g;
  var OFFSET_TAG = /^\[offset:\s*([+-]?\d+)\s*\]$/i;
  var META_TAG = /^\[[a-z]+:.*\]$/i;
  function tagToMs(min, sec, frac) {
    let ms = 0;
    if (frac) ms = Number(frac.padEnd(3, "0").slice(0, 3));
    return Number(min) * 6e4 + Number(sec) * 1e3 + ms;
  }
  function parseLrc(text) {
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
    for (const l of out) l.startMs = Math.max(0, l.startMs - offset);
    out.sort((a, b) => a.startMs - b.startMs);
    return { synced: true, lines: out };
  }
  function finalizeLines(lines, durationMs) {
    const sorted = [...lines].sort((a, b) => a.startMs - b.startMs);
    return sorted.map((l, i) => {
      const next = sorted[i + 1];
      const fallbackEnd = durationMs > l.startMs ? durationMs : l.startMs + 6e3;
      return { ...l, endMs: next ? next.startMs : fallbackEnd };
    });
  }
  function spreadPlainLines(texts, durationMs) {
    const usable = texts.filter((t) => t.trim());
    if (!usable.length) return [];
    const total = durationMs > 0 ? durationMs : usable.length * 4e3;
    const lead = Math.min(8e3, total * 0.05);
    const step = (total - lead * 2) / usable.length;
    return usable.map((text, i) => {
      const startMs = Math.round(lead + i * step);
      return { startMs, endMs: Math.round(startMs + step), text };
    });
  }
  function linesFromLrc(text, durationMs) {
    const parsed = parseLrc(text);
    if (!parsed.lines.length) return null;
    if (!parsed.synced) {
      return { synced: false, lines: spreadPlainLines(parsed.lines.map((l) => l.text), durationMs) };
    }
    return { synced: true, lines: finalizeLines(parsed.lines, durationMs) };
  }

  // src/core/lrclib.js
  var BASE = "https://lrclib.net/api";
  function score(entry, meta) {
    const durSec = meta.durationMs / 1e3;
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
  function cleanTitle(title) {
    return String(title ?? "").replace(/\s*[([][^)\]]*\b(feat\.?|ft\.|with|remaster(ed)?|version|live|edit|mix|mono|stereo|demo|acoustic)\b[^)\]]*[)\]]/gi, "").replace(/\s+-\s+.*\b(remaster(ed)?|version|live|edit|mix|mono|stereo|demo|acoustic|from|single|radio)\b.*$/i, "").trim();
  }
  async function fetchLrclib(meta, opts = {}) {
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
    const q = (o) => new URLSearchParams(Object.entries(o).filter(([, v]) => v !== void 0 && v !== "")).toString();
    if (meta.artist && meta.durationMs > 0) {
      const exact = await getJson(
        fetchImpl,
        `${BASE}/get?${q({
          track_name: title,
          artist_name: meta.artist,
          album_name: meta.album,
          duration: Math.round(meta.durationMs / 1e3)
        })}`,
        signal
      );
      const r = toResult(exact, meta);
      if (r && r.synced) return r;
    }
    const list = await getJson(fetchImpl, `${BASE}/search?${q({ track_name: title, artist_name: meta.artist })}`, signal);
    if (!Array.isArray(list) || !list.length) return null;
    const durSec = meta.durationMs / 1e3;
    const close = durSec > 0 ? list.filter((e) => !e.duration || Math.abs(e.duration - durSec) <= 8) : list;
    if (!close.length) return null;
    const best = [...close].sort((a, b) => score(b, meta) - score(a, meta))[0];
    return toResult(best, meta);
  }

  // src/chrome/background.js
  var cache = /* @__PURE__ */ new Map();
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type !== "lyrics") return false;
    const m = msg.meta ?? {};
    const key = `${m.title}|${m.artist}|${Math.round((m.durationMs || 0) / 1e3)}`;
    const run = cache.has(key) ? Promise.resolve(cache.get(key)) : fetchLrclib(m);
    run.then((result) => {
      cache.set(key, result);
      if (cache.size > 100) cache.delete(cache.keys().next().value);
      sendResponse({ ok: true, result });
    }).catch((err) => sendResponse({ ok: false, error: String(err?.message ?? err) }));
    return true;
  });
  async function toggleInTab(tab) {
    const target = tab?.id ? tab : (await chrome.tabs.query({ active: true, currentWindow: true }))[0];
    if (!target?.id || !target.url?.startsWith("https://open.spotify.com/")) return false;
    try {
      await chrome.tabs.sendMessage(target.id, { type: "toggle" });
      return true;
    } catch {
      return false;
    }
  }
  chrome.commands.onCommand.addListener((command, tab) => {
    if (command === "toggle-overlay") toggleInTab(tab);
  });
  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg?.type !== "toggle-active-tab") return false;
    toggleInTab().then((ok) => sendResponse({ ok }));
    return true;
  });
})();
