import { buildSettingsForm, normalizeSettings } from "../core/settings.js";

const hint = document.querySelector(".hint");

document.querySelector(".open").addEventListener("click", async () => {
  const res = await chrome.runtime.sendMessage({ type: "toggle-active-tab" });
  if (res?.ok) window.close();
  else hint.textContent = "Open a Spotify tab at open.spotify.com first.";
});

chrome.storage.sync.get("settings").then(({ settings }) => {
  const form = buildSettingsForm(document, normalizeSettings(settings), (next) => chrome.storage.sync.set({ settings: next }));
  document.getElementById("form").append(form);
});
