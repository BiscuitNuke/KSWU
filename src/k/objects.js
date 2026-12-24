// One small object for each project. Rows show them, on Home and on the projects page.
import { T, ORANGE, still, mouse, clamp, mix, smooth, poke, mesh, box, block, plain, paint, flat, hot, bone, steel, once, shelf } from "./stage.js";
import { bezel, clover, n2copy, parts } from "./gear.js";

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

/* ── Clover: a cut-out that sits, hops when she sees you, and sits again ── */

const TALL = 1.12, SEAT = 0.53;   // the size of her picture, and how far below its middle her paws are
function cat() {
  const g = new T.Group(), c = clover(TALL), sheets = [...new Set(c.children.map(p => p.geometry))].map(q => [q.attributes.position, q.attributes.position.array.slice()]); c.position.y = SEAT; g.position.y = -SEAT; g.add(c);
  // She is a sheet of card. It turns, leans and bends a little, and her ears come after. Her face keeps its shape.
  g.bend = (back, ears) => { for (const [p, flat] of sheets) { for (let i = 0; i < p.count; i++) { const y = flat[i * 3 + 1] / TALL + 0.5; p.setZ(i, back * y * y); p.setX(i, flat[i * 3] + ears * smooth(0.6, 1, y)); } p.needsUpdate = true; } };
  return g;
}
const DOWN = 130, LAND = 520, SIT = 1700;   // ms: she ducks, she is back on the floor, she sits still
function sit(o, now, k) {   // k: is somebody at her row?
  const g = o.children[0].children[0], at = o.parent.position; o.rotation.set(0.05, 0.3, 0); if (still) return;
  const calls = k && !o.near; o.near = k; if ((o.came || calls) && !(now - o.hop < SIT)) { o.hop = now; o.way = mouse.px >= 0 && mouse.px < at.x ? -1 : 1; o.high = calls ? 0.27 : 0.2; } o.came = false;
  const t = now - (o.hop ?? -1e9), busy = t < SIT; if (busy) poke();
  let up = 0, tall = 1, turn = 0, tip = 0, back = 0, ears = 0;
  if (busy) {
    const air = clamp((t - DOWN) / (LAND - DOWN)), s = Math.max(0, t - LAND) / 1000, soft = Math.exp(-5.5 * s) * (1 - smooth(1000, SIT, t)), duck = t < DOWN ? smooth(0, DOWN, t) : 1 - smooth(DOWN, DOWN + 90, t);
    up = 4 * air * (1 - air) * o.high; tall = 1 - 0.07 * duck + 0.035 * Math.sin(Math.PI * air); turn = -0.42 * Math.sin(Math.PI * air); tip = o.way * 0.15 * Math.sin(Math.PI * air);
    if (t > LAND) { tall -= 0.07 * soft * Math.cos(17 * s) * smooth(0, 0.03, s); tip -= o.way * 0.07 * soft * Math.sin(13 * s); back = 0.16 * soft * Math.sin(15 * s); ears = o.way * 0.05 * soft * Math.sin(15 * s - 0.9) * smooth(0, 0.08, s); } else { back = -0.09 * Math.sin(Math.PI * air); ears = -o.way * 0.03 * Math.sin(Math.PI * air); }
  }
  g.position.y = up - SEAT; g.scale.set(1 + (1 - tall) * 0.6, tall, 1); g.rotation.set(0, turn + o.lean * 0.35, -tip - o.lean * 0.1); g.bend(back, ears);
}

/* ── Things that open ── */

const pop = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2, turnOf = (p, i, n, lag = 0.5) => pop(clamp((p - i / n * lag) / (1 - lag)));   // out with a small spring. The parts go one after the other, and back the other way around
const logo = (() => { let m; return () => { if (m) return m; const c = document.createElement("canvas"); c.width = c.height = 8; const t = new T.CanvasTexture(c), im = new Image(); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; m = new T.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.02, side: 2, toneMapped: false }); im.src = new URL("img/gear/raskal.webp", import.meta.url).href; im.decode().then(() => { t.dispose(); t.image = im; t.needsUpdate = true; poke(); }, () => {}); return m; }; })();
const sheet = (nu, nv, at) => { const g = surf([nu, nv, at]), uv = []; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) uv.push(i / nu, j / nv); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); return g; };

// The honeypot. Things that shouldn't touch it come for the honey, and stick.
const POT = [[0, -0.4], [0.27, -0.4], [0.4, -0.2], [0.42, 0.02], [0.33, 0.22], [0.24, 0.27], [0.29, 0.36], [0.24, 0.36], [0.2, 0.3], [0, 0.3]];
function pot() {
  const g = new T.Group(), P = Math.PI, honey = new T.MeshStandardMaterial({ color: "#a35c00", emissive: "#ffb733", emissiveIntensity: 0.8, roughness: 0.4 }), lathe = (pts, m, n) => g.add(mesh(new T.LatheGeometry(pts.map(p => new T.Vector2(...p)), n), m)); lathe(POT, steel, 40);
  lathe([[0, 0.325], [0.29, 0.325], [0.318, 0.345], [0.31, 0.368], [0.27, 0.386], [0, 0.39]], honey, 32);   // it runs over the rim and down the side, in one piece
  const side = [[0.272, 0.346], [0.296, 0.335], [0.296, 0.3], [0.29, 0.262], [0.332, 0.215], [0.374, 0.13], [0.412, 0.04], [0.418, -0.03]]; for (const [a, n] of [[-0.35, 7], [0.75, 5], [2.35, 6], [3.4, 8], [4.6, 5]]) { const way = side.slice(0, n).map(([r, y]) => new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r)); g.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(way), 16, 0.046, 10), honey), mesh(new T.SphereGeometry(0.054, 14, 10), honey, ...way.at(-1))); }
  // His own logo is the label. It lies around the belly, as wide on the curve as it is high.
  const belly = y => { const i = POT.findIndex((p, i) => i > 2 && p[1] >= y), [r0, y0] = POT[i - 1], [r1, y1] = POT[i]; return r0 + (r1 - r0) * (y - y0) / (y1 - y0); }, S = 0.4; g.add(mesh(sheet(20, 16, (u, v) => { const y = -0.24 + v * S * 0.98, r = belly(Math.max(-0.199, y)) - (y < -0.2 ? (-0.2 - y) * 0.6 : 0) + 0.006, a = P / 2 - (u - 0.5) * S / 0.41; return [Math.cos(a) * r, y, Math.sin(a) * r]; }), logo()));
  const red = flat("#ff3b1f"), bugs = [[-0.62, 0.2, -0.12, 0.1], [0.6, 0.34, 0.1, -0.05], [-0.4, 0.62, 0, 0.16], [0.42, 0.6, 0.17, 0.1], [0.05, 0.7, -0.16, -0.08]].map(b => { const o = new T.Group(); o.add(mesh(new T.SphereGeometry(0.034, 10, 8), red)); for (const k of [-1, 1]) o.add(box(0.014, 0.05, 0.014, red, k * 0.034, 0.024, 0)); g.add(o); return [o, ...b]; });
  g.play = p => { bugs.forEach(([o, x, y, tx, tz], i) => { const t = clamp((p - i / 5 * 0.55) / 0.45), q = t * t * (3 - 2 * t); o.visible = t > 0.02; o.scale.setScalar(Math.min(1, t * 4) || 0.01); o.position.set(mix(x, tx, q), mix(y, 0.405, q) + Math.sin(P * q) * 0.12, mix(0, tz, q)); }); }; return g;
}

// One host of the rack. The lid lifts and what is in it comes up, in the order that you take it apart.
function server() {
  const g = new T.Group(), D = 0.98, tray = [], put = (l, x, y, z, w, h, d, c) => l.push([x, y - 0.095 + h / 2, z, w, h, d, c]), wall = "#77797d";
  put(tray, 0, 0, 0, 1.06, 0.01, D, "#55575b"); for (const k of [-1, 1]) put(tray, k * 0.527, 0.01, 0, 0.012, 0.172, D, wall); put(tray, 0, 0.01, -D / 2 + 0.006, 1.05, 0.172, 0.012, wall); put(tray, 0, 0.01, -0.1, 1.03, 0.006, 0.76, "#2c6a42"); for (const [x, z] of [[-0.02, -0.36], [0.05, -0.3], [0.12, -0.38], [0.02, 0.1], [-0.1, -0.28]]) put(tray, x, 0.016, z, 0.05, 0.02, 0.04, "#c4c7ca");
  const front = bezel(1, true); front.position.z = D / 2 + 0.006; g.add(parts(tray), front);
  const psu = [], ram = [], cool = [], fans = [], disks = [], lid = [], card = [];
  for (const x of [-0.43, -0.29]) { put(psu, x, 0.012, -0.29, 0.125, 0.14, 0.36, "#8f9398"); put(psu, x, 0.152, -0.29, 0.1, 0.004, 0.3, "#5d6166"); put(psu, x, 0.05, -0.475, 0.06, 0.05, 0.012, ORANGE); }
  for (const c of [-0.24, 0.24]) { put(cool, c, 0.012, 0.06, 0.18, 0.03, 0.24, "#a5a9ae"); for (let i = 0; i < 9; i++) put(cool, c - 0.08 + i * 0.02, 0.04, 0.06, 0.009, 0.11, 0.24, i % 2 ? "#eceef0" : "#b7bbc0"); for (const k of [-1, 1]) for (let i = 0; i < 3; i++) { const x = c + k * (0.125 + i * 0.032); put(ram, x, 0.012, 0.06, 0.013, 0.1, 0.3, i % 2 ? "#2f8a50" : "#3aa564"); for (let m = 0; m < 4; m++) put(ram, x, 0.05, -0.04 + m * 0.066, 0.018, 0.04, 0.04, "#17181a"); } }
  for (let i = 0; i < 6; i++) { const x = -0.42 + i * 0.168; put(fans, x, 0.012, 0.27, 0.15, 0.15, 0.07, "#3d3f43"); put(fans, x, 0.162, 0.27, 0.05, 0.014, 0.05, ORANGE); put(fans, x, 0.05, 0.306, 0.08, 0.08, 0.004, "#a5a9ae"); }
  for (let i = 0; i < 12; i++) { const x = -0.451 + i * 0.082; put(disks, x, 0.012, 0.4, 0.066, 0.15, 0.13, "#8b8f94"); put(disks, x, 0.03, 0.467, 0.05, 0.11, 0.004, "#26282b"); put(disks, x, 0.1, 0.47, 0.018, 0.018, 0.004, i % 5 === 3 ? ORANGE : "#4dff88"); }
  put(card, 0.33, 0.02, -0.31, 0.3, 0.01, 0.3, "#2f8a50"); put(card, 0.33, 0.03, -0.29, 0.1, 0.05, 0.1, "#d5d8db"); put(card, 0.33, 0.012, -0.47, 0.3, 0.12, 0.01, "#a5a9ae");
  put(lid, 0, 0.183, 0, 1.066, 0.012, D, "#85888d"); put(lid, 0, 0.195, 0.2, 0.2, 0.004, 0.13, "#dcdfe2"); put(lid, 0, 0.195, -0.25, 0.24, 0.012, 0.05, "#46484c"); for (const x of [-0.48, 0.48]) for (const z of [-0.43, 0.43]) put(lid, x, 0.195, z, 0.022, 0.004, 0.022, "#2a2b2e");
  const up = [[lid, 0.98], [disks, 0.34], [fans, 0.52], [ram, 0.34], [cool, 0.62], [card, 0.44], [psu, 0.32]].map(([l, h]) => { const m = parts(l); g.add(m); return [m, h]; });
  g.play = p => { up.forEach(([m, h], i) => { m.position.y = h * turnOf(p, i, up.length); }); g.scale.setScalar(mix(1, 0.77, smooth(0, 0.6, p))); g.position.y = -0.42 * smooth(0, 0.6, p); }; return g;
}

// N2 and the nine virtual machines on it. Signs only: gate, key, branch, block, container, code, screen, spark, comb.
const SIGNS = ["111111 100001 101101 101101 101101 101101", "011000 100100 100100 011000 001111 001011", "010010 010010 010100 011000 010000 010000", "111111 100101 111111 101001 111111 000000", "111111 101011 101011 101011 111111 010010", "001100 010010 100001 100001 010010 001100", "111111 100001 100001 111111 001100 011110", "001000 001000 111110 011100 001000 001000", "001100 110011 100001 100001 110011 001100"];
function machine() {
  const g = new T.Group(), n2 = n2copy(); n2.scale.setScalar(0.44); n2.position.set(0, -0.3, -0.05); g.add(n2);
  const S = 128, map = paint(S * 9, S, (c, b) => SIGNS.forEach((rows, i) => { const on = i % 2; b(i * S, 0, S, S, on ? "#fff4e6" : "#f2850d"); b(i * S + 9, 9, S - 18, S - 18, "#14100d"); rows.split(" ").forEach((r, y) => [...r].forEach((v, x) => { if (v === "1") b(i * S + 28 + x * 12, 28 + y * 12, 12.5, 12.5, on ? "#fff4e6" : "#ffa53a"); })); })), m = new T.MeshBasicMaterial({ map, toneMapped: false });
  const vms = SIGNS.map((_, i) => { const geo = new T.BoxGeometry(0.2, 0.2, 0.2), uv = geo.attributes.uv; for (let q = 0; q < uv.count; q++) uv.setX(q, (uv.getX(q) + i) / 9); const o = mesh(geo, m), top = i < 5, a = top ? (i - 2) * 0.55 : (i - 6.5) * 0.52, r = top ? 0.86 : 0.55; g.add(o); return [o, Math.sin(a) * r, Math.cos(a) * r - 0.06, top ? -0.05 : 0.12, (i * 5 + 2) % 9]; });
  g.play = p => { for (const [o, x, y, z, n] of vms) { const t = turnOf(p, n, 9, 0.62), s = clamp(t * 1.6); o.visible = t > 0.02; o.position.set(x * t, mix(0.02, y, t), z * t); o.scale.setScalar(Math.max(0.01, s)); o.rotation.y = (1 - t) * 2.2 - 0.3; } g.scale.setScalar(mix(1, 0.8, smooth(0, 0.6, p))); g.position.y = -0.24 * smooth(0, 0.6, p); }; return g;
}

// Raskal AI. The models are in the package and do the work there. One line goes out, and the gate on it is shut until he says so.
function brain() {
  const g = new T.Group(), P = Math.PI, shell = plain("#8c867e", 0.42, 0.5), core = flat("#ff9a2e"), light = flat("#fff4e6"), l = [];
  g.add(box(0.86, 0.07, 0.86, steel, 0, 0, 0)); for (let i = 0; i < 7; i++) for (const k of [-1, 1]) { l.push([-0.3 + i * 0.1, 0, k * 0.47, 0.045, 0.03, 0.1, "#fff4e6"]); l.push([k * 0.47, 0, -0.3 + i * 0.1, 0.1, 0.03, 0.045, "#fff4e6"]); }
  const gx = 0.84; for (let i = 0; i < 7; i++) l.push([gx, 0.13, -0.12 + i * 0.04, 0.018, 0.24, 0.014, "#c4bdb3"]); for (const k of [-1, 1]) l.push([gx, 0.13, k * 0.165, 0.075, 0.33, 0.055, "#fff4e6"]); l.push([gx, 0.3, 0, 0.075, 0.05, 0.385, "#fff4e6"], [gx, 0.1, 0, 0.026, 0.02, 0.28, "#c4bdb3"], [gx, 0.2, 0, 0.026, 0.02, 0.28, "#c4bdb3"], [gx, -0.03, 0, 0.2, 0.02, 0.42, "#6d655c"]);
  g.add(parts(l), box(0.36, 0.018, 0.05, core, 0.62, 0, 0), box(0.56, 0.05, 0.56, core, 0, 0.055, 0), box(0.05, 0.05, 0.05, flat("#ff3b1f"), gx, 0.35, 0));
  const lid = new T.Group(), top = block(0.64, 0.64, 0.075, 0.07, shell, 0, 0, 0, 0.014), mark = mesh(new T.PlaneGeometry(0.42, 0.42), logo(), 0, 0.0395, 0); top.rotation.x = mark.rotation.x = -P / 2; lid.add(top, mark); g.add(lid);
  // The nodes: a small ball of points, each tied to its nearest ones.
  const N = 16, at = Array.from({ length: N }, (_, i) => { const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; return new T.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(0.29); }), ties = []; at.forEach((p, i) => at.map((q, j) => [p.distanceTo(q), j]).sort((a, b) => a[0] - b[0]).slice(1, 4).forEach(([, j]) => { if (!ties.some(([a, b]) => (a === j && b === i) || (a === i && b === j))) ties.push([i, j]); }));
  // The ball has a dark back, so that the nodes read on an orange row too.
  const ball = new T.Group(), rod = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), flat("#b96a12"), ties.length), dots = new T.InstancedMesh(new T.SphereGeometry(0.042, 10, 8), flat("#ffffff"), N), d = new T.Group(), sparks = Array.from({ length: 7 }, () => mesh(new T.SphereGeometry(0.022, 8, 6), light)), c = new T.Color(), dim = new T.Color("#d9720a"), lit = new T.Color("#fff4e6"); rod.frustumCulled = dots.frustumCulled = false;
  ties.forEach(([a, b], i) => { d.position.lerpVectors(at[a], at[b], 0.5); d.lookAt(at[b]); d.scale.set(0.012, 0.012, at[a].distanceTo(at[b])); d.updateMatrix(); rod.setMatrixAt(i, d.matrix); }); d.rotation.set(0, 0, 0); d.scale.setScalar(1); at.forEach((p, i) => { d.position.copy(p); d.updateMatrix(); dots.setMatrixAt(i, d.matrix); dots.setColorAt(i, dim); }); ball.add(new T.Mesh(new T.SphereGeometry(0.36, 28, 18), new T.MeshBasicMaterial({ color: "#1b1410", side: T.BackSide, toneMapped: false })), rod, dots, ...sparks); g.add(ball); const ask = mesh(new T.SphereGeometry(0.045, 12, 10), light); g.add(ask);
  g.alive = true;   // the light goes on while somebody looks at it
  g.play = (p, ms = 0) => {
    const o = pop(clamp(p / 0.6)), n = pop(clamp((p - 0.15) / 0.6)), t = ms / 1000; lid.position.set(-0.34 * o, 0.125 + 0.7 * o, -0.34 * o); lid.rotation.set(0.55 * o, 0, 0.42 * o); ball.visible = n > 0.02; ball.scale.setScalar(Math.max(0.01, n)); ball.position.y = 0.09 + 0.36 * n; ball.rotation.y = t * 0.5;
    if (ball.visible) { at.forEach((_, i) => dots.setColorAt(i, c.lerpColors(dim, lit, Math.max(0, Math.sin(t * 3.1 + i * 2.4)) ** 6))); dots.instanceColor.needsUpdate = true; sparks.forEach((s, i) => { const f = t * 1.4 + i * 0.37, [a, b] = ties[(Math.floor(f) * 7 + i * 5) % ties.length]; s.position.lerpVectors(at[a], at[b], f % 1); }); }
    // The question goes to the gate, and waits there.
    const q = clamp((p - 0.55) / 0.35); ask.visible = q > 0.01; ask.position.set(mix(0.42, gx - 0.09, smooth(0, 1, q)), 0.045, 0); ask.scale.setScalar(Math.max(0.01, q) * (1 + 0.16 * Math.sin(t * 4))); g.scale.setScalar(mix(1, 0.88, smooth(0, 0.6, p))); g.position.y = -0.24 * smooth(0, 0.6, p);
  }; return g;
}

/* ── Builds: one object per row, placed on the row in pixels. Each one stands still until somebody comes to its row ── */

// Home shows six of them. A page with more projects brings the others: more = { slug: { make, rest, time } }, from objects-more.js.
const shelve = (more = {}) => once(() => {
  const group = m => { const g = new T.Group(); g.add(m); m.play?.(0); return g; };
  const make = { honeypot: () => group(pot()), raskal: () => group(machine()), hamlab: () => group(server()), raskalai: () => group(brain()), hambot: () => group(cat()), "flight-wall": () => { const g = plane(); g.rotation.set(-0.3, 0.95, 0.26, "YXZ"); return group(g); }, ...Object.fromEntries(Object.entries(more).map(([id, m]) => [id, () => group(m.make())])) };
  const REST = { honeypot: [0.24, 0], raskal: [0.36, 0.42], hamlab: [0.46, 0.5], raskalai: [0.55, -0.42], ...Object.fromEntries(Object.entries(more).map(([id, m]) => [id, m.rest])) }, TIME = { hamlab: 1300, raskal: 1500, raskalai: 1300, honeypot: 1700, ...Object.fromEntries(Object.entries(more).map(([id, m]) => [id, m.time])) };
  const meet = (o, id) => { const el = document.querySelector(`#work [data-ob="${id}"]`); o.row = el.closest(".row") || el; o.p = o.y = o.v = o.lean = 0; new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.came = true; poke(); } }, { rootMargin: "-14% 0px -20% 0px", threshold: 0.9 }).observe(el); };
  const TOUCH = !matchMedia("(hover:hover)").matches;
  return shelf("#work", make, (o, id, now, _, dt) => {
    if (!o.scale.x) { o.visible = false; return; }   // a filter took its row away, so its place has no size
    if (!o.row) meet(o, id); const thing = o.children[0].children[0];
    const here = o.row.matches(still ? ":focus,:active" : TOUCH ? ":focus-visible,:active" : ":hover,:focus-visible"); if (id === "hambot") return sit(o, now, here);
    // Without a mouse there is no hover. So it opens once when its row comes by.
    if (o.came && TOUCH && !still) o.until = now + 2600; o.came = false; const open = here || now < o.until;
    if (id === "flight-wall") {      // it flies a circle, the way that it leans, and comes back to its best side
      const left = Math.PI * 2 - o.y % (Math.PI * 2), aim = open ? 0.0013 : o.y ? Math.min(0.0024, left * 0.0022 + 0.00004) : 0; if (still) aim && (o.y = 0); else { o.v += (aim - o.v) * Math.min(1, dt / 160); if (o.y && !open && left < o.v * dt + 0.004) o.y = o.v = 0; else o.y += o.v * dt; if (open || o.y) poke(); }
      o.rotation.set(0.32, -o.y, 0); return;
    }
    const to = open ? 1 : 0, was = o.p; o.p = still ? to : clamp(o.p + (open ? 1 : -1.3) * dt / TIME[id]); const side = open && !still && mouse.px >= 0 ? clamp((mouse.px - o.parent.position.x) / 500, -1, 1) * 0.35 : 0; o.lean += still ? 0 : (side - o.lean) * Math.min(1, dt / 220); if (Math.abs(side - o.lean) < 0.003) o.lean = side; else poke();
    if (o.p !== was || (o.p && thing.alive && !still)) poke(); if (o.p !== o.shown || (o.p && thing.alive)) thing.play(o.p, still ? 0 : now); o.shown = o.p; o.rotation.set(REST[id][0], REST[id][1] + o.lean, 0);
  });
});

const work = shelve();

export { work, shelve, surf, along, pop, turnOf };
