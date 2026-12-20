import { fetchLrclib } from "../core/lrclib.js";

const cache = new Map();

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (msg?.type !== "lyrics") return false;
  const m = msg.meta ?? {};
  const key = `${m.title}|${m.artist}|${Math.round((m.durationMs || 0) / 1000)}`;
  const run = cache.has(key) ? Promise.resolve(cache.get(key)) : fetchLrclib(m);
  run
    .then((result) => {
      cache.set(key, result);
      if (cache.size > 100) cache.delete(cache.keys().next().value);
      sendResponse({ ok: true, result });
    })
    .catch((err) => sendResponse({ ok: false, error: String(err?.message ?? err) }));
  return true; // keep the channel open for the async reply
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
