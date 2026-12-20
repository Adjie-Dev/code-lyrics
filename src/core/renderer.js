import css from "./styles.css";
import { buildProgram } from "./program.js";
import { getDialect } from "./dialects/index.js";
import { findActiveIndex, visibleChars } from "./timing.js";
import { normalizeSettings, buildSettingsForm } from "./settings.js";
import { cameraPose, springPose } from "./camera.js";

const WINDOW = 9; // rows kept in the DOM above the active one
const LINE_HEIGHT = 1.62;
const ANCHOR_X = 0.42;
const ANCHOR_Y = 0.5;

const ICONS = {
  settings:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></svg>',
  close:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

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

// getPosition(): { ms, playing } in track time.
// getBounds(): optional { top, left, width, height } in viewport pixels; defaults to the whole window.
export function createRenderer({ getPosition, getBounds, onSettingsChange, onVisibilityChange, doc = document } = {}) {
  const host = doc.createElement("div");
  host.id = "code-lyrics-root";
  // Stacked like one of Spotify's own views: inserted right after the app root (#main, which
  // is z-index 0) with z-index 0, so it sits above the app, its full screen view included, and
  // below everything Spotify adds later to the page: dialogs, menus and tooltips.
  host.style.cssText =
    "position:fixed;top:0;left:0;width:100vw;height:100vh;margin:0;padding:0;border:0;background:transparent;overflow:hidden;z-index:0;display:none;";
  const shadow = host.attachShadow({ mode: "open" });
  shadow.innerHTML = `
    <style>${css}</style>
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
  const rows = new Map(); // index -> { el, dist, full }
  let returnFocus = null;

  function rebuild() {
    program = buildProgram({
      meta: meta ?? { title: "code lyrics", artist: "" },
      lyrics,
      status: meta ? status : "idle",
      dialect: getDialect(settings.language),
      settings,
    });
    fileEl.textContent = program.fileName;
    crumbsEl.innerHTML = program.crumbs.map(esc).join('<span class="sep">›</span>');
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
      const row = program.rows[i];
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
        const total = row.indentLength + row.typeLength;
        r.el.innerHTML = tokensHtml(row.tokens, total, false) + (row.badge ? `<span class="cl-badge">${esc(row.badge)}</span>` : "");
      }
      if (dist === 0) r.full = false;
    }
    // Breadcrumb and file name sit above row 0 and fade with it.
    const headDist = active + 1;
    styleForDistance(crumbsEl, Math.max(1, headDist));
    styleForDistance(fileEl, Math.max(1, headDist + 1));

    const activeRow = program.rows[active];
    const count = visibleChars(activeRow, pos);
    const total = activeRow.indentLength + activeRow.typeLength;
    const idle = count >= total;
    if (active !== activeIdx || count !== activeCount || idle !== activeIdle) {
      const r = rows.get(active);
      r.el.innerHTML =
        tokensHtml(activeRow.tokens, count, true) + (idle && activeRow.badge ? `<span class="cl-badge">${esc(activeRow.badge)}</span>` : "");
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
    const dt = lastFrame ? Math.min(0.1, (now - lastFrame) / 1000) : 0;
    lastFrame = now;

    // The app can cover or reveal its bars without a resize event (its full screen view is
    // drawn after the switch), so check the available area twice a second.
    if (getBounds && now - lastBoundsCheck > 500) {
      lastBoundsCheck = now;
      const b = getBounds();
      if (b.top !== boundsKey.top || b.left !== boundsKey.left || b.width !== boundsKey.width || b.height !== boundsKey.height) measure();
    }

    // Reads first: caret position from the DOM written last frame.
    if (caretDirty) {
      const caret = shadow.querySelector(".cl-line.active .cl-caret");
      if (caret) caretX = caret.offsetLeft;
      caretDirty = false;
    }

    if (program) {
      const { ms } = getPosition();
      if (Math.abs(ms - lastPos) > 1500 + dt * 1000) cam.snap = true;
      lastPos = ms;

      const active = Math.max(0, findActiveIndex(program.rows, ms));
      syncWindow(active, ms);

      const follow = settings.followCursor && !reducedMotion?.matches;
      const tx = follow ? caretX : Math.min(caretX, viewW * 0.35);
      const ty = active * lineH + lineH / 2;
      // Reduced motion keeps one steady angle instead of swinging between lines.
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
      }),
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
  // The app draws its full screen view a moment after the switch, so measure again shortly after.
  doc.addEventListener("fullscreenchange", () => {
    onResize();
    doc.defaultView.setTimeout(onResize, 350);
  });

  // Esc also works after the user clicked the player bar and focus left the overlay.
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
    },
  };
  return api;
}
