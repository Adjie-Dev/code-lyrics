import { createRenderer } from "../core/renderer.js";
import { linesFromSpotify } from "../core/lrc.js";
import { fetchLrclib } from "../core/lrclib.js";
import { normalizeSettings } from "../core/settings.js";
import { playerContentBounds } from "../core/layout.js";
import { TOGGLE_ICON } from "../core/icon.js";

const STORAGE_KEY = "code-lyrics:settings";
const ICON = TOGGLE_ICON;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(check) {
  while (!check()) await sleep(300);
}

async function spotifyLyrics(trackId, durationMs) {
  const url = `https://spclient.wg.spotify.com/color-lyrics/v2/track/${trackId}?format=json&vocalRemoval=false&market=from_token`;
  const body = await Spicetify.CosmosAsync.get(url);
  const parsed = linesFromSpotify(body, durationMs);
  return parsed ? { ...parsed, source: "Spotify" } : null;
}

// Spotify first; LRCLIB when Spotify has nothing or only unsynced text.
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
    durationMs: Spicetify.Player.getDuration?.() || item.duration?.milliseconds || 0,
  };
}

async function main() {
  await waitFor(
    () =>
      window.Spicetify?.Player?.addEventListener &&
      Spicetify.CosmosAsync &&
      Spicetify.Playbar?.Button &&
      Spicetify.LocalStorage &&
      document.body,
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
    getPosition: () =>
      Spicetify.Player.origin?._state
        ? { ms: Spicetify.Player.getProgress(), playing: Spicetify.Player.isPlaying() }
        : { ms: 0, playing: false },
    getBounds: () => playerContentBounds(document),
    onSettingsChange: (s) => Spicetify.LocalStorage.set(STORAGE_KEY, JSON.stringify(s)),
    onVisibilityChange: (visible) => {
      if (button) button.active = visible;
    },
  });
  renderer.setSettings(loadSettings());

  const cache = new Map();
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
      loadedUri = null; // allow a retry on the next song change or reopen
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
