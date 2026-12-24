// The engine every 3D page on ksw.dev shares: one canvas, a list of boxes, and the loop that draws into them.
import * as T from "./three.entry.js";
import { pacer } from "./pace.js";

const ORANGE = "#f2850d", BLACK = "#070606", GREEN = "#7dff8a", RED = "#ff3b1f", WARM = "#fff4e6";
const canvas = document.getElementById("world"), root = document.documentElement;
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, t) => a + (b - a) * t;
const v3 = (x, y, z) => new T.Vector3(x, y, z);

// No graphics chip? Then the page only draws when something moves.
const soft = !document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
// A phone or a tablet: its address bar comes and goes with the scroll, and its browser takes long for each command to the graphics chip.
const touch = matchMedia("(hover:none) and (pointer:coarse)").matches;
let W = 1, H = 1, wide = true, dirty = true, lazy = still || soft, until = 0;
const mouse = { x: 0, y: 0, sx: 0, sy: 0, px: -1, py: -1 };

const gl = new T.WebGLRenderer({ canvas, antialias: !soft, alpha: true, powerPreference: "high-performance" });
gl.setClearColor(0, 0); gl.autoClear = false; gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1.1; gl.shadowMap.enabled = true; gl.info.autoReset = false;

/* ── shared look ─────────────────────────────────────────── */

const room = (wall, boxes) => {               // softboxes for reflections: what makes black gear read as black gloss
  const s = new T.Scene(); s.add(new T.Mesh(new T.BoxGeometry(40, 40, 40), new T.MeshBasicMaterial({ color: wall, side: T.BackSide })));
  for (const [w, h, x, y, z, c, k] of boxes) { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: 2 })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); }
  const p = new T.PMREMGenerator(gl), t = p.fromScene(s, 0.02).texture; p.dispose(); return t;
};
const studio = room("#0b0907", [[9, 3, 0, 12, 4, "#ffffff", 9], [2.4, 14, -13, 3, 5, "#ffffff", 7], [2.4, 14, 14, 2, -2, "#ffb15c", 7], [26, 4, 0, -12, 2, ORANGE, 1.6]]);

function world(orange) {
  const s = new T.Scene(); s.environment = studio; s.environmentIntensity = orange ? 0.75 : 0.6;
  s.hemi = new T.HemisphereLight("#ffffff", orange ? ORANGE : "#3a1c04", orange ? 1.4 : 0.8); s.add(s.hemi);
  s.sun = new T.DirectionalLight("#fff6ea", orange ? 2.6 : 2.2); s.sun.position.set(-4, 7, 6); s.add(s.sun);
  return s;
}
function shade(s, size, y, dark = 0.42) {      // real shadows on bare page colour
  const l = s.sun, c = l.shadow.camera; l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.radius = 3; l.shadow.bias = -0.0004; l.shadow.normalBias = 0.012;
  c.left = c.bottom = -size; c.right = c.top = size; c.near = 0.5; c.far = 60;
  const f = new T.Mesh(new T.PlaneGeometry(120, 120), new T.ShadowMaterial({ color: "#1d0c00", opacity: dark })); f.rotation.x = -Math.PI / 2; f.position.y = y; f.receiveShadow = true; s.add(f); return f;
}
const gloss = new T.MeshStandardMaterial({ color: "#3a332d", metalness: 1, roughness: 0.42, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const cable = new T.MeshStandardMaterial({ color: "#ffb45e", roughness: 0.4, emissive: "#ff9a2e", emissiveIntensity: 0.35 });
const hot = new T.MeshStandardMaterial({ color: "#8a3d00", emissive: ORANGE, emissiveIntensity: 0.72, roughness: 0.6 });
const bone = new T.MeshStandardMaterial({ color: WARM, roughness: 0.45, emissive: WARM, emissiveIntensity: 0.12 });
const mesh = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const box = (w, h, d, m, x, y, z) => mesh(new T.BoxGeometry(w, h, d), m, x, y, z);
const edges = (o, c = ORANGE) => { o.add(new T.LineSegments(new T.EdgesGeometry(o.geometry, 20), new T.LineBasicMaterial({ color: c }))); return o; };
function paint(w, h, fn) { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); fn(g, (x, y, a, b, f) => { g.fillStyle = f; g.fillRect(x, y, a, b); }); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }
const lit = (map, k = 0.9) => new T.MeshStandardMaterial({ map, color: "#6a6058", emissive: "#ffffff", emissiveMap: map, emissiveIntensity: k, metalness: 0.2, roughness: 0.4 });
// Keep near and far as tight as the scene allows. A near plane at almost zero wastes the depth precision, and thin parts flash.
const camera = (fov, near = 0.2, far = 90) => { const c = new T.PerspectiveCamera(fov, 1, near, far); c.base = fov; return c; };
// Treat a box on the page as the picture frame, whatever its shape. a0 is the narrowest frame the shot was made for.
function frameBox(c, pos, look, R, a0 = 0.8, lean = 0.25) {
  const a = R.w / R.h; c.fov = Math.atan(Math.tan(c.base * Math.PI / 360) * Math.max(1, a0 / a)) * 360 / Math.PI; c.position.copy(pos); c.position.x += mouse.sx * lean; c.position.y -= mouse.sy * lean * 0.6; c.lookAt(look);
  c.setViewOffset(R.w, R.h, -R.x, -R.y, W, H); c.updateMatrixWorld();
  const w = Math.min(R.w, R.h * a0); c.frame = a0 < 0.3 ? { w: R.w, h: R.h, R } : { w, h: w / a0, R };   // see framed()
}
const poke = () => { dirty = true; };
// Every scene but the rack is built the first time it is wanted.
function once(make) { let v; const f = () => v ??= make(); f.up = () => !!v; return f; }
const tags = {};
$$("[data-tag]").forEach(t => { tags[t.dataset.tag] = t; });
const probe = v3(0, 0, 0);
function pin(name, at, cam, rect, show) {      // keep an HTML label on a 3D point
  const t = tags[name]; if (!t) return; probe.copy(at).project(cam);
  const x = Math.min((probe.x * 0.5 + 0.5) * W, W - 8 - (t.wide ??= t.offsetWidth)), y = (-probe.y * 0.5 + 0.5) * H, on = show && probe.z < 1 && x > rect.left - 2 && y > rect.top + 8 && y < rect.bottom - 8 && x > 4 && x < W - 40;
  t.style.opacity = on ? 1 : 0; if (!on) return;
  const home = held ? null : t.offsetParent?.getBoundingClientRect();   // pinned: placed on the window. Otherwise: placed on its section, so it scrolls with it
  t.style.transform = `translate(${(x - (home?.left || 0)).toFixed(1)}px,${(y - (home?.top || 0)).toFixed(1)}px)`;
}

/* ── Shared shapes ───────────────────────────────────────── */

// Slide and size the picture so a set of 3D points fills a box on the page, whatever the window's shape.
function fit(c, pos, look, pts, R, lean = 0.3, low = false) {
  c.aspect = W / H; c.fov = c.base; c.position.copy(pos); c.position.x += mouse.sx * lean; c.position.y -= mouse.sy * lean * 0.5; c.lookAt(look); c.clearViewOffset(); c.updateProjectionMatrix(); c.updateMatrixWorld();
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const p of pts) { probe.copy(p).project(c); const x = (probe.x + 1) / 2 * W, y = (1 - probe.y) / 2 * H; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const k = Math.min(R.w / (x1 - x0), R.h / (y1 - y0)); c.frame = { w: (x1 - x0) * k, h: (y1 - y0) * k, R, low }; c.setViewOffset(W * k, H * k, (x0 + x1) / 2 * k - R.x - R.w / 2, low ? y1 * k - R.y - R.h : (y0 + y1) / 2 * k - R.y - R.h / 2, W, H); c.updateProjectionMatrix();
}
const corners = (x0, y0, z0, x1, y1, z1) => [x0, x1].flatMap(x => [y0, y1].flatMap(y => [z0, z1].map(z => v3(x, y, z))));
const plain = (color, roughness = 0.5, metalness = 0.1) => new T.MeshStandardMaterial({ color, roughness, metalness });
const flat = color => new T.MeshBasicMaterial({ color, toneMapped: false }), dim = (color, k) => new T.Color(color).multiplyScalar(k);
function pane(w, h, r) { const s = new T.Shape(), x = w / 2, y = h / 2, P = Math.PI; s.moveTo(r - x, -y); s.lineTo(x - r, -y); s.absarc(x - r, r - y, r, -P / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, P / 2); s.lineTo(r - x, y); s.absarc(r - x, y - r, r, P / 2, P); s.lineTo(-x, r - y); s.absarc(r - x, r - y, r, P, P * 1.5); return s; }
// A rounded block, centred, facing the camera. Bevels catch the light the way pressed metal does.
function block(w, h, d, r, m, x = 0, y = 0, z = 0, bevel = 0.012) { const g = new T.ExtrudeGeometry(pane(w - bevel * 2, h - bevel * 2, Math.max(0.001, r - bevel)), { depth: d - bevel * 2, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, bevel - d / 2); return mesh(g, m, x, y, z); }
const decal = (w, h, m, x, y, z) => { const p = mesh(new T.PlaneGeometry(w, h), m, x, y, z); p.castShadow = false; return p; };
// Honeycomb plate: hexagon holes, cut off at the frame.
function comb(w, h, S, depth, rim = 0.02, wall = 0.06) {
  const A = S * Math.sqrt(3) / 2, a = A * (1 - wall * 1.6), q = a * 2 / Math.sqrt(3), X = w / 2 - rim, Y = h / 2 - rim, plate = pane(w, h, 0.012);
  const cut = (pts, keep, at) => { const o = []; pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length], f = at(p), g = at(n); if (f <= keep) o.push(p); if ((f <= keep) !== (g <= keep)) { const u = (keep - f) / (g - f); o.push([p[0] + (n[0] - p[0]) * u, p[1] + (n[1] - p[1]) * u]); } }); return o; };
  const nx = Math.ceil(w / S / 3) + 1, ny = Math.ceil(h / A / 2) + 1;
  for (let c = -nx; c <= nx; c += 0.5) for (let r = -ny; r <= ny; r++) {
    const x = c * S * 3, y = (r * 2 + (Number.isInteger(c) ? 0 : 1)) * A; let p = [[x - q, y], [x - q / 2, y - a], [x + q / 2, y - a], [x + q, y], [x + q / 2, y + a], [x - q / 2, y + a]];
    p = cut(p, Y, v => v[1]); p = cut(p, Y, v => -v[1]); p = cut(p, X, v => v[0]); p = cut(p, X, v => -v[0]); if (p.length < 3) continue;
    const area = p.reduce((s, [u, v], i) => { const [m, n] = p[(i + 1) % p.length]; return s + u * n - m * v; }, 0); if (Math.abs(area) < S * S * 0.06) continue;
    const o = new T.Shape(); p.forEach(([u, v], i) => o[i ? "lineTo" : "moveTo"](u, v)); o.closePath(); plate.holes.push(o);
  }
  return new T.ExtrudeGeometry(plate, { depth, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2, curveSegments: 3 });
}
const INK = "#141313", MILK = "#e8e2d7";


/* ── Grab: turn a thing by hand, with a mouse, a pen or a finger ── */

// x and y are how far it has been turned, in radians. It keeps going a little when let go, and it
// goes back to where it started once it is off screen. Up-and-down swipes still scroll the page on a phone.
const grabs = [];
function grab(el, { reach = Infinity, tilt = 0.9, speed = 0.0075, tap } = {}) {
  const g = { el, x: 0, y: 0, vx: 0, vy: 0, held: false, far: 0, at: 0, home() { g.x = g.y = g.vx = g.vy = 0; } }; let lx = 0, ly = 0; el.classList.add("grab");
  const turn = (dx, dy) => { g.x = clamp(g.x + dx, -reach, reach); g.y = clamp(g.y + dy, -tilt, tilt); poke(); };
  el.addEventListener("pointerdown", e => { if (e.button || e.target.closest("button,input")) return; g.held = true; g.far = 0; lx = e.clientX; ly = e.clientY; g.vx = g.vy = 0; el.setPointerCapture(e.pointerId); el.classList.add("held"); });
  el.addEventListener("pointermove", e => { if (!g.held) return; const s = typeof speed === "function" ? speed() : speed, dx = (e.clientX - lx) * s, dy = (e.clientY - ly) * s; g.far += Math.abs(e.clientX - lx) + Math.abs(e.clientY - ly); lx = e.clientX; ly = e.clientY; g.vx = dx; g.vy = dy; g.at = performance.now(); turn(dx, dy); });
  for (const t of ["pointerup", "pointercancel"]) el.addEventListener(t, e => { if (!g.held) return; g.held = false; el.classList.remove("held"); if (performance.now() - g.at > 90 || still) g.vx = g.vy = 0; if (t === "pointerup" && g.far < 7) tap?.(e); });
  el.addEventListener("dragstart", e => e.preventDefault()); el.closest("a")?.addEventListener("click", e => { if (g.far >= 7) e.preventDefault(); g.far = 0; });   // a drag on a link is not a click
  g.drift = () => { if (!g.held && Math.abs(g.vx) + Math.abs(g.vy) > 0.0004) { turn(g.vx, g.vy); g.vx *= 0.94; g.vy *= 0.94; } };
  grabs.push(g); return g;
}
// Swing a camera around what it is looking at.
function orbit(pos, look, g, k = 1) {
  if (!g.x && !g.y) return; const dx = pos.x - look.x, dy = pos.y - look.y, dz = pos.z - look.z, r = Math.hypot(dx, dy, dz), a = Math.atan2(dx, dz) - g.x * k, b = clamp(Math.asin(dy / r) + g.y * k, -0.12, 1.5);
  pos.set(look.x + r * Math.cos(b) * Math.sin(a), look.y + r * Math.sin(b), look.z + r * Math.cos(b) * Math.cos(a));
}

/* ── The shelf: one small object per row, drawn in the row's own slot ── */

const steel = new T.MeshStandardMaterial({ color: "#57493d", metalness: 0.65, roughness: 0.42 });
function shelf(id, make, move, orange = false) {
  const s = world(orange), cam = new T.OrthographicCamera(0, 1, 0, -1, -900, 900), rows = $$(id + " .row"); s.environmentIntensity = orange ? 1 : 1.5; cam.base = 0;
  const rim = new T.DirectionalLight("#ff8a1a", orange ? 0 : 4); rim.position.set(5, 1, -5); s.add(rim);
  // How far out does it reach while it turns? Scale it so even that stays inside its slot.
  const reach = o => { let m = 0; o.updateMatrixWorld(true); o.traverse(q => { if (!q.isMesh || q.isInstancedMesh) return; q.geometry.computeBoundingBox(); const b = q.geometry.boundingBox; for (const x of [b.min.x, b.max.x]) for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) { probe.set(x, y, z).applyMatrix4(q.matrixWorld); m = Math.max(m, Math.hypot(probe.x, probe.z), Math.abs(probe.y) * 1.02 + Math.hypot(probe.x, probe.z) * 0.3); } }); return m; };
  const obs = $$(id + " [data-ob]").map((el, i) => { const o = new T.Group(), name = el.dataset.ob, m = make[name](); m.traverse(q => { if (q.isMesh && q.material === steel) edges(q); }); o.add(m); s.add(o); o.a = i * 0.9 - 0.6; const spin = new T.Group(); s.add(spin); spin.add(o); return { el, o, spin, i, name, size: 0.48 / reach(o), k: 0, hand: grab(el, { speed: 0.02, tilt: 0.7 }) }; });
  let on = -1, then = 0; rows.forEach((r, i) => { for (const [t, v] of [["pointerenter", i], ["pointerleave", -1], ["focus", i], ["blur", -1]]) r.addEventListener(t, () => { on = v; poke(); }); });
  return { s, cam, draw(now) {
    cam.right = W; cam.bottom = -H; cam.updateProjectionMatrix(); const dt = Math.min(60, now - then); then = now;
    obs.forEach(b => { const r = b.el.getBoundingClientRect(); b.o.visible = r.bottom > -40 && r.top < H + 40; if (!b.o.visible) return; const k = b.i === on ? 1 : 0; b.k = still ? k : b.k + (k - b.k) * 0.14; b.spin.position.set(r.left + r.width / 2, -(r.top + r.height / 2), 0); b.spin.rotation.set(b.hand.y, b.hand.x, 0); b.o.scale.setScalar(Math.min(r.width, r.height * 1.15) * b.size * (1 + b.k * 0.06)); move(b.o, b.name, now, b.k, dt); });
  } };
}

/* ── draw loop ───────────────────────────────────────────── */

// A view is a section, a box inside it, and a scene. The scene is built the first time it is needed and
// can only paint inside its box, plus any bleed it asks for. Until it is ready, the box shows a still picture.
let held = false, off = 0, low = 0, views = [], before = 0, lost = false, stopped = 0, draws = 0; const hooks = [], pace = pacer(touch), ksw = window.ksw ??= {};
const idle = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 1500 }) : f => setTimeout(f, 200);
const parallel = gl.extensions.has("KHR_parallel_shader_compile");
// Gets a scene ready in small pieces while the page has nothing else to do: one texture or one material at a time. Firefox compiles while
// the page waits, so all of it in the first frame of a scene is felt as a stop in the scroll. Chrome and Safari compile beside the page.
function warm({ s, cam }, done) {
  const jobs = [], looks = new Set(), maps = new Set();
  s.traverse(o => { for (const m of [o.material].flat()) { if (!m) continue; const look = [m.uuid, o.receiveShadow, !!o.isInstancedMesh].join(); if (!looks.has(look)) { looks.add(look); if (!parallel) jobs.push(() => gl.compile(o, cam, s)); } for (const t of Object.values(m)) if (t?.isTexture && t.image && !t.isRenderTargetTexture && !maps.has(t)) { maps.add(t); jobs.push(() => gl.initTexture(t)); } } });
  // Asking a program for its parts makes the browser finish it.
  if (!parallel) jobs.push(() => { gl.compile(s, cam); for (const p of gl.info.programs) jobs.push(() => p.getUniforms()); });
  const next = d => { try { do jobs.shift()?.(); while (jobs.length && d?.timeRemaining?.() > 6); } catch (e) { console.error(e); jobs.length = 0; } if (jobs.length) later(next); else parallel ? gl.compileAsync(s, cam).then(done, done) : done(); }, later = window.requestIdleCallback ? f => requestIdleCallback(f, { timeout: 100 }) : f => setTimeout(f, 8);
  later(next);
}
function build(v) { if (v.ok || v.busy) return; v.busy = true; const sc = v.scene(), go = () => { v.ok = true; dirty = true; pace.rest(); }; pace.rest(); if (lazy) go(); else warm(sc, go); }
function drip() { const v = views.find(v => !v.ok && !v.busy); if (!v || lazy) return; idle(() => { build(v); setTimeout(drip, 350); }); }
// The address bar of a phone changes the height of the window many times in one swipe. A new canvas for each of them makes the scroll stutter and
// starts the clock of the pacer again. So a phone gets one canvas for the window without the bar, and a new one only when the width changes.
function size() {
  const w = document.documentElement.clientWidth; if (touch) { if (w === W && H > 1) return; canvas.style.height = ""; }
  W = w; H = touch ? Math.max(innerHeight, canvas.offsetHeight) : innerHeight; wide = W >= 900; pace.fit(devicePixelRatio, W, H); pace.rest(); sharpen(); canvas.style.height = H + "px"; dirty = true; hooks.forEach(f => f.size?.());
}
// Without a graphics chip the 3D stays at one pixel per pixel. With less motion a frame is drawn once and then stands, so it can always be sharp.
function sharpen() { gl.setPixelRatio(still ? pace.top : lazy ? 1 : pace.ratio); gl.setSize(W, H, false); }
// The sharpness changes just before a frame is drawn, so nobody sees an empty canvas.
function timing(now) {
  const dt = now - before; if (!before || views.some(v => v.busy && !v.ok)) pace.rest(2); before = now; if (still || soft || !pace.frame(dt)) return;
  const was = lazy; lazy = pace.worn; sharpen(); if (was && !lazy) drip();
}
// Shadows cost as much as the picture itself, and they only change when something that throws one moves. The camera doesn't count.
// So this adds up where everything stands, and draws them again if the sum is another one. On a phone each third frame is enough.
function shadows(v, s) {
  const l = s.sun; if (!l?.castShadow) return; s.updateMatrixWorld(); s.matrixWorldAutoUpdate = l.shadow.autoUpdate = false; let sum = 0, k = 1;
  const all = o => { if (!o.visible) return; const g = o.geometry; if (o.castShadow || o === l) for (const x of [o.id, ...o.matrixWorld.elements, g?.id, g?.attributes.position?.version, Math.min(g?.drawRange.count, 1e9), o.instanceMatrix?.version, o.count]) { k = k * 1.618 % 97 + 1; sum += (x || 0) * k; } o.children.forEach(all); }; all(s);
  if (sum === v.sum || touch && v.sum !== undefined && (v.wait = (v.wait + 1 || 1) % 3)) return; v.sum = sum; l.shadow.needsUpdate = true;
}
// "fps" in the command bar counts for six seconds, so somebody with a slow phone can read out what it does while they scroll.
// It says the frames a second, then a normal frame and a slow one.
(ksw.cmds ??= {}).fps = () => { let last; const out = $("#cliout"), all = [], end = performance.now() + 6000, step = t => { if (last) all.push(t - last | 0); last = t; if (t < end) return requestAnimationFrame(step); all.sort((a, b) => a - b); const n = all.length; out.textContent = `${n / 6 | 0} a second. ${all[n >> 1]}, ${all[n * .95 | 0]} ms. Sharpness ${pace.ratio}.`; }; out.textContent = "Scroll now, for six seconds."; out.hidden = false; requestAnimationFrame(step); };
const hush = v => { if (v.tag) for (const t in tags) if (t.startsWith(v.tag)) tags[t].style.opacity = 0; };
function frame(now) {
  if (lost) return; requestAnimationFrame(frame); if (ksw.covered) { before = 0; dirty = true; return; } if (document.hidden || (lazy && !dirty && now > until)) { before = 0; return; } if (dirty && !still) until = now + (lazy ? 260 : 700); dirty = false; timing(now);
  if (ksw.hold) now = stopped ||= now; else stopped = 0;   // a test holds the clock, to see that nothing else moves
  mouse.sx += (mouse.x - mouse.sx) * 0.07; mouse.sy += (mouse.y - mouse.sy) * 0.07; if (still) mouse.sx = mouse.sy = 0;
  for (const g of grabs) { if (!g.x && !g.y && !g.vx) continue; const r = g.el.getBoundingClientRect(); if (!g.held && (r.bottom < 0 || r.top > H)) g.home(); else g.drift(); }
  held = views.some(v => v.sticks && Math.abs(v.box.getBoundingClientRect().top) < 1 && v.el.getBoundingClientRect().top < 0); off = held ? 0 : scrollY;
  // At the end of the page the canvas of a phone would reach below it and make the page longer. It stays inside, and the picture in it moves down by the rest.
  low = touch && !held ? Math.max(0, Math.ceil(off + H - document.body.offsetHeight)) : 0; const top = off - low; gl.setViewport(0, -low, W, H);
  root.classList.toggle("stuck", held); canvas.style.transform = top ? `translateY(${top}px)` : "";
  gl.setScissorTest(false); gl.clear(); gl.setScissorTest(true);
  for (const v of views) {
    const r = v.el.getBoundingClientRect(), q = v.box.getBoundingClientRect(), R = { x: q.left, y: q.top, w: q.width, h: q.height }, [bl, bt, br, bb] = (typeof v.bleed === "function" ? v.bleed(q) : v.bleed) || [0, 0, 0, 0];
    const x0 = Math.max(0, q.left - bl), x1 = Math.min(W, q.right + br), y0 = Math.max(0, r.top, q.top - bt), y1 = Math.min(H, r.bottom, q.bottom + bb);
    if (y1 - y0 < 1 || x1 - x0 < 1 || q.height < 2) { hush(v); if (!v.ok && r.top < H * 2 && r.bottom > -H) build(v); continue; }
    if (!v.ok) { build(v); continue; } const sc = v.scene(); (v.draw || sc.draw)(now, r, R);
    gl.setScissor(x0, H - y1 - low, x1 - x0, y1 - y0); gl.clearDepth(); gl.info.reset(); shadows(v, sc.s); gl.render(sc.s, sc.cam); draws++; v.calls = gl.info.render.calls; v.triangles = gl.info.render.triangles; if (!v.seen) { v.seen = true; pace.rest(); v.box.classList.add("live"); }
  }
  root.dataset.ready = "1"; hooks.forEach(f => f.frame?.(now));
}
// The part of a box that the shot was made for, in px from the corner of the box. A still picture of exactly this part, with
// object-fit: contain, has the size and the place of the 3D in a box of any shape. fit() and frameBox() leave it on the camera.
function framed(v) {
  const f = v.ok && v.scene().cam.frame; if (!f) return null; const { R } = f, q = v.box.getBoundingClientRect(), a = (R.x - q.left) / R.w, b = (R.y - q.top) / R.h;
  return { x: R.x - q.left + (R.w - f.w) / 2 - a * f.w, y: R.y - q.top + (f.low ? R.h - f.h : (R.h - f.h) / 2) - b * f.h, w: f.w * q.width / R.w, h: f.h * q.height / R.h };
}
// What the tests read: the cost of each scene, the memory, and how many times anything was drawn.
ksw.stats = () => ({ draws, scenes: views.map(v => ({ id: v.id, calls: v.calls, triangles: v.triangles, frame: framed(v) })), ...gl.info.memory });
function run(list, hook) {
  views = list.map(v => ({ ...v, el: $(v.id), box: $(v.id).querySelector(".box") || $(v.id) })); views.forEach(v => { v.sticks = getComputedStyle(v.box).position === "sticky"; }); if (hook) hooks.push(hook); size(); requestAnimationFrame(frame); setTimeout(drip, 900);
  addEventListener("pointermove", e => { mouse.x = e.clientX / W * 2 - 1; mouse.y = e.clientY / H * 2 - 1; mouse.px = e.clientX; mouse.py = e.clientY; mouse.busy = !!e.target.closest?.("a,button,input,h2,h3,p,#cli"); dirty = true; }, { passive: true });
  document.addEventListener("pointerleave", () => { mouse.px = -1; });
  addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") { mouse.px = e.clientX; mouse.py = e.clientY; mouse.busy = !!e.target.closest?.("a,button,input,#cli"); dirty = true; } }, { passive: true });
  addEventListener("scroll", () => { dirty = true; if (!wide) mouse.px = -1; }, { passive: true }); addEventListener("resize", size);
  // Phones can take the graphics away at any time. The still pictures come back, and so does the 3D if the phone returns it.
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); lost = true; views.forEach(v => { v.box.classList.remove("live"); hush(v); }); });
  canvas.addEventListener("webglcontextrestored", () => location.reload());
}

/* ── The cable in the footer ─────────────────────────────── */

// It goes to the port that you point at: it lifts out, runs along the panel and drops in. Only transforms, so it runs beside the page and a busy scene can't make it stutter.
const panel = $(".foot"); if (panel) {
  const [wire, leg] = $$(".cord i"), ports = [...panel.children], first = ports[0], jack = li => li.querySelector(".jack").getBoundingClientRect(), matrix = e => new DOMMatrix(getComputedStyle(e).transform); let on = first, run = [];
  const go = (li, ms = still ? 0 : 380) => {
    const a = jack(first), b = jack(li), top = leg.offsetHeight, x0 = matrix(wire).m41, y0 = matrix(leg).m22, x = b.x + b.width / 2 - a.x - a.width / 2, y = li === first ? 1 : (top + b.y - a.y + a.width * 0.085 + 2) / top, up = Math.min(0.15, y0, y); on?.classList.remove("in"); on = li; run.forEach(r => r.cancel());
    const move = (e, frames) => { e.style.transform = frames.at(-1); return e.animate({ transform: frames, offset: [0, 0.22, 0.76, 1], easing: ["ease-out", "ease-in-out", "ease-in", "linear"] }, ms); }, at = (x, y) => `translateX(${x}px) scaleY(${y})`;
    run = [move(wire, [x0, x0, x, x].map(v => `translateX(${v}px)`)), move(leg, [at(x0, y0), at(x0, up), at(x, up), at(x, y)])]; run[0].onfinish = () => li.classList.add("in");
  };
  const want = li => { if (li && li !== on) go(li); }; panel.classList.add("live"); first.classList.add("in");
  panel.addEventListener("pointerover", e => { if (e.pointerType === "mouse") want(e.target.closest("li")); }); panel.addEventListener("pointerleave", () => want(first)); panel.addEventListener("focusin", e => want(e.target.closest("li"))); panel.addEventListener("focusout", e => { if (!panel.contains(e.relatedTarget)) want(first); }); addEventListener("resize", () => go(on, 0));
}

export { T, ORANGE, BLACK, GREEN, RED, WARM, root, canvas, still, $, $$, clamp, smooth, mix, v3, W, H, wide, lazy, soft, mouse, gl, room, studio, world, shade, gloss, cable, hot, bone, mesh, box, edges, paint, lit, camera, frameBox, poke, once, tags, pin, probe, fit, corners, plain, flat, dim, pane, block, decal, comb, INK, MILK, steel, shelf, grab, orbit, run, idle };
