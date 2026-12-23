// Where the cables of N2 run. Only numbers, so that a test can read them too and see that no cable goes through another.
export const PORT = i => -0.8 + i * 0.132, CAGE = i => 0.585 + i * 0.205, SWY = 0.19, FRONT = 0.75;
const Z = FRONT, PY = SWY - 0.02, r = 0.032;
/** The three network cables lie on the mat, and go round the box to its back. */
export const BLUE = [4, 5, 7].map((p, k) => { const x = PORT(p), d = 0.42 - k * 0.12; return { x, r, at: [[x, PY - 0.01, Z + 0.1], [x + 0.01, PY - 0.04, Z + 0.24], [x + 0.12, r + 0.01, Z + 0.3 + d * 0.7], [x + 0.62 - k * 0.05, r, Z + 0.42 + d], [1.55, r, Z + 0.34 + d], [1.98 - k * 0.075, r, Z - 0.1 + d * 0.6], [2.02 - k * 0.08, r, -0.2], [1.75 - k * 0.08, r, -0.86 + k * 0.07], [1, r, -0.98 + k * 0.07], [0.4, r, -0.96 + k * 0.07]] }; });
/** The four fibers come down over them, and only then to the mat. They run off the front of the desk, toward you. */
export const FIBER = [0, 1, 2, 3].map(n => { const x = CAGE(n >> 1) + (n % 2 ? 0.032 : -0.032), y = 0.089, u = n * 0.036; return { x, r: 0.0165, at: [[x, PY - 0.02, Z + 0.22], [x - 0.01, 0.108, Z + 0.36], [x + (0.5 + u - x) * 0.4, y, Z + 0.58], [0.46 + u, y, Z + 0.9], [0.36 + u, 0.024, Z + 1.14], [0.3 + u, 0.016, Z + 1.28], [0.26 + u, 0.016, Z + 1.36], [0.25 + u, -0.05, Z + 1.5], [0.24 + u, -0.05, Z + 7]] }; });
/** The KVM: 84 mm wide, 93 deep and 47 high, on a box that is 189 mm wide (1.96 here). It lies on the lid, `back` is where its back stands. */
const MM = 1.96 / 189, LID = 0.857, BACK = -0.5, bend = (a, b, c, t) => a * (1 - t) ** 2 + 2 * b * t * (1 - t) + c * t * t;
export const KVM = { w: 84 * MM, y: LID, back: BACK, mm: MM, net: [23 * MM, LID + 14.6 * MM], hdmi: [-23.5 * MM, LID + 14.6 * MM], usb: [MM, LID + 25 * MM] };
/** Its body as rings from the back to the front. Behind it is a plain box, and then it bends up, so the screen leans back and looks at you. */
export const SHELL = (() => {
  const rings = [], ring = (bz, by, tz, ty, less = 0) => { const w = 42 - less, tall = Math.hypot(tz - bz, ty - by), h = tall / 2 - less, r = 13 - less, out = []; for (let q = 0; q < 4; q++) for (let k = 0; k <= 8; k++) { const a = (q + k / 8) * Math.PI / 2, x = (q === 0 || q === 3 ? 1 : -1) * (w - r) + Math.cos(a) * r, v = ((q < 2 ? 1 : -1) * (h - r) + Math.sin(a) * r) / tall + 0.5; out.push([x * MM, LID + (by + (ty - by) * v) * MM, BACK + (bz + (tz - bz) * v) * MM]); } rings.push(out); };
  ring(0, 2, 0, 38, 1.2); ring(1, 2, 1, 38); ring(50, 2, 50, 38); for (let i = 1; i <= 8; i++) { const t = i / 8; ring(bend(50, 78, 92, t), bend(2, 2, 11, t), bend(50, 63, 76, t), bend(38, 38, 47, t)); } ring(93, 11.3, 77, 47, 1.2);
  return { rings, face: { at: [0, LID + 29.15 * MM, BACK + 85 * MM], tilt: -Math.atan2(16, 35.7), w: 81.6 * MM, h: 36.7 * MM, r: 11.8 * MM } };
})();
/** Its cables, from port to port: network to the gateway, HDMI and USB to the back of the MS-01. */
export const THIN = {
  net: [[KVM.net[0], KVM.net[1], BACK - 0.09], [0.27, 0.985, -0.7], [0.4, 0.9, -0.74], [0.53, 0.87, -0.55], [0.55, 0.87, 0.2], [0.5, 0.875, 0.62], [0.43, 0.8, 0.8], [0.36, 0.5, 0.86], [0.17, 0.25, 0.97], [PORT(6) + 0.02, 0.18, 0.99], [PORT(6), PY, 0.88]],
  usb: [[KVM.usb[0], KVM.usb[1], BACK - 0.08], [0.015, 1.08, -0.7], [0.03, 0.92, -0.88], [0.05, 0.872, -1.06], [0.05, 0.83, -1.22], [0.05, 0.66, -1.33], [0.05, 0.6, -1.25]],
  hdmi: [[KVM.hdmi[0], KVM.hdmi[1], BACK - 0.1], [-0.26, 0.98, -0.71], [-0.33, 0.89, -0.88], [-0.42, 0.872, -1.06], [-0.48, 0.83, -1.22], [-0.48, 0.66, -1.33], [-0.48, 0.6, -1.25]],
};
