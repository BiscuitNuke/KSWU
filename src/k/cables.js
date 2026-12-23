// Where the cables of N2 run. Only numbers, so that a test can read them too and see that no cable goes through another.
export const PORT = i => -0.8 + i * 0.132, CAGE = i => 0.585 + i * 0.205, SWY = 0.19, FRONT = 0.75;
const Z = FRONT, PY = SWY - 0.02, r = 0.032;
/** The three network cables lie on the mat, and go round the box to its back. */
export const BLUE = [4, 5, 7].map((p, k) => { const x = PORT(p), d = 0.42 - k * 0.12; return { x, r, at: [[x, PY - 0.01, Z + 0.1], [x + 0.01, PY - 0.04, Z + 0.24], [x + 0.12, r + 0.01, Z + 0.3 + d * 0.7], [x + 0.62 - k * 0.05, r, Z + 0.42 + d], [1.55, r, Z + 0.34 + d], [1.98 - k * 0.075, r, Z - 0.1 + d * 0.6], [2.02 - k * 0.08, r, -0.2], [1.75 - k * 0.08, r, -0.86 + k * 0.07], [1, r, -0.98 + k * 0.07], [0.4, r, -0.96 + k * 0.07]] }; });
/** The four fibers come down over them, and only then to the mat. They run off the front of the desk, toward you. */
export const FIBER = [0, 1, 2, 3].map(n => { const x = CAGE(n >> 1) + (n % 2 ? 0.032 : -0.032), y = 0.089, u = n * 0.036; return { x, r: 0.0165, at: [[x, PY - 0.02, Z + 0.22], [x - 0.01, 0.108, Z + 0.36], [x + (0.5 + u - x) * 0.4, y, Z + 0.58], [0.46 + u, y, Z + 0.9], [0.36 + u, 0.024, Z + 1.14], [0.3 + u, 0.016, Z + 1.28], [0.26 + u, 0.016, Z + 1.36], [0.25 + u, -0.05, Z + 1.5], [0.24 + u, -0.05, Z + 7]] }; });
/** The KVM, 80 x 60 x 17.5 mm on a box that is 189 mm wide. Its ports stand where his drawing has them. */
export const KVM = { w: 0.83, h: 0.181, d: 0.622, y: 0.957, z: 0.2, hdmi: -0.228, usb: -0.045, net: 0.121 };
/** Its cables, from port to port: network to the gateway, USB to the front of the MS-01, HDMI round to the back of it. */
export const THIN = {
  net: [[KVM.net, 0.957, 0.6], [KVM.net + 0.02, 0.95, 0.7], [0.19, 0.85, 0.82], [0.21, 0.55, 0.88], [0.13, 0.28, 0.99], [PORT(6) + 0.02, 0.18, 0.99], [PORT(6), PY, 0.88]],
  usb: [[KVM.usb, 0.957, 0.59], [KVM.usb - 0.01, 0.95, 0.7], [-0.09, 0.82, 0.84], [-0.1, 0.62, 0.92], [-0.09, 0.52, 0.9], [-0.085, 0.51, 0.79]],
  hdmi: [[KVM.hdmi, 0.957, 0.6], [KVM.hdmi - 0.03, 0.945, 0.655], [-0.42, 0.885, 0.61], [-0.55, 0.87, 0.42], [-0.58, 0.87, -0.3], [-0.5, 0.87, -1], [-0.48, 0.83, -1.22], [-0.48, 0.66, -1.33], [-0.48, 0.6, -1.25]],
};
