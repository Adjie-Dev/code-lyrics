import { createRenderer } from "../core/renderer.js";
import { normalizeSettings } from "../core/settings.js";
import { playerContentBounds } from "../core/layout.js";
import { TOGGLE_ICON } from "../core/icon.js";

const HOOK_TAG = "code-lyrics:page";
const BUTTON_ID = "code-lyrics-toggle";
const ICON = TOGGLE_ICON;

let hook = null; // last message from page-hook.js

window.addEventListener("message", (e) => {
  if (e.source !== window || e.data?.source !== HOOK_TAG) return;
  hook = e.data;
});

function parseClock(text) {
  const parts = String(text ?? "").trim().split(":").map(Number);
  if (!parts.length || parts.some((n) => !Number.isFinite(n))) return NaN;
  return parts.reduce((acc, n) => acc * 60 + n, 0) * 1000;
}

const q = (sel) => document.querySelector(sel);

function domDurationMs() {
  return parseClock(q('[data-testid="playback-duration"]')?.textContent);
}

function isPlaying() {
  const state = hook?.session?.state;
  if (state === "playing") return true;
  if (state === "paused") return false;
  return hook?.media ? !hook.media.paused : false;
}

// The on-screen clock only has whole seconds, so interpolate between ticks.
const domClock = { text: "", ms: 0, at: 0 };
function domPosition(now) {
  const text = q('[data-testid="playback-position"]')?.textContent ?? "";
  if (text !== domClock.text) {
    domClock.text = text;
    domClock.ms = parseClock(text) || 0;
    domClock.at = now;
  }
  return domClock.ms + (isPlaying() ? Math.min(999, now - domClock.at) : 0);
}

// Prefer the real media clock when it is fresh and plausibly belongs to the current track.
function position() {
  const now = performance.now();
  const dom = domPosition(now);
  const m = hook?.media;
  if (m && now - hook.at < 1000 && m.duration > 0) {
    const ms = (m.currentTime + (m.paused ? 0 : ((now - hook.at) / 1000) * (m.rate || 1))) * 1000;
    const dur = domDurationMs();
    const sameTrack = !Number.isFinite(dur) || Math.abs(m.duration * 1000 - dur) < 3000;
    if (sameTrack && Math.abs(ms - dom) < 2500) return ms;
  }
  return dom;
}

function currentMeta() {
  const s = hook?.session;
  const title = s?.title || q('[data-testid="context-item-info-title"]')?.textContent || "";
  const artist = s?.artist || q('[data-testid="context-item-info-artist"]')?.textContent || "";
  if (!title) return null;
  const dur = domDurationMs();
  return {
    title,
    artist,
    primaryArtist: artist.split(/,\s*/)[0],
    album: s?.album || "",
    durationMs: Number.isFinite(dur) ? dur : Math.round((hook?.media?.duration || 0) * 1000),
  };
}

const storage = chrome.storage.sync;
const renderer = createRenderer({
  getPosition: () => ({ ms: position(), playing: isPlaying() }),
  getBounds: () => playerContentBounds(document),
  onSettingsChange: (s) => storage.set({ settings: s }),
  onVisibilityChange: (visible) => {
    const btn = document.getElementById(BUTTON_ID);
    if (btn) btn.setAttribute("aria-pressed", String(visible));
  },
});

storage.get("settings").then(({ settings }) => renderer.setSettings(normalizeSettings(settings)));
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === "sync" && changes.settings) renderer.setSettings(normalizeSettings(changes.settings.newValue));
});

const cache = new Map();
let loadedKey = null;
let loadSeq = 0;

async function loadTrack() {
  const meta = currentMeta();
  if (!meta) return;
  const key = `${meta.title}|${meta.artist}`;
  if (key === loadedKey) return;
  // Duration shows up a moment after the title on track change; wait for it so LRCLIB can match.
  if (!(meta.durationMs > 0)) return;
  loadedKey = key;
  const seq = ++loadSeq;
  renderer.setTrack(meta);

  if (cache.has(key)) {
    renderer.setLyrics(cache.get(key));
    return;
  }
  let res;
  try {
    res = await chrome.runtime.sendMessage({ type: "lyrics", meta: { ...meta, artist: meta.primaryArtist } });
  } catch (err) {
    res = { ok: false, error: String(err) };
  }
  if (seq !== loadSeq) return;
  if (res?.ok) {
    cache.set(key, res.result);
    renderer.setLyrics(res.result);
  } else {
    loadedKey = null;
    renderer.setLyrics(null, "error");
  }
}

function toggle() {
  renderer.toggle();
  if (renderer.isOpen) loadTrack();
}

// Where the toggle goes, in order of preference. The lyrics button is missing for some tracks
// and when logged out, so fall back to other player bar controls; the volume bar is always there.
const ANCHORS = [
  { at: '[data-testid="lyrics-button"]' },
  { at: '[data-testid="control-button-npv"]' },
  { at: '[data-testid="control-button-queue"]' },
  { at: '[data-testid="volume-bar"]', styleFrom: '[data-testid="volume-bar-toggle-mute-button"]' },
];

// Borrow classes from a native control so the button matches the player bar.
function ensureButton() {
  if (document.getElementById(BUTTON_ID)) return;
  let anchor = null;
  let styleSource = null;
  for (const a of ANCHORS) {
    anchor = q(a.at);
    if (anchor?.parentElement) {
      styleSource = a.styleFrom ? q(a.styleFrom) : anchor;
      break;
    }
  }
  if (!anchor?.parentElement) return;
  const btn = document.createElement("button");
  btn.id = BUTTON_ID;
  btn.type = "button";
  btn.className = styleSource?.className ?? "";
  btn.setAttribute("aria-label", "Code Lyrics");
  btn.setAttribute("aria-pressed", String(renderer.isOpen));
  btn.title = "Code Lyrics (Alt+Shift+L)";
  btn.innerHTML = ICON;
  btn.addEventListener("click", toggle);
  anchor.parentElement.insertBefore(btn, anchor);
}

let pending = false;
new MutationObserver(() => {
  if (pending) return;
  pending = true;
  requestAnimationFrame(() => {
    pending = false;
    ensureButton();
  });
}).observe(document.body, { childList: true, subtree: true });
ensureButton();

setInterval(() => {
  if (renderer.isOpen) loadTrack();
}, 500);

chrome.runtime.onMessage.addListener((msg) => {
  if (msg?.type === "toggle") toggle();
});
