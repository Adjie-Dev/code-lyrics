// Runs in the page's own JS world at document_start.
// The web player creates its media element without adding it to the DOM, so we
// remember whichever element calls play() and report its clock to the content script.
(() => {
  const TAG = "code-lyrics:page";
  if (window[TAG]) return;
  window[TAG] = true;

  let media = null;
  const origPlay = HTMLMediaElement.prototype.play;
  HTMLMediaElement.prototype.play = function play(...args) {
    if (media !== this) {
      media = this;
      for (const ev of ["seeked", "pause", "play", "playing", "ratechange", "loadedmetadata"]) {
        this.addEventListener(ev, post);
      }
    }
    const result = origPlay.apply(this, args);
    queueMicrotask(post);
    return result;
  };

  function sessionInfo() {
    const ms = navigator.mediaSession;
    const md = ms?.metadata;
    return md
      ? { title: md.title, artist: md.artist, album: md.album, state: ms.playbackState }
      : { state: ms?.playbackState ?? "none" };
  }

  function post() {
    const m = media;
    window.postMessage(
      {
        source: TAG,
        media: m
          ? {
              currentTime: m.currentTime,
              duration: Number.isFinite(m.duration) ? m.duration : 0,
              paused: m.paused,
              rate: m.playbackRate,
            }
          : null,
        session: sessionInfo(),
        at: performance.now(),
      },
      location.origin,
    );
  }

  setInterval(post, 250);
})();
