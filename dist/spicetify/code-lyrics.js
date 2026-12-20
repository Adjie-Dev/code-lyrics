(() => {
  // src/core/styles.css
  var styles_default = ':host {\n  all: initial;\n}\n\n.cl-overlay {\n  --bg: #040506;\n  --dim: #59606c;\n  --hud: #8a919c;\n  --c-kw: #ff4f64;\n  --c-fn: #ffc93c;\n  --c-type: #34d399;\n  --c-num: #ff7a45;\n  --c-punct: #c3cad6;\n  --c-cmt: #5d6675;\n  --c0: #22d3ee;\n  --c1: #60a5fa;\n  --c2: #a78bfa;\n  --c3: #f472b6;\n  --c4: #fb923c;\n  --c5: #4ade80;\n  --c6: #facc15;\n  --c7: #f87171;\n  --b0: #facc15;\n  --b1: #e879f9;\n  --b2: #38bdf8;\n\n  position: absolute;\n  inset: 0;\n  overflow: hidden;\n  background: var(--bg);\n  color: var(--c-punct);\n  font-family: "JetBrains Mono", "Cascadia Code", "Fira Code", "SF Mono", Consolas, monospace;\n  font-variant-ligatures: none;\n  -webkit-font-smoothing: antialiased;\n  animation: cl-in 220ms ease-out;\n}\n\n.cl-overlay:focus {\n  outline: none;\n}\n\n@keyframes cl-in {\n  from { opacity: 0; }\n}\n\n.cl-stage {\n  position: absolute;\n  inset: 0;\n  perspective: 1100px;\n  perspective-origin: 50% 45%;\n}\n\n.cl-plane {\n  position: absolute;\n  inset: 0;\n  transform-origin: 50% 48%;\n  transform-style: preserve-3d;\n}\n\n.cl-world {\n  position: absolute;\n  left: 0;\n  top: 0;\n  will-change: transform;\n}\n\n.cl-file,\n.cl-crumbs {\n  position: absolute;\n  left: 0;\n  white-space: pre;\n  color: var(--dim);\n  font-weight: 500;\n  transition: opacity 420ms ease-out, filter 420ms ease-out;\n}\n\n.cl-file {\n  font-size: 0.42em;\n  color: #3f4652;\n}\n\n.cl-crumbs {\n  font-size: 0.34em;\n}\n\n.cl-crumbs .sep {\n  padding: 0 0.9em;\n  opacity: 0.7;\n}\n\n.cl-line {\n  position: absolute;\n  left: 0;\n  white-space: pre;\n  font-weight: 600;\n  isolation: isolate;\n  transition: opacity 420ms ease-out, filter 420ms ease-out;\n}\n\n.cl-line.active {\n  font-weight: 700;\n}\n\n.cl-line.active::before {\n  content: "";\n  position: absolute;\n  z-index: -1;\n  top: -0.16em;\n  bottom: -0.16em;\n  left: -200vw;\n  right: -200vw;\n  background: rgba(148, 178, 214, 0.075);\n  border-top: 1px solid rgba(170, 196, 230, 0.13);\n  border-bottom: 1px solid rgba(170, 196, 230, 0.1);\n}\n\n.cl-overlay.reflect .cl-line.active {\n  -webkit-box-reflect: below 0.12em linear-gradient(transparent 30%, rgba(255, 255, 255, 0.28));\n}\n\n.kw { color: var(--c-kw); }\n.fn { color: var(--c-fn); }\n.type { color: var(--c-type); }\n.num { color: var(--c-num); }\n.punct { color: var(--c-punct); }\n.cmt { color: var(--c-cmt); font-style: italic; font-weight: 500; }\n.c0 { color: var(--c0); }\n.c1 { color: var(--c1); }\n.c2 { color: var(--c2); }\n.c3 { color: var(--c3); }\n.c4 { color: var(--c4); }\n.c5 { color: var(--c5); }\n.c6 { color: var(--c6); }\n.c7 { color: var(--c7); }\n.b0 { color: var(--b0); }\n.b1 { color: var(--b1); }\n.b2 { color: var(--b2); }\n\n.err {\n  color: var(--c-kw);\n  text-decoration: underline wavy var(--c-kw);\n  text-decoration-thickness: 0.06em;\n  text-underline-offset: 0.18em;\n}\n\n.cl-caret {\n  display: inline-block;\n  width: 0.09em;\n  height: 1.08em;\n  margin-left: 0.04em;\n  vertical-align: -0.2em;\n  background: currentColor;\n  border-radius: 1px;\n}\n\n.cl-line.idle .cl-caret {\n  animation: cl-blink 1.06s steps(1) infinite;\n}\n\n@keyframes cl-blink {\n  50% { opacity: 0; }\n}\n\n.cl-badge {\n  display: inline-block;\n  margin-left: 0.7em;\n  padding: 0.18em 0.5em;\n  vertical-align: 0.2em;\n  font-size: 0.4em;\n  font-weight: 600;\n  font-style: normal;\n  color: #ffd6da;\n  background: rgba(220, 38, 58, 0.78);\n  border-radius: 0.3em;\n  text-decoration: none;\n}\n\n.cl-vignette {\n  position: absolute;\n  inset: 0;\n  pointer-events: none;\n  background:\n    linear-gradient(to bottom, var(--bg) 0%, transparent 14%, transparent 80%, var(--bg) 100%),\n    radial-gradient(120% 90% at 45% 48%, transparent 55%, rgba(0, 0, 0, 0.7) 100%);\n}\n\n/* HUD */\n\n.cl-hud {\n  position: absolute;\n  top: 0;\n  left: 0;\n  right: 0;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 16px;\n  padding: 18px 20px;\n  font: 500 13px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif;\n  color: var(--hud);\n}\n\n.cl-now {\n  display: flex;\n  align-items: baseline;\n  gap: 10px;\n  min-width: 0;\n}\n\n.cl-now span {\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n\n.cl-title {\n  color: #c9ced6;\n}\n\n.cl-source {\n  font-size: 11px;\n  color: #5d6470;\n  font-variant-numeric: tabular-nums;\n}\n\n.cl-actions {\n  display: flex;\n  gap: 6px;\n  flex-shrink: 0;\n}\n\n.cl-btn {\n  display: grid;\n  place-items: center;\n  width: 36px;\n  height: 36px;\n  padding: 0;\n  border: 0;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--hud);\n  cursor: pointer;\n  transition: background-color 150ms ease-out, color 150ms ease-out;\n}\n\n.cl-btn:hover {\n  background: rgba(255, 255, 255, 0.07);\n  color: #e6e9ee;\n}\n\n.cl-btn:focus-visible,\n.cl-form :focus-visible {\n  outline: 2px solid #60a5fa;\n  outline-offset: 2px;\n}\n\n.cl-btn svg {\n  width: 18px;\n  height: 18px;\n}\n\n.cl-btn-label {\n  display: flex;\n  gap: 6px;\n  width: auto;\n  padding: 0 12px 0 10px;\n  background: rgba(255, 255, 255, 0.08);\n  color: #e6e9ee;\n  font: 600 13px/1 system-ui, -apple-system, "Segoe UI", sans-serif;\n}\n\n.cl-btn-label:hover {\n  background: rgba(255, 255, 255, 0.16);\n}\n\n.cl-btn[aria-expanded="true"] {\n  background: rgba(255, 255, 255, 0.1);\n  color: #e6e9ee;\n}\n\n/* Settings panel */\n\n.cl-panel {\n  position: absolute;\n  top: 64px;\n  right: 20px;\n  width: min(300px, calc(100vw - 40px));\n  padding: 16px;\n  background: #0d1015;\n  border: 1px solid #1d232c;\n  border-radius: 10px;\n  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);\n  font: 13px/1.4 system-ui, -apple-system, "Segoe UI", sans-serif;\n  color: #c9ced6;\n}\n\n.cl-panel[hidden] {\n  display: none;\n}\n\n.cl-panel h2 {\n  margin: 0 0 12px;\n  font-size: 13px;\n  font-weight: 600;\n  color: #e6e9ee;\n}\n\n.cl-form {\n  display: grid;\n  gap: 12px;\n}\n\n.cl-field {\n  display: grid;\n  gap: 6px;\n}\n\n.cl-field-checkbox {\n  grid-template-columns: auto 1fr;\n  align-items: center;\n  gap: 10px;\n}\n\n.cl-form label {\n  color: #aab1bc;\n  cursor: pointer;\n}\n\n.cl-form select {\n  height: 32px;\n  padding: 0 8px;\n  border: 1px solid #252c36;\n  border-radius: 6px;\n  background: #141820;\n  color: #e6e9ee;\n  font: inherit;\n}\n\n.cl-form input[type="range"] {\n  width: 100%;\n  accent-color: #60a5fa;\n}\n\n.cl-form input[type="checkbox"] {\n  width: 16px;\n  height: 16px;\n  margin: 0;\n  accent-color: #60a5fa;\n}\n\n.cl-sr {\n  position: absolute;\n  width: 1px;\n  height: 1px;\n  overflow: hidden;\n  clip: rect(0 0 0 0);\n  white-space: nowrap;\n}\n\n@media (prefers-reduced-motion: reduce) {\n  .cl-overlay,\n  .cl-line,\n  .cl-file,\n  .cl-crumbs {\n    animation: none;\n    transition: none;\n  }\n  .cl-line.idle .cl-caret {\n    animation: none;\n  }\n}\n';

  // src/core/codeify.js
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }
  var PRONOUN_ARGS = /* @__PURE__ */ new Set(["me", "you", "him", "her", "us", "them", "it", "myself", "yourself", "ya", "u"]);
  var POSSESSIVES = /* @__PURE__ */ new Set(["my", "your", "his", "our", "their", "its", "ur"]);
  var CONJUNCTIONS = /* @__PURE__ */ new Set([
    "but",
    "and",
    "cause",
    "because",
    "so",
    "or",
    "then",
    "when",
    "if",
    "til",
    "till",
    "until",
    "while",
    "though"
  ]);
  var NUMBER_WORDS = {
    zero: 0,
    one: 1,
    two: 2,
    three: 3,
    four: 4,
    five: 5,
    six: 6,
    seven: 7,
    eight: 8,
    nine: 9,
    ten: 10,
    eleven: 11,
    twelve: 12,
    twenty: 20,
    hundred: 100,
    thousand: 1e3,
    million: 1e6
  };
  var MAX_METHOD_WORDS = 4;
  var MAX_DEPTH = 2;
  function tokenize(text) {
    const words = [];
    const cleaned = String(text ?? "").normalize("NFKC").replace(/[\u2018\u2019\u02bc`]/g, "'").replace(/\([^)]*\)/g, (m2) => m2.slice(1, -1));
    const re = /[\p{L}\p{N}']+|,/gu;
    let m;
    while (m = re.exec(cleaned)) {
      if (m[0] === ",") {
        if (words.length) words[words.length - 1].comma = true;
        continue;
      }
      let w = m[0].toLocaleLowerCase().replace(/^'+|'+$/g, "");
      if (w === "cause" || m[0].toLowerCase() === "'cause" || w === "cuz" || w === "cos") w = "cause";
      w = w.replace(/'/g, "");
      if (!w) continue;
      if (w in NUMBER_WORDS) w = String(NUMBER_WORDS[w]);
      words.push({ w, comma: false });
    }
    return words;
  }
  var isNum = (t) => /^\d+$/.test(t.w);
  var isConj = (t) => CONJUNCTIONS.has(t.w);
  var isPronoun = (t) => PRONOUN_ARGS.has(t.w);
  var isPossessive = (t) => POSSESSIVES.has(t.w);
  function untilConj(tokens, from) {
    let i = from;
    while (i < tokens.length && !isConj(tokens[i])) i++;
    return i;
  }
  var ident = (words) => ({ t: "id", words });
  function numberArg(tokens, i) {
    const next = tokens[i + 1];
    if (next && !isConj(next) && !isPronoun(next) && !isNum(next)) {
      return { arg: { t: "numcall", v: tokens[i].w, words: [next.w] }, next: i + 2, comma: next.comma };
    }
    return { arg: { t: "num", v: tokens[i].w }, next: i + 1, comma: tokens[i].comma };
  }
  function buildExpr(tokens, depth) {
    if (!tokens.length) return null;
    let i = 0;
    let recv = null;
    const chain = [];
    if (isConj(tokens[0])) {
      const call = { t: "call", name: [tokens[0].w], args: [] };
      const rest = tokens.slice(1);
      const sub = rest.length ? conjArgs(rest, depth) : [];
      call.args = sub;
      chain.push(call);
      return { recv: null, chain };
    }
    if (isNum(tokens[0])) {
      const { arg, next } = numberArg(tokens, 0);
      recv = arg;
      i = next;
    } else if (isPossessive(tokens[0]) && tokens[1] && !isConj(tokens[1])) {
      recv = ident([tokens[0].w, tokens[1].w]);
      i = 2;
    } else {
      recv = ident([tokens[0].w]);
      i = 1;
    }
    let pending = [];
    const flush = () => {
      if (pending.length) chain.push({ t: "call", name: pending, args: [] });
      pending = [];
    };
    while (i < tokens.length) {
      const tok2 = tokens[i];
      if (isConj(tok2)) {
        flush();
        const end = untilConj(tokens, i + 1);
        chain.push({ t: "call", name: [tok2.w], args: conjArgs(tokens.slice(i + 1, end), depth) });
        i = end;
        continue;
      }
      if (isPronoun(tok2) || isPossessive(tok2) || isNum(tok2)) {
        const next = tokens[i + 1];
        const lastCall = chain[chain.length - 1];
        const fillLast = !pending.length && lastCall && lastCall.t === "call" && !lastCall.args.length;
        if (!pending.length && !fillLast) {
          pending.push(tok2.w);
          i++;
          continue;
        }
        if (isPronoun(tok2) && next && (isNum(next) || isPossessive(next))) {
          pending.push(tok2.w);
          i++;
          continue;
        }
        let arg;
        let after;
        let comma;
        if (isNum(tok2)) {
          ({ arg, next: after, comma } = numberArg(tokens, i));
        } else if (isPossessive(tok2) && next && !isConj(next)) {
          arg = ident([tok2.w, next.w]);
          after = i + 2;
          comma = next.comma;
        } else {
          const restEnd = untilConj(tokens, i + 1);
          const restLen = restEnd - (i + 1);
          if (isPronoun(tok2) && !tok2.comma && restLen >= 1 && restLen <= 3 && depth < MAX_DEPTH) {
            arg = { t: "expr", ...buildExpr(tokens.slice(i, restEnd), depth + 1) };
            after = restEnd;
            comma = false;
          } else {
            arg = ident([tok2.w]);
            after = i + 1;
            comma = tok2.comma;
          }
        }
        const call = fillLast ? lastCall : { t: "call", name: pending, args: [] };
        call.args.push(arg);
        pending = [];
        if (comma) {
          const end = untilConj(tokens, after);
          if (end - after >= 1 && end - after <= 2) {
            call.args.push(ident(tokens.slice(after, end).map((t) => t.w)));
            after = end;
          }
        }
        if (!fillLast) chain.push(call);
        i = after;
        continue;
      }
      pending.push(tok2.w);
      if (pending.length >= MAX_METHOD_WORDS) flush();
      i++;
    }
    flush();
    if (!chain.length && recv && recv.t === "id") return { recv: null, chain: [{ t: "call", name: recv.words, args: [] }] };
    return { recv, chain };
  }
  function conjArgs(tokens, depth) {
    if (!tokens.length) return [];
    const hasStructure = tokens.some((t) => isPronoun(t) || isNum(t) || isConj(t));
    if (tokens.length <= 2 && !hasStructure || depth >= MAX_DEPTH) {
      return [ident(tokens.map((t) => t.w))];
    }
    return [{ t: "expr", ...buildExpr(tokens, depth + 1) }];
  }
  function isInstrumental(text) {
    return !/[\p{L}\p{N}]/u.test(String(text ?? ""));
  }
  function codeifyLine(text) {
    const h = hash(String(text ?? ""));
    if (isInstrumental(text)) return { kind: "comment", text: "\u266A", hash: h };
    const tokens = tokenize(text);
    if (!tokens.length) return { kind: "comment", text: "\u266A", hash: h };
    const expr = buildExpr(tokens, 0);
    let effect = null;
    if (h % 7 === 3) effect = "squiggle";
    else if (h % 9 === 4) effect = "badge";
    return { kind: "stmt", ...expr, hash: h, effect };
  }
  var RETURN_TYPES = ["Wish", "Song", "Feeling", "Memory", "Heart", "Dream", "Night", "Love", "Echo", "Promise"];
  function titleWords(title) {
    const clean = String(title ?? "").replace(/\s*[([].*?(feat|ft\.|with|remaster|version|live|edit|mix).*?[)\]]/gi, "").replace(/\s+-\s+.*$/, "");
    const words = tokenize(clean).map((t) => t.w).slice(0, 4);
    return words.length ? words : ["track"];
  }
  function headerInfo(meta) {
    const words = titleWords(meta?.title);
    const h = hash(`${meta?.title ?? ""}|${meta?.artist ?? ""}`);
    return { words, returnType: RETURN_TYPES[h % RETURN_TYPES.length] };
  }

  // src/core/dialects/emit.js
  var IDENT_COLORS = 8;
  var tok = (text, cls) => ({ text, cls });
  function spell(words, style) {
    if (style === "camel") {
      return words.map((w, i) => i === 0 ? w : w.charAt(0).toLocaleUpperCase() + w.slice(1)).join("");
    }
    return words.join("_");
  }
  function identTok(words, style) {
    const text = spell(words, style);
    return tok(text, `c${hash(text) % IDENT_COLORS}`);
  }
  var bracket = (ch, depth) => tok(ch, `b${depth % 3}`);
  function makeEmitter(d) {
    function arg(a, depth, out) {
      if (a.t === "id") out.push(identTok(a.words, d.case));
      else if (a.t === "num") out.push(tok(a.v, "num"));
      else if (a.t === "numcall") {
        if (d.wrapNumberReceiver) out.push(bracket("(", depth), tok(a.v, "num"), bracket(")", depth));
        else out.push(tok(a.v, "num"));
        out.push(tok(".", "punct"), identTok(a.words, d.case), bracket("(", depth + 1), bracket(")", depth + 1));
      } else if (a.t === "expr") expr(a, depth, out);
    }
    function expr(e, depth, out) {
      if (e.recv) {
        arg(e.recv, depth, out);
        if (e.chain.length) out.push(tok(".", "punct"));
      }
      e.chain.forEach((call, i) => {
        if (i > 0) out.push(tok(".", "punct"));
        out.push(identTok(call.name, d.case), bracket("(", depth));
        call.args.forEach((a, j) => {
          if (j > 0) out.push(tok(", ", "punct"));
          arg(a, depth + 1, out);
        });
        out.push(bracket(")", depth));
      });
    }
    function statement(ir) {
      if (ir.kind === "comment") return [tok(`${d.comment} ${ir.text}`, "cmt")];
      const out = [];
      expr(ir, 0, out);
      if (d.stmtEnd) out.push(tok(d.stmtEnd, "punct"));
      if (ir.effect === "squiggle") {
        for (let i = out.length - 1; i >= 0; i--) {
          if (/^c\d$/.test(out[i].cls)) {
            out[i] = { ...out[i], err: true };
            break;
          }
        }
      }
      return out;
    }
    return { statement };
  }
  function commentTokens(d, text) {
    return [tok(`${d.comment} ${text}`, "cmt")];
  }

  // src/core/program.js
  var tokensLength = (tokens) => tokens.reduce((n, t) => n + t.text.length, 0);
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
      ...extra
    };
  }
  function buildProgram({ meta, lyrics, status, dialect, settings }) {
    const head = headerInfo(meta);
    const rows = [row(dialect.header(head), { kind: "header" })];
    const indent = dialect.indent;
    const note = (text) => rows.push(row(commentTokens(dialect, text), { kind: "note", indentLength: indent }));
    if (status === "idle") note("play a song to start");
    else if (status === "loading") note("fetching lyrics\u2026");
    else if (status === "error") note("could not load lyrics, check your connection");
    else if (status !== "ok" || !lyrics || !lyrics.lines.length) note(`no lyrics found for "${meta?.title ?? "this track"}"`);
    if (status === "ok" && lyrics?.lines.length) {
      if (!lyrics.synced) note("lyrics are not time-synced, typing at an even pace");
      for (const line of lyrics.lines) {
        const ir = codeifyLine(line.text);
        let tokens = dialect.statement(ir);
        if (!settings.errors) tokens = tokens.map((t) => t.err ? { ...t, err: false } : t);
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
            text: line.text
          })
        );
      }
      const lyricRows = rows.filter((r) => r.kind === "lyric" && r.lyricLength >= 3 && Number.isFinite(r.endMs) && r.endMs > r.startMs);
      if (lyricRows.length) {
        const rates = lyricRows.map((r) => (r.endMs - r.startMs) / r.lyricLength).sort((a, b) => a - b);
        const median = rates[Math.floor(rates.length / 2)];
        const msPerChar = Math.min(450, Math.max(35, median));
        for (const r of lyricRows) r.msPerChar = msPerChar;
      }
    }
    const footer = dialect.footer(head);
    if (footer) {
      const last = rows[rows.length - 1];
      const endsAt = last.kind === "lyric" || last.kind === "comment" ? last.endMs : Infinity;
      rows.push(row(footer, { kind: "footer", startMs: endsAt, endMs: endsAt }));
    }
    return {
      fileName: dialect.fileName(head),
      crumbs: dialect.crumbs(head),
      rows
    };
  }

  // src/core/dialects/rust.js
  var base = {
    id: "rust",
    label: "Rust",
    case: "snake",
    stmtEnd: ";",
    comment: "//",
    indent: 4,
    wrapNumberReceiver: false,
    badge: "thread 'main' panicked"
  };
  var rust = {
    ...base,
    ...makeEmitter(base),
    fileName: (h) => `${spell(h.words, "snake")}.rs`,
    crumbs: (h) => ["src", `${spell(h.words, "snake")}.rs`, `fn ${spell(h.words, "snake")}`],
    header: (h) => [
      tok("fn", "kw"),
      tok(" "),
      tok(spell(h.words, "snake"), "fn"),
      tok("(", "b0"),
      tok(")", "b0"),
      tok(" -> ", "punct"),
      tok(h.returnType, "type"),
      tok(" "),
      tok("{", "b0")
    ],
    footer: () => [tok("}", "b0")]
  };

  // src/core/dialects/javascript.js
  var base2 = {
    id: "javascript",
    label: "JavaScript",
    case: "camel",
    stmtEnd: ";",
    comment: "//",
    indent: 2,
    wrapNumberReceiver: true,
    badge: "Uncaught TypeError"
  };
  var javascript = {
    ...base2,
    ...makeEmitter(base2),
    fileName: (h) => `${h.words.join("-")}.js`,
    crumbs: (h) => ["src", `${h.words.join("-")}.js`, `${spell(h.words, "camel")}()`],
    header: (h) => [
      tok("async", "kw"),
      tok(" "),
      tok("function", "kw"),
      tok(" "),
      tok(spell(h.words, "camel"), "fn"),
      tok("(", "b0"),
      tok(")", "b0"),
      tok(" "),
      tok("{", "b0")
    ],
    footer: () => [tok("}", "b0")]
  };

  // src/core/dialects/python.js
  var base3 = {
    id: "python",
    label: "Python",
    case: "snake",
    stmtEnd: "",
    comment: "#",
    indent: 4,
    wrapNumberReceiver: true,
    badge: "Traceback (most recent call last)"
  };
  var python = {
    ...base3,
    ...makeEmitter(base3),
    fileName: (h) => `${spell(h.words, "snake")}.py`,
    crumbs: (h) => ["src", `${spell(h.words, "snake")}.py`, `def ${spell(h.words, "snake")}`],
    header: (h) => [
      tok("def", "kw"),
      tok(" "),
      tok(spell(h.words, "snake"), "fn"),
      tok("(", "b0"),
      tok(")", "b0"),
      tok(" -> ", "punct"),
      tok(h.returnType, "type"),
      tok(":", "punct")
    ],
    footer: () => null
  };

  // src/core/dialects/index.js
  var DIALECTS = { rust, javascript, python };
  function getDialect(id) {
    return DIALECTS[id] ?? rust;
  }

  // src/core/timing.js
  function findActiveIndex(rows, pos) {
    let lo = 0;
    let hi = rows.length - 1;
    let ans = -1;
    while (lo <= hi) {
      const mid = lo + hi >> 1;
      if (rows[mid].startMs <= pos) {
        ans = mid;
        lo = mid + 1;
      } else {
        hi = mid - 1;
      }
    }
    return ans;
  }
  function typedFraction(row2, pos) {
    if (pos <= row2.startMs) return 0;
    if (pos >= row2.endMs) return 1;
    if (row2.syllables && row2.syllables.length) {
      const total = row2.syllables.reduce((n, s) => n + s.chars, 0);
      let done = 0;
      for (const s of row2.syllables) {
        if (pos >= s.endMs) {
          done += s.chars;
          continue;
        }
        if (pos > s.startMs) done += s.chars * ((pos - s.startMs) / Math.max(1, s.endMs - s.startMs));
        break;
      }
      return Math.min(1, done / total);
    }
    const lineMs = row2.endMs - row2.startMs;
    const len = Math.max(1, row2.lyricLength ?? row2.typeLength ?? 1);
    const steady = len * 75 + 400;
    const singMs = row2.msPerChar ? Math.max(steady, len * row2.msPerChar) : steady;
    const typeMs = Math.max(250, Math.min(lineMs * 0.85, singMs));
    return Math.min(1, (pos - row2.startMs) / typeMs);
  }
  function visibleChars(row2, pos) {
    const n = row2.typeLength;
    if (row2.instant) return pos >= row2.startMs ? row2.indentLength + n : 0;
    return row2.indentLength + Math.round(typedFraction(row2, pos) * n);
  }

  // src/core/settings.js
  var DEFAULT_SETTINGS = Object.freeze({
    language: "rust",
    fontScale: 1,
    tilt: 1,
    depthBlur: true,
    followCursor: true,
    errors: true,
    reflection: true
  });
  var clamp = (v, lo, hi, d) => {
    const n = Number(v);
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
  };
  var bool = (v, d) => typeof v === "boolean" ? v : d;
  function normalizeSettings(raw) {
    const s = raw && typeof raw === "object" ? raw : {};
    const d = DEFAULT_SETTINGS;
    return {
      language: s.language in DIALECTS ? s.language : d.language,
      fontScale: clamp(s.fontScale, 0.6, 1.6, d.fontScale),
      tilt: clamp(s.tilt, 0, 1.5, d.tilt),
      depthBlur: bool(s.depthBlur, d.depthBlur),
      followCursor: bool(s.followCursor, d.followCursor),
      errors: bool(s.errors, d.errors),
      reflection: bool(s.reflection, d.reflection)
    };
  }
  var SETTING_FIELDS = [
    {
      key: "language",
      label: "Language",
      type: "select",
      options: Object.values(DIALECTS).map((d) => ({ value: d.id, label: d.label }))
    },
    { key: "fontScale", label: "Text size", type: "range", min: 0.6, max: 1.6, step: 0.05 },
    { key: "tilt", label: "Camera tilt", type: "range", min: 0, max: 1.5, step: 0.05 },
    { key: "followCursor", label: "Camera follows the cursor", type: "checkbox" },
    { key: "depthBlur", label: "Blur older lines", type: "checkbox" },
    { key: "reflection", label: "Reflection under the active line", type: "checkbox" },
    { key: "errors", label: "Compiler errors and panics", type: "checkbox" }
  ];
  function buildSettingsForm(doc, current, onChange) {
    const form = doc.createElement("form");
    form.className = "cl-form";
    form.addEventListener("submit", (e) => e.preventDefault());
    let state = normalizeSettings(current);
    for (const f of SETTING_FIELDS) {
      const id = `cl-field-${f.key}`;
      const wrap = doc.createElement("div");
      wrap.className = `cl-field cl-field-${f.type}`;
      const label = doc.createElement("label");
      label.htmlFor = id;
      label.textContent = f.label;
      let input;
      if (f.type === "select") {
        input = doc.createElement("select");
        for (const o of f.options) {
          const opt = doc.createElement("option");
          opt.value = o.value;
          opt.textContent = o.label;
          input.append(opt);
        }
        input.value = state[f.key];
      } else {
        input = doc.createElement("input");
        input.type = f.type;
        if (f.type === "range") {
          input.min = f.min;
          input.max = f.max;
          input.step = f.step;
          input.value = state[f.key];
        } else {
          input.checked = state[f.key];
        }
      }
      input.id = id;
      input.name = f.key;
      input.addEventListener(f.type === "range" ? "input" : "change", () => {
        const value = f.type === "checkbox" ? input.checked : f.type === "range" ? Number(input.value) : input.value;
        state = normalizeSettings({ ...state, [f.key]: value });
        onChange(state);
      });
      if (f.type === "checkbox") wrap.append(input, label);
      else wrap.append(label, input);
      form.append(wrap);
    }
    return form;
  }

  // src/core/camera.js
  var RISE = { x: 9, y: -17, z: -6.5 };
  var DIP = { x: 7, y: 9, z: 3.5 };
  function cameraPose(rowIndex, tilt = 1) {
    const base4 = rowIndex <= 1 || rowIndex % 2 === 1 ? RISE : DIP;
    const h = Math.imul(rowIndex + 1, 2654435761) >>> 0;
    const vary = 0.8 + h % 1e3 / 2500;
    return {
      x: base4.x * tilt,
      y: base4.y * vary * tilt,
      z: base4.z * vary * tilt
    };
  }
  function springPose(state, target, dt, omega = 6) {
    let { x, y, z, vx = 0, vy = 0, vz = 0 } = state;
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      vx += (omega * omega * (target.x - x) - 2 * omega * vx) * h;
      vy += (omega * omega * (target.y - y) - 2 * omega * vy) * h;
      vz += (omega * omega * (target.z - z) - 2 * omega * vz) * h;
      x += vx * h;
      y += vy * h;
      z += vz * h;
    }
    return { x, y, z, vx, vy, vz };
  }

  // src/core/renderer.js
  var WINDOW = 9;
  var LINE_HEIGHT = 1.62;
  var ANCHOR_X = 0.42;
  var ANCHOR_Y = 0.5;
  var ICONS = {
    settings: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'
  };
  var esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  function tokensHtml(tokens, count, withCaret) {
    let html = "";
    let left = count;
    let lastCls = "punct";
    for (const t of tokens) {
      if (left <= 0) break;
      const text = left >= t.text.length ? t.text : t.text.slice(0, left);
      left -= text.length;
      const cls = (t.cls ?? "") + (t.err ? " err" : "");
      html += cls ? `<span class="${cls}">${esc(text)}</span>` : esc(text);
      if (t.cls && t.cls !== "ws") lastCls = t.cls;
    }
    if (withCaret) html += `<span class="${lastCls}"><i class="cl-caret"></i></span>`;
    return html;
  }
  function createRenderer({ getPosition, getBounds, onSettingsChange, onVisibilityChange, doc = document } = {}) {
    const host = doc.createElement("div");
    host.id = "code-lyrics-root";
    host.style.cssText = "position:fixed;top:0;left:0;width:100vw;height:100vh;margin:0;padding:0;border:0;background:transparent;overflow:hidden;z-index:0;display:none;";
    const shadow = host.attachShadow({ mode: "open" });
    shadow.innerHTML = `
    <style>${styles_default}</style>
    <div class="cl-overlay" role="region" aria-label="Code Lyrics" tabindex="-1">
      <div class="cl-stage" aria-hidden="true">
        <div class="cl-plane">
          <div class="cl-world">
            <div class="cl-file"></div>
            <div class="cl-crumbs"></div>
            <div class="cl-lines"></div>
          </div>
        </div>
      </div>
      <div class="cl-vignette"></div>
      <div class="cl-sr" aria-live="polite"></div>
      <header class="cl-hud">
        <div class="cl-now"><span class="cl-title"></span><span class="cl-artist"></span><span class="cl-source"></span></div>
        <div class="cl-actions">
          <button class="cl-btn" type="button" data-act="settings" aria-label="Settings" aria-expanded="false" aria-controls="cl-panel">${ICONS.settings}</button>
          <button class="cl-btn cl-btn-label" type="button" data-act="close" title="Close (Esc)">${ICONS.close}<span>Close</span></button>
        </div>
      </header>
      <section class="cl-panel" id="cl-panel" hidden aria-label="Code Lyrics settings"><h2>Settings</h2></section>
    </div>`;
    const $ = (sel) => shadow.querySelector(sel);
    const overlay = $(".cl-overlay");
    const plane = $(".cl-plane");
    const world = $(".cl-world");
    const fileEl = $(".cl-file");
    const crumbsEl = $(".cl-crumbs");
    const linesEl = $(".cl-lines");
    const srEl = $(".cl-sr");
    const panel = $(".cl-panel");
    const settingsBtn = $('[data-act="settings"]');
    const closeBtn = $('[data-act="close"]');
    const reducedMotion = doc.defaultView?.matchMedia?.("(prefers-reduced-motion: reduce)");
    let settings = normalizeSettings({});
    let meta = null;
    let lyrics = null;
    let status = "loading";
    let source = "";
    let program = null;
    let open = false;
    let raf = 0;
    let lastFrame = 0;
    let lastPos = 0;
    let fontPx = 48;
    let lineH = fontPx * LINE_HEIGHT;
    let viewW = 0;
    let viewH = 0;
    const cam = { x: 0, y: 0, snap: true };
    let pose = cameraPose(0, 1);
    let boundsKey = { top: -1, left: -1, width: -1, height: -1 };
    let lastBoundsCheck = 0;
    let caretX = 0;
    let caretDirty = false;
    let activeIdx = -1;
    let activeCount = -1;
    let activeIdle = false;
    let spokenIdx = -1;
    const rows = /* @__PURE__ */ new Map();
    let returnFocus = null;
    function rebuild() {
      program = buildProgram({
        meta: meta ?? { title: "code lyrics", artist: "" },
        lyrics,
        status: meta ? status : "idle",
        dialect: getDialect(settings.language),
        settings
      });
      fileEl.textContent = program.fileName;
      crumbsEl.innerHTML = program.crumbs.map(esc).join('<span class="sep">\u203A</span>');
      for (const r of rows.values()) r.el.remove();
      rows.clear();
      activeIdx = -1;
      activeCount = -1;
      spokenIdx = -1;
      cam.snap = true;
    }
    function measure() {
      const view = doc.defaultView;
      const b = getBounds?.() ?? { top: 0, left: 0, width: view.innerWidth, height: view.innerHeight };
      boundsKey = b;
      host.style.top = `${b.top}px`;
      host.style.left = `${b.left}px`;
      host.style.width = `${b.width}px`;
      host.style.height = `${b.height}px`;
      viewW = b.width;
      viewH = b.height;
      fontPx = Math.round(Math.min(96, Math.max(28, Math.min(viewW, viewH) * 0.068)) * settings.fontScale);
      lineH = fontPx * LINE_HEIGHT;
      world.style.fontSize = `${fontPx}px`;
      world.style.lineHeight = `${lineH}px`;
      fileEl.style.top = `${-2.6 * lineH}px`;
      crumbsEl.style.top = `${-1.55 * lineH}px`;
      for (const [i, r] of rows) r.el.style.top = `${i * lineH}px`;
      cam.snap = true;
    }
    function applyPose(p) {
      plane.style.transform = `rotateX(${p.x.toFixed(2)}deg) rotateY(${p.y.toFixed(2)}deg) rotateZ(${p.z.toFixed(2)}deg)`;
    }
    function applyLook() {
      overlay.classList.toggle("reflect", settings.reflection);
      applyPose(pose);
    }
    function styleForDistance(el, dist) {
      const opacity = dist === 0 ? 1 : Math.max(0.06, 0.82 - (dist - 1) * 0.15);
      el.style.opacity = opacity.toFixed(2);
      const blur = settings.depthBlur && dist > 0 ? Math.min(6, 0.9 + dist * 1.1) : 0;
      el.style.filter = blur ? `blur(${blur.toFixed(1)}px)` : "";
    }
    function syncWindow(active, pos) {
      const from = Math.max(0, active - WINDOW);
      for (const [i, r] of rows) {
        if (i < from || i > active) {
          r.el.remove();
          rows.delete(i);
        }
      }
      for (let i = from; i <= active; i++) {
        const row2 = program.rows[i];
        let r = rows.get(i);
        if (!r) {
          const el = doc.createElement("div");
          el.className = "cl-line";
          el.style.top = `${i * lineH}px`;
          linesEl.append(el);
          r = { el, dist: -1, full: false };
          rows.set(i, r);
        }
        const dist = active - i;
        if (dist !== r.dist) {
          r.dist = dist;
          styleForDistance(r.el, dist);
          r.el.classList.toggle("active", dist === 0);
          if (dist !== 0) r.el.classList.remove("idle");
        }
        if (dist > 0 && !r.full) {
          r.full = true;
          const total2 = row2.indentLength + row2.typeLength;
          r.el.innerHTML = tokensHtml(row2.tokens, total2, false) + (row2.badge ? `<span class="cl-badge">${esc(row2.badge)}</span>` : "");
        }
        if (dist === 0) r.full = false;
      }
      const headDist = active + 1;
      styleForDistance(crumbsEl, Math.max(1, headDist));
      styleForDistance(fileEl, Math.max(1, headDist + 1));
      const activeRow = program.rows[active];
      const count = visibleChars(activeRow, pos);
      const total = activeRow.indentLength + activeRow.typeLength;
      const idle = count >= total;
      if (active !== activeIdx || count !== activeCount || idle !== activeIdle) {
        const r = rows.get(active);
        r.el.innerHTML = tokensHtml(activeRow.tokens, count, true) + (idle && activeRow.badge ? `<span class="cl-badge">${esc(activeRow.badge)}</span>` : "");
        r.el.classList.toggle("idle", idle);
        activeIdx = active;
        activeCount = count;
        activeIdle = idle;
        caretDirty = true;
      }
      if (active !== spokenIdx && activeRow.kind === "lyric") {
        spokenIdx = active;
        srEl.textContent = activeRow.text;
      }
    }
    function frame(now) {
      raf = 0;
      if (!open) return;
      const dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1e3) : 0;
      lastFrame = now;
      if (getBounds && now - lastBoundsCheck > 500) {
        lastBoundsCheck = now;
        const b = getBounds();
        if (b.top !== boundsKey.top || b.left !== boundsKey.left || b.width !== boundsKey.width || b.height !== boundsKey.height) measure();
      }
      if (caretDirty) {
        const caret = shadow.querySelector(".cl-line.active .cl-caret");
        if (caret) caretX = caret.offsetLeft;
        caretDirty = false;
      }
      if (program) {
        const { ms } = getPosition();
        if (Math.abs(ms - lastPos) > 1500 + dt * 1e3) cam.snap = true;
        lastPos = ms;
        const active = Math.max(0, findActiveIndex(program.rows, ms));
        syncWindow(active, ms);
        const follow = settings.followCursor && !reducedMotion?.matches;
        const tx = follow ? caretX : Math.min(caretX, viewW * 0.35);
        const ty = active * lineH + lineH / 2;
        const targetPose = cameraPose(reducedMotion?.matches ? 1 : active, settings.tilt);
        if (cam.snap || reducedMotion?.matches) {
          cam.x = tx;
          cam.y = ty;
          pose = targetPose;
          cam.snap = false;
        } else {
          cam.x += (tx - cam.x) * (1 - Math.exp(-dt * 4.5));
          cam.y += (ty - cam.y) * (1 - Math.exp(-dt * 7));
          pose = springPose(pose, targetPose, dt);
        }
        applyPose(pose);
        const wx = viewW * ANCHOR_X - cam.x;
        const wy = viewH * ANCHOR_Y - cam.y;
        world.style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0)`;
      }
      raf = doc.defaultView.requestAnimationFrame(frame);
    }
    function start() {
      if (!raf) {
        lastFrame = 0;
        raf = doc.defaultView.requestAnimationFrame(frame);
      }
    }
    function stop() {
      if (raf) doc.defaultView.cancelAnimationFrame(raf);
      raf = 0;
    }
    function updateHud() {
      $(".cl-title").textContent = meta?.title ?? "";
      $(".cl-artist").textContent = meta?.artist ?? "";
      $(".cl-source").textContent = source ? `lyrics: ${source}` : "";
    }
    function togglePanel(force) {
      const show = force ?? panel.hidden;
      panel.hidden = !show;
      settingsBtn.setAttribute("aria-expanded", String(show));
      if (show) panel.querySelector("select, input")?.focus();
      else settingsBtn.focus();
    }
    function renderForm() {
      panel.querySelector(".cl-form")?.remove();
      panel.append(
        buildSettingsForm(doc, settings, (next) => {
          api.setSettings(next);
          onSettingsChange?.(next);
        })
      );
    }
    overlay.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        if (!panel.hidden) togglePanel(false);
        else api.close();
      }
    });
    settingsBtn.addEventListener("click", () => togglePanel());
    closeBtn.addEventListener("click", () => api.close());
    const onResize = () => open && measure();
    doc.defaultView.addEventListener("resize", onResize);
    doc.addEventListener("fullscreenchange", () => {
      onResize();
      doc.defaultView.setTimeout(onResize, 350);
    });
    doc.addEventListener("keydown", (e) => {
      if (!open || e.key !== "Escape" || e.defaultPrevented) return;
      const t = e.target;
      if (t instanceof HTMLElement && t !== host && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      if (!panel.hidden) togglePanel(false);
      else api.close();
    });
    const api = {
      get isOpen() {
        return open;
      },
      open() {
        if (open) return;
        if (!host.isConnected) {
          const root = doc.getElementById("main");
          if (root && root.parentElement === doc.body) root.after(host);
          else doc.body.append(host);
        }
        returnFocus = doc.activeElement;
        host.style.display = "block";
        open = true;
        measure();
        applyLook();
        renderForm();
        if (!program) rebuild();
        overlay.focus({ preventScroll: true });
        start();
        onVisibilityChange?.(true);
      },
      close() {
        if (!open) return;
        open = false;
        stop();
        togglePanel(false);
        host.style.display = "none";
        if (returnFocus && typeof returnFocus.focus === "function") returnFocus.focus();
        onVisibilityChange?.(false);
      },
      toggle() {
        if (open) api.close();
        else api.open();
      },
      setTrack(nextMeta) {
        meta = nextMeta;
        lyrics = null;
        status = "loading";
        source = "";
        updateHud();
        rebuild();
      },
      setLyrics(result, nextStatus) {
        lyrics = result;
        status = nextStatus ?? (result && result.lines.length ? "ok" : "none");
        source = result?.source ?? "";
        updateHud();
        rebuild();
      },
      setSettings(next) {
        const prev = settings;
        settings = normalizeSettings(next);
        applyLook();
        if (prev.fontScale !== settings.fontScale && open) measure();
        if (prev.language !== settings.language || prev.errors !== settings.errors) rebuild();
        else for (const r of rows.values()) styleForDistance(r.el, r.dist);
        if (open && panel.hidden) renderForm();
      },
      get settings() {
        return settings;
      },
      destroy() {
        api.close();
        doc.defaultView.removeEventListener("resize", onResize);
        host.remove();
      }
    };
    return api;
  }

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
  function linesFromSpotify(body, durationMs) {
    const lyrics = body?.lyrics;
    if (!lyrics || !Array.isArray(lyrics.lines) || !lyrics.lines.length) return null;
    if (lyrics.syncType === "UNSYNCED") {
      return { synced: false, lines: spreadPlainLines(lyrics.lines.map((l) => l.words ?? ""), durationMs) };
    }
    const lines = lyrics.lines.map((l) => {
      const startMs = Number(l.startTimeMs);
      const text = String(l.words ?? "").trim();
      const line = { startMs, text };
      const syl = toSyllables(l.syllables, startMs);
      if (syl) line.syllables = syl;
      return line;
    }).filter((l) => Number.isFinite(l.startMs));
    return { synced: true, lines: finalizeLines(lines, durationMs) };
  }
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

  // src/core/layout.js
  var HOST_ID = "code-lyrics-root";
  function onScreen(doc, el) {
    if (!el) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return false;
    const x = Math.min(Math.max(r.left + r.width / 2, 0), doc.defaultView.innerWidth - 1);
    const y = Math.min(Math.max(r.top + r.height / 2, 0), doc.defaultView.innerHeight - 1);
    const stack = doc.elementsFromPoint ? doc.elementsFromPoint(x, y) : [doc.elementFromPoint(x, y)];
    const hit = stack.find((e) => e && e.id !== HOST_ID);
    return !!hit && (el === hit || el.contains(hit));
  }
  function playerContentBounds(doc) {
    const win = doc.defaultView;
    const full = { top: 0, left: 0, width: win.innerWidth, height: win.innerHeight };
    if (doc.fullscreenElement) return full;
    const scr = win.screen;
    if (scr && win.innerWidth >= scr.width && win.innerHeight >= scr.height) return full;
    const nav = doc.querySelector(".Root__globalNav");
    const bar = doc.querySelector(".Root__now-playing-bar") || doc.querySelector('[data-testid="now-playing-bar"]') || doc.querySelector('[data-testid="playback-position"]')?.closest("footer, aside");
    const top = onScreen(doc, nav) ? nav.getBoundingClientRect().bottom : 0;
    const bottom = onScreen(doc, bar) ? bar.getBoundingClientRect().top : win.innerHeight;
    if (!(bottom - top > 200)) return full;
    return { top, left: 0, width: win.innerWidth, height: bottom - top };
  }

  // src/core/icon.js
  var TOGGLE_ICON = '<svg role="img" height="16" width="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M3.5 4.3 4.6 5.2 2.7 8l1.9 2.8-1.1.9L.8 8z"/><path d="M7.1 3.4h.8c1 .3 1.7 1 1.7 2.1h-.8c0-.5-.4-.9-.9-1.1v6.3a1.6 1.6 0 1 1-.8-1.4z"/><path d="M10.6 3.4h.8l-1.3 9.2h-.8z"/><path d="M12.5 4.3 15.2 8l-2.7 3.7-1.1-.9L13.3 8l-1.9-2.8z"/></svg>';

  // src/spicetify/main.js
  var STORAGE_KEY = "code-lyrics:settings";
  var ICON = TOGGLE_ICON;
  var sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  async function waitFor(check) {
    while (!check()) await sleep(300);
  }
  async function spotifyLyrics(trackId, durationMs) {
    const url = `https://spclient.wg.spotify.com/color-lyrics/v2/track/${trackId}?format=json&vocalRemoval=false&market=from_token`;
    const body = await Spicetify.CosmosAsync.get(url);
    const parsed = linesFromSpotify(body, durationMs);
    return parsed ? { ...parsed, source: "Spotify" } : null;
  }
  async function findLyrics(meta) {
    const [, kind, id] = meta.uri.split(":");
    let fromSpotify = null;
    if (kind === "track" && id) {
      try {
        fromSpotify = await spotifyLyrics(id, meta.durationMs);
      } catch (err) {
        console.warn("[code-lyrics] Spotify lyrics request failed", err);
      }
      if (fromSpotify?.synced && fromSpotify.lines.length) return fromSpotify;
    }
    try {
      const fromLrclib = await fetchLrclib({ ...meta, artist: meta.primaryArtist });
      if (fromLrclib && (fromLrclib.synced || !fromSpotify)) return fromLrclib;
    } catch (err) {
      console.warn("[code-lyrics] LRCLIB request failed", err);
      if (!fromSpotify) throw err;
    }
    return fromSpotify;
  }
  function currentMeta() {
    const item = Spicetify.Player.data?.item;
    if (!item?.uri) return null;
    const artists = item.artists?.map((a) => a.name).filter(Boolean) ?? [];
    const primary = artists[0] ?? item.metadata?.artist_name ?? "";
    return {
      uri: item.uri,
      title: item.name ?? item.metadata?.title ?? "",
      artist: artists.length ? artists.join(", ") : primary,
      primaryArtist: primary,
      album: item.album?.name ?? item.metadata?.album_title ?? "",
      durationMs: Spicetify.Player.getDuration?.() || item.duration?.milliseconds || 0
    };
  }
  async function main() {
    await waitFor(
      () => window.Spicetify?.Player?.addEventListener && Spicetify.CosmosAsync && Spicetify.Playbar?.Button && Spicetify.LocalStorage && document.body
    );
    const loadSettings = () => {
      try {
        return normalizeSettings(JSON.parse(Spicetify.LocalStorage.get(STORAGE_KEY) || "{}"));
      } catch {
        return normalizeSettings({});
      }
    };
    let button = null;
    const renderer = createRenderer({
      // Before the first song of a session there is no player state yet.
      getPosition: () => Spicetify.Player.origin?._state ? { ms: Spicetify.Player.getProgress(), playing: Spicetify.Player.isPlaying() } : { ms: 0, playing: false },
      getBounds: () => playerContentBounds(document),
      onSettingsChange: (s) => Spicetify.LocalStorage.set(STORAGE_KEY, JSON.stringify(s)),
      onVisibilityChange: (visible) => {
        if (button) button.active = visible;
      }
    });
    renderer.setSettings(loadSettings());
    const cache = /* @__PURE__ */ new Map();
    let loadSeq = 0;
    let loadedUri = null;
    async function loadTrack() {
      const meta = currentMeta();
      if (!meta || meta.uri === loadedUri) return;
      loadedUri = meta.uri;
      const seq = ++loadSeq;
      renderer.setTrack(meta);
      if (cache.has(meta.uri)) {
        renderer.setLyrics(cache.get(meta.uri));
        return;
      }
      let result = null;
      let status;
      try {
        result = await findLyrics(meta);
        status = result && result.lines.length ? "ok" : "none";
        cache.set(meta.uri, result);
        if (cache.size > 50) cache.delete(cache.keys().next().value);
      } catch {
        status = "error";
        loadedUri = null;
      }
      if (seq === loadSeq) renderer.setLyrics(result, status);
    }
    button = new Spicetify.Playbar.Button("Code Lyrics", ICON, () => {
      renderer.toggle();
      if (renderer.isOpen) loadTrack();
    });
    button.element.setAttribute("aria-label", "Code Lyrics");
    Spicetify.Player.addEventListener("songchange", () => loadTrack());
    document.addEventListener("keydown", (e) => {
      if (!(e.altKey && e.shiftKey && e.code === "KeyL")) return;
      const t = e.target;
      if (t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      e.preventDefault();
      renderer.toggle();
      if (renderer.isOpen) loadTrack();
    });
    loadTrack();
  }
  main();
})();
