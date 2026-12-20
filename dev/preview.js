import { createRenderer } from "../src/core/renderer.js";
import { linesFromLrc } from "../src/core/lrc.js";
import { META, LRC } from "./fixture.js";

// Local clock standing in for the player. ?t=12.5 starts (paused) at that second.
const params = new URLSearchParams(location.search);
const clock = {
  base: Number(params.get("t") ?? 0) * 1000,
  startedAt: params.has("t") ? null : performance.now(),
  now() {
    return this.startedAt == null ? this.base : this.base + (performance.now() - this.startedAt);
  },
  toggle() {
    if (this.startedAt == null) this.startedAt = performance.now();
    else {
      this.base = this.now();
      this.startedAt = null;
    }
  },
};

const renderer = createRenderer({
  getPosition: () => ({ ms: clock.now() % META.durationMs, playing: clock.startedAt != null }),
});

const settings = {};
for (const key of ["language", "tilt", "fontScale"]) if (params.has(key)) settings[key] = params.get(key);
renderer.setSettings(settings);
renderer.setTrack(META);
renderer.setLyrics({ ...linesFromLrc(LRC, META.durationMs), source: "fixture" });
renderer.open();

document.addEventListener("keydown", (e) => {
  if (e.code === "KeyP") clock.toggle();
  if (e.code === "KeyO" && !renderer.isOpen) renderer.open();
});
window.codeLyricsPreview = { renderer, clock };
