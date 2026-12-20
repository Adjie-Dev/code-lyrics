import { test } from "node:test";
import assert from "node:assert/strict";
import { cameraPose, springPose } from "../src/core/camera.js";

test("consecutive lyric lines tilt to opposite sides", () => {
  for (let i = 1; i < 30; i++) {
    const a = cameraPose(i);
    const b = cameraPose(i + 1);
    assert.ok(Math.sign(a.z) !== Math.sign(b.z), `rows ${i} and ${i + 1} should swing apart`);
    assert.ok(Math.sign(a.y) !== Math.sign(b.y));
  }
});

test("first lyric line rises to the right like the opening of the video", () => {
  assert.ok(cameraPose(0).z < 0);
  assert.ok(cameraPose(1).z < 0);
});

test("tilt setting scales the pose and 0 flattens it", () => {
  const p = cameraPose(4, 0);
  assert.deepEqual([p.x, p.y, p.z].map((v) => Math.abs(v)), [0, 0, 0]);
  assert.ok(Math.abs(cameraPose(3, 1.5).z) > Math.abs(cameraPose(3, 1).z));
});

test("per-line variation stays within 20%", () => {
  for (let i = 2; i < 200; i += 2) {
    const z = Math.abs(cameraPose(i).z);
    assert.ok(z >= 3.5 * 0.8 - 1e-9 && z <= 3.5 * 1.2 + 1e-9);
  }
});

test("spring starts gently, never overshoots, and settles within a second", () => {
  let p = { x: 0, y: 0, z: 0 };
  const target = { x: 9, y: -17, z: -6.5 };
  const steps = [];
  for (let i = 0; i < 90; i++) {
    p = springPose(p, target, 1 / 60);
    steps.push(p.z);
    assert.ok(p.z >= target.z - 1e-6, "no overshoot");
  }
  const firstStep = Math.abs(steps[0]);
  const biggestStep = Math.max(...steps.map((z, i) => Math.abs(z - (steps[i - 1] ?? 0))));
  assert.ok(firstStep < biggestStep, "slow start, faster middle");
  assert.ok(Math.abs(steps[59] - target.z) < 0.15, "close after ~1s");
});

test("spring survives a long frame", () => {
  const p = springPose({ x: 0, y: 0, z: 0 }, { x: 9, y: -17, z: -6.5 }, 0.1);
  assert.ok(Number.isFinite(p.z) && p.z <= 0 && p.z >= -6.5);
});
