// Camera pose per line, in degrees. In the reference video the camera swings to the
// opposite side every time a new line starts: one line rises to the right, the next sits
// flat or dips to the right. A little per-line variation keeps it from looking mechanical.
const RISE = { x: 9, y: -17, z: -6.5 };
const DIP = { x: 7, y: 9, z: 3.5 };

export function cameraPose(rowIndex, tilt = 1) {
  const base = rowIndex <= 1 || rowIndex % 2 === 1 ? RISE : DIP;
  const h = Math.imul(rowIndex + 1, 2654435761) >>> 0;
  const vary = 0.8 + (h % 1000) / 2500; // 0.8 .. 1.2
  return {
    x: base.x * tilt,
    y: base.y * vary * tilt,
    z: base.z * vary * tilt,
  };
}

// Critically damped spring toward the target pose: starts gently, settles without overshoot,
// and carries its velocity when a new line arrives mid-swing. Sub-stepped so a slow frame
// cannot blow it up.
export function springPose(state, target, dt, omega = 6) {
  let { x, y, z, vx = 0, vy = 0, vz = 0 } = state;
  const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
  const h = dt / steps;
  for (let i = 0; i < steps; i++) {
    vx += (omega * omega * (target.x - x) - 2 * omega * vx) * h;
    vy += (omega * omega * (target.y - y) - 2 * omega * vy) * h;
    vz += (omega * omega * (target.z - z) - 2 * omega * vz) * h;
    x += vx * h;
    y += vy * h;
    z += vz * h;
  }
  return { x, y, z, vx, vy, vz };
}
