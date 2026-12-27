// HamBot: Clover, as a thick token that stands in a slot. Point at her and she hops. Click and she turns all the way around. Pull and you see her side and her back.
import { T, ORANGE, still, $, $$, clamp, smooth, mix, v3, W, H, world, camera, corners, fit, mesh, block, decal, paint, plain, grab, mouse, poke, run } from "../stage.js";

const box = $("#top .box"), S = 2, P = Math.PI;
// Two lines around her, as pairs of two digits each: her own outline, and the edge of the token.
const HER = "80257b2m6w3e6o486d515q5m566a4u724m7x4d8r479l41ag3tba3jc43ccy34ds2vem2pfh2lgc2jh72fi22diy2djt29ko26lj24me26n927o42ioy2lpt2qqo30rh3es93qt23vtx4auo4xva5kvu69we6zwu7tx58nxc9ixfadxdb7x4c1wucwwpdpwzejwzfcwmg6wuh0x3htxfimxojhxvkcxwl8xwm3xumwxjnmx1oawhowvwphv8q1ukqltwr5t8rmsis3rssqr6t8qhtmppu1oyuio8v2njvomxwfmhwyltx7kzxgk5xtjdxsiixrhnxqgrxmfxx5f6wxecwxdhwxcmwybrwxavwxa0wx95wt8awl7gwc6mw15svo50v34dud3vtl3iss36ry30r22yq730pc33oi39np3mmz43m74ili50kt5jk563ji6oit77hy75h479g97cfe77ej70do6zct6yc26ibi5vb353al4e9y3t9c368s2i", RIM = "7t0w6y186a1u5t2n5j3j544c4i513y5s3m6n3e7j358f2y9c2sa92hb529c120cx1rdt1keq1dfn1agk17hh14ie12jc11k90xl60um30un10wny13ov1bpr1gqo1nrl21sf2eta2mu62yv13jvr47we4xwz5nxk6gy07byc88yk95yoa2ypazyjbvy9cry3doyaelyafiy3gey9h9yli5yvj2z2jzz6kwz7luz6mrz0nlymocy3p2xiprwvqdw7qyvhrkurs5u1sotat7sjturuudr3utqav9phvsopwfo1x7nixumuy9m1yil5yvkaz3jez3igz2hjz0gmyvfpyieuy8dzy7d1y8c4y8b7y7a9y79cy58fxy7ixp6mxe5qx24vwl42vy3fv72vue2ftj22sn1urq1pqs1opv1roy1uo122n72fme2wll3dku3wk34gje52io5nhs5ugv5yfx5zf15te45pd75lci4zc146bg3gas2ta6249j1g8q0z";
const num = (s, i) => parseInt(s.slice(i, i + 2), 36) / 1295, X = u => (u - 0.5) * S, Y = v => (0.5 - v) * S;
const line = (s, n) => new T.CatmullRomCurve3(Array.from({ length: s.length / 4 }, (_, i) => v3(num(s, i * 4), num(s, i * 4 + 2), 0)), true).getPoints(n).slice(1);

/* ── The token: two cream plates with an orange one between them, and she is raised from the front ── */

const THICK = 0.36, shine = { value: -9 };
// A band of light that runs over all of it once, when she hops.
const glint = m => { m.onBeforeCompile = q => { q.uniforms.shine = shine; q.vertexShader = q.vertexShader.replace("#include <common>", "varying vec2 vAt;\n#include <common>").replace("#include <begin_vertex>", "#include <begin_vertex>\nvAt=position.xy;"); q.fragmentShader = q.fragmentShader.replace("#include <common>", "varying vec2 vAt;uniform float shine;\n#include <common>").replace("#include <opaque_fragment>", "float far=(vAt.x+vAt.y*.45-shine)/.17;outgoingLight+=vec3(1.,.94,.84)*.5*exp(-far*far);\n#include <opaque_fragment>"); }; m.customProgramCacheKey = () => "glint"; return m; };
const rim = line(RIM, 192), cream = glint(plain("#dccaae", 0.34, 0.02)), core = glint(new T.MeshStandardMaterial({ color: "#7c3a00", roughness: 1, metalness: 0, envMapIntensity: 0, emissive: ORANGE, emissiveIntensity: 0.42 })), edge = new T.Shape(rim.map(p => new T.Vector2(X(p.x), Y(p.y))));
const plate = (from, to, bevel, inset, m) => { const g = new T.ExtrudeGeometry(edge, { depth: to - from - bevel * 2, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel - inset, bevelSegments: 5, curveSegments: 1 }); g.translate(0, 0, from + bevel); return mesh(round(g), m); };
// An extruded shape comes with a flat light on each strip. Points at the same place share one, but not over a real edge.
function round(g) {
  const p = g.attributes.position, n = g.attributes.normal, all = new Map(), key = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 2e4)).join(), a = v3(0, 0, 0), sum = v3(0, 0, 0);
  for (let i = 0; i < p.count; i++) { const k = key(i); all.has(k) ? all.get(k).push(i) : all.set(k, [i]); }
  const was = n.clone(), at = (v, i) => v.set(was.getX(i), was.getY(i), was.getZ(i)); const mine = v3(0, 0, 0);
  for (const list of all.values()) for (const i of list) { at(mine, i); sum.set(0, 0, 0); for (const j of list) if (at(a, j).dot(mine) > 0.6) sum.add(a); sum.normalize(); n.setXYZ(i, sum.x, sum.y, sum.z); } return g;
}
const cat = new T.Group(), z = THICK / 2; cat.add(plate(0.045, z, 0.05, 0, cream), plate(-0.06, 0.06, 0.016, 0.022, core), plate(-z, -0.045, 0.05, 0, cream));

// How far each part of her stands out, in units of the token. The numbers are places in her picture: middle, half width, half height, how high, and how soft its edge is.
const LUMPS = [[405, 415, 250, 225, 0.1, 0.55], [408, 505, 120, 88, 0.055, 0.9], [410, 466, 40, 32, 0.022, 0.9], [330, 378, 52, 34, -0.02, 0.9], [512, 388, 54, 36, -0.02, 0.9], [238, 200, 70, 135, 0.035, 0.7], [610, 220, 75, 120, 0.045, 0.7], [390, 750, 210, 200, 0.05, 0.8], [800, 330, 230, 280, 0.06, 0.9], [240, 885, 140, 75, 0.05, 0.8], [690, 870, 250, 110, 0.055, 0.8]];
const high = (u, v, t) => LUMPS.reduce((h, [x, y, a, b, up, soft]) => h + up * smooth(1.1, 1.1 - soft, Math.hypot((u * 1024 - x) / a, (v * 1024 - y) / b)), 0) * smooth(1, 0.78, t) + 0.05 * Math.sqrt(1 - t ** 8);
const im = new Image(); im.src = new URL("../img/hub/clover-large.webp", import.meta.url).href; await im.decode().catch(() => {});
const face = (() => {
  const her = line(HER, 224), n = her.length, RINGS = 34, c = [0.45, 0.55], at = [], uv = [], ix = [], g = new T.BufferGeometry();
  for (let r = 0; r <= RINGS; r++) { const t = Math.sin(r / RINGS * P / 2); her.forEach(p => { const u = mix(c[0], p.x, t), v = mix(c[1], p.y, t); at.push(X(u), Y(v), z - 0.004 + high(u, v, t)); uv.push(u, 1 - v); }); }
  for (let r = 0; r < RINGS; r++) for (let i = 0; i < n; i++) { const a = r * n + i, b = r * n + (i + 1) % n; ix.push(a, a + n, b, b, a + n, b + n); }
  g.setAttribute("position", new T.Float32BufferAttribute(at, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
  const map = new T.CanvasTexture(im); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 16;
  const m = glint(new T.MeshStandardMaterial({ map, roughness: 0.6, envMapIntensity: 0.6, emissive: "#ffffff", emissiveMap: map, emissiveIntensity: 0.14 })); return mesh(g, m);
})(); cat.add(face);
// Her back: one big paw.
const PAW = [[0, -0.16, 0.3, 0.235], [-0.36, 0.13, 0.105, 0.15], [-0.135, 0.32, 0.112, 0.165], [0.135, 0.32, 0.112, 0.165], [0.36, 0.13, 0.105, 0.15]];
{ const pads = PAW.map(([x, y, a, b]) => { const s = new T.Shape(); s.absellipse(x, y, a, b, 0, P * 2); return s; }), paw = mesh(new T.ExtrudeGeometry(pads, { depth: 0.012, bevelThickness: 0.014, bevelSize: 0.014, bevelSegments: 4, curveSegments: 20 }), core, -0.06, -0.08, -z - 0.001); paw.rotation.y = P; cat.add(paw); }

/* ── The stand, with a slot that she sits in ─────────────── */

const LOW = Y(0.978), SINK = 0.1, SIDE = 0.14, s = world(false), all = new T.Group(), iron = plain("#5a5654", 0.42, 0.35), TALL = 0.2, FLAT = 1; s.add(all);
s.environmentIntensity = 0.75; s.hemi.intensity = 1.05; s.hemi.groundColor.set("#5a3a20"); s.sun.intensity = 2.7; s.sun.position.set(-4, 6, 7);
for (const [x, y, zz, c, k] of [[6, 2.5, -3, "#ffb566", 5], [7, 1, 2.5, "#ffe2bd", 1.6]]) { const l = new T.DirectionalLight(c, k); l.position.set(x, y, zz); s.add(l); }
{ const c = s.sun.shadow.camera; s.sun.castShadow = true; s.sun.shadow.mapSize.set(2048, 2048); s.sun.shadow.radius = 4; s.sun.shadow.bias = -0.0004; s.sun.shadow.normalBias = 0.015; c.left = c.bottom = -1.7; c.right = c.top = 1.7; c.near = 2; c.far = 18; }
const top = LOW + SINK; { const b = block(1.9, FLAT, TALL, 0.2, iron, 0, 0, 0, 0.035); b.rotation.x = -P / 2; b.position.y = top - TALL / 2; round(b.geometry); all.add(b); }
const black = new T.MeshBasicMaterial({ color: "#0b0a0a" }); { const d = block(1.3, THICK + 0.05, 0.004, 0.08, black, 0, 0, 0, 0.0015); d.rotation.x = -P / 2; d.position.y = top; d.castShadow = false; all.add(d); }
const tag = paint(1024, 128, g => { g.font = "italic 900 118px Display"; g.textAlign = "center"; g.letterSpacing = "10px"; g.fillStyle = "#fff"; g.fillText("CLOVER", 512, 104); }); tag.anisotropy = 16;
all.add(decal(1.04, 0.13, new T.MeshBasicMaterial({ map: tag, color: ORANGE, transparent: true, toneMapped: false }), 0, top - TALL / 2, FLAT / 2 + 0.002));
const seat = new T.Group(), body = new T.Group(); seat.position.y = LOW; body.add(cat); cat.position.set(SIDE, -LOW, 0); seat.add(body); all.add(seat);
// Paw prints on the floor. She was here before.
const steps = [[-0.86, 0.68, 1.2], [-0.54, 0.94, 1.35], [-0.2, 0.74, 1.5], [0.14, 0.98, 1.6], [0.48, 0.76, 1.75], [0.8, 0.94, 1.9]], pad = paint(256, 256, g => { g.fillStyle = "#fff"; for (const [x, y, a, b] of PAW) { g.beginPath(); g.ellipse(128 + x * 220, 140 - y * 220, a * 220, b * 220, 0, 0, 7); g.fill(); } }), prints = new T.InstancedMesh(new T.PlaneGeometry(0.3, 0.3).rotateX(-P / 2), new T.MeshBasicMaterial({ map: pad, transparent: true, toneMapped: false, depthWrite: false }), steps.length), spot = new T.Group(), tint = new T.Color();
steps.forEach(([x, zz, a], i) => { spot.position.set(x, top - TALL + 0.001, zz); spot.rotation.y = -a; spot.updateMatrix(); prints.setMatrixAt(i, spot.matrix); prints.setColorAt(i, tint.set(ORANGE)); }); prints.frustumCulled = false; const ground = new T.Group(); ground.add(prints); s.add(ground);   // the floor stays where it is when somebody turns the stand

/* ── What she does ───────────────────────────────────────── */

const DUCK = 90, LAND = 460, END = 1900; let hop = -1e9, flip = false, way = 1, now = 0, near = false, lift = 0, hops = 0;
const jump = (around, side) => { if (still || now - hop < LAND + 350) return; hop = now = performance.now(); hops++; flip = around; way = side < 0 ? -1 : 1; poke(); };
const hand = grab(box, { speed: 0.0085, tilt: 0.28, tap: e => { if (over(e)) jump(true, 1); } });
const cam = camera(22, 2, 30), from = v3(0, 0, 0), look = v3(0, 0, 0), ray = new T.Raycaster(), dot = new T.Vector2();
const over = e => { dot.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(dot, cam); return ray.intersectObjects([face, cat.children[0]], false).length > 0; };
box.addEventListener("pointermove", e => { if (e.pointerType !== "mouse" || hand.held) return; const is = over(e); if (is && !near) jump(false, mouse.x < 0.5 ? 1 : -1); if (is !== near) { near = is; poke(); } }, { passive: true }); box.addEventListener("pointerleave", () => { near = false; poke(); });
addEventListener("ksw:pet", () => jump(true, 1));

function move(t) {
  const on = t < END, air = clamp((t - DUCK) / (LAND - DUCK)), arc = 4 * air * (1 - air), a = Math.max(0, t - LAND) / 1000, soft = on ? Math.exp(-6 * a) * (1 - smooth(900, END, t)) : 0, landed = t > LAND, low = t < DUCK ? smooth(0, DUCK, t) : 1 - smooth(DUCK, DUCK + 80, t); if (on) poke();
  lift = on ? arc * (flip ? 0.46 : 0.34) : 0; const tall = on ? 1 - 0.06 * low + 0.03 * arc - (landed ? 0.065 * soft * Math.cos(19 * a) * smooth(0, 0.03, a) : 0) : 1, free = smooth(0.06, 0.2, lift);
  seat.position.y = LOW + lift; body.scale.set(1 + (1 - tall) * 0.5, tall, 1);
  body.rotation.set(0, on ? (flip ? P * 2 * smooth(0.06, 0.94, air) : -0.42 * way * free) : 0, on ? landed ? 0.045 * way * soft * Math.sin(15 * a) : -0.13 * way * arc : 0);
  shine.value = on ? mix(-1.9, 1.9, clamp((t - 60) / 560)) : -9;
  steps.forEach((_, i) => { const k = still ? +near : on ? smooth(0, 90, t - 120 - i * 70) * (1 - smooth(1100, END, t)) : 0; prints.setColorAt(i, tint.set(ORANGE).multiplyScalar(0.42 + 0.58 * k)); }); prints.instanceColor.needsUpdate = true;
}
/* She turns by twelve degrees on her way through the window, by time and not by frame. */
let turn, then = 0; const yaw = (t, r) => { const want = mix(-0.42, -0.21, clamp((H - r.top) / (r.height + H) * 2 - 1)), dt = Math.min(60, t - then); then = t; if (turn === undefined || still) turn = want; turn += (want - turn) * (1 - Math.exp(-dt / 170)); if (Math.abs(want - turn) > 0.0004) poke(); else turn = want; return turn; };
const UP = 0.27, FAR = 11, floor = top - TALL, points = [...corners(-1, floor, -0.3, 1, floor, 0.62), ...corners(-0.84, Y(0.02), -0.18, 1.1, Y(0.02), 0.18), ...corners(-0.84, 0, -0.18, 1.1, 0, 0.18), v3(-0.95, floor, 1.12), v3(0.9, floor, 1.12)], tip = v3(0, 0, 0);
const scene = { s, cam, draw(t, r, R) {
  now = t; ground.rotation.y = yaw(t, r); all.rotation.set(hand.y, ground.rotation.y + hand.x, 0); move(t - hop); look.set(0, 0, 0); from.set(0, Math.sin(UP) * FAR, Math.cos(UP) * FAR);
  // The slant takes the upper left corner of the box on a wide screen, and its upper edge on a phone. There is room over her for the hop, and under her for one line of words.
  const wide = W >= 900, x = wide ? 0.07 : 0.12, y = wide ? 0.17 : 0.23, foot = wide ? 0.09 : 0.12; fit(cam, from, look, points, { x: R.x + R.w * x, y: R.y + R.h * y, w: R.w * (1 - x * 2), h: R.h * (1 - y - foot) }, 0);
} };
// What the test reads: how often she hopped, and where she is at a moment of the hop, as a slow machine draws only a few of them.
window.ksw.pose = t => { move(t); const q = { lift, yaw: body.rotation.y }; move(now - hop); return q; };
window.ksw.cat = () => { tip.setFromMatrixPosition(cat.matrixWorld).project(cam); return { hops, lift, busy: now - hop < END, yaw: body.rotation.y, hand: hand.x, at: [(tip.x + 1) / 2 * W, (1 - tip.y) / 2 * H] }; };

for (const e of $$(".tip")) e.hidden = false;
run([{ id: "#top", scene: () => scene }]);
