import { DIALECTS } from "./dialects/index.js";

export const DEFAULT_SETTINGS = Object.freeze({
  language: "rust",
  fontScale: 1,
  tilt: 1,
  depthBlur: true,
  followCursor: true,
  errors: true,
  reflection: true,
});

const clamp = (v, lo, hi, d) => {
  const n = Number(v);
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
};
const bool = (v, d) => (typeof v === "boolean" ? v : d);

export function normalizeSettings(raw) {
  const s = raw && typeof raw === "object" ? raw : {};
  const d = DEFAULT_SETTINGS;
  return {
    language: s.language in DIALECTS ? s.language : d.language,
    fontScale: clamp(s.fontScale, 0.6, 1.6, d.fontScale),
    tilt: clamp(s.tilt, 0, 1.5, d.tilt),
    depthBlur: bool(s.depthBlur, d.depthBlur),
    followCursor: bool(s.followCursor, d.followCursor),
    errors: bool(s.errors, d.errors),
    reflection: bool(s.reflection, d.reflection),
  };
}

// Field list shared by the in-overlay panel and the Chrome popup.
export const SETTING_FIELDS = [
  {
    key: "language",
    label: "Language",
    type: "select",
    options: Object.values(DIALECTS).map((d) => ({ value: d.id, label: d.label })),
  },
  { key: "fontScale", label: "Text size", type: "range", min: 0.6, max: 1.6, step: 0.05 },
  { key: "tilt", label: "Camera tilt", type: "range", min: 0, max: 1.5, step: 0.05 },
  { key: "followCursor", label: "Camera follows the cursor", type: "checkbox" },
  { key: "depthBlur", label: "Blur older lines", type: "checkbox" },
  { key: "reflection", label: "Reflection under the active line", type: "checkbox" },
  { key: "errors", label: "Compiler errors and panics", type: "checkbox" },
];

// Plain DOM form; onChange gets the full normalized settings object.
export function buildSettingsForm(doc, current, onChange) {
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
