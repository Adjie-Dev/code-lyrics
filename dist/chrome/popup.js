(() => {
  // src/core/codeify.js
  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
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

  // src/chrome/popup.js
  var hint = document.querySelector(".hint");
  document.querySelector(".open").addEventListener("click", async () => {
    const res = await chrome.runtime.sendMessage({ type: "toggle-active-tab" });
    if (res?.ok) window.close();
    else hint.textContent = "Open a Spotify tab at open.spotify.com first.";
  });
  chrome.storage.sync.get("settings").then(({ settings }) => {
    const form = buildSettingsForm(document, normalizeSettings(settings), (next) => chrome.storage.sync.set({ settings: next }));
    document.getElementById("form").append(form);
  });
})();
