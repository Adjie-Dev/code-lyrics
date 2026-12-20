// The area between Spotify's top bar and the player bar, where its own lyrics view lives.
// Keeping the overlay inside it leaves the window controls and the playback controls usable.
// When those bars are not on screen (Spotify's full screen mode keeps them in the DOM but
// draws its own view over them), the overlay takes the whole window.
export const HOST_ID = "code-lyrics-root";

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

export function playerContentBounds(doc) {
  const win = doc.defaultView;
  const full = { top: 0, left: 0, width: win.innerWidth, height: win.innerHeight };
  if (doc.fullscreenElement) return full;
  // A window that fills the whole screen is full screen too, whichever way it got there.
  const scr = win.screen;
  if (scr && win.innerWidth >= scr.width && win.innerHeight >= scr.height) return full;

  const nav = doc.querySelector(".Root__globalNav");
  const bar =
    doc.querySelector(".Root__now-playing-bar") ||
    doc.querySelector('[data-testid="now-playing-bar"]') ||
    doc.querySelector('[data-testid="playback-position"]')?.closest("footer, aside");

  const top = onScreen(doc, nav) ? nav.getBoundingClientRect().bottom : 0;
  const bottom = onScreen(doc, bar) ? bar.getBoundingClientRect().top : win.innerHeight;
  if (!(bottom - top > 200)) return full;
  return { top, left: 0, width: win.innerWidth, height: bottom - top };
}
