// My truck, measured from my own photo of it: the wheels are 2.649 m apart, and the rest follows from that. The rear is from photos of other Bajas.
// Meters. The ground is at 0, the nose points to +z, and the left side is +x. No maker's name or badge on it.
import { T, clamp, mix, smooth, mesh, paint } from "../stage.js";

const P = Math.PI, TAU = P * 2, { hypot, sin, cos, abs, sqrt, max, min } = Math;
/** Many small surfaces as one shape. Each one is a grid of steps and a function that gives the place for two numbers from 0 to 1. */
const skin = list => {
  const p = [], uv = [], ix = []; for (const [nu, nv, at] of list) { const n = nv + 1, from = p.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...at(i / nu, j / nv)); uv.push(i / nu, j / nv); } for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = from + i * n + j; ix.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
/** A curve through points, sorted by their first number. It never swings past a point. */
const soft = list => {
  const n = list.length, d = list.slice(1).map(([x, y], i) => (y - list[i][1]) / (x - list[i][0])), m = list.map((_, i) => i && i < n - 1 ? d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i]) : d[i ? n - 2 : 0]);
  return x => { let i = 0; while (i < n - 2 && x > list[i + 1][0]) i++; const [a, y0] = list[i], [b, y1] = list[i + 1], h = b - a, t = clamp((x - a) / h), q = t * t, c = q * t; return y0 * (2 * c - 3 * q + 1) + h * m[i] * (c - 2 * q + t) + y1 * (3 * q - 2 * c) + h * m[i + 1] * (c - q); };
};
const line = list => x => { let i = 0; while (i < list.length - 2 && x > list[i + 1][0]) i++; const [a, y0] = list[i], [b, y1] = list[i + 1]; return mix(y0, y1, clamp((x - a) / (b - a))); };
const along = (list, t) => { const i = min(list.length - 2, Math.floor(t * (list.length - 1) + 1e-6)), f = t * (list.length - 1) - i; return list[i].map((v, k) => mix(v, list[i + 1][k], f)); };

/* ── The shape of the body ───────────────────────────────── */

const AXLE = [1.525, -1.1], WHEEL = [1.525, -1.124], HUB = 0.364, ARCH = 0.446, NOSE = 1.75, TAIL = -1.95, SEAM = 0.715;
const rise = soft([[1, 1.118], [1.25, 1.1], [1.466, 1.074], [1.728, 1.034], [1.912, 1], [2.1, 0.955], [2.3, 0.892], [2.45, 0.845]]), face = soft([[0.33, 2.36], [0.4, 2.425], [0.5, 2.455], [0.6, 2.46], [0.68, 2.445], [0.7, 2.425], [0.716, 2.392], [0.76, 2.375], [0.84, 2.36], [0.95, 2.34]]);
// How wide it is: a waist over the sill, the step of the lower panels, and a wall that leans in up to the windows.
const upright = soft([[0.33, 0.835], [0.44, 0.858], [0.6, 0.872], [0.75, 0.875], [0.95, 0.871], [0.975, 0.868], [1.05, 0.846], [1.12, 0.822], [1.2, 0.795]]), plan = soft([[-2.1, 0.975], [-1.6, 0.995], [0, 1], [1.5, 1], [1.8, 0.99]]);
/** The upper edge of the lower panels. It runs over both wheels. */
const step = soft([[-2.1, 0.99], [-1.8, 0.988], [-1.3, 0.978], [-1.1, 0.962], [-0.94, 0.915], [-0.8, 0.84], [-0.69, 0.775], [-0.58, 0.757], [0, 0.752], [0.9, 0.745], [1.08, 0.758], [1.2, 0.835], [1.32, 0.91], [1.46, 0.942], [1.65, 0.94], [1.85, 0.903], [2.05, 0.83], [2.2, 0.74]]);
const flare = (z, y) => 0.02 * (1 - smooth(-0.014, 0.004, y - step(z))) * smooth(-1.88, -1.7, z);
// The long marks that are pressed into the doors and behind the wheel.
const press = (z, y) => { let k = 0; for (const [a, b, y0, y1] of [[0.1, 0.84, 0.6, 0.668], [-0.6, -0.12, 0.615, 0.68], [-1.94, -1.58, 0.66, 0.725]]) k += smooth(0, 0.03, z - a) * smooth(0, 0.03, b - z) * smooth(0, 0.016, y - y0) * smooth(0, 0.016, y1 - y); return 0.013 * k; };
const half = (z, y) => upright(y) * plan(z) + flare(z, y) - press(z, y);
// The nose is as wide as the lower panels, and dent() takes it in above their edge.
const broad = y => upright(y) * plan(NOSE) + 0.02, ahead = (x, y) => NOSE + (face(y) - NOSE) * max(0, 1 - abs(x / broad(y)) ** 3) ** (1 / 3);
// The top of the hood and the fenders. It rolls down where it meets the nose, and the middle stands a little higher.
const deck = (x, z) => { const d = max(0, ahead(x, 0.84) - z), r = 0.07; return rise(z) - 0.042 * (x / 0.8) ** 2 - (d < r ? r - sqrt(r * r - (r - d) ** 2) : 0) + 0.011 * (1 - smooth(-0.03, 0.03, abs(x) - mix(0.4, 0.47, smooth(2.2, 1.3, z)))) - 0.03 * smooth(SEAM, 0.83, abs(x)) ** 2; };
const belt = z => z > 1 ? mix(1.066, deck(0.83, z), smooth(1, 1.2, z)) : soft([[-2.3, 1.166], [-1.4, 1.162], [-0.75, 1.146], [0, 1.114], [0.6, 1.088], [1, 1.066]])(z);
const sill = soft([[-2, 0.47], [-1.6, 0.43], [-0.6, 0.444], [1.07, 0.44], [1.8, 0.4]]);
const low = z => { let y = sill(z); for (const a of AXLE) if (abs(z - a) < ARCH) y = max(y, HUB + sqrt(ARCH ** 2 - (z - a) ** 2)); return y; };
// The front wheel arch cuts into the nose. So at each height the nose ends where the arch begins, as an angle around the corner.
const reach = y => { const z = AXLE[0] + sqrt(max(0, ARCH ** 2 - (y - HUB) ** 2)); return Math.asin(max(0, 1 - max(0, (z - NOSE) / (face(y) - NOSE)) ** 3) ** (1 / 3)); };
/** A place on the nose, or on the back, for a width and a height. `l` lifts it off the skin. */
const front = (x, y, l = 0) => { const s = (ahead(x + 0.002, y) - ahead(x - 0.002, y)) / 0.004, k = 1 / hypot(s, 1); return [x - s * k * l, y, ahead(x, y) + k * l]; };
const rear = soft([[0.45, -2.39], [0.48, -2.44], [0.53, -2.462], [0.566, -2.455], [0.574, -2.44], [0.578, -2.372], [0.62, -2.366], [1, -2.346], [1.17, -2.326]]);
const behind = (x, y) => TAIL + (rear(y) - TAIL) * max(0, 1 - abs(x / half(TAIL, y)) ** 5) ** 0.2, back = (x, y, l = 0) => { const s = (behind(x + 0.002, y) - behind(x - 0.002, y)) / 0.004, k = 1 / hypot(s, 1); return [x + s * k * l, y, behind(x, y) - k * l]; };
// Around the rear corner, from the tailgate to the side: t goes from 0 to 1.
const turnAt = (t, y, l) => { if (t > 0.62) { const z = mix(TAIL, -1.87, (t - 0.62) / 0.38); return [half(z, y) + l, z]; } const w = half(TAIL, y), D = TAIL - rear(y), a = Math.acos((0.722 / w) ** 2.5) * (1 - t / 0.62) ** 2.4, x = w * cos(a) ** 0.4, d = D * sin(a) ** 0.4, nx = (x / w) ** 4 / w, nz = (d / D) ** 4 / D, k = l / hypot(nx, nz); return [x + nx * k, TAIL - d - nz * k]; };
const swing = u => { const a = (u * 2 - 1) * P / 2; return Math.sign(a) * abs(sin(a)) ** 0.8; };   // more steps where an end bends around its corner

// The cabin.
const crown = soft([[-0.8, 1.515], [-0.55, 1.568], [-0.2, 1.588], [0.1, 1.578], [0.35, 1.532], [0.55, 1.487]]), wallAt = (z, t, l = 0) => { const y = mix(belt(z) + 0.006, crown(z) - 0.055, t); return [mix(0.795, 0.652, t ** 1.15) + l, y + l * 0.35, z]; }, pillar = t => mix(1.075, 0.47, t ** 0.94), rump = t => mix(-0.96, -0.735, t ** 1.1);
const roof = (s, v) => { const z = mix(-0.8, 0.455 + 0.085 * (1 - s * s), v); return [s * mix(0.6, 0.592, v), crown(z) - 0.045 * s ** 4, z]; };
const shield = (s, t) => { const a = roof(s, 1), x = s * 0.7, z = 1.29 - 0.226 * s * s; return [mix(x, a[0], t), mix(1.098 - 0.028 * s * s, a[1], t) + 0.022 * sin(t * P), mix(z, a[2], t) + 0.03 * sin(t * P)]; };

/* ── All parts, sorted by what they are made of ──────────── */

function shapes() {
  const at = {}, on = n => at[n] ??= [], add = (n, nu, nv, f) => on(n).push([nu, nv, f]), both = (n, nu, nv, f) => { for (const s of [-1, 1]) add(n, nu, nv, (u, v) => { const [x, y, z] = f(u, v); return [x * s, y, z]; }); };
  /** A box: middle, size, and how far it leans around x, y and z. */
  const slab = (n, x, y, z, w, h, d, a = 0, b = 0, c = 0) => { const spot = (p, q, r) => { let X = p * w / 2, Y = q * h / 2, Z = r * d / 2; [Y, Z] = [Y * cos(a) - Z * sin(a), Y * sin(a) + Z * cos(a)]; [X, Z] = [X * cos(b) + Z * sin(b), Z * cos(b) - X * sin(b)]; [X, Y] = [X * cos(c) - Y * sin(c), X * sin(c) + Y * cos(c)]; return [x + X, y + Y, z + Z]; }; for (const k of [-1, 1]) for (const f of [(u, v) => spot(k, u, v), (u, v) => spot(u, k, v), (u, v) => spot(u, v, k)]) add(n, 1, 1, (u, v) => f(u * 2 - 1, v * 2 - 1)); };
  const twice = (n, x, ...rest) => { slab(n, x, ...rest); const [y, z, w, h, d, a = 0, b = 0, c = 0] = rest; slab(n, -x, y, z, w, h, d, a, -b, -c); };
  /** A flat shape with straight sides, as thick as you like: points as [z, y], and the x of its two faces. */
  const sheet = (n, pts, x0, x1) => { const m = pts.length, mid = pts.reduce((a, q) => [a[0] + q[0] / m, a[1] + q[1] / m], [0, 0]), q = v => pts[Math.round(v * m) % m]; for (const x of [x0, x1]) add(n, 1, m, (u, v) => { const [z, y] = q(v); return [x, mix(mid[1], y, u), mix(mid[0], z, u)]; }); for (let i = 0; i < m; i++) add(n, 1, 1, (u, v) => { const [z, y] = pts[(i + v) % m]; return [mix(x0, x1, u), y, z]; }); };
  const pipe = (n, pts, r, k = 10, steps = pts.length * 5) => { const c = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), a = new T.Vector3(), t = new T.Vector3(), s = new T.Vector3(), up = new T.Vector3(); add(n, steps, k, (u, v) => { c.getPoint(u, a); c.getTangent(u, t); s.set(0, 1, 0).cross(t); if (s.lengthSq() < 0.02) s.set(1, 0, 0); s.normalize(); up.crossVectors(t, s); const A = cos(v * TAU) * r, B = sin(v * TAU) * r; return [a.x + s.x * A + up.x * B, a.y + s.y * A + up.y * B, a.z + s.z * A + up.z * B]; }); };
  /** Fills an outline on the nose or on the back. The outline is a list of [x, y], and `k` makes it smaller. */
  const patch = (n, f, pts, l, k = 1, steps = 2) => { const m = pts.length, c = pts.reduce((a, q) => [a[0] + q[0] / m, a[1] + q[1] / m], [0, 0]); add(n, steps, m, (u, v) => { const [x, y] = along([...pts, pts[0]], v); return f(c[0] + (x - c[0]) * u * k, c[1] + (y - c[1]) * u * k, l); }); }, mirror = pts => pts.map(([x, y]) => [-x, y]), oval = (x, y, a, b, n = 20, e = 1) => Array.from({ length: n }, (_, i) => { const t = i / n * TAU, c = cos(t), s = sin(t); return [x + Math.sign(c) * abs(c) ** e * a, y + Math.sign(s) * abs(s) ** e * b]; });
  const round = (pts, k = 3) => { const m = pts.length, c = new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), true, "centripetal"), q = new T.Vector3(); return Array.from({ length: m * k }, (_, i) => { c.getPoint(i / m / k, q); return [q.x, q.y]; }); };
  const rim = (n, f, pts, l, w, tall = 0) => { const m = pts.length, c = pts.reduce((a, q) => [a[0] + q[0] / m, a[1] + q[1] / m], [0, 0]), out = v => along([...pts, pts[0]], v), edge = (v, k) => { const [x, y] = out(v), d = hypot(x - c[0], y - c[1]); return [x + (x - c[0]) / d * k, y + (y - c[1]) / d * k]; }; add(n, 3, m, (u, v) => { const [x, y] = edge(v, (u - 0.5) * w); return f(x, y, l + tall * sin(u * P)); }); };

  /* The sides. The steps are closer around the wheels, so the arches are round. */
  const steps = [TAIL]; for (const a of [AXLE[1], AXLE[0]]) { steps.push(a - ARCH - 0.001); for (let i = 0; i <= 26; i++) steps.push(a - cos(i / 26 * P) * ARCH); steps.push(a + ARCH + 0.001); if (a < 0) for (let i = 1; i < 34; i++) steps.push(mix(a + ARCH, AXLE[0] - ARCH, i / 34)); } const last = steps[1]; for (let i = 13; i; i--) steps.splice(1, 0, mix(TAIL, last, i / 14)); while (steps.at(-1) > NOSE - 0.012) steps.pop(); steps.push(NOSE); const n = steps.length - 1, zAt = u => steps[Math.round(u * n)];
  const rows = [0, 0.18, 0.34, 0.42, 0.46, 0.5, 0.56, 0.62, 0.66, 0.7, 0.8, 0.92, 1];
  both("paint", n, rows.length + 5, (u, v) => { const z = zAt(u), i = Math.round(v * (rows.length + 5)), a = low(z), s = step(z); const y = i < rows.length ? mix(a, s - 0.014, rows[i]) : i === rows.length ? s - 0.006 : i === rows.length + 1 ? s + 0.004 : mix(s + 0.004, belt(z), (i - rows.length - 1) / 4 ** 1); return [half(z, min(y, belt(z))), min(y, belt(z)), z]; });
  both("paint", n, 1, (u, v) => { const z = zAt(u), y = low(z); return [half(z, y) - v * 0.035, y - v * 0.004, z]; });   // the edge of the arch is folded in
  both("under", n, 1, (u, v) => { const z = zAt(u), y = low(z) - 0.004; return [half(z, y) - mix(0.035, 0.3, v), y, z]; });
  // From the side to the windows, to the fender's top, or to the bed.
  both("paint", 30, 3, (u, v) => { const z = mix(-0.99, 1.12, u); const a = half(z, belt(z)); return [mix(a, 0.79, v), belt(z) + 0.012 * sin(v * P / 2), z]; });
  const dent = (x, y) => front(x, y, -0.02 * smooth(-0.014, 0.004, y - step(ahead(x, y))));
  // The edge between the fender's top and the nose.
  const crest = x => { let y = 0.9; for (let i = 0; i < 8; i++) y = deck(x, ahead(x, y)); return y; };
  const edge = t => { const x = broad(0.9) * sin(t), y = crest(x), p = dent(x, y), k = smooth(P / 2 - 0.45, P / 2, t), q = [half(NOSE, belt(NOSE)), belt(NOSE), NOSE]; return p.map((v, i) => mix(v, q[i], k)); };
  both("paint", 16, 5, (u, v) => { const z = mix(1.06, NOSE, u), x = mix(SEAM, half(z, belt(z)), v); return [x, mix(deck(x, z), belt(z), smooth(0.3, 1, v)), z]; });
  both("paint", 14, 5, (u, v) => { const [x1, y1, z1] = edge(mix(P / 2, Math.asin(0.79 / broad(0.9)), u)), x = mix(SEAM, x1, v), z = mix(mix(NOSE, ahead(SEAM, 0.88) - 0.006, u), z1, v); return [x, mix(deck(x, z), y1, v ** 3), z]; });

  /* The nose. */
  const mouth = line([[0.39, 0.425], [0.47, 0.41], [0.5, 0.39], [0.515, 0.365]]), wing = (y0, y1, x0, k = 1) => both("paint", 18, 5, (u, v) => { const y = mix(y0, y1, v), w = broad(y), a = asin(min(1, x0(y) / w)), x = w * sin(mix(a, reach(y), u)); return front(x, y); }), asin = Math.asin;
  // The middle of the bumper stands out, down from the grille.
  const chin = (x, y) => 0.016 * (1 - smooth(-0.02, 0.02, abs(x) - line([[0.52, 0.32], [0.64, 0.355], [0.7, 0.41]])(y)));
  wing(0.4, 0.515, mouth); add("paint", 56, 14, (u, v) => { const y = 0.515 + 0.201 * (1 - (1 - v) ** 1.5), x = broad(y) * sin((u * 2 - 1) * reach(y)); return front(x, y, chin(x, y)); });
  both("black", 20, 3, (u, v) => { const x = broad(0.4) * sin(mix(0, reach(0.4), u)), top = mix(0.392, 0.428, smooth(0.42, 0.85, x)); return front(x, mix(mix(0.338, 0.37, smooth(0.75, 0.86, x)), top, v), 0.004 - 0.02 * (1 - v)); });
  // The opening under it: dark inside, with a ledge and two lights.
  add("void", 12, 3, (u, v) => { const y = mix(0.375, 0.53, v), x = (u * 2 - 1) * 0.44; return [x, y, ahead(x, 0.5) - 0.13]; }); for (const [y, h] of [[0.516, 0], [0.392, 0]]) add("black", 12, 1, (u, v) => { const x = (u * 2 - 1) * mouth(y); return front(x, y + h, mix(0.004, -0.13, v)); }); both("black", 1, 6, (u, v) => { const y = mix(0.39, 0.516, v); return front(mouth(y), y, -0.13 * u); });
  // Behind the grille and the lights: what you see when the hood is up.
  both("paint", 26, 18, (u, v) => { const t = mix(asin(0.806 / broad(0.8)), P / 2, u), q = edge(t), y = mix(0.716, q[1], v), at = y => dent(broad(y) * sin(min(t, reach(y))), y), p = at(y), e = at(q[1]), k = smooth(0.6, 1, v); return [p[0] + (q[0] - e[0]) * k, y, p[2] + (q[2] - e[2]) * k]; });
  both("under", 10, 1, (u, v) => { const y = mix(0.36, 0.8, u), [x, , z] = front(broad(y) * sin(reach(y)), y); return [x - 0.25 * v, y, z]; });
  const lampOut = round([[0.434, 0.722], [0.44, 0.762], [0.462, 0.798], [0.498, 0.838], [0.55, 0.868], [0.62, 0.882], [0.7, 0.888], [0.785, 0.886], [0.812, 0.868], [0.815, 0.81], [0.808, 0.755], [0.796, 0.722], [0.7, 0.714], [0.55, 0.713]], 2);
  for (const m of [q => q, mirror]) {
    patch("lampin", front, m(lampOut), 0.004, 1, 3); rim("void", front, m(lampOut), 0.004, 0.014, 0.003);
    patch("chrome", front, m(oval(0.612, 0.805, 0.062, 0.06)), 0.008); patch("lampin", front, m(oval(0.612, 0.805, 0.05, 0.048)), 0.01); patch("lens", front, m(oval(0.612, 0.805, 0.034, 0.033)), 0.013); patch("lens", front, m(oval(0.52, 0.752, 0.036, 0.022)), 0.009);
    const corner = round([[0.722, 0.732], [0.706, 0.77], [0.708, 0.83], [0.726, 0.868], [0.76, 0.876], [0.792, 0.874], [0.803, 0.85], [0.804, 0.79], [0.796, 0.734]]); patch("lens", front, m(corner), 0.009, 1, 3); for (let i = 0; i < 7; i++) { const x = 0.722 + i * 0.012; add("chrome", 1, 4, (u, v) => { const [X, y, z] = front(x + u * 0.004, mix(0.745, 0.864, v), 0.0125); return [m([[X, 0]])[0][0], y, z]; }); }
    // A fog lamp in its dark cup, and the brow over it.
    const cup = round([[0.52, 0.42], [0.518, 0.47], [0.54, 0.52], [0.58, 0.546], [0.64, 0.55], [0.695, 0.535], [0.728, 0.495], [0.734, 0.45], [0.715, 0.4], [0.672, 0.368], [0.61, 0.362], [0.555, 0.376]]); patch("void", front, m(cup), 0.003); rim("black", front, m(cup), 0.004, 0.014, 0.006);
    patch("chrome", front, m(oval(0.67, 0.457, 0.061, 0.071)), 0.008); patch("lens", front, m(oval(0.67, 0.457, 0.053, 0.062)), 0.011); for (let i = 0; i < 4; i++) add("chrome", 1, 4, (u, v) => { const [X, y, z] = front(0.642 + i * 0.018 + u * 0.004, mix(0.415, 0.5, v), 0.014); return [m([[X, 0]])[0][0], y, z]; });
    add("paint", 18, 5, (u, v) => { const a = mix(-0.15, P * 1.02, u), r = mix(1.02, 1.42, v), [X, y, z] = front(0.625 + cos(a) * 0.11 * r, 0.456 + sin(a) * 0.1 * r, 0.018 * sin(P * v ** 0.6) * sin(clamp(u) * P) ** 0.5); return [m([[X, 0]])[0][0], y, z]; });
  }
  /** One of his amber lights: a dark case, and four eyes behind an amber glass. */
  const pod = (x, y, z, w, a = 0) => { slab("black", x, y, z, w, w * 1.08, 0.05, a); slab("amber", x, y + sin(a) * -0.026, z + 0.026 * cos(a), w * 0.8, w * 0.88, 0.006, a); for (const i of [-1, 1]) for (const j of [-1, 1]) add("glow", 1, 10, (u, v) => [x + i * w * 0.19 + cos(v * TAU) * u * w * 0.14, y + j * w * 0.21 + sin(v * TAU) * u * w * 0.15 - sin(a) * 0.03, z + 0.031 * cos(a) + (j * w * 0.21 + sin(v * TAU) * u * w * 0.15) * sin(a)]); };
  for (const s of [-1, 1]) { pod(s * 0.224, 0.443, 2.41, 0.078); pod(s * 0.098, 0.755, 2.27, 0.062); slab("black", s * 0.224, 0.4, 2.38, 0.03, 0.03, 0.05); }

  /* The hood opens, and the grille belongs to it. Its pivot is at the windshield. */
  const PIVOT = [1.085, 1.2], inHood = f => (u, v) => { const [x, y, z] = f(u, v); return [x, y - PIVOT[0], z - PIVOT[1]]; }, lid = (n, nu, nv, f) => add("h:" + n, nu, nv, inHood(f));
  const cut = x => 1.365 - 0.245 * (x / 0.72) ** 2, brow = line([[0, 0.828], [0.32, 0.828], [0.37, 0.805], [0.395, 0.765], [0.412, 0.722], [0.428, 0.722], [0.436, 0.768], [0.46, 0.803], [0.498, 0.844], [0.55, 0.874], [0.62, 0.888], [0.715, 0.893]]);
  // From the windshield along the top, and then down the nose to the grille and the lamps.
  const run = (x, t, l = 0) => { const edge = ahead(x, 0.84), bend = 0.78; if (t < bend) { const z = mix(cut(x), edge - 0.07, t / bend); return [x, deck(x, z) + l, z + l * 0.2]; } const q = (t - bend) / (1 - bend), a = q * P / 2, y0 = deck(x, edge - 0.07), y1 = min(brow(abs(x)), y0 - 0.004), y = mix(y0, y1, 1 - cos(a)), f = ahead(x, max(y, 0.722)) - 0.002; return [x, y + l * cos(a), mix(edge - 0.07, f, sin(a)) + l * sin(a)]; };
  const wideAt = t => SEAM - 0.004; lid("paint", 66, 30, (u, v) => run((u * 2 - 1) * wideAt(v), v)); lid("inside", 22, 12, (u, v) => { const [x, y, z] = run((u * 2 - 1) * 0.68, mix(0.02, 0.9, v)); return [x, y - 0.022, z - 0.01]; });
  const strip = soft([[0, 0.455], [0.3, 0.42], [0.76, 0.33]]); lid("stripe", 20, 16, (u, v) => { const t = mix(0.012, 0.745, v); return run((u * 2 - 1) * strip(t), t, 0.0025); });
  // The scoop: it rises toward the front, and its mouth looks at the road ahead.
  const S0 = 0.13, S1 = 0.36, hump = (k, q, l = 0) => { const [x, y, z] = run(k * mix(0.345, 0.32, q), mix(S0, S1, q)); return [x, y + (0.05 + l) * smooth(0, 0.92, q) * (1 - abs(k) ** 4) + 0.003, z + 0.05 * q * (1 - k * k)]; };
  lid("stripe", 18, 10, (u, v) => hump(u * 2 - 1, v)); lid("void", 16, 1, (u, v) => { const k = (u * 2 - 1) * 0.93, [x, y, z] = hump(k, 1), b = run(x, S1 + 0.02, 0.004); return [x, mix(b[1], y - 0.005, v), mix(b[2] - 0.03, z - 0.02, v)]; }); lid("trim", 20, 4, (u, v) => { const k = (u * 2 - 1), [x, y, z] = hump(k, 1), a = v * P; return [x, y + 0.004 - cos(a) * 0.005, z + sin(a) * 0.008]; });
  // Under the hood: a frame of ribs, as on the real one.
  const rib = (x0, t0, x1, t1, w = 0.03) => lid("ribs", 8, 2, (u, v) => { const x = mix(x0, x1, u), t = mix(t0, t1, u), dx = x1 - x0, dt = (t1 - t0) * 1.05, k = (v - 0.5) * 2 * w / hypot(dx, dt), [X, y, z] = run(x + dt * k, t - dx * k); return [X, y - 0.03 - 0.014 * (1 - abs(v * 2 - 1)), z - 0.012]; });
  for (const s of [-1, 1]) { rib(s * 0.62, 0.05, s * 0.6, 0.72); rib(s * 0.3, 0.05, s * 0.2, 0.74); rib(s * 0.62, 0.3, s * 0.27, 0.42); rib(s * 0.62, 0.6, s * 0.25, 0.42); } rib(-0.62, 0.05, 0.62, 0.05); rib(-0.6, 0.72, 0.6, 0.72); rib(-0.26, 0.42, 0.26, 0.42); lid("void", 1, 1, (u, v) => { const [x, y, z] = run((u * 2 - 1) * 0.22, mix(0.17, 0.3, v)); return [x, y - 0.045, z - 0.012]; });
  // The grille: a frame, the mesh behind it, and the fin in the middle.
  const frame = round([[0.342, 0.7], [0.378, 0.722], [0.387, 0.757], [0.373, 0.794], [0.338, 0.818], [0.2, 0.824], [0, 0.825], [-0.2, 0.824], [-0.338, 0.818], [-0.373, 0.794], [-0.387, 0.757], [-0.378, 0.722], [-0.342, 0.7], [-0.2, 0.697], [0, 0.696], [0.2, 0.697]], 2);
  { const g = {}, hold = at, keep = (f) => { const was = on("tmp").length; f(); const l = at.tmp.splice(was); return l; }; for (const [name, w, l, tall] of [["black", 0.03, 0, 0.018]]) for (const [a, b, f] of keep(() => rim("tmp", front, frame, l, w, tall))) lid(name, a, b, f);
    lid("mesh", 16, 4, (u, v) => { const y = mix(0.71, 0.815, v), x = (u * 2 - 1) * 0.37; return [x, y, ahead(x, 0.76) - 0.035]; }); lid("black", 6, 4, (u, v) => { const y = mix(0.698, 0.824, u), w = mix(0.045, 0.011, u ** 0.6), k = v * 2 - 1, x = mix(-0.004, 0.012, u) + k * w; return [x, y, ahead(0, 0.76) + 0.014 - 0.03 * k * k]; }); delete at.tmp; }

  /* Under the hood, when it is up: the bar across, the radiator, and the bay. */
  slab("under", 0, 0.42, 0, 1.45, 0.05, 3.4); both("under", 1, 1, (u, v) => [0.63, mix(0.38, 0.85, v), mix(1.1, 2.12, u)]); add("under", 1, 1, (u, v) => [(u * 2 - 1) * 0.69, mix(0.38, 1.06, v), 1.12]); both("under", 6, 1, (u, v) => { const z = mix(1.12, 2.12, u); return [mix(0.63, 0.71, v), mix(0.85, deck(SEAM, z) - 0.02, v), z]; });
  slab("bar", 0, 0.805, 2.2, 1.0, 0.035, 0.06); slab("fins", 0, 0.62, 2.2, 0.78, 0.34, 0.03); for (let i = 0; i < 15; i++) slab("rib", 0, 0.47 + i * 0.0225, 2.217, 0.76, 0.006, 0.006); for (const s of [-1, 1]) { slab("black", s * 0.415, 0.62, 2.2, 0.05, 0.37, 0.05); add("bar", 1, 18, (u, v) => [s * 0.5 + cos(v * TAU) * u * 0.09, 0.93, 1.42 + sin(v * TAU) * u * 0.09]); add("under", 1, 18, (u, v) => [s * 0.5 + cos(v * TAU) * mix(0.17, 0.09, u), mix(0.7, 0.93, u), 1.42 + sin(v * TAU) * mix(0.17, 0.09, u)]); }
  slab("black", 0.5, 0.83, 1.86, 0.2, 0.17, 0.26); slab("bar", 0.5, 0.92, 1.86, 0.18, 0.012, 0.24);

  /* The cabin: side, glass, roof. */
  const side = (n, a, b, c, d, t0, t1, l, nu = 10, nv = 7) => both(n, nu, nv, (u, v) => { const t = mix(t0, t1, v); return wallAt(mix(mix(a, c, v), mix(b, d, v), u), t, l); });
  both("paint", 20, 10, (u, v) => wallAt(mix(rump(v), pillar(v), u), v)); both("paint", 20, 4, (u, v) => { const z = mix(rump(1), pillar(1), u), a = wallAt(z, 1), s = 1, b = roof(s, clamp((z + 0.8) / 1.255)); return [mix(a[0], b[0], v) + 0.008 * sin(v * P), mix(a[1], b[1], v) + 0.008 * sin(v * P), z]; });
  both("black", 20, 1, (u, v) => { const z = mix(-0.9, 1.0, u); return [mix(0.805, 0.788, v), belt(z) + mix(0.011, 0.02, v), z]; });
  // Both windows of a side are cut from one long shape with a round corner at the rear.
  const wz = (u, t) => { const f = mix(0.96, 0.425, t ** 0.94), b = -0.757 + 0.12 * t + 0.13 * max(0, (t - 0.82) / 0.18) ** 2.2; return mix(b, f, u); }; both("black", 18, 12, (u, v) => { const t = mix(0.008, 0.965, v); return wallAt(wz(u, t), t, 0.004); });
  for (const [a, b] of [[0.035, 0.535], [0.57, 0.93]]) both("glass", 10, 10, (u, v) => { const t = mix(0.05, 0.92, v), z0 = wz(0, t), z1 = wz(1, t), m = mix(0.055, 0.015, t); const l = a < 0.1 ? z0 + 0.03 : m, r = a < 0.1 ? m - 0.035 : min(z1 - 0.03, 0.845); return wallAt(mix(l, max(l + 0.01, r), u), t, 0.008); });
  add("paint", 22, 16, (u, v) => roof(u * 2 - 1, v)); add("black", 20, 10, (u, v) => shield(u * 2 - 1, v)); add("glass", 20, 10, (u, v) => { const [x, y, z] = shield((u * 2 - 1) * 0.95, mix(0.06, 0.94, v)); return [x, y + 0.005, z + 0.004]; });
  add("black", 20, 3, (u, v) => { const s = u * 2 - 1, [x, y, z] = shield(s, 0), X = s * 0.72, w = cut(X) + 0.03; return [mix(x, X, v), mix(y - 0.004, deck(X, w) - 0.012, v), mix(z, max(z, w), v)]; });
  // The A pillar closes the corner between the windshield and the side.
  both("paint", 10, 3, (u, v) => { const a = shield(1, u), b = wallAt(pillar(u), u); return a.map((q, i) => mix(q, b[i], v) + (i === 0 ? 0.01 : 0.004) * sin(v * P)); });
  for (const [x, a] of [[0.1, 0.05], [-0.45, 0.09]]) { const f = q => { const s = (x + q * 0.52) / 0.7, [X, y, z] = shield(clamp(s, -1, 1), a + 0.02 - q * 0.03); return [X, y + 0.022, z + 0.014]; }; pipe("black", [f(0), f(0.25), f(0.6), f(1)], 0.008, 6, 10); }
  // The rear of the cabin leans forward over the bed. A light in the middle, and a bar from the roof to the rail on each side.
  const rearAt = (s, t) => [s * mix(0.7, 0.6, t), mix(1.13, 1.51, t), mix(-0.965, -0.8, t)]; add("black", 10, 3, (u, v) => rearAt(u * 2 - 1, v)); add("glass", 8, 4, (u, v) => { const [x, y, z] = rearAt((u * 2 - 1) * 0.8, mix(0.2, 0.86, v)); return [x, y, z - 0.008]; }); both("black", 8, 2, (u, v) => { const a = wallAt(rump(u), u), b = rearAt(1, u); return a.map((q, i) => mix(q, b[i], v)); });
  both("black", 8, 1, (u, v) => { const t = u, a = wallAt(rump(t) + 0.004, t, 0.006); return [a[0], a[1], a[2] - v * mix(0.13, 0.03, t)]; }); add("black", 12, 3, (u, v) => { const s = u * 2 - 1, a = roof(s, 0), b = rearAt(s * 0.98, 1); return [mix(a[0], b[0], v), mix(a[1], b[1], v) + 0.012 * sin(v * P), mix(a[2], b[2], v) - 0.02 * sin(v * P)]; }); slab("red", 0, 1.508, -0.832, 0.2, 0.03, 0.02, -0.4);
  both("rack", 12, 10, () => [0, 0, 0]); at.rack.length = 0; for (const s of [-1, 1]) pipe("bars", [[s * 0.63, 1.475, -0.8], [s * 0.665, 1.4, -0.955], [s * 0.705, 1.29, -1.15], [s * 0.745, 1.185, -1.33]], 0.028, 12, 14);

  /* The back. */
  add("paint", 84, 14, (u, v) => { const y = [0.462, 0.475, 0.49, 0.515, 0.545, 0.566, 0.574, 0.5785, 0.6, 0.7, 0.8, 0.9, 1, 1.09, 1.166][Math.round(v * 14)], x = half(TAIL, y) * swing(u); return back(x, y); });
  add("under", 20, 1, (u, v) => { const x = half(TAIL, 0.462) * swing(u), [X, y, z] = back(x, 0.462); return [X * (1 - v * 0.1), y - 0.02 * v, z + 0.14 * v]; });
  for (const s of [-1, 1]) {
    // Two halves on each side: one on the body, one on the tailgate. White above, red below.
    const lamp = (n, a, b, y0, y1, l = 0.007) => add(n, 16, 4, (u, v) => { const x = 0.846 * sin(mix(Math.asin(a / 0.846), Math.asin(b / 0.846), u)), t = smooth(0.8, 0.86, x), y = mix(mix(y0, y0 + 0.055, t), mix(y1, y1 + 0.01, t), v); return back(s * x, y, l); });
    lamp("void", 0.442, 0.708, 0.878, 1.108, 0.004); lamp("red", 0.452, 0.7, 0.888, 0.992, 0.008); lamp("lens", 0.452, 0.7, 0.998, 1.099, 0.008); lamp("glowred", 0.5, 0.66, 0.91, 0.965, 0.0095);
    const wrap = (n, y0, y1, y2, y3, l, t0, t1) => add(n, 24, 4, (u, v) => { const t = mix(t0, t1, u), y = mix(mix(y0, y2, smooth(0.15, 1, t)), mix(y1, y3, smooth(0.15, 1, t)), v), [x, z] = turnAt(t, y, l); return [s * x, y, z]; });
    wrap("void", 0.878, 1.108, 0.962, 1.128, 0.004, 0, 1); wrap("red", 0.888, 0.992, 0.976, 1.032, 0.009, 0.03, 0.97); wrap("lens", 0.998, 1.099, 1.038, 1.118, 0.009, 0.03, 0.97);
    add("void", 14, 1, (u, v) => back(s * mix(0.711, 0.719, v), mix(0.582, 1.164, u), 0.0045));
    slab("black", s * 0.225, 0.755, -2.383, 0.045, 0.1, 0.016);
  }
  add("void", 20, 1, (u, v) => back((u * 2 - 1) * 0.712, mix(0.581, 0.589, v), 0.0045)); rim("paint", back, round([[0.29, 0.875], [0.315, 0.85], [0.3, 0.67], [0.27, 0.645], [-0.27, 0.645], [-0.3, 0.67], [-0.315, 0.85], [-0.29, 0.875]], 4), 0, 0.034, 0.013); add("void", 10, 2, (u, v) => back((u * 2 - 1) * 0.185, mix(0.668, 0.845, v), 0.006)); add("black", 10, 3, (u, v) => { const [x, y, z] = back((u * 2 - 1) * mix(0.3, 0.335, v), mix(0.872, 0.915, v), 0); return [x, y, z - 0.004 - 0.022 * sin(v * P * 0.55)]; }); for (const s of [-1, 1]) slab("lens", s * 0.09, 0.868, -2.374, 0.05, 0.012, 0.014);
  add("black", 24, 3, (u, v) => { const x = (u * 2 - 1) * 0.68, z0 = behind(x, 0.6), z1 = behind(x, 0.53); return [x, 0.584 - 0.022 * v ** 6, mix(z0 - 0.008, z1 - 0.005, v)]; }); for (let i = 0; i < 9; i++) slab("under", -0.6 + i * 0.15, 0.585, -2.413, 0.1, 0.006, 0.05);
  // The bed is open: floor with ribs, walls, wheel wells, and a black rail that runs around it.
  const B0 = -0.99, B1 = -2.27, F = 0.66; both("bed", 1, 1, (u, v) => [0.7, mix(F, 1.18, v), mix(B1, B0, u)]); add("bed", 1, 1, (u, v) => [(u * 2 - 1) * 0.7, F, mix(B1, B0, v)]); for (const z of [B0, B1]) add("bed", 1, 1, (u, v) => [(u * 2 - 1) * 0.7, mix(F, 1.18, v), z]); for (let i = -6; i <= 6; i++) slab("ridge", i * 0.095, F + 0.006, (B0 + B1) / 2, 0.045, 0.014, 1.22); twice("bed", 0.63, F + 0.11, -1.2, 0.16, 0.22, 0.5); slab("ridge", 0, 0.93, B0 - 0.012, 0.86, 0.3, 0.014); slab("ridge", 0, 0.9, B1 + 0.012, 1.2, 0.3, 0.014);
  const cap = (u, v) => { const a = v * P, w = mix(0.066, 0.05, 0), y = 1.162 + 0.032 * sin(a) ** 0.5, k = cos(a) * w; return [u, y, k]; }; both("rail", 24, 8, (u, v) => { const z = mix(B1 + 0.05, -1.0, u), [, y, k] = cap(0, v); return [half(max(z, TAIL), 1.16) * (z < TAIL ? max(0, 1 - abs((z - TAIL) / (rear(1.16) - TAIL)) ** 5) ** 0.2 : 1) - 0.058 + k, y, z]; }); add("rail", 30, 8, (u, v) => { const x = (u * 2 - 1) * 0.78, [, y, k] = cap(0, v); return [x, y + 0.002, behind(x, 1.16) + 0.05 + k]; });

  /* Gaps, handles, mirrors and the sills. */
  const gap = (f, y0, y1, w = 0.007) => both("void", 26, 1, (u, v) => { const y = mix(y0, y1, u), z = f(y) + (v - 0.5) * w; return [half(z, y) + 0.0025, y, z]; }), dl = soft([[0.44, 1.025], [0.62, 1.02], [0.75, 1.035], [1.07, 1.05]]), cutB = soft([[0.44, 0.04], [0.76, -0.01], [0.97, 0.005], [1.12, 0.03]]), rearCut = soft([[0.44, -0.615], [0.6, -0.665], [0.78, -0.74], [0.9, -0.93], [0.97, -0.955], [1.03, -0.93], [1.15, -0.8]]);
  gap(dl, 0.445, 1.066); gap(cutB, 0.445, 1.112); gap(rearCut, 0.6, 1.146); both("void", 30, 1, (u, v) => { const z = mix(1.13, 2.19, u), x = SEAM + (v - 0.5) * 0.007; return [x, deck(x, z) + 0.002, z]; }); both("void", 16, 1, (u, v) => { const y = 0.7135 + (v - 0.5) * 0.006, x = broad(y) * sin(mix(1.18, reach(y), u)); return front(x, y, 0.003); });
  for (const z of [0.145, -0.79]) for (const s of [-1, 1]) { const y0 = z > 0 ? 0.928 : 0.968, X = (y, l) => s * (half(z, y) + l); add("paint", 24, 5, (u, v) => { const a = u * TAU, r = 1 - v * 0.42, y = y0 + sin(a) * 0.041 * r, Z = z + Math.sign(cos(a)) * abs(cos(a)) ** 0.7 * 0.092 * r; return [X(y, 0.002 + 0.012 * sin(v * P)), y, Z]; }); add("void", 1, 20, (u, v) => { const a = v * TAU, y = y0 + sin(a) * 0.026 * u; return [X(y, 0.0035), y, z + cos(a) * 0.058 * u]; }); slab("paint", X(y0, 0.014), y0 + 0.006, z - 0.012, 0.016, 0.026, 0.13); }
  add("void", 1, 28, (u, v) => { const a = v * TAU, y = 0.995 + Math.sign(sin(a)) * abs(sin(a)) ** 0.5 * 0.067, z = -1.5 + Math.sign(cos(a)) * abs(cos(a)) ** 0.5 * 0.072; return [-half(z, 1) - 0.004 + (u ? 0.004 : 0.001), y, z]; }); add("paint", 4, 28, (u, v) => { const a = v * TAU, r = u * 0.93, y = 0.995 + Math.sign(sin(a)) * abs(sin(a)) ** 0.5 * 0.067 * r, z = -1.5 + Math.sign(cos(a)) * abs(cos(a)) ** 0.5 * 0.072 * r; return [-half(z, 1) - 0.006 - 0.003 * (1 - u * u), y, z]; });   // the fuel door, on the right side
  for (const s of [-1, 1]) {
    add("paint", 14, 20, (u, v) => { const a = u * P, r = sin(a) ** 0.42, b = v * TAU, q = Math.sign(sin(b)) * abs(sin(b)) ** 0.62, w = Math.sign(cos(b)) * abs(cos(b)) ** 0.75, x = 0.93 + cos(a) * 0.1; return [s * x, 1.158 + q * r * 0.073 + (x - 0.93) * 0.06, 0.79 + (w > 0 ? 0.075 : 0.045) * w * r - (x - 0.93) * 0.25]; }); add("glass", 2, 16, (u, v) => { const a = v * TAU, c = Math.sign(cos(a)) * abs(cos(a)) ** 0.6 * 0.085 * u, d = Math.sign(sin(a)) * abs(sin(a)) ** 0.6 * 0.056 * u; return [s * (0.93 + c), 1.158 + d + c * 0.06, 0.742 - c * 0.25]; });
    slab("black", s * 0.845, 1.09, 0.83, 0.1, 0.035, 0.07); sheet("black", [[0.99, 1.075], [0.86, 1.095], [0.86, 1.18]], s * 0.79, s * 0.812);
    add("black", 12, 5, (u, v) => { const z = mix(1.075, -0.62, u), a = v * P; return [s * (0.835 - 0.03 * (1 - sin(a * 0.9)) + 0.024 * sin(a)), mix(0.448, 0.36, v), z]; });
  }

  /* The rack: a frame over the roof and the bed, a plate in front with four lights, a leg on each side, and the board on the left one. */
  const RT = line([[-2.26, 1.755], [0.43, 1.715]]); for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) { const z0 = 0.36 - i * 0.44, z1 = max(z0 - 0.436, -2.26); add("rack", 1, 1, (u, v) => { const z = mix(z0, z1, u); return [s * 0.67, RT(z) - 0.082 * v, z]; }); add("rack", 1, 1, (u, v) => { const z = mix(z0, z1, u); return [s * (0.67 - 0.035 * v), RT(z), z]; }); add("rackin", 1, 1, (u, v) => { const z = mix(z0, z1, u); return [s * 0.64, RT(z) - 0.082 * v, z]; }); slab("bolt", s * 0.673, RT(z0) - 0.018, z0 - 0.03, 0.008, 0.016, 0.016); slab("rack", s * 0.676, RT(z0) - 0.066, z0 - 0.24, 0.012, 0.02, 0.24); }
    sheet("rack", [[0.43, 1.716], [0.475, 1.545], [0.325, 1.545], [0.28, 1.64], [0.2, 1.64], [0.2, 1.717]], s * 0.664, s * 0.673); for (const [z, y] of [[0.385, 1.69], [0.33, 1.69], [0.4, 1.65], [0.42, 1.585]]) slab("bolt", s * 0.676, y, z, 0.008, 0.016, 0.016);
    sheet("rack", [[-0.6, RT(-0.6) - 0.08], [-1.46, 1.33], [-1.535, 1.19], [-2.115, 1.19], [-2.1, 1.36], [-2.02, RT(-2) - 0.08]], s * 0.698, s * 0.706); for (const z of [-1.6, -1.75, -1.9, -2.05]) slab("bolt", s * 0.71, 1.225, z, 0.008, 0.014, 0.014);
    for (const z of [0.16, -0.5]) { slab("rack", s * 0.56, 1.6, z, 0.06, 0.13, 0.11); slab("rackin", s * 0.585, 1.55, z, 0.03, 0.05, 0.13); } pod(s * 0.557, 1.671, 0.435, 0.092, -0.26); pod(s * 0.452, 1.671, 0.435, 0.092, -0.26);
  }
  slab("rack", 0, RT(-2.26) - 0.041, -2.258, 1.34, 0.08, 0.012); for (let i = 0; i < 10; i++) { const z = 0.2 - i * 0.265; slab("slat", 0, RT(z) - 0.024, z, 1.29, 0.026, 0.085); }
  const lean = (x, y, l = 0) => [x, y, mix(0.474, 0.431, (y - 1.545) / 0.17) + l]; add("rack", 1, 1, (u, v) => lean((u * 2 - 1) * 0.674, mix(1.545, 1.622, v))); add("rack", 1, 1, (u, v) => lean((u * 2 - 1) * 0.39, mix(1.622, 1.716, v))); both("rack", 1, 1, (u, v) => lean(mix(0.612, 0.674, u), mix(1.622, 1.716, v))); add("rackin", 1, 1, (u, v) => lean((u * 2 - 1) * 0.674, mix(1.545, 1.716, v), -0.05)); add("rack", 1, 1, (u, v) => lean((u * 2 - 1) * 0.674, 1.545, -0.05 * v)); add("rack", 1, 1, (u, v) => lean((u * 2 - 1) * 0.39, 1.716, -0.05 * v)); both("rack", 1, 1, (u, v) => lean(mix(0.612, 0.674, u), 1.716, -0.05 * v));
  for (const x of [-0.3, 0.3, -0.62, 0.62, 0]) slab("bolt", x, 1.57, 0.471, 0.014, 0.014, 0.008, -0.26);
  // The recovery board hangs on its leg, on four pins.
  const E = [[-0.92, 1.6], [-0.95, 1.625], [-1.36, 1.635], [-1.5, 1.62], [-1.78, 1.5], [-1.88, 1.375], [-1.87, 1.345], [-1.82, 1.33], [-1.47, 1.318], [-1.36, 1.325], [-1.28, 1.36], [-0.93, 1.55]]; sheet("board", E, 0.722, 0.752); const spot = (a, b) => { const u = mix(-1.02, -1.42, a), v = mix(-1.4, -1.8, a); return [mix(u, v, b), mix(mix(1.6, 1.61, a), mix(1.36, 1.36, a), b)]; };
  for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const [z, y] = spot(i / 5, 0.1 + j * 0.27); slab(j % 2 ? "board" : "tooth", 0.757, y, z, 0.02, j % 2 ? 0.034 : 0.018, 0.034, 0.15); } for (const q of [[0, 0], [1, 0.02], [0.1, 0.98], [1, 0.98]]) { const [z, y] = spot(...q); slab("rack", 0.77, y, z, 0.05, 0.045, 0.045, 0.5); }

  /* A wheel: an all-terrain tire with blocks and shoulder lugs, and six thick spokes in a ring with bolts. */
  const N = 104, R = [[0.215, -0.104], [0.232, -0.116], [0.29, -0.124], [0.334, -0.12], [0.35, -0.113], [0.362, -0.098], [0.364, -0.062], [0.352, -0.056], [0.364, -0.05], [0.364, -0.006], [0.352, 0], [0.364, 0.006], [0.364, 0.05], [0.352, 0.056], [0.364, 0.062], [0.362, 0.098], [0.35, 0.113], [0.334, 0.12], [0.29, 0.124], [0.232, 0.116], [0.215, 0.104]];
  const lug = (i, k) => { const m = i < 10 ? 20 - i : i; if (m <= 11 && m >= 10) return i === 10 ? 0 : (k + 1) % 4 < 1 ? -0.012 : 0; if (m <= 13) return (k + (i < 10 ? 2 : 0)) % 4 < 1 ? -0.012 : 0; if (m <= 16) return (k + (i < 10 ? 0 : 2) + (m > 14 ? 0 : 0)) % 4 < 1.5 ? -0.013 : 0; if (m === 17) return (k + (i < 10 ? 0 : 2)) % 4 < 2 ? -0.004 : 0.002; return 0; };
  on("w:tire").push([R.length - 1, N, (u, v) => { const i = Math.round(u * (R.length - 1)), k = Math.round(v * N) % N, r = R[i][0] + lug(i, k), zig = i > 5 && i < 15 ? (k % 4 < 2 ? 0.006 : -0.006) * (i % 3 ? 1 : 0.6) : 0, a = v * TAU; return [R[i][1] + zig, sin(a) * r, cos(a) * r]; }]);
  const turn = (n, list, k = 48) => on("w:" + n).push([list.length - 1, k, (u, v) => { const [r, x] = along(list, u); return [x, sin(v * TAU) * r, cos(v * TAU) * r]; }]);
  turn("dish", [[0.216, 0.098], [0.2, 0.03], [0.19, -0.09], [0.05, -0.09]]); turn("disc", [[0.15, 0.0], [0.06, 0.0], [0.06, 0.02], [0, 0.02]]); turn("rim", [[0.226, 0.1], [0.224, 0.113], [0.214, 0.118], [0.19, 0.117], [0.182, 0.108], [0.18, 0.08]], 60); turn("rim", [[0.062, 0.07], [0.06, 0.092], [0.052, 0.098], [0.036, 0.1], [0.034, 0.11], [0.028, 0.114], [0, 0.114]], 30);
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.26, w = r => mix(0.031, 0.026, (r - 0.05) / 0.13), spoke = (r, k, d = 0) => [mix(0.09, 0.108, (r - 0.05) / 0.135) - d, sin(a) * r + cos(a) * w(r) * k, cos(a) * r - sin(a) * w(r) * k]; on("w:rim").push([1, 4, (u, v) => { const k = v * 2 - 1; return spoke(mix(0.05, 0.186, u), k, 0.008 * abs(k) ** 3); }]); for (const k of [-1, 1]) on("w:rim").push([1, 1, (u, v) => spoke(mix(0.05, 0.186, u), k, 0.008 + v * 0.045)]); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, [y, z] = [sin(a) * 0.202, cos(a) * 0.202]; on("w:stud").push([2, 6, (u, v) => [0.1175 + 0.005 * (1 - (u > 0.6 ? 1 : 0)), y + sin(v * TAU) * 0.007 * min(1, u * 1.9), z + cos(v * TAU) * 0.007 * min(1, u * 1.9)]]); } for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; on("w:void").push([1, 8, (u, v) => [0.1005, sin(a) * 0.044 + sin(v * TAU) * 0.006 * u, cos(a) * 0.044 + cos(v * TAU) * 0.006 * u]]); }

  /* The engine: a flat four. The cylinders lie on their sides, two left and two right. The intake is on top, the turbo at the rear right, the belt in front. */
  const e = (n, ...a) => slab("e:" + n, ...a), ep = (n, ...a) => pipe("e:" + n, ...a), disc = (n, x, y, z0, z1, r, k = 24) => { on("e:" + n).push([1, k, (u, v) => [x + cos(v * TAU) * r, y + sin(v * TAU) * r, mix(z0, z1, u)]], [1, k, (u, v) => [x + cos(v * TAU) * r * u, y + sin(v * TAU) * r * u, z1]]); };
  e("block", 0, 0, 0, 0.3, 0.3, 0.42); e("block", 0, 0.02, -0.24, 0.42, 0.4, 0.08); e("block", 0, -0.18, 0.02, 0.26, 0.1, 0.34); for (let i = 0; i < 5; i++) e("cast", 0, 0.153, -0.16 + i * 0.08, 0.26, 0.012, 0.016);
  for (const s of [-1, 1]) { const z = s * 0.02; e("cast", s * 0.2, 0, z, 0.1, 0.22, 0.4); e("head", s * 0.3, 0, z, 0.1, 0.25, 0.42); on("e:cover").push([12, 6, (u, v) => { const a = (v - 0.5) * P; return [s * (0.35 + cos(a) * 0.075), sin(a) * 0.115, z + (u - 0.5) * 0.4]; }]); for (const k of [-1, 1]) on("e:cover").push([1, 6, (u, v) => { const a = (v - 0.5) * P; return [s * (0.35 + cos(a) * 0.075 * u), sin(a) * 0.115 * u, z + k * 0.2]; }]); for (const q of [-0.13, 0, 0.13]) e("cast", s * 0.425, 0, z + q, 0.012, 0.14, 0.018); for (const q of [-0.1, 0.1]) { ep("cast", [[s * 0.07, 0.31, q * 0.8], [s * 0.17, 0.3, q], [s * 0.255, 0.22, q], [s * 0.275, 0.11, q + z]], 0.034, 12, 14); ep("pipe", [[s * 0.29, -0.12, q + z], [s * 0.27, -0.2, q + z], [s * 0.14, -0.25, q * 0.6], [0.02, -0.255, -0.02]], 0.022, 8, 12); disc("hose", s * 0.43, 0.05, z + q - 0.012, z + q + 0.012, 0.018, 10); } disc("belt", s * 0.235, 0.02, 0.215, 0.24, 0.088); disc("cast", s * 0.235, 0.02, 0.24, 0.246, 0.05); }
  e("cast", 0, 0.325, 0.03, 0.15, 0.1, 0.36); disc("cast", 0, 0.33, 0.2, 0.29, 0.042); e("head", 0.0, 0.39, 0.03, 0.1, 0.03, 0.26); disc("belt", 0, -0.1, 0.22, 0.262, 0.078); disc("void", 0, -0.1, 0.26, 0.265, 0.03); disc("cast", -0.17, 0.2, 0.1, 0.235, 0.06); disc("belt", -0.17, 0.2, 0.235, 0.262, 0.036); disc("cast", 0.17, 0.2, 0.08, 0.225, 0.055); disc("belt", 0.17, 0.2, 0.225, 0.262, 0.05); disc("belt", 0, 0.12, 0.24, 0.26, 0.036); disc("cap", 0.29, 0.17, 0.05, 0.07, 0.028);
  { const pts = [[0, -0.178], [0.085, -0.1], [0.213, 0.18], [0.17, 0.25], [0.12, 0.215], [0, 0.156], [-0.13, 0.24], [-0.17, 0.236], [-0.206, 0.19], [-0.08, -0.11]].map(([x, y]) => new T.Vector3(x, y, 0.25)), c = new T.CatmullRomCurve3(pts, true, "catmullrom", 0.3), q = new T.Vector3(); on("e:hose").push([60, 1, (u, v) => { c.getPoint(u, q); return [q.x, q.y, 0.238 + v * 0.022]; }]); }
  // The intercooler lies over the back, with its fins, and the turbo sits under it on the right.
  e("cool", 0, 0.41, -0.16, 0.5, 0.055, 0.22, 0.12); for (const s of [-1, 1]) e("cast", s * 0.29, 0.405, -0.16, 0.09, 0.075, 0.23, 0.12); for (let i = 0; i < 17; i++) e("fin", -0.232 + i * 0.029, 0.443, -0.155, 0.012, 0.012, 0.2, 0.12);
  on("e:cast").push([26, 12, (u, v) => { const a = u * TAU * 0.98, r = 0.026 + 0.022 * u, b = v * TAU; return [-0.31 + cos(a) * (0.062 + cos(b) * r), 0.22 + sin(a) * (0.062 + cos(b) * r), -0.27 + sin(b) * r]; }]); disc("hose", -0.31, 0.22, -0.25, -0.17, 0.04); disc("hot", -0.31, 0.22, -0.4, -0.31, 0.066); ep("hot", [[-0.31, 0.22, -0.4], [-0.31, 0.14, -0.45], [-0.28, -0.02, -0.46], [-0.22, -0.2, -0.42]], 0.034, 10, 14); ep("hose", [[-0.33, 0.26, -0.24], [-0.375, 0.31, -0.2], [-0.375, 0.38, -0.15], [-0.32, 0.405, -0.13]], 0.032, 10, 14); ep("hose", [[0.3, 0.41, -0.1], [0.3, 0.4, 0.06], [0.22, 0.37, 0.24], [0.08, 0.34, 0.345], [0, 0.33, 0.28]], 0.036, 10, 16);
  return at;
}

/* ── What it is made of ──────────────────────────────────── */

const metal = (color, roughness = 0.6, metalness = 0.2) => new T.MeshStandardMaterial({ color, roughness, metalness, side: 2 }), glowing = (color, k) => new T.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: k, roughness: 0.35, side: 2 });
const looks = () => {
  const honeycomb = paint(1024, 256, (c, b) => { b(0, 0, 1024, 256, "#0b0a0a"); c.strokeStyle = "#55534f"; c.lineWidth = 5; const r = 19, h = r * sqrt(3); for (let i = -1; i < 40; i++) for (let j = -1; j < 10; j++) { const x = i * r * 1.5, y = (j + (i & 1) / 2) * h; c.beginPath(); for (let k = 0; k < 7; k++) c.lineTo(x + cos(k * P / 3) * r, y + sin(k * P / 3) * r); c.stroke(); } });
  const olive = metal("#5a5b46", 0.48, 0.22), black = metal("#2f2e2d", 0.6), dark = metal("#141312", 0.9, 0), rack = metal("#3b3b3e", 0.55, 0.35), alu = metal("#a9a9a7", 0.42, 0.55);
  return { paint: olive, trim: metal("#4a4b3a", 0.5), black, stripe: metal("#2b2a2b", 0.62), void: metal("#070606", 1, 0), under: dark, inside: metal("#232221", 0.8), ribs: metal("#45433f", 0.6), glass: metal("#0d1012", 0.1, 0.35), lampin: metal("#24262a", 0.25, 0.4), chrome: metal("#c9ccd0", 0.25, 0.8), lens: glowing("#aeb6ba", 0.28), red: glowing("#c01d10", 0.42), glowred: glowing("#ff3a1f", 0.7), amber: glowing("#c97a0a", 0.55), glow: glowing("#ffc02e", 0.95),
    mesh: Object.assign(metal("#ffffff", 0.6, 0.2), { map: honeycomb }), bar: metal("#4e4e50", 0.5, 0.5), fins: metal("#5a5b5c", 0.6, 0.4), rib: metal("#8b8c8c", 0.5, 0.5), bars: metal("#3a393a", 0.4, 0.4), bed: metal("#1f1e1d", 0.85), ridge: metal("#302e2d", 0.8), rail: metal("#363534", 0.7), rack, rackin: metal("#1c1b1c", 0.8), slat: metal("#48484b", 0.5, 0.35), bolt: metal("#c4c6c8", 0.35, 0.6), board: metal("#3f3f42", 0.7), tooth: metal("#58585c", 0.6),
    tire: Object.assign(metal("#343332", 0.92, 0), { flatShading: true }), dish: metal("#100f0f", 0.9), disc: metal("#6b6a68", 0.5, 0.6), rim: metal("#434346", 0.42, 0.45), stud: metal("#9a9b9d", 0.4, 0.6),
    block: alu, cast: metal("#8f8f8c", 0.6, 0.45), head: metal("#b9bab8", 0.4, 0.5), cover: metal("#3b3b3d", 0.5, 0.3), pipe: metal("#7d756b", 0.55, 0.6), hot: metal("#6d625a", 0.7, 0.5), hose: metal("#222122", 0.7), belt: metal("#59595c", 0.45, 0.6), cool: metal("#6f7071", 0.6, 0.5), fin: metal("#c9cbca", 0.4, 0.6), cap: metal("#d8a01c", 0.6) };
};

const pop = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, phase = (p, a, b) => clamp((p - a) / (b - a));
/** The truck. play(p): 0 is shut, and at 1 the hood is up and the engine is out. */
export function truck() {
  const at = shapes(), look = looks(), g = new T.Group(), hood = new T.Group(), engine = new T.Group(), wheels = WHEEL.flatMap(z => [-1, 1].map(s => { const w = new T.Group(); w.position.set(s * 0.766, HUB, z); w.scale.x = s; return w; }));
  for (const [name, list] of Object.entries(at)) { const [part, n] = name.includes(":") ? name.split(":") : ["", name], shape = skin(list); if (part === "w") { wheels.forEach(w => w.add(mesh(shape, look[n]))); continue; } (part === "h" ? hood : part === "e" ? engine : g).add(mesh(shape, look[n])); }
  hood.position.set(0, 1.085, 1.2); g.add(hood, engine, ...wheels);
  // The hood goes up first, then the engine comes out, as it did in my garage.
  g.play = p => { const up = pop(phase(p, 0, 0.55)), out = pop(phase(p, 0.35, 1)); hood.rotation.x = -1.18 * up; engine.position.set(0, 0.56 + 1.02 * out, 1.72 + 0.42 * out); engine.rotation.set(0.1 * out, -0.3 * out, 0); }; g.play(0); g.moves = [hood, engine]; return g;
}
