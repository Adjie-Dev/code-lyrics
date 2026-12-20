import { codeifyLine, headerInfo } from "./codeify.js";
import { commentTokens, tok } from "./dialects/emit.js";

const tokensLength = (tokens) => tokens.reduce((n, t) => n + t.text.length, 0);

function row(tokens, extra) {
  const indentLength = extra.indentLength ?? 0;
  const all = indentLength ? [tok(" ".repeat(indentLength), "ws"), ...tokens] : tokens;
  return {
    tokens: all,
    indentLength,
    typeLength: tokensLength(tokens),
    startMs: -Infinity,
    endMs: -Infinity,
    instant: true,
    badge: null,
    ...extra,
  };
}

// Lays out the whole "file" for a track: header, one row per lyric line, closing brace.
// lyrics: { synced, lines } or null; status: "loading" | "ok" | "none" | "error"
export function buildProgram({ meta, lyrics, status, dialect, settings }) {
  const head = headerInfo(meta);
  const rows = [row(dialect.header(head), { kind: "header" })];
  const indent = dialect.indent;
  const note = (text) => rows.push(row(commentTokens(dialect, text), { kind: "note", indentLength: indent }));

  if (status === "idle") note("play a song to start");
  else if (status === "loading") note("fetching lyrics…");
  else if (status === "error") note("could not load lyrics, check your connection");
  else if (status !== "ok" || !lyrics || !lyrics.lines.length) note(`no lyrics found for "${meta?.title ?? "this track"}"`);

  if (status === "ok" && lyrics?.lines.length) {
    if (!lyrics.synced) note("lyrics are not time-synced, typing at an even pace");

    for (const line of lyrics.lines) {
      const ir = codeifyLine(line.text);
      let tokens = dialect.statement(ir);
      if (!settings.errors) tokens = tokens.map((t) => (t.err ? { ...t, err: false } : t));
      rows.push(
        row(tokens, {
          kind: ir.kind === "comment" ? "comment" : "lyric",
          indentLength: indent,
          startMs: line.startMs,
          endMs: line.endMs,
          syllables: line.syllables,
          lyricLength: line.text.length,
          instant: false,
          badge: settings.errors && ir.effect === "badge" ? dialect.badge : null,
          text: line.text,
        }),
      );
    }

    // Without word timing, the typing pace comes from the song itself: the median time per
    // character across its lines. A ballad types slowly, a fast song quickly.
    const lyricRows = rows.filter((r) => r.kind === "lyric" && r.lyricLength >= 3 && Number.isFinite(r.endMs) && r.endMs > r.startMs);
    if (lyricRows.length) {
      const rates = lyricRows.map((r) => (r.endMs - r.startMs) / r.lyricLength).sort((a, b) => a - b);
      const median = rates[Math.floor(rates.length / 2)];
      const msPerChar = Math.min(450, Math.max(35, median));
      for (const r of lyricRows) r.msPerChar = msPerChar;
    }
  }

  // The closing brace appears once the last lyric line is done; with no lyrics it stays
  // hidden so the cursor rests on the status comment.
  const footer = dialect.footer(head);
  if (footer) {
    const last = rows[rows.length - 1];
    const endsAt = last.kind === "lyric" || last.kind === "comment" ? last.endMs : Infinity;
    rows.push(row(footer, { kind: "footer", startMs: endsAt, endMs: endsAt }));
  }

  return {
    fileName: dialect.fileName(head),
    crumbs: dialect.crumbs(head),
    rows,
  };
}
