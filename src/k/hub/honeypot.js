// Honeypot SOC: the pot of the row on Home, large. Point at it and six of the fake machines come up out of the honey.
import { T, still, $, clamp, smooth, mix, v3, W, H, camera, corners, fit, mesh, pane, paint, world, poke, run } from "../stage.js";

const P = Math.PI, ksw = window.ksw, data = JSON.parse($("#data").textContent), s = world(false), all = new T.Group(); s.add(all);
s.hemi.intensity = 1.1; s.hemi.groundColor.set("#4a3018"); s.sun.intensity = 2.5; s.sun.color.set("#ffffff"); s.environmentIntensity = 1.25;
for (const [x, y, z, c, k] of [[7, 2, -5, "#ff9a2e", 3], [-7, 1, -4, "#ffb769", 1.6]]) { const l = new T.DirectionalLight(c, k); l.position.set(x, y, z); s.add(l); }

// Many shapes, one mesh, each shape in a color of its own.
const fuse = (list, tint) => {
  const all = list.map(q => q.index ? q.toNonIndexed() : q), g = new T.BufferGeometry(), c = new T.Color(); for (const k of ["position", "normal"]) g.setAttribute(k, new T.Float32BufferAttribute(all.flatMap(q => [...q.attributes[k].array]), 3));
  if (tint) g.setAttribute("color", new T.Float32BufferAttribute(all.flatMap((q, i) => Array(q.attributes.position.count).fill(c.set(tint[i]).toArray()).flat()), 3)); return g;
};

/* ── The pot ─────────────────────────────────────────────── */

const curve = (pts, n) => new T.CatmullRomCurve3(pts.map(([x, y]) => new T.Vector3(x, y, 0)), false, "centripetal").getSpacedPoints(n);
// The outside, from the floor up: a foot, the belly, the neck and the rim. Then down on the inside.
const SIDE = [[0.27, -0.4], [0.284, -0.393], [0.288, -0.375], [0.276, -0.362], [0.284, -0.346], [0.335, -0.29], [0.388, -0.2], [0.416, -0.09], [0.42, 0.01], [0.404, 0.1], [0.36, 0.185], [0.296, 0.24], [0.268, 0.268], [0.27, 0.294], [0.29, 0.318], [0.298, 0.344], [0.288, 0.366], [0.266, 0.372], [0.247, 0.36], [0.238, 0.31]];
const skin = curve(SIDE, 72), wide = y => { const i = skin.findIndex((p, i) => i > 4 && p.y >= y), a = skin[i - 1], b = skin[i]; return a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y || 1); };
// Two rings of glaze are lighter than the rest.
const clay = new T.LatheGeometry([new T.Vector2(0, -0.398), ...skin.map(p => new T.Vector2(p.x, p.y))], 104), tone = new Float32Array(clay.attributes.position.count * 3), c0 = new T.Color();
for (let i = 0; i < tone.length / 3; i++) { const y = clay.attributes.position.getY(i); c0.set(Math.abs(y - 0.2) < 0.009 || Math.abs(y + 0.3) < 0.009 ? "#e07a12" : "#57493d"); c0.toArray(tone, i * 3); }
clay.setAttribute("color", new T.Float32BufferAttribute(tone, 3)); all.add(mesh(clay, new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.55, roughness: 0.34 })));

// His logo, drawn new in the same shape, as a large picture needs more pixels than the file has. It lies around the belly.
const logo = paint(1024, 1024, g => {
  g.scale(2, 2); const shape = d => g.fill(new Path2D(d), "evenodd"); g.fillStyle = "#050606"; g.beginPath(); g.roundRect(0, 0, 512, 512, 80); g.fill();
  g.fillStyle = "#f5870e"; shape("M36 36H128V60H60V128H36Z M476 476H384V452H452V384H476Z"); g.fillStyle = "#f4f1ea"; shape("M178 120H333C371 120 394 145 394 178C394 216 362 254 328 265L381 392H302L254 272H204L175 392H110Z M228 176L218 216H305C321 216 332 205 332 192C332 182 325 176 314 176Z");
  for (const [y, r, c] of [[208, 10, "#4f2d09"], [280, 16, "#8a4d0c"], [376, 32, "#f5870e"]]) { g.fillStyle = c; g.beginPath(); g.arc(408, y, r, 0, 7); g.fill(); }
});
const grid = (nu, nv, at, round) => { const p = [], uv = [], ix = [], n = nv + 1; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { p.push(...at(i, j)); uv.push(i / nu, j / nv); if (i < nu && j < nv) { const a = i * n + j; ix.push(a, a + n, a + 1, a + 1, a + n, a + n + 1); } } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); if (round) { const q = g.attributes.normal, a = v3(0, 0, 0), b = v3(0, 0, 0); for (let j = 0; j <= nv; j++) { a.fromBufferAttribute(q, j); b.fromBufferAttribute(q, nu * n + j); a.add(b).normalize(); q.setXYZ(j, ...a); q.setXYZ(nu * n + j, ...a); } } return g; };
{ const S = 0.4, m = new T.MeshBasicMaterial({ map: logo, transparent: true, alphaTest: 0.02, toneMapped: false }); logo.anisotropy = 16;
  // Straight along the side of the pot, so the logo keeps its shape on the curve.
  const from = skin.findIndex(p => p.y > -0.262), at = []; let d = 0; for (let i = from; d < S; i++) { at.push([d, skin[i]]); d += skin[i].distanceTo(skin[i + 1]); } const up = v => { const i = Math.min(at.length - 2, Math.max(0, at.findIndex(a => a[0] >= v * S) - 1)), [d0, a] = at[i], [d1, b] = at[i + 1]; const q = a.clone().lerp(b, clamp((v * S - d0) / (d1 - d0))), w = b.clone().sub(a).normalize(); return q.set(q.x + w.y * 0.006, q.y - w.x * 0.006, 0); };
  const label = mesh(grid(24, 24, (i, j) => { const p = up(j / 24), r = p.x, a = P / 2 - (i / 24 - 0.5) * S / 0.408; return [Math.cos(a) * r, p.y, Math.sin(a) * r]; }), m); label.castShadow = false; all.add(label); }

/* ── The honey: one piece, over the rim and down the side ── */

const honey = new T.MeshStandardMaterial({ color: "#a86400", emissive: "#ffa000", emissiveIntensity: 0.36, roughness: 0.2, metalness: 0 });
// Where you look along the honey instead of into it, there is more of it, so it gets darker there.
honey.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace("#include <opaque_fragment>", "outgoingLight=mix(outgoingLight,vec3(.42,.13,.0),.62*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2));\n#include <opaque_fragment>"); };
// Each run of honey: where it is around the pot, half of its width, how long it is and how thick. One of them gets all the way down.
const RUNS = [[2.52, 0.15, 0.4, 1], [2.02, 0.1, 0.16, 0.8], [1.18, 0.085, 0.12, 0.75], [0.78, 0.14, 0.3, 1], [0.42, 0.1, 0.53, 0.95], [-0.15, 0.15, 0.26, 1], [-0.8, 0.12, 0.42, 1], [-1.5, 0.16, 0.22, 1], [-2.2, 0.13, 0.36, 1], [-2.85, 0.13, 0.24, 1], [3.02, 0.11, 0.86, 1]].sort((a, b) => a[0] - b[0]);
const HONEY = curve([[0, 0.386], [0.12, 0.386], [0.24, 0.385], [0.276, 0.382], [0.297, 0.366], [0.303, 0.34], [0.303, 0.29], [0.312, 0.25], [0.345, 0.205], ...SIDE.slice(3, 10).reverse().map(([x, y]) => [x, y]), [0.29, -0.39]], 300), LONG = HONEY.reduce((n, p, i) => i ? n + p.distanceTo(HONEY[i - 1]) : 0, 0), RIM = 0.32;
const deep = a => { let l = 0.055 + 0.012 * Math.sin(a * 5 + 1) + 0.008 * Math.sin(a * 9), fat = 0.6; for (const [c, w, far, k] of RUNS) { let d = Math.abs(a - c) % (P * 2); if (d > P) d = P * 2 - d; const root = 0.055 * Math.exp(-((d / (w * 1.5)) ** 4)); l = Math.max(l, 0.055 + root); if (d < w) { l = Math.max(l, 0.06 + root + (far - 0.06) * (1 - (d / w) ** 2) ** 0.42); fat = Math.max(fat, k); } } return [l, fat]; };
const angles = [...new Set([...RUNS.flatMap(([c, w]) => Array.from({ length: 19 }, (_, i) => c - w * Math.cos(i / 18 * P))), ...Array.from({ length: 100 }, (_, i) => i / 100 * P * 2 - P)].map(a => +(((a + P * 3) % (P * 2)) - P).toFixed(4)))].sort((a, b) => a - b).filter((a, i, l) => !i || a - l[i - 1] > 0.004); angles.push(angles[0] + P * 2);
const NV = 30, at = d => { const x = clamp(d / LONG) * 300, i = Math.min(299, Math.floor(x)); return HONEY[i].clone().lerp(HONEY[i + 1], x - i); };
all.add(mesh(grid(angles.length - 1, NV, (i, j) => {
  const a = angles[i], [l, fat] = deep(a), v = j / NV, d = v < 0.25 ? RIM * v * 4 * 0.98 : RIM * 0.98 + (l + RIM * 0.02) * (1 - (1 - (v - 0.25) / 0.75) ** 1.5), p = at(d), q = at(d + 0.004), x = clamp((d - RIM) / l), n = v3(-(q.y - p.y), q.x - p.x, 0).normalize();
  // It is thin at the top, and there is a drop at the end.
  const t = d < RIM ? 0.004 + 0.008 * smooth(0.2, RIM, d) : (0.012 + 0.018 * fat * smooth(0, 0.6, x) + 0.012 * fat * smooth(0.5, 0.88, x) * clamp(l / 0.3)) * Math.sqrt(Math.max(0, 1 - x ** 7)) - 0.002 * x, r = p.x + n.x * t; return [Math.cos(a) * r, p.y + n.y * t, Math.sin(a) * r];
}, true), honey));
// What ran down makes a small pool on the floor.
{ const [a0] = RUNS.at(-1), x = Math.cos(a0) * 0.31, z = Math.sin(a0) * 0.31 + 0.05; all.add(mesh(grid(56, 10, (i, j) => { const a = i / 56 * P * 2, r = (0.15 + 0.022 * Math.sin(a * 2 + 0.6) + 0.014 * Math.sin(a * 3 + 2)) * j / 10; return [x + Math.cos(a) * r * 1.15, -0.4 + 0.026 * Math.sqrt(1 - (j / 10) ** 4), z + Math.sin(a) * r]; }, true), honey)); }

/* ── The bugs: things that shouldn't touch it, and stuck ── */

const ball = (r, sx, sy, sz, x, y, z) => new T.SphereGeometry(r, 16, 10).scale(sx, sy, sz).translate(x, y, z), rod = (list, r) => new T.TubeGeometry(new T.CatmullRomCurve3(list.map(p => v3(...p))), 5, r, 5);
const bug = fuse([ball(0.03, 0.82, 0.62, 1.15, 0, 0.018, -0.008), ball(0.016, 1.1, 0.8, 0.9, 0, 0.016, 0.034), ...[-1, 1].flatMap(k => [...[-0.022, 0, 0.02].map((z, i) => rod([[k * 0.018, 0.014, z], [k * 0.04, 0.026, z * 1.5], [k * 0.054, 0, z * 2 + (i - 1) * 0.004]], 0.0032)), rod([[k * 0.006, 0.02, 0.044], [k * 0.014, 0.034, 0.06], [k * 0.022, 0.03, 0.074]], 0.0026)])]);
{ const red = new T.MeshStandardMaterial({ color: "#b81704", emissive: "#ff2a10", emissiveIntensity: 0.34, roughness: 0.4 }), swarm = new T.InstancedMesh(bug, red, 4), o = new T.Group(), up = v3(0, 1, 0);
  // Two on the runs, one on the rim, one that is still on its way up from the floor.
  [[2.52, 0.13, 2.7], [0.78, 0.175, -0.5], [1.55, 0.388, 0.6]].forEach(([a, y, way], i) => { const top = y > 0.36, r = top ? 0.19 : wide(y) + 0.027, n = top ? up : v3(Math.cos(a), 0.12, Math.sin(a)).normalize(); o.position.set(Math.cos(a) * r, top ? 0.392 : y, Math.sin(a) * r); o.quaternion.setFromUnitVectors(up, n); o.rotateY(way); o.scale.setScalar(1.05); o.updateMatrix(); swarm.setMatrixAt(i, o.matrix); });
  o.position.set(0.32, -0.399, 0.5); o.rotation.set(0, -2.3, 0); o.updateMatrix(); swarm.setMatrixAt(3, o.matrix); all.add(swarm); }

/* ── Six fake machines ───────────────────────────────────── */

const body = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.2, roughness: 0.45 }), PALE = "#cfc9bf", GREY = "#8b8782", DARK = "#4a4846", INK = "#1a1918", LEAF = "#58c06c";
// A body with round corners. What is smaller than that is a plain box, as nobody sees its corners.
const slab = (w, h, d, r, b = Math.min(0.004, d / 6)) => { const g = new T.ExtrudeGeometry(pane(w - b * 2, h - b * 2, Math.max(0.001, r - b)), { depth: d - b * 2, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 2, curveSegments: 4 }); return g.translate(0, 0, b - d / 2); };
const kit = () => { const g = [], t = []; return { box(w, h, d, x, y, z, c, r = 0.006) { g.push((Math.min(w, h) < 0.04 ? new T.BoxGeometry(w, h, d) : slab(w, h, d, r)).translate(x, y, z)); t.push(c); }, add(q, c) { g.push(q); t.push(c); }, done: () => mesh(fuse(g, t), body) }; };
// Every screen is on one sheet.
const screens = paint(1024, 512, (g, b) => {
  b(0, 0, 1024, 512, "#0b0d0c"); const mono = "700 34px Mono,monospace", word = (t, x, y, c, f = mono) => { g.font = f; g.fillStyle = c; g.fillText(t, x, y); };
  word("login: root", 30, 62, "#7dff8a"); word("password: ****", 30, 108, "#7dff8a"); word("Welcome.", 30, 176, "#7dff8a"); word("$", 30, 222, "#7dff8a"); b(66, 194, 20, 34, "#7dff8a");
  b(512, 0, 512, 256, "#efe9de"); b(512, 0, 512, 40, "#8b8782"); for (let i = 0; i < 3; i++) b(530 + i * 26, 13, 14, 14, "#efe9de"); b(620, 9, 380, 22, "#efe9de"); b(660, 70, 216, 156, "#ffffff"); b(660, 70, 216, 30, "#f2850d"); b(680, 116, 176, 24, "#cfc9bf"); b(680, 150, 176, 24, "#cfc9bf"); b(680, 186, 84, 26, "#4a4846");
  const q = g.createLinearGradient(0, 256, 512, 512); q.addColorStop(0, "#12314f"); q.addColorStop(1, "#2f7fb5"); g.fillStyle = q; g.fillRect(0, 256, 512, 256); g.fillStyle = "#d7e6f2"; g.beginPath(); g.arc(256, 330, 30, 0, 7); g.fill(); g.beginPath(); g.arc(256, 412, 50, P, 0); g.fill(); b(156, 430, 200, 34, "#ffffff"); b(322, 430, 34, 34, "#f2850d"); for (let i = 0; i < 6; i++) { g.fillStyle = "#26282b"; g.beginPath(); g.arc(178 + i * 20, 447, 5, 0, 7); g.fill(); }
  b(512, 256, 512, 256, "#10241a"); word("READY", 560, 350, "#7dff8a", "700 72px Mono,monospace"); for (let i = 0; i < 6; i++) b(560 + i * 62, 400, 44, 60 - i * 8, "#3a8a4c");
}), shine = new T.MeshBasicMaterial({ map: screens, toneMapped: false }), screen = (n, w, h, x, y, z, tilt = 0) => { const g = new T.PlaneGeometry(w, h), uv = g.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, uv.getX(i) / 2 + n % 2 / 2, uv.getY(i) / 2 + (n < 2 ? 0.5 : 0)); const m = mesh(g, shine, x, y, z); m.rotation.x = tilt; m.castShadow = false; return m; };
const MAKE = [
  () => { // an industrial controller on its rail: power, processor and three cards with green terminals
    const k = kit(); k.box(0.36, 0.05, 0.012, 0, 0, -0.056, "#b9bcc0"); k.box(0.36, 0.012, 0.02, 0, 0.026, -0.05, "#d5d8db"); k.box(0.36, 0.012, 0.02, 0, -0.026, -0.05, "#d5d8db");
    [[-0.118, 0.07, "#6d6a67"], [-0.036, 0.086, PALE], [0.036, 0.05, PALE], [0.09, 0.05, PALE], [0.144, 0.05, PALE]].forEach(([x, w, c], i) => { k.box(w, 0.2, 0.1, x, 0, 0, c); if (i > 1) for (const y of [0.068, -0.068]) { k.box(w - 0.01, 0.05, 0.022, x, y, 0.056, "#2f9a4c", 0.003); for (let q = 0; q < 4; q++) k.box(0.007, 0.012, 0.004, x - 0.0142 + q * 0.0095, y + 0.008, 0.068, "#d8dadd", 0.002); for (let q = 0; q < 4; q++) k.box(0.0065, 0.014, 0.004, x - 0.0142 + q * 0.0095, y - 0.011, 0.0675, INK, 0.002); } if (i > 1) for (let q = 0; q < 8; q++) k.box(0.006, 0.006, 0.003, x + (q % 2 ? 0.006 : -0.006), 0.026 - (q >> 1) * 0.017, 0.051, q * i % 3 ? LEAF : "#5a5754", 0.002); });
    k.box(0.05, 0.022, 0.004, -0.118, 0.06, 0.051, INK); k.box(0.012, 0.012, 0.004, -0.118, 0.02, 0.051, "#f2850d"); for (let q = 0; q < 4; q++) k.box(0.05, 0.005, 0.003, -0.118, -0.03 - q * 0.014, 0.0505, "#4a4846", 0.002); for (const y of [-0.045, -0.077]) { k.box(0.034, 0.024, 0.006, -0.036, y, 0.051, "#9a9da1", 0.003); k.box(0.024, 0.015, 0.004, -0.036, y, 0.054, INK, 0.003); }
    const g = new T.Group(); g.add(k.done(), screen(3, 0.066, 0.036, -0.036, 0.056, 0.0525)); return g; },
  () => { // a terminal with a tube, and its keyboard
    const k = kit(); k.box(0.28, 0.21, 0.05, 0, 0.045, 0.05, PALE, 0.02); k.box(0.25, 0.18, 0.11, 0, 0.045, -0.02, "#b9b3a8", 0.02); k.box(0.18, 0.13, 0.06, 0, 0.045, -0.095, "#a59f95", 0.02); k.box(0.21, 0.145, 0.006, 0, 0.055, 0.076, INK, 0.014); k.box(0.17, 0.02, 0.13, 0, -0.068, -0.01, GREY); k.box(0.24, 0.026, 0.16, 0, -0.088, -0.005, "#b9b3a8", 0.01); k.box(0.02, 0.008, 0.004, 0.1, -0.038, 0.076, "#f2850d", 0.002);
    k.box(0.3, 0.018, 0.1, 0, -0.092, 0.135, PALE, 0.006); for (let r = 0; r < 4; r++) for (let q = 0; q < 12; q++) if (r < 3 || q < 3 || q > 8) k.box(0.0185, 0.01, 0.0165, -0.126 + q * 0.0229, -0.08, 0.102 + r * 0.021, q === 11 || r === 3 ? GREY : "#efe9de", 0.002); k.box(0.128, 0.01, 0.0165, 0.0, -0.08, 0.165, "#efe9de", 0.002);
    const g = new T.Group(); g.add(k.done(), screen(0, 0.192, 0.126, 0, 0.055, 0.0805)); return g; },
  () => { // a laptop with a login page
    const k = kit(); k.box(0.34, 0.014, 0.22, 0, -0.09, 0.05, "#a9a6a2", 0.004); k.box(0.3, 0.004, 0.09, 0, -0.082, 0.02, INK, 0.002); for (let r = 0; r < 4; r++) for (let q = 0; q < 13; q++) k.box(0.0185, 0.004, 0.017, -0.132 + q * 0.022, -0.0795, -0.012 + r * 0.021, "#4a4846", 0.002); k.box(0.1, 0.003, 0.055, 0, -0.082, 0.118, "#8b8782", 0.002);
    const lid = slab(0.34, 0.226, 0.01, 0.01).translate(0, 0.113, 0).rotateX(-0.2).translate(0, -0.083, -0.062), bez = slab(0.33, 0.216, 0.004, 0.008).translate(0, 0.113, 0.006).rotateX(-0.2).translate(0, -0.083, -0.062); k.add(lid, "#a9a6a2"); k.add(bez, INK);
    const g = new T.Group(), q = screen(1, 0.31, 0.19, 0, 0, 0); q.geometry.translate(0, 0.114, 0.0095).rotateX(-0.2).translate(0, -0.083, -0.062); g.add(k.done(), q); return g; },
  () => { // a desktop PC and its screen
    const k = kit(); k.box(0.3, 0.19, 0.016, -0.04, 0.05, 0, DARK, 0.008); k.box(0.2, 0.12, 0.02, -0.04, 0.04, -0.016, "#3a3836", 0.008); k.box(0.036, 0.1, 0.014, -0.04, -0.06, -0.02, GREY, 0.004); k.box(0.13, 0.01, 0.09, -0.04, -0.1, 0, GREY, 0.004);
    k.box(0.082, 0.24, 0.2, 0.165, 0.015, -0.03, "#5d5a57", 0.008); k.box(0.07, 0.03, 0.004, 0.165, 0.105, 0.072, INK, 0.003); k.box(0.07, 0.018, 0.004, 0.165, 0.076, 0.072, "#8b8782", 0.003); k.add(new T.CylinderGeometry(0.009, 0.009, 0.006, 20).rotateX(P / 2).translate(0.165, 0.045, 0.072), "#f2850d"); for (let q = 0; q < 7; q++) k.box(0.058, 0.005, 0.004, 0.165, 0.01 - q * 0.014, 0.0715, INK, 0.002);
    const g = new T.Group(); g.add(k.done(), screen(2, 0.28, 0.168, -0.04, 0.052, 0.0095)); return g; },
  () => { // storage with four drives
    const k = kit(); k.box(0.25, 0.25, 0.2, 0, 0, -0.01, "#5d5a57", 0.014); k.box(0.226, 0.17, 0.006, 0, -0.022, 0.09, INK, 0.004); for (let q = 0; q < 4; q++) { const x = -0.0825 + q * 0.055; k.box(0.049, 0.16, 0.012, x, -0.022, 0.094, "#77736f", 0.004); k.box(0.03, 0.05, 0.006, x, -0.07, 0.1, "#a5a19b", 0.003); for (let r = 0; r < 4; r++) k.box(0.028, 0.006, 0.004, x, 0.005 - r * 0.012, 0.1, INK, 0.002); k.box(0.008, 0.008, 0.004, x, 0.042, 0.1, q === 2 ? "#f2850d" : LEAF, 0.002); }
    k.box(0.1, 0.022, 0.004, -0.05, 0.093, 0.091, INK, 0.003); k.box(0.07, 0.006, 0.003, -0.05, 0.093, 0.0935, LEAF, 0.002); k.box(0.018, 0.018, 0.005, 0.085, 0.093, 0.091, "#a5a19b", 0.008); for (const x of [-0.09, 0.09]) k.box(0.03, 0.012, 0.16, x, -0.13, -0.01, INK, 0.004); return k.done(); },
  () => { // an office printer with a page in its mouth
    const k = kit(); k.box(0.31, 0.08, 0.23, 0, -0.075, -0.01, PALE, 0.01); k.box(0.31, 0.05, 0.23, 0, 0.03, -0.01, PALE, 0.012); k.box(0.31, 0.05, 0.1, 0, -0.014, -0.075, PALE, 0.004); for (const x of [-0.137, 0.137]) k.box(0.036, 0.05, 0.23, x, -0.014, -0.01, PALE, 0.004); k.box(0.24, 0.005, 0.2, 0, -0.034, 0, DARK, 0.002);
    k.box(0.29, 0.03, 0.17, 0, 0.068, -0.03, DARK, 0.008); k.box(0.09, 0.012, 0.05, 0.09, 0.06, 0.075, INK, 0.004); for (let q = 0; q < 3; q++) k.box(0.012, 0.006, 0.012, 0.064 + q * 0.026, 0.0665, 0.078, q ? "#8b8782" : "#f2850d", 0.002); k.box(0.25, 0.05, 0.008, 0, -0.078, 0.107, "#b9b3a8", 0.004); k.box(0.07, 0.012, 0.008, 0, -0.066, 0.113, DARK, 0.004);
    const page = new T.BoxGeometry(0.2, 0.17, 0.0024).rotateX(-P / 2 + 0.1).translate(0, -0.016, 0.075); k.add(page, "#ffffff"); for (let r = 0; r < 5; r++) k.add(new T.BoxGeometry(r === 4 ? 0.08 : 0.15, 0.0012, 0.006).translate(r === 4 ? -0.035 : 0, 0.0018, r * 0.02).rotateX(0.1).translate(0, -0.016 - 0.0045, 0.09), GREY); return k.done(); },
];
// Where each one goes, how far it turns to the side, and which one is first. The ones in front come last.
const OUT = [[-0.66, 0.47, 0.12, 0.3, 4], [-0.58, 0.9, -0.05, 0.24, 2], [-0.2, 1.2, -0.12, 0.08, 0], [0.24, 1.17, -0.12, -0.1, 1], [0.6, 0.84, -0.05, -0.26, 3], [0.67, 0.42, 0.12, -0.34, 5]];
const TOP = v3(0, 0.37, 0), things = MAKE.map((make, i) => {
  const g = new T.Group(), o = new T.Group(), thing = make(), [x, y, z, turn, n] = OUT[i], a = Math.atan2(x, y - 0.35); g.add(thing);
  // It comes out of the honey, so there is honey on its underside, and a string of it goes back into the pot.
  const foot = mesh(new T.SphereGeometry(1, 24, 14), honey, 0, -0.118, 0); foot.scale.set(0.085, 0.022, 0.07); g.add(foot); o.add(g); all.add(o);
  const N = 26, M = 9, string = new T.BufferGeometry(), ix = []; string.setAttribute("position", new T.Float32BufferAttribute(new Float32Array((N + 1) * (M + 1) * 3), 3)); string.setAttribute("normal", new T.Float32BufferAttribute(new Float32Array((N + 1) * (M + 1) * 3), 3)); for (let u = 0; u < N; u++) for (let v = 0; v < M; v++) { const q = u * (M + 1) + v; ix.push(q, q + M + 1, q + 1, q + 1, q + M + 1, q + M + 2); } string.setIndex(ix); const line = mesh(string, honey); line.frustumCulled = false; all.add(line);
  return { o, g, line, string, N, M, to: v3(x, y, z), root: v3(Math.sin(a) * 0.15, 0.37, 0.02 + z * 0.3), turn, n, near: 0, at: v3(0, 0, 0) };
});
const pop = t => 1 + 2 * (t - 1) ** 3 + 1 * (t - 1) ** 2, A = v3(0, 0, 0), B = v3(0, 0, 0), C = v3(0, 0, 0), D = v3(0, 0, 0), E = v3(0, 0, 0), Z = v3(0, 0, 1);
const bend = (a, b, c, d, t, out) => { const u = 1 - t; return out.set(0, 0, 0).addScaledVector(a, u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t); };
function place(q, p) {
  const t = clamp((p - q.n / 6 * 0.45) / 0.55), k = t >= 1 ? 1 : pop(t), on = t > 0; q.o.visible = q.line.visible = on; if (!on) return;
  // Straight up through the mouth first, then out to its place.
  A.set(q.root.x * 0.5, 0.12, q.root.z); B.set(q.root.x * 0.6, 0.72, q.root.z); C.copy(q.to).multiplyScalar(0.96); bend(A, B, C, q.to, k, q.at); q.at.z += q.near * 0.14; q.o.position.copy(q.at); q.o.scale.setScalar(mix(0.52, 1, smooth(0.1, 0.75, t)) * (1 + q.near * 0.1)); q.o.rotation.set(0.1, q.turn * k, -q.to.x * 0.1 * k);
  // The string: thick at both ends, thin in the middle.
  A.copy(q.root).setY(0.35); D.set(0, -0.12, 0).applyEuler(q.o.rotation).multiplyScalar(q.o.scale.x).add(q.at); q.line.visible = D.y > 0.4 || Math.abs(D.x) > 0.3; const h = D.distanceTo(A); B.copy(A).setY(A.y + h * 0.42); C.copy(D).setY(D.y - h * 0.38);
  const pos = q.string.attributes.position, nor = q.string.attributes.normal; let j = 0;
  for (let u = 0; u <= q.N; u++) { const f = u / q.N; bend(A, B, C, D, f, E); const e2 = bend(A, B, C, D, Math.min(1, f + 0.01), place.v ??= v3(0, 0, 0)), e1 = bend(A, B, C, D, Math.max(0, f - 0.01), place.w ??= v3(0, 0, 0)), way = e2.sub(e1).normalize(), side = (place.a ??= v3(0, 0, 0)).crossVectors(way, Z).normalize(), over = (place.b ??= v3(0, 0, 0)).crossVectors(side, way), r = 0.0075 + 0.034 * (1 - f) ** 7 + 0.022 * f ** 9; for (let v = 0; v <= q.M; v++, j++) { const c = Math.cos(v / q.M * P * 2), b = Math.sin(v / q.M * P * 2), nx = side.x * c + over.x * b, ny = side.y * c + over.y * b, nz = side.z * c + over.z * b; pos.setXYZ(j, E.x + nx * r, E.y + ny * r, E.z + nz * r); nor.setXYZ(j, nx, ny, nz); } }
  pos.needsUpdate = nor.needsUpdate = true;
}

/* ── What a hand can do ──────────────────────────────────── */

const box = $("#top .box"), lift = $("#lift"), which = $("#which"), bar = $("#potbar"), TOUCH = !matchMedia("(hover:hover)").matches; let open = false, kept = false, on = -1, p = 0, then = 0, leave;
const words = () => { const m = data.machines[on], n = m && ksw.pots?.[m.pot]; which.textContent = m ? m.name + (n === undefined ? "." : `. ${n.toLocaleString("en-US")} ${n === 1 ? "attack" : "attacks"} in the last 24 hours.`) : open ? "Six of about 20." : ""; };
const set = (to, keep = false) => { clearTimeout(leave); kept = to && keep; if (to !== open) { open = to; if (!to) on = -1; lift.textContent = to ? "Back in the pot" : "What's in it?"; lift.ariaExpanded = to; } words(); poke(); }, choose = i => { if (i === on) return; on = i; words(); poke(); };
const ray = new T.Raycaster(), spot = new T.Vector2(), spotAt = v3(0, 0, 0), cam = camera(24, 1, 40);
const under = (x, y) => { spot.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(spot, cam); let best = -1, near = 1e9; things.forEach((q, i) => { if (!q.o.visible) return; const k = ray.ray.distanceSqToPoint(spotAt.setFromMatrixPosition(q.g.matrixWorld)); if (k < 0.17 ** 2 && k < near) { near = k; best = i; } }); if (best >= 0) return best; return ray.ray.distanceSqToPoint(spotAt.set(0, 0, 0)) < 0.44 ** 2 ? "pot" : -1; };
box.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || e.target.closest("button")) return; const is = under(e.clientX, e.clientY); box.classList.toggle("over", is !== -1); clearTimeout(leave); if (is === "pot" && !open) set(true); if (open && p > 0.6) choose(is === "pot" ? -1 : is); }, { passive: true });
box.addEventListener("pointerleave", () => { box.classList.remove("over"); if (open && !kept) leave = setTimeout(() => set(false), 350); else choose(-1); });
box.addEventListener("click", e => { if (e.target.closest("button")) return; const is = under(e.clientX, e.clientY); if (is === "pot") set(TOUCH ? !open : !kept, true); else if (is >= 0) choose(is); });
lift.addEventListener("click", () => set(!open, true));
lift.addEventListener("keydown", e => { const by = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (by) { e.preventDefault(); set(true, true); choose(on < 0 ? by > 0 ? 0 : 5 : (on + by + 6) % 6); } else if (e.key === "Escape" && open) set(false); });
addEventListener("ksw:pots", words); bar.hidden = false;

/* ── The picture ─────────────────────────────────────────── */

const SHUT = corners(-0.46, -0.41, -0.3, 0.45, 0.41, 0.3), WIDE = corners(-0.84, -0.42, -0.1, 0.84, 1.36, 0.1), points = SHUT.map(q => q.clone()), from = v3(0, 0, 0), look = v3(0, 0, 0), seen = SHUT.map(q => q.clone()); let turn;
const scene = { s, cam, draw(now, r, R) {
  const dt = Math.min(60, now - then); then = now; p = still ? +open : clamp(p + (open ? dt / 1250 : -dt / 700)); if (p > 0 && p < 1) poke();
  things.forEach((q, i) => { const to = +(i === on), was = q.near; q.near = still || Math.abs(to - was) < 0.004 ? to : was + (to - was) * (1 - Math.exp(-dt / 80)); if (q.near !== to) poke(); place(q, p); });
  // It turns by twelve degrees on its way through the window, by time and not by frame.
  const want = mix(-0.105, 0.105, clamp((H - r.top) / (r.height + H))); if (turn === undefined || still) turn = want; turn += (want - turn) * (1 - Math.exp(-dt / 170)); if (Math.abs(want - turn) > 0.0004) poke(); else turn = want; all.rotation.y = turn;
  const k = smooth(0, 0.7, p); seen.forEach((q, i) => q.lerpVectors(points[i], WIDE[i], k)); look.set(0, mix(0, 0.45, k), 0); from.set(0, look.y + Math.sin(0.2) * 7, Math.cos(0.2) * 7);
  // On a wide screen the button is under the pot. On a phone it is to the left of it, so the pot can be as high as the box.
  const big = W >= 900, left = big ? 0.035 : Math.max(0.36, 150 / R.w), top = big ? 0.06 : 0.09, foot = big ? bar.offsetHeight + 40 : R.h * 0.06 + 6; fit(cam, from, look, seen, { x: R.x + R.w * left, y: R.y + R.h * top, w: R.w * (1 - left - (big ? 0.025 : 0.03)), h: R.h * (1 - top) - foot }, 0);
} };
// What the test reads.
ksw.pot = () => { const xy = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }; return { open, p, on, pot: xy(v3(0, -0.05, 0)), at: things.map(q => xy(new T.Vector3().setFromMatrixPosition(q.g.matrixWorld))) }; };

run([{ id: "#top", scene: () => scene }]);
