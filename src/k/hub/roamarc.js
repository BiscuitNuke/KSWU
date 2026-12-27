// RoamArc: a phone that a road runs through. It comes out of the map, goes around the phone and back in from behind, and my truck drives on it.
import { T, still, $, clamp, smooth, mix, v3, W, H, block, box as cube, camera, fit, flat, grab, mesh, paint, pane, poke, run, world } from "../stage.js";
import { surf } from "../objects.js";
import { truck } from "../objects-more.js";

const P = Math.PI, ksw = window.ksw, s = world(false), all = new T.Group(); s.add(all);
s.hemi.color.set("#ffffff"); s.hemi.groundColor.set("#3a3a3e"); s.hemi.intensity = 1.5; s.sun.intensity = 2.8; s.sun.color.set("#ffffff"); s.sun.position.set(-4, 6, 7);
for (const [x, y, z, k, c] of [[6, 3, 3, 1, "#e6edf5"], [-5, 2, -5, 0.8, "#ffb468"]]) { const l = new T.DirectionalLight(c, k); l.position.set(x, y, z); s.add(l); }
// Paint that keeps its own color and only takes the brightness of the light, as on the truck. `low` keeps it off the black page.
const coat = (color, low = 0.04, high = 0.2, roughness = 0.6) => {
  const m = new T.MeshStandardMaterial({ color, roughness, metalness: 0.15, side: 2 });
  m.onBeforeCompile = q => { q.fragmentShader = q.fragmentShader.replace("#include <opaque_fragment>", `const vec3 eye=vec3(.2126,.7152,.0722);outgoingLight=mix(diffuseColor.rgb*clamp(dot(outgoingLight,eye),${low.toFixed(3)},${high.toFixed(3)})/(dot(diffuseColor.rgb,eye)+.001),outgoingLight,.12);\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => `coat${low},${high}`; return m;
};
const add = (...list) => list.forEach(o => { o.castShadow = o.receiveShadow = false; all.add(o); });

/* ── The phone. All sides, and no maker's name ───────────── */

const WIDE = 0.72, TALL = 1.5, THICK = 0.085, FACE = THICK / 2, SW = WIDE - 0.05, SH = TALL - 0.05;
const metal = coat("#b3aba0", 0.1, 0.3, 0.35), seam = coat("#6f6962", 0.05, 0.12), back = coat("#5b5650", 0.05, 0.16, 0.45), ring = coat("#cfc8bd", 0.14, 0.45, 0.3), lens = coat("#1d2126", 0.008, 0.05, 0.1), ink = flat("#0b0a0a");
// Where the drive goes on the map. The last point is the place where the road comes out of the screen.
const way = new T.CatmullRomCurve3([[0.2, 0.5], [0.2, 0.36], [0.185, 0.335], [0.02, 0.292], [0, 0.265], [0, 0.18], [0, 0.09]].map(([x, y]) => v3(x, y, FACE + 0.0045)), false, "centripetal");
const map = paint(804, 1740, (c, b) => {
  const X = x => (x / SW + 0.5) * 804, Y = y => (0.5 - y / SH) * 1740, line = (w, color, ...pts) => { c.strokeStyle = color; c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.beginPath(); pts.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](X(x), Y(y))); c.stroke(); }, card = (x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
  b(0, 0, 804, 1740, "#1b2433"); c.fillStyle = "#1f4038"; for (const [x, y, w, h] of [[-0.29, 0.47, 0.17, 0.14], [0.23, 0.13, 0.12, 0.2], [-0.2, -0.32, 0.17, 0.12]]) c.fillRect(X(x), Y(y), X(x + w) - X(x), Y(y - h) - Y(y));
  for (const x of [-0.31, -0.1, 0.305]) line(15, "#33415a", [x, 1], [x, -1]); for (const y of [0.45, 0.17, -0.03, -0.16, -0.3, -0.46, -0.6]) line(15, "#33415a", [-1, y], [1, y]); line(26, "#3e4d68", [-1, -0.1], [-0.1, 0.02], [1, 0.1]);
  const all = way.getPoints(60).map(q => [q.x, q.y]); line(46, "#46567a", [0.2, 1], ...all, [0, -1]); line(46, "#46567a", [0.02, 0.292], [-1, 0.05]);
  card(32, 128, 740, 186, 54, "#0d1118"); c.fillStyle = "#ffffff"; c.textBaseline = "middle"; c.font = "700 58px Txt, sans-serif"; c.fillText("Exploration", 84, 222); c.textAlign = "right"; c.fillStyle = "#ffb340"; c.font = "700 86px Txt, sans-serif"; c.fillText("29", 604, 222); c.textAlign = "left"; c.fillStyle = "#a9adb5"; c.font = "400 46px Txt, sans-serif"; c.fillText("mph", 624, 230);
  card(282, 30, 240, 66, 33, "#000000");
});
const glass = new T.ShapeGeometry(pane(SW, SH, 0.095), 12), at2 = glass.attributes.position; for (let i = 0; i < at2.count; i++) glass.attributes.uv.setXY(i, at2.getX(i) / SW + 0.5, at2.getY(i) / SH + 0.5);
const rear = mesh(new T.ShapeGeometry(pane(WIDE - 0.03, TALL - 0.03, 0.105), 12), back, 0, 0, -FACE - 0.001); rear.rotation.y = P;
add(block(WIDE, TALL, THICK, 0.12, metal, 0, 0, 0, 0.018), mesh(new T.ShapeGeometry(pane(WIDE - 0.024, TALL - 0.024, 0.108), 12), ink, 0, 0, FACE + 0.001), mesh(glass, new T.MeshBasicMaterial({ map, toneMapped: false }), 0, 0, FACE + 0.003), rear, block(0.34, 0.35, 0.03, 0.085, back, 0.155, 0.535, -FACE - 0.014, 0.008));
for (const [x, y] of [[0.235, 0.615], [0.235, 0.455], [0.085, 0.535]]) { const o = mesh(new T.CylinderGeometry(0.06, 0.063, 0.034, 28), metal, x, y, -FACE - 0.042), f = mesh(new T.CircleGeometry(0.05, 28), lens, x, y, -FACE - 0.0595), e = mesh(new T.TorusGeometry(0.055, 0.006, 8, 32), ring, x, y, -FACE - 0.059), g = mesh(new T.CircleGeometry(0.018, 20), coat("#3f5568", 0.03, 0.1), x + 0.008, y + 0.008, -FACE - 0.0605); o.rotation.x = P / 2; f.rotation.y = g.rotation.y = P; add(o, f, e, g); }
for (const [x, y, r, m] of [[0.085, 0.64, 0.022, ring], [0.085, 0.425, 0.008, ink]]) { const o = mesh(new T.CircleGeometry(r, 16), m, x, y, -FACE - 0.0305); o.rotation.y = P; add(o); }
// Volume, the button above it, the long one on the other side, and the seams in the frame.
for (const [x, y, h] of [[1, 0.24, 0.2], [-1, 0.42, 0.07], [-1, 0.27, 0.13], [-1, 0.1, 0.13]]) add(block(0.014, h, 0.034, 0.006, metal, x * (WIDE / 2 + 0.005), y, 0, 0.004)); for (const x of [-1, 1]) for (const y of [-1, 1]) add(cube(0.003, 0.012, THICK * 0.86, seam, x * (WIDE / 2 + 0.0005), y * 0.56, 0)); add(cube(0.1, 0.005, 0.002, seam, 0, TALL / 2 - 0.0125, FACE + 0.002));

/* ── The road: one lap, from the screen around to the back ── */

const LOW = -0.72, HALF = 0.25, N = 260, curve = new T.CatmullRomCurve3([[0, 0.09, 0.05], [0, -0.06, 0.06], [0, -0.26, 0.13], [0, -0.46, 0.33], [0.01, -0.62, 0.62], [0.08, LOW, 0.95], [0.32, LOW, 1.19], [0.67, LOW, 1.18], [0.92, LOW, 0.92], [1.01, LOW, 0.48], [1, LOW + 0.03, -0.02], [0.9, LOW + 0.14, -0.46], [0.68, -0.38, -0.8], [0.38, -0.14, -0.88], [0.12, 0.05, -0.62], [0.01, 0.11, -0.3], [0, 0.12, -0.05]].map(q => v3(...q)), false, "centripetal"); curve.arcLengthDivisions = 800;
const wideAt = t => mix(0.2, 1, Math.min(smooth(0, 0.24, t), smooth(1, 0.82, t)));   // as narrow at the phone as the road on its map
// The road at each step: where, which way is left, which way is up. It is flat from side to side.
const steps = Array.from({ length: N + 1 }, (_, i) => { const t = i / N, at = curve.getPointAt(t), to = curve.getTangentAt(t), left = v3(to.z, 0, -to.x); if (left.lengthSq() < 0.03) left.set(1, 0, 0); left.normalize(); return { at, to, left, up: v3(0, 0, 0).crossVectors(to, left).normalize(), k: wideAt(t) }; });
/** A strip along the road: a and b are the two edges, each [to the left, up]. A painted line has its `middle`, and it gets no thinner than half, or it would flicker at the phone. */
const strip = (m, a, b, gaps, middle) => { const geo = surf([N, 1, (u, v) => { const q = steps[Math.round(u * N)], [x0, y] = v ? b : a, x = middle === undefined ? x0 : middle + (x0 - middle) * Math.max(1, 0.5 / q.k); return [0, 1, 2].map(i => q.at.getComponent(i) + (q.left.getComponent(i) * x + q.up.getComponent(i) * y) * q.k); }]); if (gaps) geo.setIndex([...geo.index.array].filter((_, i) => Math.floor(i / 6) % gaps < gaps / 2)); const o = mesh(geo, m); o.frustumCulled = false; add(o); return geo; };
const tar = coat("#54545a", 0.035, 0.1, 0.9), side = coat("#a39b8f", 0.08, 0.24, 0.8), line = flat("#efe6da"), pale = flat("#8d857b"), lit = flat("#f2850d"), D = 0.045; for (const m of [line, pale, lit]) m.side = 2;
strip(tar, [HALF, 0], [-HALF, 0]); strip(side, [HALF, 0], [HALF * 0.97, -D]); strip(side, [-HALF, 0], [-HALF * 0.97, -D]); strip(side, [HALF * 0.97, -D], [-HALF * 0.97, -D]);
for (const x of [-1, 1]) strip(line, [x * (HALF - 0.012), 0.003], [x * (HALF - 0.026), 0.003], 0, x * (HALF - 0.019)); strip(pale, [0.007, 0.003], [-0.007, 0.003], 8, 0);
const driven = strip(lit, [0.013, 0.005], [-0.013, 0.005], 0, 0);
// Where the road climbs, it stands on posts.
for (const t of [0.115, 0.17, 0.62, 0.7, 0.78, 0.86, 0.93]) { const q = steps[Math.round(t * N)], w = HALF * q.k, top = q.at.y - D * q.k, h = top - LOW + D; if (h < 0.06) continue; const g = new T.Group(), post = mesh(new T.CylinderGeometry(0.018 + 0.014 * q.k, 0.022 + 0.018 * q.k, h, 16), side, 0, -h / 2, 0), foot = mesh(new T.CylinderGeometry(0.06, 0.065, 0.014, 20), side, 0, -h + 0.007, 0); g.add(post, foot, cube(w * 1.5, 0.03 * q.k, 0.05 * q.k + 0.02, side, 0, -0.018 * q.k, 0)); g.position.set(q.at.x, top, q.at.z); g.rotation.y = Math.atan2(-q.left.z, q.left.x); add(g); }

/* ── What drives: the arrow on the map, then the truck on the road ── */

const M = 60, trail = (() => { const geo = surf([M, 1, (u, v) => { const q = way.getPointAt(u), t = way.getTangentAt(u), k = (v - 0.5) * 0.036; return [q.x - t.y * k, q.y + t.x * k, q.z]; }]), m = flat("#ffb340"); m.side = 2; add(mesh(geo, m)); return geo; })();
const tip = (k, m, z) => { const q = new T.Shape(); for (const [x, y] of [[0, 0.052], [0.04, -0.04], [0, -0.02], [-0.04, -0.04]]) q.lineTo(x * k, y * k); return mesh(new T.ShapeGeometry(q), m, 0, 0, z); }, arrow = new T.Group(); arrow.add(tip(1.45, flat("#0d1118"), 0.0015), tip(1, flat("#ffffff"), 0.003)); add(arrow);
const ride = new T.Group(), car = truck(), basis = new T.Matrix4(), LONG = 0.62, SCREEN = 0.13; car.traverse(o => { o.castShadow = o.receiveShadow = false; }); car.scale.setScalar(LONG); car.position.set(-HALF * 0.5, 0.17 * LONG + 0.002, 0); ride.add(car); add(ride);   // it keeps to its own side of the road
const far = curve.getLength(), idx = 6;
/** u is the place in the lap, from 0 to 1. The first part of it is on the screen. */
const drive = u => {
  const lap = u - Math.floor(u), on = clamp(lap / SCREEN), t = clamp((lap - SCREEN) / (1 - SCREEN)), out = lap >= SCREEN;
  arrow.visible = !out; if (!out) { const q = way.getPointAt(on), d = way.getTangentAt(on); arrow.position.copy(q); arrow.rotation.z = Math.atan2(-d.x, d.y); }
  trail.setDrawRange(0, Math.round(on * M) * idx); ride.visible = out && t < 0.998;
  // Behind the truck the road is orange. While the arrow is on the screen, the last lap fades out from the start.
  const i = t * N, a = Math.floor(i), f = i - a, from = out ? 0 : Math.round(on * N), to = out ? a : u < 1 ? 0 : N; driven.setDrawRange(from * idx, Math.max(0, to - from) * idx);
  if (ride.visible) { const q = steps[a], n = steps[Math.min(N, a + 1)]; ride.position.lerpVectors(q.at, n.at, f); const left = spare[0].lerpVectors(q.left, n.left, f).normalize(), up = spare[1].lerpVectors(q.up, n.up, f).normalize(); spare[2].crossVectors(left, up).normalize(); basis.makeBasis(left, up, spare[2]); ride.quaternion.setFromRotationMatrix(basis); ride.scale.setScalar(mix(q.k, n.k, f)); car.roll((Math.floor(u) + t) * far * 4.91 / LONG); }
};
const spare = [v3(0, 0, 0), v3(0, 0, 0), v3(0, 0, 0)];

/* ── What a hand and the scroll can do ───────────────────── */

const spot = $("#top .box"), go = $("#lap"); let goal = 1, laps = 1, speed = 0, along, yaw, then = 0;
// With less motion the truck is somewhere else after each press, and nothing moves in between.
const lap = () => { if (still) goal = laps += 0.22; else if (goal - laps < 1.2) goal++; poke(); };
const hand = grab(spot, { tilt: 0.5, tap: lap }); go.hidden = false; go.addEventListener("click", lap);
go.addEventListener("keydown", e => { const by = { ArrowLeft: -0.3, ArrowRight: 0.3 }[e.key]; if (by) { e.preventDefault(); hand.x += by; poke(); } });

/* ── The picture ─────────────────────────────────────────── */

// The outline that has to stay in the box: the phone, both edges of the road, and the roof of the truck over it.
const hull = [...[-1, 1].flatMap(x => [-1, 1].flatMap(y => [-1, 1].map(z => v3(x * 0.37, y * 0.75, z * 0.05)))), ...steps.filter((_, i) => i % 13 === 0).flatMap(q => [-1, 1].flatMap(x => [0, 0.22].map(y => q.at.clone().addScaledVector(q.left, x * HALF * q.k).addScaledVector(q.up, y * q.k))))], seen = hull.map(q => q.clone()), UP = v3(0, 1, 0), cam = camera(24, 1, 40), from = v3(0, 0, 0), look = v3(0, 0, 0);
const START = 0.44, END = 0.84, scene = { s, cam, draw(now, r, R) {
  const dt = Math.min(60, now - then) / 1000; then = now;
  // It drives on while the page goes by, and it turns by about twelve degrees. Both follow by time and not by frame.
  const want = mix(START, END, clamp(-r.top / (r.height * 0.8))), turn = mix(-0.1, 0.1, clamp((H - r.top) / (r.height + H)));
  if (along === undefined || still) { along = still ? START : want; yaw = turn; } const k = 1 - Math.exp(-dt * 1000 / 150); if (!still) along += (want - along) * k; yaw += (turn - yaw) * k; if (!still) if (Math.abs(want - along) + Math.abs(turn - yaw) > 0.0004) poke(); else { along = want; yaw = turn; }
  if (goal > laps && !still) { speed = Math.min(speed + dt * 0.5, 0.34, Math.sqrt(goal - laps) + 0.004); laps = Math.min(goal, laps + speed * dt); poke(); if (laps === goal) speed = 0; }
  drive(laps + along); all.rotation.y = -0.52 + yaw + hand.x; all.updateMatrixWorld(true); seen.forEach((q, i) => q.copy(hull[i]).applyAxisAngle(UP, all.rotation.y));
  const high = clamp(0.3 + hand.y, 0.06, 0.85); from.set(0, Math.sin(high) * 9, Math.cos(high) * 9);
  const big = W >= 900; fit(cam, from, look, seen, big ? { x: R.x + R.w * 0.07, y: R.y + R.h * 0.05, w: R.w * 0.88, h: R.h * 0.95 - go.offsetHeight - 56 } : { x: R.x + R.w * 0.05, y: R.y + R.h * 0.1, w: R.w * 0.9, h: R.h * 0.87 }, 0);
} };
// What the test reads.
ksw.drive = () => ({ lap: laps + along, goal, out: ride.visible, turned: hand.x });

run([{ id: "#top", scene: () => scene }]);
