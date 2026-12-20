// Index of the last row whose startMs <= pos, or -1.
export function findActiveIndex(rows, pos) {
  let lo = 0;
  let hi = rows.length - 1;
  let ans = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (rows[mid].startMs <= pos) {
      ans = mid;
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return ans;
}

// How far through the sung text we are, 0..1.
export function typedFraction(row, pos) {
  if (pos <= row.startMs) return 0;
  if (pos >= row.endMs) return 1;

  if (row.syllables && row.syllables.length) {
    const total = row.syllables.reduce((n, s) => n + s.chars, 0);
    let done = 0;
    for (const s of row.syllables) {
      if (pos >= s.endMs) {
        done += s.chars;
        continue;
      }
      if (pos > s.startMs) done += s.chars * ((pos - s.startMs) / Math.max(1, s.endMs - s.startMs));
      break;
    }
    return Math.min(1, done / total);
  }

  // Without word timing, type at the song's own pace (see program.js), always done just
  // before the next line starts.
  const lineMs = row.endMs - row.startMs;
  const len = Math.max(1, row.lyricLength ?? row.typeLength ?? 1);
  // Never faster than the steady pace that matches the reference video; slower when the
  // song itself is slower.
  const steady = len * 75 + 400;
  const singMs = row.msPerChar ? Math.max(steady, len * row.msPerChar) : steady;
  const typeMs = Math.max(250, Math.min(lineMs * 0.85, singMs));
  return Math.min(1, (pos - row.startMs) / typeMs);
}

// Number of code characters visible on a row at a given position.
export function visibleChars(row, pos) {
  const n = row.typeLength;
  if (row.instant) return pos >= row.startMs ? row.indentLength + n : 0;
  return row.indentLength + Math.round(typedFraction(row, pos) * n);
}
