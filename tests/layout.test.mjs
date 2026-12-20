import { test } from "node:test";
import assert from "node:assert/strict";
import { playerContentBounds, HOST_ID } from "../src/core/layout.js";

function el(id, rect) {
  const e = {
    id,
    getBoundingClientRect: () => ({ ...rect, bottom: rect.top + rect.height, width: rect.width }),
    contains: (o) => o === e,
  };
  return e;
}

// Fake document: `layers` is what sits on top at a given y, first entry topmost.
function fakeDoc({ w = 1069, h = 744, fullscreen = null, nav, bar, coverAt = () => [] }) {
  return {
    defaultView: { innerWidth: w, innerHeight: h },
    fullscreenElement: fullscreen,
    querySelector: (s) => (s === ".Root__globalNav" ? nav : s === ".Root__now-playing-bar" ? bar : null),
    elementsFromPoint: (x, y) => [...coverAt(y), ...[nav, bar].filter((e) => {
      const r = e.getBoundingClientRect();
      return y >= r.top && y < r.bottom;
    })],
  };
}

const nav = el("nav", { top: 0, left: 0, height: 64, width: 1069 });
const bar = el("bar", { top: 656, left: 0, height: 88, width: 1069 });

test("normal window: area between top bar and player bar", () => {
  assert.deepEqual(playerContentBounds(fakeDoc({ nav, bar })), { top: 64, left: 0, width: 1069, height: 592 });
});

test("full screen mode takes the whole window even though the bars still have a size", () => {
  const nav2 = el("nav", { top: 0, left: 0, height: 64, width: 1920 });
  const bar2 = el("bar", { top: 992, left: 0, height: 88, width: 1920 });
  const doc = fakeDoc({ w: 1920, h: 1080, fullscreen: {}, nav: nav2, bar: bar2 });
  assert.deepEqual(playerContentBounds(doc), { top: 0, left: 0, width: 1920, height: 1080 });
});

test("bars drawn over by another view are ignored", () => {
  const cover = { id: "fullscreen-view" };
  const doc = fakeDoc({ nav, bar, coverAt: () => [cover] });
  assert.deepEqual(playerContentBounds(doc), { top: 0, left: 0, width: 1069, height: 744 });
});

test("the overlay itself does not count as covering the bars", () => {
  const host = { id: HOST_ID };
  const doc = fakeDoc({ nav, bar, coverAt: () => [host] });
  assert.deepEqual(playerContentBounds(doc), { top: 64, left: 0, width: 1069, height: 592 });
});
