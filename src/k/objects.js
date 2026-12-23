// One small object for each project. Rows show them, on Home and on the projects page.
import { T, still, mesh, box, hot, bone, steel, once, shelf } from "./stage.js";
import { bezel, clover, n2copy } from "./gear.js";

/* ── An airliner, one unit long: no airline, no maker. The nose is at +z ── */

// A surface from two numbers, each from 0 to 1. Everything on the plane is made of these, and one mesh can take a list of them.
const surf = (...list) => {
  const p = [], ix = []; for (const [nu, nv, at] of list) { const n = nv + 1, from = p.length / 3; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) p.push(...at(i / nu, j / nv)); for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = from + i * n + j; ix.push(a, a + 1, a + n, a + 1, a + n + 1, a + n); } }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); return g;
};
const along = (list, t) => { const i = Math.min(list.length - 2, Math.floor(t * (list.length - 1) + 1e-6)), f = t * (list.length - 1) - i; return list[i].map((v, k) => v + (list[i + 1][k] - v) * f); };
function plane() {
  const P = Math.PI, TAU = P * 2, g = new T.Group(), metal = (color, roughness = 0.5, low = 0.08) => { const m = new T.MeshStandardMaterial({ color, roughness, metalness: 0.25, side: 2 }); m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace("#include <opaque_fragment>", `outgoingLight=mix(vec3(clamp(dot(outgoingLight,vec3(.3,.6,.1)),${low},.2)),outgoingLight,.16);\n#include <opaque_fragment>`); }; m.customProgramCacheKey = () => "plane" + low; return m; }, skin = metal("#77716c"), dark = metal("#4c4744"), ink = metal("#0d0b0a", 0.8, 0.001), add = (m, ...list) => g.add(mesh(surf(...list), m));
  // The rows have an orange light from behind. The plane takes the brightness of a light, not its color, or half of it is gone on an orange row.
  // The body: how far along, and how thick. The tail cone rises, so its top line stays straight, and the nose drops a little.
  const R = 0.056, body = [[0.5, 0.002], [0.494, 0.016], [0.478, 0.029], [0.452, 0.042], [0.42, 0.051], [0.38, 0.0555], [0.33, R], [0.1, R], [-0.14, R], [-0.24, 0.051], [-0.33, 0.041], [-0.42, 0.026], [-0.485, 0.013], [-0.5, 0.002]];
  const hull = (z, a, lift = 0) => { const i = Math.max(1, body.findIndex(b => b[0] <= z + 1e-6)), [f, r0] = body[i - 1], [b, r1] = body[i], r = r0 + (r1 - r0) * (f - z) / (f - b); return [Math.cos(a) * (r + lift), Math.sin(a) * (r + lift) + (R - r) * (z > 0 ? -0.3 : 0.8), z]; };
  add(skin, [body.length - 1, 28, (u, v) => hull(along(body, u)[0], v * TAU - P / 2)],
    [12, 14, (u, v) => { const a = u * P, r = Math.sin(a); return [Math.cos(v * TAU) * r * 0.05, -0.033 + Math.sin(v * TAU) * r * 0.034, 0.03 + Math.cos(a) * 0.17]; }]);   // where the wings go through the body
  // Wings, tail and fin: a row of cross sections from the root to the tip. Each one: x, y, front edge, depth, lean of its thickness.
  const wing = (list, side, fat = 0.13) => [list.length - 1, 16, (u, v) => { const [x, y, z, c, lean] = along(list, u), t = v * 2, w = (1 - Math.cos((t > 1 ? 2 - t : t) * P)) / 2, h = (t > 1 ? -1 : 1) * fat * c * 1.5 * (Math.sqrt(w) - w) * (1.3 - w * 0.6); return [side * (x - Math.sin(lean) * h), y + Math.cos(lean) * h, z - w * c]; }];
  for (const s of [-1, 1]) {
    add(dark, wing([[0.02, -0.03, 0.165, 0.27, 0], [0.165, -0.013, 0.07, 0.15, 0], [0.32, 0.006, -0.025, 0.1, 0], [0.455, 0.022, -0.108, 0.058, 0], [0.474, 0.036, -0.124, 0.048, 0.9], [0.484, 0.085, -0.158, 0.026, 1.4]], s)); add(dark, wing([[0.005, 0.03, -0.37, 0.115, 0], [0.18, 0.052, -0.475, 0.045, 0]], s));
    // An engine: the shell, its bright lip, the dark intake with the fan in it, the exhaust and the pylon.
    const ring = list => [list.length - 1, 22, (u, v) => { const [z, r] = along(list, u); return [s * 0.158 + Math.cos(v * TAU) * r, -0.056 + Math.sin(v * TAU) * r, z]; }];
    add(skin, ring([[0.146, 0.0355], [0.13, 0.038], [0.08, 0.038], [0.03, 0.028]])); add(bone, ring([[0.134, 0.03], [0.152, 0.0305], [0.156, 0.034], [0.145, 0.0365]])); add(ink, ring([[0.134, 0.0302], [0.134, 0.009], [0.149, 0.001]]), ring([[0.031, 0.0275], [0.031, 0.018], [-0.004, 0.008], [-0.012, 0.001]]));
    add(dark, [1, 14, (u, v) => [s * 0.158 + Math.cos(v * TAU) * 0.005, -0.025 + u * 0.022, 0.05 + Math.sin(v * TAU) * 0.055 - u * 0.02]]);
  }
  add(dark, wing([[0, 0.03, -0.27, 0.2, P / 2], [0, 0.06, -0.325, 0.142, P / 2], [0, 0.215, -0.435, 0.065, P / 2]], 1, 0.09));
  // Windows, on the skin: a row on each side, and two panes on each side for the two who fly it.
  const pane = (z0, z1, a0, a1) => [3, 4, (u, v) => hull(z0 + (z1 - z0) * u, a0 + (a1 - a0) * v, 0.0025)];
  add(ink, ...[0, 1].flatMap(s => { const a = v => s ? P - v : v; return [pane(0.468, 0.444, a(0.95), a(1.5)), pane(0.462, 0.432, a(0.42), a(0.86)), ...Array.from({ length: 22 }, (_, i) => pane(0.35 - i * 0.027, 0.334 - i * 0.027, a(0.16), a(0.42)))]; }));
  return g;
}

/* ── Builds: one object per row, placed on the row in pixels ── */

const work = once(() => {
  const group = (...m) => { const g = new T.Group(); g.add(...m); return g; }, turned = (o, x, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
  const make = {
    honeypot() { const jar = mesh(new T.LatheGeometry([[0, -0.4], [0.27, -0.4], [0.4, -0.2], [0.42, 0.02], [0.33, 0.22], [0.24, 0.27], [0.29, 0.36], [0.24, 0.36], [0.2, 0.3], [0, 0.3]].map(p => new T.Vector2(...p)), 28), steel), honey = new T.MeshStandardMaterial({ color: "#a35c00", emissive: "#ffb733", emissiveIntensity: 0.8, roughness: 0.4 }), h = [mesh(new T.LatheGeometry([[0, 0.325], [0.29, 0.325], [0.318, 0.345], [0.31, 0.368], [0.27, 0.386], [0, 0.39]].map(p => new T.Vector2(...p)), 32), honey)];   // it runs over the rim and down the side, in one piece
      const side = [[0.272, 0.346], [0.296, 0.335], [0.296, 0.3], [0.29, 0.262], [0.332, 0.215], [0.374, 0.13], [0.412, 0.04], [0.418, -0.03]]; for (const [a, n] of [[0.2, 7], [1.5, 5], [2.6, 6], [3.8, 8], [5, 5]]) { const way = side.slice(0, n).map(([r, y]) => new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); h.push(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(way), 16, 0.046, 10), honey), mesh(new T.SphereGeometry(0.054, 14, 10), honey, ...way.at(-1))); } return group(jar, ...h); },
    raskal() { const g = n2copy(); g.scale.setScalar(0.44); g.position.set(0, -0.3, -0.05); return group(g); },
    hamlab() { const g = new T.Group(); for (let i = 0; i < 4; i++) { const u = group(box(1.1, 0.19, 0.95, steel, 0, 0, 0), bezel(i + 1, i < 3)); u.children[1].position.z = 0.482; u.position.set(i === 1 ? 0.07 : 0, 0.39 - i * 0.26, i === 1 ? 0.2 : 0); g.add(u); } g.scale.setScalar(0.72); return group(g); },
    raskalai() { const pins = []; for (let i = 0; i < 7; i++) for (const k of [-1, 1]) { pins.push(box(0.04, 0.03, 0.12, bone, -0.27 + i * 0.09, 0, k * 0.42), box(0.12, 0.03, 0.04, bone, k * 0.42, 0, -0.27 + i * 0.09)); } return group(box(0.72, 0.1, 0.72, steel, 0, 0, 0), box(0.36, 0.05, 0.36, hot, 0, 0.07, 0), ...pins); },
    hambot() { return group(clover(1.12)); },
    "flight-wall"() { const g = plane(); g.rotation.set(-0.3, 0.95, 0.26, "YXZ"); return group(g); },
  };
  return shelf("#work", make, (o, id, now, k, dt) => { o.a += dt * (0.00045 + k * 0.0042); if (id === "flight-wall") { o.from ??= o.a; o.rotation.set(0.32, still ? 0 : o.from - o.a, 0); } else o.rotation.set({ hambot: 0.05, raskalai: 0.95 }[id] ?? 0.32, still ? 0.4 : o.a, 0); });   // the plane starts at its best side, and turns the way it leans
});

export { work };
