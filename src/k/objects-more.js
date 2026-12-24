// The other three projects: a padlock for WannaCry, a phone with a road for RoamArc, and my truck for the Baja.
// Each function gives a group about one unit wide with play(p, ms): p goes from 0, shut, to 1, open. The rows use them small, and a project page can use them large.
import { T, mix, clamp, smooth, mesh, block, box, paint, flat, pane } from "./stage.js";
import { surf, along, pop, turnOf } from "./objects.js";

const P = Math.PI, TAU = P * 2;
// Paint that keeps its own color and only takes the brightness of the light. `low` keeps it off a black page, `high` off an orange one.
const coat = (color, low = 0.04, high = 0.2, roughness = 0.6) => {
  const m = new T.MeshStandardMaterial({ color, roughness, metalness: 0.15, side: 2 });
  m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace("#include <opaque_fragment>", `const vec3 eye=vec3(.2126,.7152,.0722);outgoingLight=mix(diffuseColor.rgb*clamp(dot(outgoingLight,eye),${low.toFixed(3)},${high.toFixed(3)})/(dot(diffuseColor.rgb,eye)+.001),outgoingLight,.12);\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => `coat${low},${high}`; return m;
};
const two = color => { const m = flat(color); m.side = 2; return m; };   // seen from both sides
const phase = (p, a, b) => clamp((p - a) / (b - a)), ease = t => t * t * (3 - 2 * t);

/* ── WannaCry: a padlock with four wheels of hex. Dial 0x86 and it opens. Then the front comes off, and you see how it works ── */

function lock() {
  const g = new T.Group(), shell = coat("#7d756c", 0.05, 0.2, 0.5), inner = coat("#4a443f", 0.03, 0.12), bright = coat("#e9e6e0", 0.45, 0.9, 0.3), brass = coat("#c9973f", 0.1, 0.5, 0.4), W = 0.9, H = 0.74, Y = -0.19;
  // The case is a tray, and its front is a plate with a window.
  const cut = (w, h, r) => { const s = pane(w, h, r), q = new T.Shape(); s.getPoints(8).reverse().forEach(({ x, y }, i) => q[i ? "lineTo" : "moveTo"](x, y)); return q; };
  const plate = (shape, depth, m, z) => { const o = mesh(new T.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 3, curveSegments: 8 }), m); o.position.set(0, Y, z); return o; };
  const wall = pane(W, H, 0.12); wall.holes.push(cut(W - 0.13, H - 0.13, 0.07)); g.add(block(W + 0.02, H + 0.02, 0.05, 0.12, shell, 0, Y, -0.155), plate(wall, 0.2, shell, -0.13));
  const face = pane(W, H, 0.12), win = cut(0.7, 0.2, 0.03); win.curves.forEach(c => { c.v1.y += 0.07; c.v2.y += 0.07; }); face.holes.push(win); const front = new T.Group(); front.add(plate(face, 0.035, shell, 0.112)); g.add(front);
  // A keyhole for the master key, with a brass ring.
  const ring = mesh(new T.TorusGeometry(0.07, 0.014, 8, 28), brass, 0, Y - 0.2, 0.163), hole = new T.Shape(); hole.absarc(0, 0.018, 0.03, -0.9, P + 0.9); hole.lineTo(-0.03, -0.045); hole.lineTo(0.03, -0.045); front.add(ring, mesh(new T.CircleGeometry(0.062, 24), brass, 0, Y - 0.2, 0.1615), mesh(new T.ShapeGeometry(hole, 10), flat("#14100d"), 0, Y - 0.2, 0.1625));
  // Four wheels on one axle. Each has 16 sides, and a digit on each side.
  const SIGNS = "0123456789ABCDEx", S = 96, map = paint(S, S * 16, (c, b) => { b(0, 0, S, S * 16, "#fff4e6"); c.font = `700 ${S * 0.78}px Mono, monospace`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = "#14100d"; [...SIGNS].forEach((d, i) => { c.fillStyle = "#14100d"; c.fillText(d, S / 2, S * (i + 0.54)); c.fillStyle = "#b9a994"; c.fillRect(0, S * i - 2, S, 4); }); });
  const R = 0.142, digits = new T.MeshBasicMaterial({ map, toneMapped: false, side: 2 }), rim = coat("#8a8178", 0.06, 0.24), wheels = [..."0x86"].map((d, i) => {
    const o = new T.Group(), a = k => (k - 0.5) / 16 * TAU, x = -0.24 + i * 0.16, geo = surf([16, 1, (u, v) => { const t = a(u * 16); return [v * 0.13 - 0.065, Math.cos(t + P / 2) * R, Math.sin(t + P / 2) * R]; }]).toNonIndexed(), uv = [];
    for (let k = 0; k < 16; k++) for (const [n, v] of [[0, 0], [0, 1], [1, 0], [0, 1], [1, 1], [1, 0]]) uv.push(v, 1 - (k + n) / 16); geo.computeVertexNormals(); geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); o.add(mesh(geo, digits)); for (const k of [-1, 1]) { const c = mesh(new T.CircleGeometry(R, 16), rim, k * 0.0655, 0, 0); c.rotation.y = k * P / 2; o.add(c); }
    o.position.set(x, Y + 0.07, 0.03); g.add(o); return [o, SIGNS.indexOf(d) / 16 * TAU, i];
  });
  const axle = mesh(new T.CylinderGeometry(0.03, 0.03, 0.76, 12), brass, 0, Y + 0.07, 0.03); axle.rotation.z = P / 2; g.add(axle);
  // Under the wheels: the latch, and a spring on each side that pushes it.
  g.add(box(0.44, 0.075, 0.07, brass, 0, Y - 0.17, 0.01), box(0.09, 0.13, 0.07, brass, 0, Y - 0.11, 0.01), box(W - 0.14, H - 0.14, 0.012, inner, 0, Y, -0.125));
  for (const k of [-1, 1]) g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 45 }, (_, i) => new T.Vector3(k * (0.225 + i / 44 * 0.14), Y - 0.17 + Math.cos(i * P / 4) * 0.035, 0.01 + Math.sin(i * P / 4) * 0.035))), 90, 0.009, 6), bright));
  // The shackle turns on its long leg, which stays in the case. The short leg comes out.
  const bow = new T.Group(), A = 0.27, top = 0.24, leg = (x, y0) => { const o = mesh(new T.CylinderGeometry(0.068, 0.068, top - y0, 20), bright, x, (top + y0) / 2, 0); return o; }, arc = mesh(new T.TorusGeometry(A, 0.068, 16, 32, P), bright, A, top, 0); bow.add(leg(0, 0.035), leg(A * 2, 0.115), arc); const collar = [0, 1].map(k => mesh(new T.TorusGeometry(0.075, 0.018, 8, 24), inner, -A + k * A * 2, Y + H / 2 + 0.014, 0)); collar.forEach(c => { c.rotation.x = P / 2; }); g.add(bow, ...collar);
  g.play = p => {
    for (const [o, to, i] of wheels) { const t = ease(phase(p, i * 0.05, 0.3 + i * 0.05)); o.rotation.x = -(to + TAU * (1 + i % 2)) * t; }
    const up = pop(phase(p, 0.45, 0.62)), turn = ease(phase(p, 0.55, 0.78)), off = pop(phase(p, 0.68, 1)); bow.position.set(-A, 0.1 * up, 0); bow.rotation.y = -0.95 * turn;
    front.position.set(0.1 * off, -0.45 * off, 0.4 * off); front.rotation.x = -0.5 * off; g.scale.setScalar(mix(1, 0.74, smooth(0.45, 0.85, p))); g.position.y = 0.03 + 0.12 * smooth(0.45, 0.85, p);
  }; g.play(0); return g;
}

/* ── Baja: my truck, from photos of it. Meters, the ground is at 0 and the nose points to +z. It is lifted, so the body sits higher than from the factory ── */

const table = list => z => { let i = 0; while (i < list.length - 2 && z > list[i + 1][0]) i++; const [[a, x], [b, y]] = [list[i], list[i + 1]]; return mix(x, y, clamp((z - a) / (b - a))); };
const AXLE = [1.525, -1.124], ARCH = 0.43, HUB = 0.33, CREASE = 0.7, NOSE = 1.98, TAIL = -2.1;
const wide = table([[-2.1, 0.86], [-1.6, 0.885], [1.5, 0.885], [1.98, 0.86]]), sill = table([[-2.1, 0.34], [-1.6, 0.3], [-0.7, 0.25], [1.1, 0.25], [1.98, 0.27]]), high = table([[-2.1, 1.09], [-1, 1.06], [-0.2, 1.03], [1.15, 0.99], [1.6, 0.94], [1.98, 0.875], [2.25, 0.8], [2.44, 0.74]]);
const low = z => { let y = sill(z); for (const a of AXLE) if (Math.abs(z - a) < ARCH) y = Math.max(y, HUB + Math.sqrt(ARCH ** 2 - (z - a) ** 2)); return y; };
// Half the width of the body at a height: a skirt that stands out under the crease, a wall that leans in over it, and the flares around the wheels.
const half = (z, y, skirt = y <= CREASE) => { let x = wide(z) * (skirt ? 0.94 + 0.06 * smooth(0.2, 0.5, y) : 0.975 - 0.055 * clamp((y - CREASE) / (high(z) - CREASE)) ** 2); for (const a of AXLE) x += 0.03 * (1 - smooth(ARCH, ARCH + 0.12, Math.hypot(z - a, y - HUB))); return x; };
const deck = (x, z) => high(z) + 0.055 * (1 - (x / 0.82) ** 2), cowl = x => 1.34 - 0.24 * (x / 0.8) ** 2;
/** An end of the truck, seen from above: a wide curve from one side to the other. s goes from -1 to 1 across, q from 0 at the bottom to 1 at the top. */
const end = (z0, n, list, top) => (s, q, lift = 0) => { const [, z1] = along(list, q), y0 = sill(z0), Z = z0 + (z1 + Math.sign(z1) * lift - z0) * (1 - Math.abs(s) ** n) ** (1 / n), y = f => mix(y0, f, q), x = s * (half(z0, mix(y0, high(z0), q)) + lift); return [x, y(top(x, Z)), Z]; };
const nose = end(NOSE, 2.7, [[0, 2.3], [0, 2.42], [0, 2.45], [0, 2.455], [0, 2.45], [0, 2.4], [0, 2.375], [0, 2.35], [0, 2.32], [0, 2.28], [0, 2.24]], deck), tail = end(TAIL, 5, [[0, -2.36], [0, -2.45], [0, -2.46], [0, -2.46], [0, -2.37], [0, -2.355], [0, -2.35], [0, -2.34], [0, -2.33], [0, -2.32]], () => 1.09);
const swing = u => { const a = (u * 2 - 1) * P / 2; return Math.sign(a) * Math.abs(Math.sin(a)) ** 0.75; };   // more steps where the end bends around the corner

let body;   // the shapes are made once. The phone has a small truck on its road
function shapes() {
  const at = { paint: [], black: [], glass: [], dark: [], lamp: [], red: [], amber: [], metal: [], rim: [], rack: [], hood: [], panel: [], under: [] }, both = (l, nu, nv, f) => { for (const s of [-1, 1]) l.push([nu, nv, (u, v) => { const [x, y, z] = f(u, v); return [x * s, y, z]; }]); };
  const slab = (l, x, y, z, w, h, d, lean = 0, lay = 0) => { const p = (a, b, c) => { const Y = b * h / 2, Z = c * d / 2, y1 = Y * Math.cos(lean) - Z * Math.sin(lean), z1 = Y * Math.sin(lean) + Z * Math.cos(lean), X = a * w / 2; return [x + X * Math.cos(lay) - y1 * Math.sin(lay), y + X * Math.sin(lay) + y1 * Math.cos(lay), z + z1]; }; for (const k of [-1, 1]) for (const f of [(u, v) => p(k, u, v), (u, v) => p(u, k, v), (u, v) => p(u, v, k)]) l.push([1, 1, (u, v) => f(u * 2 - 1, v * 2 - 1)]); };
  // Sides. The steps are closer around the wheels, so the arches are round.
  const steps = [TAIL]; for (const a of [AXLE[1], AXLE[0]]) { steps.push(a - ARCH - 0.001); for (let i = 0; i <= 22; i++) steps.push(a - Math.cos(i / 22 * P) * ARCH); steps.push(a + ARCH + 0.001); if (a < 0) for (let i = 1; i < 8; i++) steps.push(mix(a + ARCH, AXLE[0] - ARCH, i / 8)); } steps.push(NOSE); const n = steps.length - 1, zAt = u => steps[Math.round(u * n)];
  both(at.paint, n, 9, (u, v) => { const z = zAt(u), y = Math.max(low(z), mix(0.25, CREASE, v)); return [half(z, y, true), y, z]; });
  both(at.paint, n, 7, (u, v) => { const z = zAt(u), y = Math.max(low(z), mix(CREASE, high(z), v)); return [half(z, y, false), y, z]; });
  both(at.under, n, 1, (u, v) => { const z = zAt(u), y = low(z); return [half(z, y) - v * 0.24, y, z]; });
  // From the side to the hood, to the windows or to the bed.
  const edge = table([[-2.1, 0.72], [-1.06, 0.72], [-1.03, 0.79], [1.1, 0.79], [1.3, 0.7], [1.5, 0.66], [1.98, 0.64]]); both(at.paint, n, 4, (u, v) => { const z = zAt(u), a = half(z, high(z), false), b = edge(z), x = mix(a, b, v); return [x, z > 1.1 ? mix(high(z), deck(x, z), smooth(0, 1, v)) : high(z) + 0.02 * Math.sin(v * P / 2), z]; });
  // The nose with its bumper, and what is on it.
  const face = (l, s0, s1, q0, q1, lift = 0.006, nu = 10, nv = 4) => l.push([nu, nv, (u, v) => nose(mix(s0, s1, u), mix(q0, q1, v), lift)]), ell = (l, s, q, rs, rq, lift) => l.push([1, 24, (u, v) => nose(s + Math.cos(v * TAU) * rs * u, q + Math.sin(v * TAU) * rq * u, lift)]);
  at.paint.push([36, 20, (u, v) => nose(swing(u), v)]); face(at.dark, -0.4, 0.4, 0.74, 0.95); for (const s of [-1, 1]) { face(at.metal, s * 0.035, s * 0.375, 0.765, 0.785, 0.02); face(at.metal, s * 0.035, s * 0.375, 0.915, 0.935, 0.02); at.black.push([1, 6, (u, v) => nose(s * (0.03 + u * 0.02), mix(0.76, 0.94, v), 0.024)]); }
  face(at.dark, -0.5, 0.5, 0.06, 0.3); face(at.black, -0.8, 0.8, 0, 0.055, 0.012, 24);
  at.dark.push([36, 1, (u, v) => nose(swing(u) * 0.999, mix(0.645, 0.655, v), 0.005)]);
  for (const s of [-1, 1]) {
    // A headlight: a corner that points to the grille, and a tall side that goes around the fender.
    const lamp = (l, a, b, c, d, lift) => l.push([12, 5, (u, v) => { const x = mix(a, b, u); return nose(s * x, mix(mix(0.68, 0.7, x), mix(0.8 + c, 0.985, Math.min(1, (x - 0.46) / 0.28)), mix(d, 1 - d, v)), lift); }]); lamp(at.dark, 0.45, 0.982, 0, 0, 0.006); lamp(at.lamp, 0.475, 0.974, 0, 0.09, 0.011); ell(at.dark, 0.72, 0.845, 0.085, 0.085, 0.017); ell(at.lamp, 0.72, 0.845, 0.06, 0.06, 0.02); lamp(at.amber, 0.945, 0.974, 0, 0.12, 0.016);
    ell(at.dark, s * 0.725, 0.2, 0.145, 0.165, 0.008); ell(at.metal, s * 0.735, 0.2, 0.105, 0.12, 0.014); ell(at.lamp, s * 0.735, 0.2, 0.085, 0.1, 0.018);
    for (const [x, q] of [[0.15, 0.845], [0.3, 0.18]]) { const [, y, z] = nose(s * x, q); slab(at.black, s * x * 0.86, y, z + 0.01, 0.1, 0.095, 0.05); slab(at.amber, s * x * 0.86, y, z + 0.034, 0.075, 0.07, 0.012); }
  }
  both(at.paint, 8, 3, (u, v) => { const z = mix(NOSE, 2.166, u), w = 0.79 * (1 - ((z - NOSE) / 0.26) ** 2.7) ** (1 / 2.7), x = mix(0.64, w, v); return [x, deck(x, z), z]; });
  // The hood is a part of its own, as it opens. Its pivot is at the windshield. The middle is black, with the scoop in it.
  const tip = x => NOSE + 0.258 * (1 - Math.abs(x / 0.795) ** 2.7) ** (1 / 2.7), lid = (x, t, lift = 0) => { const z = mix(cowl(x) - 0.05, tip(x), t); return [x, deck(x, z) + lift - 1.03, z - 1.2]; };
  at.hood.push([20, 14, (u, v) => lid((u * 2 - 1) * 0.637, v)]); at.panel.push([12, 12, (u, v) => { const x = (u * 2 - 1) * mix(0.4, 0.33, v); return lid(x, mix(0.05, 0.86, v), 0.006); }]);
  const scoop = (k, t) => { const [x, y, z] = lid(k * 0.21, mix(0.2, 0.44, t)); return [x, y + 0.055 * smooth(0, 0.9, t) * (1 - Math.abs(k) ** 5), z]; }; at.panel.push([12, 8, (u, v) => scoop(u * 2 - 1, v)]); at.scoop = [[10, 1, (u, v) => { const k = (u * 2 - 1) * 0.9, [x, y, z] = scoop(k, 1), f = lid(x, 0.44, 0.008)[1]; return [x, mix(f, y - 0.006, v), z + 0.004]; }]]; at.lining = [[14, 8, (u, v) => lid((u * 2 - 1) * 0.6, mix(0.03, 0.96, v), -0.02)], [1, 1, (u, v) => lid((u * 2 - 1) * 0.2, mix(0.22, 0.36, v), -0.035)]];
  // The back: lights around the corner, a step on the bumper, and a pocket for the plate.
  at.paint.push([36, 20, (u, v) => tail(swing(u), v)]); for (const s of [-1, 1]) { const lamp = (l, a, b, c, d) => l.push([12, 3, (u, v) => tail(s * mix(a, b, u), mix(c, d, v), 0.008)]); lamp(at.red, 0.74, 0.999, 0.6, 0.78); lamp(at.lamp, 0.74, 0.999, 0.785, 0.9); at.black.push([12, 1, (u, v) => tail(s * mix(0.732, 0.738, v), mix(0.45, 0.99, u), 0.007)]); both(at.red, 3, 3, (u, v) => [half(-2.09, 0.9, false) + 0.006, mix(0.79, 0.93, v), mix(-2.1, -2.03, u)]); }
  at.black.push([12, 1, (u, v) => tail((u * 2 - 1) * 0.6, mix(0.385, 0.44, v), 0.012)]); at.dark.push([6, 2, (u, v) => tail((u * 2 - 1) * 0.24, mix(0.52, 0.74, v), 0.007)]); at.metal.push([6, 2, (u, v) => tail((u * 2 - 1) * 0.17, mix(0.55, 0.71, v), 0.012)]);
  // The bed is open. A black rail runs around it.
  const B0 = -1.0, B1 = -2.25; both(at.dark, 1, 1, (u, v) => [0.68, mix(0.3, 1.1, v), mix(B1, B0, u)]); at.dark.push([1, 1, (u, v) => [(u * 2 - 1) * 0.68, 0.64, mix(B1, B0, v)]], [1, 1, (u, v) => [(u * 2 - 1) * 0.68, mix(0.64, 1.1, v), B1]], [1, 1, (u, v) => [(u * 2 - 1) * 0.78, mix(0.3, 1.12, v), B0]]);
  for (let i = -5; i <= 5; i++) slab(at.black, i * 0.115, 0.65, (B0 + B1) / 2, 0.035, 0.02, 1.2);
  for (const s of [-1, 1]) slab(at.black, s * 0.745, 1.105, (B0 + B1) / 2 - 0.02, 0.15, 0.045, 1.28); slab(at.black, 0, 1.1, -2.28, 1.5, 0.045, 0.09);
  // The cabin: side, glass, roof. The rear pillar leans forward over the bed.
  const wallAt = (z, t, lift = 0) => { const y = mix(high(z) + 0.02, 1.455 - 0.02 * smooth(0.1, 0.5, z), t); return [mix(0.79, 0.6, t ** 1.12) + lift, y + lift * 0.4, z]; }, span = (u, t) => mix(mix(-1.03, -0.68, t), mix(1.13, 0.5, t), u);
  both(at.paint, 16, 8, (u, v) => wallAt(span(u, v), v)); const pane2 = (l, a, b, c, d, t0, t1, lift) => both(l, 8, 6, (u, v) => { const t = mix(t0, t1, v); return wallAt(mix(mix(a, c, v), mix(b, d, v), u), t, lift); });
  pane2(at.black, -0.83, 0.985, -0.6, 0.455, 0.02, 0.93, 0.004); pane2(at.glass, 0.055, 0.915, 0.05, 0.42, 0.07, 0.88, 0.009); pane2(at.glass, -0.79, -0.02, -0.575, -0.015, 0.07, 0.88, 0.009);
  const roof = (s, v) => { const z = mix(-0.68, 0.5 + 0.09 * (1 - s * s), v); return [s * 0.6, 1.455 - 0.02 * smooth(0.1, 0.5, z) + 0.06 * (1 - s ** 4) * (0.75 + 0.25 * Math.sin(v * P)), z]; }; at.paint.push([14, 10, (u, v) => roof(u * 2 - 1, v)]);
  const shield = (s, t) => { const a = roof(s, 1), x = s * 0.79, z = 1.13 + 0.2 * (1 - s * s); return [mix(x, a[0], t), mix(deck(x, z) + 0.01, a[1], t) + 0.03 * Math.sin(t * P) * 0.6, mix(z, a[2], t) + 0.03 * Math.sin(t * P)]; }; at.black.push([14, 6, (u, v) => shield(u * 2 - 1, v)]); at.glass.push([14, 6, (u, v) => { const [x, y, z] = shield((u * 2 - 1) * 0.94, mix(0.09, 0.93, v)); return [x, y + 0.006, z + 0.004]; }]);
  at.black.push([14, 1, (u, v) => { const s = u * 2 - 1, [x, y, z] = shield(s, 0), w = cowl(s * 0.72) - 0.04; return [mix(x, s * 0.72, v), mix(y, deck(s * 0.72, w) - 0.01, v), mix(z, Math.max(z, w), v)]; }]);
  const back = (s, t) => [s * mix(0.62, 0.5, t), mix(1.1, 1.46, t), mix(-0.84, -0.74, t)]; at.black.push([8, 1, (u, v) => { const s = u * 2 - 1, a = roof(s, 0), b = back(s, 1); return a.map((q, i) => mix(q, b[i], v)); }], [1, 1, (u, v) => back(u * 2 - 1, v)]); at.glass.push([1, 1, (u, v) => { const [x, y, z] = back((u * 2 - 1) * 0.86, mix(0.14, 0.9, v)); return [x, y, z - 0.006]; }]);
  both(at.black, 6, 2, (u, v) => { const a = wallAt(span(0, u), u), b = back(1, u); return a.map((q, i) => mix(q, b[i], v)); }); pane2(at.black, -1.034, -0.93, -0.69, -0.64, 0, 1, 0.006);
  // Gaps between the doors, handles, mirrors and the step under the doors.
  const gap = (f, y0, y1) => both(at.dark, 14, 1, (u, v) => { const y = mix(y0, y1, u), z = f(y) + v * 0.014; return [half(z, y) + 0.004, y, z]; }); gap(() => 1.03, 0.3, 1); gap(() => 0.01, 0.27, 1.03); gap(y => y < 0.74 ? AXLE[1] + Math.sqrt(0.5 ** 2 - (y - HUB) ** 2) : mix(-0.838, -0.9, smooth(0.74, 0.9, y)), 0.36, 1.05);
  for (const s of [-1, 1]) { for (const z of [0.15, -0.7]) slab(at.black, s * (half(z, 0.9, false) + 0.008), 0.9, z, 0.03, 0.045, 0.17); slab(at.black, s * 0.85, 0.25, 0.2, 0.08, 0.07, 1.78); at.paint.push([10, 14, (u, v) => { const a = u * P, r = Math.sin(a) ** 0.6; return [s * (0.95 + Math.cos(a) * 0.11), 1.1 + Math.sin(v * TAU) * r * 0.075, 0.84 + Math.cos(v * TAU) * r * 0.05]; }]); slab(at.black, s * 0.83, 1.05, 0.84, 0.12, 0.03, 0.06); }
  // Under it, in the engine bay and behind the wheels.
  slab(at.under, 0, 0.27, 0, 1.36, 0.05, 4.1); both(at.under, 1, 1, (u, v) => [0.632, mix(0.27, 0.86, v), mix(1.08, 2.1, u)]); at.under.push([1, 1, (u, v) => [(u * 2 - 1) * 0.63, mix(0.27, 0.98, v), 1.1]]); slab(at.dark, 0, 0.58, 2.14, 1.1, 0.42, 0.05); slab(at.black, 0, 0.8, 2.13, 1.2, 0.04, 0.06);
  // His rack: a flat frame over the roof and half of the bed, a plate in front with four lights, and the recovery board on the side.
  for (const s of [-1, 1]) { slab(at.rack, s * 0.64, 1.69, -0.68, 0.045, 0.085, 2.66); for (const z of [0.3, -0.5]) slab(at.rack, s * 0.55, 1.59, z, 0.05, 0.16, 0.12); at.rack.push([1, 1, (u, v) => [s * 0.65, mix(1.66, 1.12, v), mix(mix(-1.05, -1.95, u), mix(-1.52, -1.74, u), v)]]); slab(at.amber, s * 0.42, 1.72, 0.735, 0.085, 0.08, 0.02, -0.28); slab(at.amber, s * 0.53, 1.72, 0.735, 0.085, 0.08, 0.02, -0.28); }
  for (let i = 0; i < 9; i++) slab(at.rack, 0, 1.7, 0.5 - i * 0.305, 1.25, 0.03, 0.09); slab(at.rack, 0, 1.71, 0.695, 1.42, 0.2, 0.022, -0.28);
  slab(at.black, 0.7, 1.4, -1.42, 0.035, 0.36, 0.86, 0, 0.12); for (let i = 0; i < 7; i++) for (const k of [-1, 0, 1]) slab(at.rack, 0.722 - k * 0.013, 1.4 + k * 0.11, -1.78 + i * 0.12, 0.022, 0.07, 0.07, 0, 0.12);
  // A wheel. Every second block of the tread stands out, and the two rows are half a step apart.
  const TIRE = [[0.225, 0.1], [0.3, 0.135], [0.345, 0.128], [0.37, 0.095], [0.37, 0.01], [0.37, -0.01], [0.37, -0.095], [0.345, -0.128], [0.3, -0.135], [0.225, -0.1]], N = 88; at.tire = [[TIRE.length - 1, N, (u, v) => { const i = Math.round(u * 9), k = Math.round(v * N), lug = i > 1 && i < 8 && ((k + (i < 5 ? 0 : 2)) & 3) < 2 ? 0 : i > 1 && i < 8 ? -0.016 : 0, r = TIRE[i][0] + lug; return [TIRE[i][1], Math.sin(v * TAU) * r, Math.cos(v * TAU) * r]; }]];
  const turn = list => [list.length - 1, 36, (u, v) => { const [r, x] = along(list, u); return [x, Math.sin(v * TAU) * r, Math.cos(v * TAU) * r]; }]; at.dish = [turn([[0.226, 0.1], [0.205, 0.05], [0.06, 0.03], [0, 0.03]])]; at.lip = [turn([[0.236, 0.108], [0.228, 0.12], [0.212, 0.116], [0.206, 0.09]]), turn([[0.056, 0.05], [0.05, 0.094], [0.03, 0.1], [0, 0.1]])];
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, spoke = (r, k) => { const w = mix(0.04, 0.03, (r - 0.04) / 0.17) * k; return [mix(0.09, 0.106, r / 0.21), Math.sin(a) * r + Math.cos(a) * w, Math.cos(a) * r - Math.sin(a) * w]; }; at.lip.push([1, 2, (u, v) => spoke(mix(0.04, 0.215, u), v * 2 - 1)]); for (const k of [-1, 1]) at.lip.push([1, 1, (u, v) => { const q = spoke(mix(0.04, 0.215, u), k); return [q[0] - v * 0.045, q[1], q[2]]; }]); }
  // The engine: a flat four. Two heads that lie on their sides, the intake on top, the turbo at the back, belts in front.
  const E = at.engine = { block: [], head: [], pipe: [], belt: [] }; slab(E.block, 0, 0, 0, 0.36, 0.34, 0.44); slab(E.block, 0, -0.2, -0.02, 0.26, 0.1, 0.34); slab(E.block, 0, 0.01, -0.27, 0.42, 0.4, 0.1);
  for (const s of [-1, 1]) { slab(E.head, s * 0.27, -0.02, s * 0.02, 0.2, 0.24, 0.42); slab(E.block, s * 0.405, -0.02, s * 0.02, 0.09, 0.2, 0.4); for (let i = 0; i < 5; i++) slab(E.head, s * 0.455, -0.02, s * 0.02 - 0.16 + i * 0.08, 0.02, 0.17, 0.03); for (const z of [-0.11, 0.13]) E.pipe.push([10, 10, (u, v) => { const a = u * P / 2, r = 0.034, c = Math.cos(v * TAU) * r, d = Math.sin(v * TAU) * r; return [s * (0.09 + Math.sin(a) * (0.17 + c)), 0.09 + Math.cos(a) * (0.17 + c), z + d]; }]); for (const [y, r] of [[-0.02, 0.085]]) E.belt.push(...[[r, 0.236], [r * 0.55, 0.245]].map(([q, z], i) => i ? null : [1, 20, (u, v) => [s * 0.25 + Math.cos(v * TAU) * q * u, y + Math.sin(v * TAU) * q * u, z]]).filter(Boolean)); }
  slab(E.pipe, 0, 0.27, 0.01, 0.15, 0.1, 0.4); slab(E.head, 0, 0.36, -0.13, 0.42, 0.07, 0.26); for (let i = 0; i < 6; i++) slab(E.block, -0.175 + i * 0.07, 0.4, -0.13, 0.03, 0.014, 0.25);
  for (const [x, y, r] of [[0, -0.1, 0.095], [-0.12, 0.17, 0.06], [0.13, 0.17, 0.055]]) E.belt.push([1, 20, (u, v) => [x + Math.cos(v * TAU) * r * u, y + Math.sin(v * TAU) * r * u, 0.25]], [1, 20, (u, v) => [x + Math.cos(v * TAU) * r, y + Math.sin(v * TAU) * r, mix(0.2, 0.25, u)]]); E.pipe.push([14, 18, (u, v) => { const a = u * TAU, r = 0.045 + 0.018 * u; return [-0.27 + Math.cos(a) * (0.055 + Math.cos(v * TAU) * r * 0.8), 0.2 + Math.sin(a) * (0.055 + Math.cos(v * TAU) * r * 0.8), -0.2 + Math.sin(v * TAU) * r]; }]);
  const made = l => surf(...l), out = Object.fromEntries(Object.entries(at).filter(([k, l]) => k !== "engine" && l.length).map(([k, l]) => [k, made(l)])); out.engine = Object.fromEntries(Object.entries(E).map(([k, l]) => [k, made(l)]));
  out.look = { paint: coat("#6d6d54", 0.05, 0.2, 0.55), black: coat("#4b4946", 0.036, 0.1), panel: coat("#3a3836", 0.02, 0.09), glass: coat("#33424a", 0.012, 0.16, 0.12), dark: coat("#1d1b1a", 0.006, 0.02), under: coat("#2a2725", 0.012, 0.03), lamp: coat("#cfd8da", 0.2, 0.62, 0.2), red: two("#e0301a"), amber: two("#ffb21f"), metal: coat("#a9a6a0", 0.1, 0.4), rack: coat("#57555a", 0.045, 0.15), tire: coat("#4a4744", 0.036, 0.085, 0.9), lip: coat("#a5a19a", 0.1, 0.4), block: coat("#9da1a6", 0.12, 0.45), head: coat("#e2e4e6", 0.3, 0.8), pipe: coat("#8c867e", 0.08, 0.3), belt: two("#f2850d") }; return out;
}
function truck() {
  const s = body ??= shapes(), k = s.look, car = new T.Group(), cab = new T.Group(), hood = new T.Group(), engine = new T.Group(), g = new T.Group(); cab.position.y = 0.07;
  for (const n of ["paint", "black", "glass", "dark", "under", "lamp", "red", "amber", "metal", "rack"]) cab.add(mesh(s[n], k[n])); hood.add(mesh(s.hood, k.paint), mesh(s.panel, k.panel), mesh(s.scoop, k.dark), mesh(s.lining, k.under)); hood.position.set(0, 1.03, 1.2);
  for (const n of ["block", "head", "pipe", "belt"]) engine.add(mesh(s.engine[n], k[n])); cab.add(hood, engine);
  const wheels = AXLE.flatMap(z => [-1, 1].map(x => { const w = new T.Group(); w.add(mesh(s.tire, k.tire), mesh(s.dish, k.dark), mesh(s.lip, k.lip)); w.position.set(x * 0.775, 0.37, z); w.scale.x = x; return w; })); car.add(cab, ...wheels); car.scale.setScalar(1 / 4.91); car.position.y = -0.17; g.add(car);
  g.roll = far => { for (const w of wheels) w.rotation.x = far / 0.37; };
  // The hood goes up first, then the engine comes out, as it did in the garage.
  g.play = p => { const up = pop(phase(p, 0, 0.5)), out = pop(phase(p, 0.32, 1)); hood.rotation.x = -1.12 * up; engine.position.set(0, 0.48 + 1.12 * out, 1.68 + 0.42 * out); engine.rotation.set(0.12 * out, -0.35 * out, 0); g.scale.setScalar(mix(1, 0.9, smooth(0, 0.6, p))); g.position.y = -0.05 * smooth(0, 0.6, p); }; g.play(0); return g;
}

/* ── RoamArc: a road comes to a phone from behind, runs through it, and comes out of the screen ── */

function phone() {
  const g = new T.Group(), frame = coat("#a39c92", 0.08, 0.2, 0.4), W = 0.72, H = 1.5, D = 0.085, back = coat("#4d4843", 0.04, 0.14, 0.5), lens = coat("#23201e", 0.01, 0.05, 0.1), ink = flat("#0b0a0a");
  // The map of a drive: blocks of streets that lean away, and the road that you are on. The colors are the ones of the site.
  const map = paint(480, 1024, (c, b) => {
    b(0, 0, 480, 1024, "#15191f"); c.save(); c.beginPath(); c.rect(0, 0, 480, 1024); c.clip(); const at = (x, d) => { const k = 1 / (1 + d); return [240 + x * k, 130 + 820 * k]; }, line = (pts, w, color) => { c.strokeStyle = color; c.lineWidth = w; c.lineJoin = "round"; c.beginPath(); pts.forEach((q, i) => c[i ? "lineTo" : "moveTo"](...q)); c.stroke(); };
    for (let i = -14; i <= 14; i++) line([at(i * 190 + 70, -0.3), at(i * 190 + 70, 12)], i % 3 ? 3 : 7, i % 3 ? "#2c3540" : "#3a4654"); for (let i = 0; i < 26; i++) line([at(-4000, i * 0.24 - 0.2), at(4000, i * 0.24 - 0.2)], Math.max(1.5, 6 - i * 0.4), i % 3 ? "#2c3540" : "#3a4654"); const sky = c.createLinearGradient(0, 120, 0, 330); sky.addColorStop(0, "#15191f"); sky.addColorStop(1, "#15191f00"); c.fillStyle = sky; c.fillRect(0, 100, 480, 240);
    line([at(330, 4.2), at(330, 3), at(0, 2.2), at(0, 0.32)], 26, "#f2850d"); c.restore(); c.fillStyle = "#fff4e6"; c.beginPath(); for (const q of [[240, 632], [282, 734], [240, 712], [198, 734]]) c.lineTo(...q); c.fill();
    const card = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); }; card(26, 92, 428, 92, 26, "#262b33"); card(52, 120, 36, 36, 18, "#f2850d"); card(106, 118, 170, 14, 7, "#fff4e6"); card(106, 146, 120, 10, 5, "#8d939c"); card(372, 114, 56, 44, 10, "#f2850d"); card(20, 792, 440, 212, 34, "#262b33"); card(46, 916, 388, 64, 32, "#f2850d"); card(186, 940, 108, 16, 8, "#14100d"); for (let i = 0; i < 3; i++) { card(62 + i * 132, 822, 78, 34, 8, "#fff4e6"); card(66 + i * 132, 870, 70, 9, 4, "#8d939c"); } card(174, 26, 132, 36, 18, "#000000");
  });
  const screen = new T.ShapeGeometry(pane(W - 0.05, H - 0.05, 0.095), 10), p2 = screen.attributes.position, uv = screen.attributes.uv; for (let i = 0; i < p2.count; i++) uv.setXY(i, p2.getX(i) / (W - 0.05) + 0.5, p2.getY(i) / (H - 0.05) + 0.5);
  g.add(block(W, H, D, 0.12, frame, 0, 0, 0, 0.016), mesh(new T.ShapeGeometry(pane(W - 0.022, H - 0.022, 0.108), 10), ink, 0, 0, D / 2 + 0.001), mesh(screen, new T.MeshBasicMaterial({ map, toneMapped: false }), 0, 0, D / 2 + 0.003));
  const rear = mesh(new T.ShapeGeometry(pane(W - 0.03, H - 0.03, 0.105), 10), back, 0, 0, -D / 2 - 0.001); rear.rotation.y = P; g.add(rear, block(0.32, 0.33, 0.03, 0.08, back, 0.16, 0.54, -D / 2 - 0.014, 0.006)); for (const [x, y] of [[0.235, 0.615], [0.235, 0.465], [0.095, 0.54]]) { const o = mesh(new T.CylinderGeometry(0.058, 0.06, 0.03, 20), lens, x, y, -D / 2 - 0.04), r = mesh(new T.TorusGeometry(0.058, 0.007, 8, 24), frame, x, y, -D / 2 - 0.055); o.rotation.x = P / 2; g.add(o, r); }
  for (const [x, y, h] of [[1, 0.24, 0.2], [-1, 0.42, 0.07], [-1, 0.27, 0.13], [-1, 0.1, 0.13]]) g.add(box(0.012, h, 0.032, frame, x * (W / 2 + 0.004), y, 0));
  // Two pieces of road. The one behind ends in the back of the phone, and the other one starts on the screen.
  const curve = l => new T.CatmullRomCurve3(l.map(q => new T.Vector3(...q))), ways = [curve([[0, 0.1, -0.05], [0.01, 0.13, -0.22], [0.14, 0.18, -0.55], [0.44, 0.27, -0.84], [0.88, 0.38, -0.92]]), curve([[0, 0.08, 0.052], [0, -0.14, 0.062], [0.005, -0.33, 0.16], [0.03, -0.47, 0.4], [0.16, -0.54, 0.78], [0.48, -0.56, 1.12]])], N = 36, HALF = 0.13, tar = coat("#4a4a4f", 0.03, 0.09, 0.9), white = two("#fff4e6"), dash = two("#f2850d"), at = new T.Vector3(), to = new T.Vector3(), side = new T.Vector3(), up = new T.Vector3();
  // It is narrow at the phone, as wide as the road on the map, and grows from there.
  const room = t => mix(0.2, 1, smooth(0, 0.42, t));
  // The frame of the road at a place: where, which way, and which way is up. It is flat from side to side.
  const spot = (w, t) => { w.getPoint(t, at); w.getTangent(t, to); side.set(to.z, 0, -to.x); if (side.lengthSq() < 0.02) side.set(1, 0, 0); side.normalize(); if (w === ways[1] && side.x < 0) side.negate(); up.crossVectors(to, side).normalize(); if (up.y < -0.001 || (Math.abs(up.y) < 0.2 && up.z < 0)) up.negate(); };
  const strip = (w, m, a, b, lift, gaps) => { const geo = surf([N, 1, () => [0, 0, 0]]); geo.setAttribute("normal", new T.Float32BufferAttribute(new Float32Array((N + 1) * 6).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); if (gaps) geo.setIndex([...geo.index.array].filter((_, i) => Math.floor(i / 6) % 4 < 2)); const o = mesh(geo, m); o.frustumCulled = false; g.add(o); return grow => { const p = geo.attributes.position; for (let i = 0; i <= N; i++) { const r = room(i / N * grow); spot(w, i / N * grow); [a * r, b * r].forEach((k, j) => p.setXYZ(i * 2 + j, at.x + side.x * k + up.x * lift, at.y + side.y * k + up.y * lift, at.z + side.z * k + up.z * lift)); } p.needsUpdate = true; o.visible = grow > 0.01; }; };
  const roads = ways.map(w => [strip(w, tar, -HALF, HALF, 0), strip(w, white, -HALF + 0.004, -HALF + 0.018, 0.004), strip(w, white, HALF - 0.018, HALF - 0.004, 0.004), strip(w, dash, -0.008, 0.008, 0.004, true)]), ride = new T.Group(), car = truck(), turn = new T.Matrix4(); car.scale.setScalar(0.44); car.position.y = 0.076; ride.add(car); g.add(ride); let was = -1;
  g.alive = true;   // it drives while somebody looks
  g.play = (p, ms = 0) => {
    const grow = [ease(phase(p, 0.1, 0.8)), ease(phase(p, 0, 0.75))]; if (p !== was) roads.forEach((r, i) => r.forEach(f => f(Math.max(0.0001, grow[i])))); was = p;
    // From the far end to the phone, and from the screen to the near end. In between it is in the phone, and nobody sees it.
    const t = (ms / 5200 + 0.8) % 1, i = t < 0.45 ? 0 : 1, q = i ? phase(t, 0.5, 1) : 1 - t / 0.45, k = phase(p, 0.7, 1) * smooth(0, 0.1, i ? q : q - 0.02) * (1 - smooth(0.88, 1, q)); ride.visible = k > 0.02; if (ride.visible) { spot(ways[i], Math.min(q, 0.999)); if (!i) to.negate(); side.crossVectors(up, to).normalize(); turn.makeBasis(side, up, to); ride.quaternion.setFromRotationMatrix(turn); ride.position.copy(at); ride.scale.setScalar(k * room(q)); car.roll(t * 60); }
    g.scale.setScalar(mix(1, 0.74, smooth(0, 0.7, p))); g.position.set(-0.12 * smooth(0, 0.7, p), 0.06 * smooth(0, 0.7, p), 0);
  }; g.play(0); return g;
}

/** What the rows need: how to make it, how it stands (tilt, turn), and the time in ms that it takes to open. */
const more = { wannacry: { make: lock, rest: [0.2, -0.42], time: 1700 }, roamarc: { make: phone, rest: [0.42, -0.5], time: 1500 }, baja: { make: truck, rest: [0.3, -0.82], time: 1500 } };

export { lock, phone, truck, more };
