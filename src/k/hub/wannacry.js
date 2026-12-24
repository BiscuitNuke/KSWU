// WannaCry: a padlock with four wheels of hex. 0x86 opens it, and then the front comes off and you see why.
// How a lock like this works: beside each wheel is a brass disc with one gap in it. A frame with four teeth sits under the discs, and its two hooks hold the legs of the shackle.
// Only when all four gaps are at the bottom do the teeth fit in. Then the frame can go up, the hooks let go, and the spring under the long leg lifts the shackle.
import { T, still, $, $$, clamp, smooth, mix, v3, W, H, world, mesh, block, box, paint, flat, pane, camera, corners, fit, poke, run } from "../stage.js";

const ksw = window.ksw, P = Math.PI, TAU = P * 2, WIDE = 1.06, HIGH = 0.9, DEEP = 0.4, R = 0.19, AY = 0.05, AZ = 0.055, LEG = 0.37, SIGNS = "0123456789ABCDEx", CODE = [..."0x86"].map(d => SIGNS.indexOf(d)), STEP = TAU / 16;
const s = world(false); s.hemi.groundColor.set("#3a3a3e"); s.hemi.intensity = 1.2; s.sun.intensity = 2.3; s.sun.color.set("#ffffff"); s.sun.position.set(-3, 5, 6); s.environmentIntensity = 1.15;
// The side that you see gets the white light, or it looks like wood. The other one gets a warm edge.
const backs = [[-6, 2, -4, 1.3, "#dfe6f2"], [6, 2, -4, 1.3, "#dfe6f2"]].map(([x, y, z, k, c]) => { const l = new T.DirectionalLight(c, k); l.position.set(x, y, z); s.add(l); return l; });
const metal = (color, roughness, metalness) => new T.MeshStandardMaterial({ color, roughness, metalness }), shell = metal("#7d756c", 0.48, 0.35), inner = metal("#6a625b", 0.65, 0.3), steel = metal("#d9d7d2", 0.24, 0.85), brass = metal("#c9973f", 0.36, 0.7), rim = metal("#8a8178", 0.45, 0.5), dark = flat("#14100d");
const hook = new T.MeshStandardMaterial({ color: "#f2850d", roughness: 0.45, metalness: 0.1, emissive: "#f2850d", emissiveIntensity: 0.18 });   // the frame, the one part that decides

/* ── The parts ───────────────────────────────────────────── */

const g = new T.Group(), front = new T.Group(), bow = new T.Group(), frame = new T.Group(); s.add(g); g.add(front, bow, frame);
const cut = (w, h, r, y = 0) => { const q = new T.Shape(); pane(w, h, r).getPoints(8).reverse().forEach((p, i) => q[i ? "lineTo" : "moveTo"](p.x, p.y + y)); return q; };
const plate = (shape, depth, m, z, bevel = 0.012) => { const o = mesh(new T.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 4, curveSegments: 10 }), m); o.position.z = z + bevel; return o; };
const rod = (r, a, b, m, seg = 24) => { const d = b.clone().sub(a), o = mesh(new T.CylinderGeometry(r, r, d.length(), seg), m); o.position.copy(a).addScaledVector(d, 0.5); o.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); return o; };
const FACE = DEEP / 2, SKIN = 0.05, bevel = 0.012, B = bevel * 2;
// The case is a tray with a wall all around. Two holes on top for the shackle, each with a collar.
{ const wall = pane(WIDE - B, HIGH - B, 0.14), gap = cut(WIDE - 0.13, HIGH - 0.13, 0.09); wall.holes.push(gap); g.add(plate(wall, DEEP - SKIN - 0.004, shell, -FACE), block(WIDE - 0.1, HIGH - 0.1, 0.04, 0.1, inner, 0, 0, -FACE + 0.03));
  for (const k of [-1, 1]) { const c = mesh(new T.TorusGeometry(0.078, 0.02, 10, 32), rim, k * LEG, HIGH / 2 + 0.002, 0); c.rotation.x = P / 2; g.add(c); if (k > 0) { const h = mesh(new T.CircleGeometry(0.066, 28), dark, LEG, HIGH / 2 + 0.003, 0); h.rotation.x = -P / 2; h.castShadow = false; g.add(h); }
    for (const y of [-1, 1]) { const x = k * (WIDE / 2 - 0.115), q = y * (HIGH / 2 - (y > 0 ? 0.235 : 0.115)); g.add(rod(0.034, v3(x, q, -FACE + 0.04), v3(x, q, FACE - SKIN - 0.012), inner, 16)); const h = mesh(new T.CircleGeometry(0.017, 16), dark, x, q, FACE - SKIN - 0.0115); h.castShadow = false; g.add(h); } } }
// The front: a window for the wheels with a raised edge, a mark on each side of it, and the keyhole for the master key with its brass cylinder behind it.
const WIN = [0.56, 0.33];
{ const f = pane(WIDE - B, HIGH - B, 0.14); f.holes.push(cut(WIN[0] + B, WIN[1] + B, 0.035, AY)); front.add(plate(f, SKIN, shell, FACE - SKIN));
  const e = pane(WIN[0] + 0.05, WIN[1] + 0.05, 0.05); e.holes.push(cut(WIN[0] + 0.012, WIN[1] + 0.012, 0.03)); const edge = plate(e, 0.022, rim, FACE - 0.008, 0.005); edge.position.y = AY; front.add(edge);
  for (const k of [-1, 1]) { const m = new T.Shape(); m.moveTo(k * 0.322, AY); m.lineTo(k * 0.366, AY + 0.03); m.lineTo(k * 0.366, AY - 0.03); const o = mesh(new T.ShapeGeometry(m), flat("#f2850d"), 0, 0, FACE + 0.0025); o.material.side = 2; o.castShadow = false; front.add(o); }
  const y = -0.29, ring = mesh(new T.TorusGeometry(0.076, 0.013, 10, 40), brass, 0, y, FACE + 0.002), face = mesh(new T.CircleGeometry(0.074, 40), brass, 0, y, FACE + 0.004), hole = new T.Shape(); hole.absarc(0, 0.018, 0.026, -0.9, P + 0.9); hole.lineTo(-0.026, -0.044); hole.lineTo(0.026, -0.044); const slot = mesh(new T.ShapeGeometry(hole, 12), dark, 0, y, FACE + 0.007); slot.castShadow = false;
  front.add(ring, face, slot, rod(0.07, v3(0, y, FACE - 0.03), v3(0, y, 0.03), brass, 32), box(0.03, 0.05, 0.02, rim, 0, y - 0.03, 0.02)); }
// The wheels. Each has 16 sides with a sign on each one, a groove between the sides for a thumb, and a disc with a gap.
const S = 128, map = paint(S, S * 16, (c, b) => { b(0, 0, S, S * 16, "#fff4e6"); c.font = `400 ${S * 0.86}px Mono, monospace`; c.textAlign = "center"; c.textBaseline = "middle"; [...SIGNS].forEach((d, i) => { c.fillStyle = "#14100d"; c.fillText(d, S / 2, S * (i + 0.55)); c.fillStyle = "#c9bba8"; c.fillRect(0, S * i - 6, S, 12); }); }); map.anisotropy = 16;
const face = new T.MeshStandardMaterial({ map, roughness: 0.55, metalness: 0, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.12 }), PITCH = 0.127, HALF = 0.047, drum = (() => {
  const p = [], uv = [], nm = [], G = 0.12, ring = Array.from({ length: 16 }, (_, k) => [[k, R * 0.945], [k + G, R], [k + 1 - G, R]]).flat(); ring.push([16, R * 0.945]);
  for (let i = 0; i < ring.length - 1; i++) { const [a, r] = ring[i], [b, q] = ring[i + 1], at = (t, r) => { const w = -(t - 0.5) * STEP; return [Math.sin(w) * r, Math.cos(w) * r]; }, [y0, z0] = at(a, r), [y1, z1] = at(b, q), l = Math.hypot(y1 - y0, z1 - z0), n = [0, (z0 - z1) / l * -1, (y1 - y0) / l * -1]; if (n[1] * y0 + n[2] * z0 < 0) { n[1] *= -1; n[2] *= -1; }
    for (const [x, end] of [[-1, 0], [-1, 1], [1, 0], [1, 0], [-1, 1], [1, 1]]) { p.push(x * HALF, end ? y1 : y0, end ? z1 : z0); uv.push((x + 1) / 2, 1 - (end ? b : a) / 16); nm.push(...n); } }
  const q = new T.BufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(p, 3)); q.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); q.setAttribute("normal", new T.Float32BufferAttribute(nm, 3)); return q;
})();
const disc = (() => { const q = new T.Shape(), r = 0.158, w = 0.022, a = Math.asin(w / r); q.absarc(0, 0, r, -P / 2 + a, P * 1.5 - a); q.lineTo(-w, -r + 0.055); q.lineTo(w, -r + 0.055); return new T.ExtrudeGeometry(q, { depth: 0.014, bevelEnabled: false, curveSegments: 40 }); })();
const cap = new T.CircleGeometry(R * 0.945, 32), wheels = CODE.map((code, i) => {
  const o = new T.Group(), x = (i - 1.5) * PITCH; o.position.set(x, AY, AZ); o.add(mesh(drum, face)); for (const k of [-1, 1]) { const c = mesh(cap, rim, k * HALF * 0.995); c.rotation.y = k * P / 2; o.add(c); }
  const d = mesh(disc, brass, HALF + 0.009); d.rotation.set(0, P / 2, 0); const turned = new T.Group(); turned.add(d); turned.rotation.x = code * STEP; o.add(turned); g.add(o); return o;
});
{ const a = 0.305; g.add(rod(0.028, v3(-a - 0.02, AY, AZ), v3(a + 0.02, AY, AZ), brass)); for (const k of [-1, 1]) g.add(box(0.018, 0.13, 0.2, inner, k * (a - 0.012), AY - 0.01, AZ - 0.07), mesh(new T.CylinderGeometry(0.045, 0.045, 0.014, 24).rotateZ(P / 2), rim, k * (a + 0.006), AY, AZ)); }
// Where the cylinder of the master key ends: a brass seat, with a finger that reaches up to the frame.
g.add(rod(0.085, v3(0, -0.29, -FACE + 0.045), v3(0, -0.29, -0.02), brass, 36), box(0.034, 0.12, 0.022, rim, 0, -0.215, -0.005)); { const c = mesh(new T.CircleGeometry(0.05, 28), dark, 0, -0.29, -0.0185); c.castShadow = false; g.add(c, box(0.07, 0.016, 0.012, rim, 0, -0.29, -0.012)); }
// The frame: a bar with four teeth, an arm up each side, and a hook into the notch of each leg.
const BAR = AY - 0.158 - 0.062;
frame.add(box(0.6, 0.05, 0.075, hook, 0, BAR, AZ)); wheels.forEach((_, i) => frame.add(box(0.017, 0.055, 0.03, hook, (i - 1.5) * PITCH + HALF + 0.016, BAR + 0.05, AZ))); 
for (const k of [-1, 1]) frame.add(box(0.026, 0.5, 0.05, hook, k * 0.287, BAR + 0.225, AZ + 0.075), box(0.026, 0.05, 0.05, hook, k * 0.287, BAR, AZ + 0.05));
const hooks = [-1, 1].map(k => { const o = box(0.07, 0.034, 0.05, hook, k * 0.305, BAR + 0.458, AZ + 0.075); frame.add(o); return [o, k]; });
// The shackle turns on its long leg, on the left, which stays in the case. Each leg has a notch for its hook.
const TOP = HIGH / 2 + 0.2, leg = (x, y0) => { const at = BAR + 0.458, parts = [[0.062, y0, at - 0.03], [0.044, at - 0.03, at + 0.03], [0.062, at + 0.03, TOP]].filter(([, a, b]) => b > a); for (const [r, a, b] of parts) bow.add(rod(r, v3(x, a, 0), v3(x, b, 0), steel, 32)); const tip = mesh(new T.SphereGeometry(0.062, 24, 10), steel, x, y0, 0); tip.scale.y = 0.35; bow.add(tip); };
leg(0, -0.2); leg(LEG * 2, 0.17); { const arc = mesh(new T.TorusGeometry(LEG, 0.062, 20, 56, P), steel, LEG, TOP, 0); bow.add(arc); const lip = mesh(new T.TorusGeometry(0.06, 0.012, 8, 28), rim, 0, -0.16, 0); lip.rotation.x = P / 2; bow.add(lip); }
// The spring under the long leg. It gets longer when the leg goes up.
const coil = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({ length: 81 }, (_, i) => v3(Math.cos(i / 80 * TAU * 6) * 0.045, i / 80, Math.sin(i / 80 * TAU * 6) * 0.045))), 200, 0.0085, 6), steel, -LEG, -HIGH / 2 + 0.06, 0); g.add(coil);
for (const o of [coil, ...hooks.map(h => h[0])]) o.castShadow = false;
s.sun.castShadow = true; { const c = s.sun.shadow.camera; s.sun.shadow.mapSize.set(2048, 2048); s.sun.shadow.radius = 4; s.sun.shadow.bias = -0.0004; s.sun.shadow.normalBias = 0.008; c.left = c.bottom = -1.7; c.right = c.top = 1.7; c.near = 2; c.far = 16; }

/* ── What it does ────────────────────────────────────────── */

const part = (p, a, b) => smooth(a, b, p), spring = t => 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2;
/** Puts all of it where it is: `at` is how far each wheel has turned, in signs, and p goes from 0, shut, to 1, open and with the front off. */
const pose = (at, p) => {
  wheels.forEach((o, i) => { o.rotation.x = -at[i] * STEP; });
  const free = part(p, 0, 0.16), up = p > 0.12 ? spring(clamp((p - 0.12) / 0.3)) : 0, turn = part(p, 0.3, 0.7), out = part(p, 0.22, 0.55), down = part(p, 0.4, 1);
  frame.position.y = 0.045 * free; for (const [o, k] of hooks) o.position.x = k * (0.305 - 0.024 * free);
  const lift = 0.045 * free + 0.2 * up; bow.position.set(-LEG, lift, 0); bow.rotation.y = -0.66 * turn; coil.scale.y = -0.2 + lift - 0.022 + HIGH / 2 - 0.06;
  front.position.set(0, -0.93 * down, 0.3 * out + 0.12 * down); front.rotation.x = -0.72 * part(p, 0.6, 1);
};
// What has to fit in the box: the case with its shackle, and the front when it's off.
const all = corners(-WIDE / 2, -HIGH / 2, -FACE, WIDE / 2, TOP + LEG + 0.062, FACE + 0.05), SHUT = [...all, ...all], OPEN = [...corners(-WIDE / 2, -HIGH / 2, -FACE, WIDE / 2, TOP + LEG + 0.31, FACE), ...corners(-WIDE / 2, -1.27, 0.24, WIDE / 2, -0.6, 0.62)];
const DIAL = 300, GO = 650;

/** One picture of the lock with a state of its own: which signs are dialed, and if it is open. */
function view(id, { start, yaw, high, room }) {
  const el = $(id), cam = camera(26, 1, 40), from = v3(0, 0, 0), mid = v3(0, 0, 0), points = SHUT.map(p => p.clone()), ray = new T.Raycaster(), spot = new T.Vector2(), q = { to: start.slice(), at: start.slice(), was: start.slice(), since: -1e9, open: 0, p: 0, p0: 0, turned: -1e9 };
  let now = 0, a, then = 0;
  // Each wheel takes the shorter way around.
  const dial = (list, open) => { const t = performance.now(); q.was = q.at.slice(); q.to = list.map((d, i) => { const d0 = Math.round(q.at[i]); return d0 + ((d - d0) % 16 + 24) % 16 - 8; }); q.since = t; if (open !== q.open) { q.open = open; q.p0 = q.p; q.turned = t + (open && q.to.some((d, i) => Math.abs(d - q.at[i]) > 0.01) ? DIAL * 0.8 : 0); } poke(); };
  const signs = () => q.to.map(d => ((Math.round(d) % 16) + 16) % 16), right = () => signs().every((d, i) => d === CODE[i]);
  const hull = new T.Mesh(new T.BoxGeometry(WIDE, HIGH, DEEP - 0.02)), loop = new T.Mesh(new T.TorusGeometry(LEG, 0.12, 6, 20, P)); loop.position.y = TOP; loop.scale.y = 1.5; hull.updateMatrixWorld(); loop.updateMatrixWorld();
  const under = e => { const r = el.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return; spot.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(spot, cam); const hit = ray.intersectObjects([hull, loop], false).length, w = !q.open && ray.intersectObjects(wheels, true)[0];
    if (w && Math.abs(w.point.y - AY) < WIN[1] / 2) return { wheel: wheels.findIndex(o => o === w.object.parent || o === w.object.parent.parent), way: w.point.y > AY ? -1 : 1 }; return hit || (q.open && ray.intersectObjects([front], true).length) ? {} : undefined; };
  return { el, q, dial, signs, right, under, scene: { s, cam, draw(t, r, box) {
    now = performance.now(); const k = still ? 1 : clamp((now - q.since) / DIAL), e = part(k, 0, 1); if (!q.held) q.at = q.to.map((d, i) => mix(q.was[i], d, e)); const u = still ? 1 : clamp((now - q.turned) / GO); q.p = mix(q.p0, q.open, u); if (k < 1 || u < 1) poke();
    pose(q.at, q.p); const right = yaw > 0; s.environmentRotation.y = right ? P : 0; backs[+!right].color.set("#ffa238"); backs[+right].color.set("#dfe6f2");
    // It turns by twelve degrees on its way through the window, eased by time.
    const want = mix(-0.105, 0.105, clamp((H - r.top) / (r.height + H))), dt = Math.min(60, t - then); then = t; if (a === undefined || still) a = want; a += (want - a) * (1 - Math.exp(-dt / 170)); if (Math.abs(want - a) > 0.0004) poke(); else a = want;
    const o = part(q.p, 0.1, 1); points.forEach((p, i) => p.lerpVectors(SHUT[i], OPEN[i], o)); mid.set(0, mix(0.27, -0.05, o), 0); const y = yaw + a, h = high + 0.06 * o; from.set(mid.x + Math.sin(y) * Math.cos(h) * 7, mid.y + Math.sin(h) * 7, Math.cos(y) * Math.cos(h) * 7); fit(cam, from, mid, points, room(box), 0);
  } } };
}

/* ── The opening: dial it yourself ───────────────────────── */

const START = [0, 15, 8, 4], hero = view("#top .box", { start: START, yaw: 0.42, high: 0.16, room: R => { const big = W >= 900, x = big ? 0.14 : 0.12, y = big ? 0.09 : 0.16; return { x: R.x + R.w * x, y: R.y + R.h * y, w: R.w * (1 - x - (big ? 0.06 : 0.12)), h: R.h * (big ? 0.76 : 0.94 - y) - (big ? 20 : 34) }; } }), el = hero.el, q = hero.q;
const check = () => { if (hero.right() !== !!q.open) hero.dial(hero.signs(), +hero.right()); };
let drag, skip;
el.addEventListener("pointermove", e => { if (drag) { drag.far = Math.max(drag.far, Math.abs(e.clientY - drag.y)); q.at[drag.wheel] = drag.from - (e.clientY - drag.y) / drag.px; q.held = drag.far > 4; poke(); return; } if (e.pointerType !== "mouse") return; const u = hero.under(e); el.classList.toggle("over", !!u); el.classList.toggle("turn", u?.wheel >= 0); }, { passive: true });
el.addEventListener("pointerleave", () => { el.classList.remove("over", "turn"); });
// With a mouse or a pen a wheel can be pulled. A finger scrolls the page, so there a tap turns it.
el.addEventListener("pointerdown", e => { skip = false; if (e.button || e.pointerType === "touch") return; const u = hero.under(e); if (!(u?.wheel >= 0)) return; e.preventDefault(); const r = el.getBoundingClientRect(); drag = { wheel: u.wheel, y: e.clientY, from: q.at[u.wheel], far: 0, px: hero.scene.cam.frame.h / (TOP + LEG + HIGH / 2) * R * STEP }; el.setPointerCapture(e.pointerId); });
for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, () => { if (!drag) return; if (q.held) { skip = true; q.held = false; const to = q.at.map(Math.round); hero.dial(to, 0); check(); } drag = null; });
el.addEventListener("click", e => { if (skip) return; const u = hero.under(e); if (!u) return; if (q.open) return hero.dial(START, 0); if (u.wheel >= 0) { const to = hero.signs(); to[u.wheel] += u.way; hero.dial(to, 0); check(); } else hero.dial(CODE, 1); });

/* ── Find the kill switch: each tool dials one wheel ─────── */

const WRONG = [11, 4, 13, 2], dials = n => CODE.map((d, i) => i <= n ? d : WRONG[i]), kill = view("#switch .box", { start: dials(ksw.tool), yaw: -0.36, high: 0.2, room: R => ({ x: R.x + R.w * 0.08, y: R.y + R.h * 0.05, w: R.w * 0.84, h: R.h * 0.9 }) });
if (ksw.tool === 3) kill.dial(CODE, 1);
addEventListener("ksw:tool", () => { const last = ksw.tool === 3; kill.dial(dials(ksw.tool), +last); if (last !== !!q.open) hero.dial(last ? CODE : START, +last); });
kill.el.addEventListener("pointermove", e => { if (e.pointerType === "mouse") kill.el.classList.toggle("over", !!kill.under(e)); }, { passive: true }); kill.el.addEventListener("click", e => { if (kill.under(e)) ksw.next(); });

// What the test reads.
ksw.locks = () => [hero, kill].map(v => ({ signs: v.signs().map(d => SIGNS[d]).join(""), open: v.q.open, p: v.q.p }));
ksw.wheel = (i, up) => { const p = v3((i - 1.5) * PITCH, AY + up * 0.08, AZ + 0.165).project(hero.scene.cam); return [(p.x + 1) / 2 * W, (1 - p.y) / 2 * H]; };
for (const e of $$(".tip")) e.hidden = false;
run([{ id: "#top", scene: () => hero.scene }, { id: "#switch", scene: () => kill.scene }]);
