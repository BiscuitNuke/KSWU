// Raskal: N2, which opens so that its VMs come out, and below it one request on its way from a coffee shop to GitLab.
import { T, ORANGE, WARM, INK, MILK, still, $, $$, clamp, smooth, mix, v3, W, H, world, shade, mesh, box, block, pane, plain, flat, decal, paint, camera, corners, fit, poke, run, tags } from "../stage.js";
import { cube, face, fuse, paint2, parts, skin, trim, PORT, CAGE, FRONT, WIDE } from "../gear.js";
import { BLUE, FIBER } from "../cables.js";
import { wired } from "../n2.js";

const ksw = window.ksw, m4 = new T.Matrix4(), step = new T.Group(), tone = new T.Color();
// What moves, moves while the visitor does something: the data in the cables and the fan. It stops about two seconds after that.
const tide = { t: 0, push: 0, then: 0, k: 0, step(now) { const gone = now - tide.then, dt = Math.min(60, gone) / 1000; tide.then = now; if (tide.push) poke(); tide.push = Math.max(0, tide.push - Math.min(600, gone) / 2400); tide.k = still ? 0 : smooth(0, 0.6, tide.push); tide.t += dt * tide.k; } };
for (const e of ["scroll", "pointerdown", "ksw:hop", "ksw:lid"]) addEventListener(e, () => { if (!still) tide.push = 1; }, { passive: true });
// A scene turns by twelve degrees on its way through the window. It follows the scroll by time and not by frame, so nothing jumps.
const turner = () => { let at, then = 0; return (now, r) => { const want = mix(-0.105, 0.105, clamp((H - r.top) / (r.height + H))), dt = Math.min(60, now - then); then = now; if (at === undefined || still) at = want; at += (want - at) * (1 - Math.exp(-dt / 170)); if (Math.abs(want - at) > 0.0004) poke(); else at = want; return at; }; };
const around = (from, look, yaw, high, far) => from.set(look.x + Math.sin(yaw) * Math.cos(high) * far, look.y + Math.sin(high) * far, look.z + Math.cos(yaw) * Math.cos(high) * far);
const light = (s, k = 1) => { s.hemi.color.set("#ffffff"); s.hemi.groundColor.set("#5a4a3e"); s.hemi.intensity = 1.5 * k; s.sun.color.set("#ffffff"); s.sun.intensity = 2.7 * k; s.environmentIntensity = 1.3; for (const [x, y, z, i] of [[-7, 2, -4, 0.7], [6, 1, -6, 0.7]]) { const l = new T.DirectionalLight("#ffa238", i); l.position.set(x, y, z); s.add(l); } };

// Where a group of points is in the window, in px: left, right, top, bottom.
const spread = (pts, cam, to = v3(0, 0, 0)) => { let l = 1e9, r = -1e9, t = 1e9, b = -1e9; for (const p of pts) { to.copy(p).project(cam); const x = (to.x + 1) / 2 * W, y = (1 - to.y) / 2 * H; l = Math.min(l, x); r = Math.max(r, x); t = Math.min(t, y); b = Math.max(b, y); } return [l, r, t, b]; };
// How wide and high a name is. It asks again when the window changes, as the letters grow on a large screen, and when the small line goes or comes back.
const room = (name, more = "") => { const t = tags[name], key = W + more; if (t.key !== key) { t.key = key; t.w = t.offsetWidth; t.h = t.offsetHeight; } return t; };
// Puts a name at a place in the window. It stands in the box, so it rides along with the page. `line` is how long its line to the thing is.
const label = (name, x, y, R, on, line = 0) => { const t = tags[name]; t.style.opacity = on ? 1 : 0; if (!on) return; t.style.transform = `translate(${(x - R.x).toFixed(1)}px,${(y - R.y).toFixed(1)}px)`; if (line) t.style.setProperty("--line", line.toFixed(1)); };

/* ── A VM: a little server, the same one in both scenes ──── */

const VM = { w: 0.98, h: 0.135, d: 0.62 };
// The front in greys, as each one gets its own color: two ears, four drives, the vents, a power button.
const vmFront = () => paint2(980, 135, 2, (c, b) => {
  b(0, 0, 980, 135, "#ffffff"); b(34, 12, 912, 111, "#17120e"); for (const x of [17, 963]) for (const y of [26, 109]) { c.fillStyle = "#17120e"; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); }
  for (let i = 0; i < 4; i++) { const x = 46 + i * 104; b(x, 22, 96, 91, "#e9e4dc"); b(x + 8, 30, 58, 75, "#2a231d"); for (let k = 0; k < 6; k++) b(x + 14, 36 + k * 11.4, 46, 5, "#8e8579"); b(x + 74, 30, 14, 75, "#b7aea2"); }
  for (let i = 0; i < 21; i++) b(476 + i * 17, 24, 8, 87, "#4d443b"); c.strokeStyle = "#e9e4dc"; c.lineWidth = 7; c.beginPath(); c.arc(886, 67, 23, 0, 7); c.stroke(); b(882.5, 34, 7, 30, "#17120e"); b(884, 40, 4, 24, "#e9e4dc");
})[0];
/** `n` of them. set(i, x, y, z, size, color) puts one in its place. */
const fleet = n => {
  const bevel = 0.012, body = block(VM.w, VM.h, VM.d, 0.02, plain("#ffffff", 0.5, 0.08), 0, 0, 0, bevel).geometry, m = new T.InstancedMesh(body, plain("#ffffff", 0.5, 0.08), n), f = new T.InstancedMesh(new T.PlaneGeometry(VM.w - 0.026, VM.h - 0.018).translate(0, 0, VM.d / 2 + 0.0016), new T.MeshStandardMaterial({ map: vmFront(), roughness: 0.5, metalness: 0.05 }), n), g = new T.Group();
  m.castShadow = m.receiveShadow = f.receiveShadow = true; m.frustumCulled = f.frustumCulled = false; g.add(m, f);
  return { g, m, set(i, x, y, z, size, color) { step.position.set(x, y, z); step.rotation.set(0, 0, 0); step.scale.setScalar(size); step.updateMatrix(); for (const q of [m, f]) { q.setMatrixAt(i, step.matrix); q.setColorAt(i, tone.set(color)); q.instanceMatrix.needsUpdate = q.instanceColor.needsUpdate = true; } } };
};
const OWN = "#ff930f", CREAM = "#fff1dc", GREY = "#77726f";

/* ── What is in the box: a mini PC with its lid off ──────── */

const PC = { y: 0.615, w: 1.96, h: 0.48, z0: -1.17, z1: 0.63 };   // where the MS-01 stands in N2
// The board, the slot for a card, the foam over the memory and the blower, all where they are in the real one. x goes to the right, z to the front.
function inside() {
  const g = new T.Group(), low = PC.y - PC.h / 2 + 0.026, X = u => -0.98 + u / 515 * 1.96, Z = v => PC.z1 - v / 500 * 1.8;   // u and v are where a part is in a picture of the real one, from the left side and from the front
  const board = paint(1030, 1000, (c, b) => {
    b(0, 0, 1030, 1000, "#1d2650"); let q = 7; const rnd = () => (q = q * 16807 % 2147483647) / 2147483647, at = (u, v) => [u * 2, 1000 - v * 2];
    c.strokeStyle = "#2f3c78"; c.lineWidth = 2; for (let i = 0; i < 90; i++) { const x = rnd() * 620, y = rnd() * 1000, l = 30 + rnd() * 130; c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + l); c.lineTo(x + 26, y + l + 26); c.lineTo(x + 26, y + l + 80); c.stroke(); }
    for (let i = 0; i < 520; i++) { const x = rnd() * 540, y = rnd() * 1000; b(x, y, 5 + rnd() * 5, 4 + rnd() * 3, ["#c9cfdd", "#8b93ac", "#e7dcc0"][i % 3]); }
    for (const [u, v, w] of [[118, 185, 22], [198, 185, 22], [165, 340, 28], [48, 100, 18], [80, 100, 18], [142, 222, 14]]) { const [x, y] = at(u, v); b(x - w - 4, y - w - 4, w * 2 + 8, w * 2 + 8, "#aeb4c4"); b(x - w, y - w, w * 2, w * 2, "#0d0f16"); }
    for (const [u, v] of [[37, 150], [69, 150], [73, 368], [144, 138], [209, 138], [37, 482], [144, 222], [209, 222]]) { const [x, y] = at(u, v); c.fillStyle = "#e0ab35"; c.beginPath(); c.arc(x, y, 19, 0, 7); c.fill(); c.fillStyle = "#6a4a0e"; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); }
  });
  const pcb = decal(1.84, 1.76, new T.MeshStandardMaterial({ map: board, roughness: 0.55, metalness: 0.15 }), 0, low + 0.031, (PC.z0 + PC.z1) / 2); pcb.rotation.x = -Math.PI / 2; g.add(pcb);
  const tin = "#c3c6cc", l = [[0, low + 0.004, -0.27, 1.9, 0.02, 1.78, "#3a393b"], [0, low + 0.022, -0.27, 1.85, 0.016, 1.77, "#141a38"]], put = (u, v, w, d, h, c, lift = 0) => l.push([X(u), low + 0.032 + lift + h / 2, Z(v), w, h, d, c]);
  for (const k of [-1, 1]) l.push([k * 0.945, low + 0.14, -0.27, 0.014, 0.28, 1.76, "#b4b7bd"], [k * 0.925, low + 0.283, -0.27, 0.05, 0.012, 1.76, "#d9dce1"]);   // the two rails that the cover runs on
  l.push([0, PC.y, PC.z0 + 0.012, 1.9, PC.h - 0.03, 0.024, "#39383a"]);
  put(245, 254, 0.115, 0.93, 0.1, "#707896"); put(245, 254, 0.022, 0.86, 0.004, "#1b1e2b", 0.1); put(245, 386, 0.14, 0.035, 0.12, "#8b93b3");   // the slot
  for (const [u, v] of [[38, 360], [39, 446]]) { put(u, v, 0.13, 0.125, 0.1, "#b9bcc3"); put(u, v, 0.09, 0.085, 0.006, "#d6d8dd", 0.1); }
  for (const [u, v] of [[99, 64], [103, 369]]) put(u, v, 0.15, 0.085, 0.07, "#6f625c"); for (const u of [145, 196]) put(u, 20, 0.16, 0.14, 0.1, "#6d7fc0");   // two pads and the back of the USB ports
  put(387, 106, 0.89, 0.74, 0.27, "#8b7b72"); for (const [u, w, d] of [[387, 0.9, 0.006]]) put(u, 32, w, d, 0.272, "#a39187");   // the foam that leads the air to the front
  put(392, 338, 0.87, 0.95, 0.25, "#3c3b3f"); put(392, 338, 0.85, 0.93, 0.004, "#4b4a4f", 0.25); put(383, 240, 0.4, 0.09, 0.006, "#5e5d63", 0.254); for (const u of [333, 375, 418]) put(u, 240, 0.035, 0.035, 0.008, "#d5d7db", 0.258);
  g.add(parts(l));
  // The blower: a ring, the dark in it, and 35 bent blades that turn.
  const x = X(378), z = Z(365), top = low + 0.032 + 0.254, turn = q => q.rotateX(-Math.PI / 2), hole = turn(new T.CircleGeometry(0.29, 48)), rim = turn(new T.RingGeometry(0.288, 0.335, 56)), blade = i => { const o = new T.Shape(), a = i * Math.PI * 2 / 35, at = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; o.moveTo(...at(0.13, 0)); o.quadraticCurveTo(...at(0.2, 0.05), ...at(0.28, 0.32)); o.lineTo(...at(0.28, 0.37)); o.quadraticCurveTo(...at(0.2, 0.11), ...at(0.13, 0.07)); return turn(new T.ShapeGeometry(o, 4)); };
  g.add(mesh(fuse([hole, rim.translate(0, 0.004, 0)], ["#08080a", "#6b6a70"]), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.2 }), x, top + 0.003, z));
  const fan = mesh(fuse([...Array.from({ length: 35 }, (_, i) => blade(i)), new T.CylinderGeometry(0.135, 0.135, 0.02, 40)], [...Array(35).fill("#a9a7ab"), "#77777d"]), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.25 }), x, top + 0.006, z); fan.castShadow = false; g.add(fan);
  return { g, fan };
}
// The cover: the top and both sides in one piece. It goes up with all that stands on it.
function cover() {
  const r = 0.055, t = 0.02, x = PC.w / 2 - 0.01, y = PC.h / 2 - 0.01, low = -y + 0.03, o = new T.Shape(); o.moveTo(-x, low); o.lineTo(-x, y - r); o.absarc(r - x, y - r, r, Math.PI, Math.PI / 2, true); o.lineTo(x - r, y); o.absarc(x - r, y - r, r, Math.PI / 2, 0, true); o.lineTo(x, low); o.lineTo(x - t, low); o.lineTo(x - t, y - r); o.absarc(x - r, y - r, r - t, 0, Math.PI / 2, false); o.lineTo(r - x, y - t); o.absarc(r - x, y - r, r - t, Math.PI / 2, Math.PI, false); o.lineTo(t - x, low);
  const g = new T.ExtrudeGeometry(o, { depth: 1.78, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 3, curveSegments: 6 }); return mesh(g.translate(0, PC.y, PC.z0 + 0.01), plain("#4c4b4e", 0.5, 0.08));
}

/* ── The opening: N2, and nine VMs in it ─────────────────── */

const frontBox = $("#top .box"), button = $("#lid");
const rack = (() => {
  const s = world(true), g = new T.Group(); s.add(g); light(s); shade(s, 4, 0, 0).visible = false; s.sun.position.set(-4, 7, 6);
  // The same cables as on his desk, but they lie closer to the box here. The fiber runs off into the dark.
  const near = ([x, y, z]) => [x > 1.4 ? x - 0.38 : x > 1.2 ? 1.16 : x, y, z], n2 = wired({ blue: BLUE.map(q => ({ ...q, at: q.at.map(near) })), fiber: FIBER.map((q, n) => ({ ...q, at: [...q.at.slice(0, 7), [0.22 + n * 0.036, 0.016, FRONT + 2.4]] })), power: false }); g.add(n2.rig);
  const named = name => { const l = []; n2.rig.traverse(o => { if (o.name === name) l.push(o); }); return l; }, dark = m => { const was = m.onBeforeCompile; m.onBeforeCompile = q => { was.call(m, q); q.vertexShader = q.vertexShader.replace("#include <common>", "varying float vFar;\n#include <common>").replace("#include <begin_vertex>", "#include <begin_vertex>\nvFar=smoothstep(2.75,1.7,position.z);"); q.fragmentShader = q.fragmentShader.replace("#include <common>", "varying float vFar;\n#include <common>").replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\ngl_FragColor.a*=vFar;"); }; m.customProgramCacheKey = () => "far"; m.transparent = true; };
  n2.wires.slice(4).forEach(w => { dark(w.m); w.t.castShadow = false; });
  // The case comes apart into a tray with all that is on it, and a cover.
  const [shell] = named("shell"), [lid] = named("lid"), [kvm] = named("kvm"), [plug] = named("plug"), { g: guts, fan } = inside(), hood = new T.Group(); shell.visible = false; hood.add(cover()); lid.parent.add(hood, guts); hood.add(lid, kvm, plug);
  // The three cables of the KVM go up with it. Only the part that hangs down gets longer, so both ends stay where they are plugged in.
  const slack = [...named("cord").map(o => [o, 0.62, 0.82]), [n2.wires[2].t, 0.45, 0.77]].map(([o, a, b]) => { o.geometry = o.geometry.clone(); const p = o.geometry.attributes.position; o.frustumCulled = false; return { p, was: p.array.slice(), a, b }; });
  let UP = 0, pitch = 0; const all = 9, vm = fleet(all), names = [0, 2, 4, 6, 8]; g.add(vm.g); let hung = -1;
  const color = i => i === 6 ? CREAM : names.includes(i) ? OWN : GREY, home = i => 1.05 + (all - 1 - i) * pitch;   // from the top down. The one in cream is the host that this page is on
  // `o` goes from 0 to 1: the cover goes up, and then they come out one after the other, the top one first.
  const pose = o => {
    const up = UP * smooth(0, 0.55, o); hood.position.y = up;
    if (up !== hung) { hung = up; for (const { p, was, a, b } of slack) { for (let i = 1; i < was.length; i += 3) p.array[i] = was[i] + up * smooth(a, b, was[i]); p.needsUpdate = true; } }
    vm.g.visible = o > 0.05; for (let i = 0; i < all; i++) { const t = clamp((o - 0.12 - i * 0.05) / 0.44), e = smooth(0, 1, t); vm.set(i, 0, mix(0.76, home(i), e), mix(-0.3, -0.12, e), Math.max(0.0001, smooth(0, 0.55, t)) * (names.includes(i) ? 1 : 0.94), color(i)); }
  };
  const cam = camera(27, 1, 40), from = v3(0, 0, 0), at = v3(0, 0, 0), turn = turner(), tip = v3(0, 0, 0), tip2 = v3(0, 0, 0), slab = corners(-VM.w / 2, -VM.h / 2, -VM.d / 2 - 0.12, VM.w / 2, VM.h / 2, VM.d / 2 - 0.12), edge = corners(0.9, 0.4, -1.17, 1.07, 0.86, 0.7), body = corners(-1.07, 0.02, -0.98, 1.07, 0.36, 0.76), loop = corners(-1.07, 0.02, -0.98, 1.62, 0.1, 1.5).concat(v3(0.34, 0, 2.6)), head = corners(-0.44, 1.3, -0.6, 0.44, 1.34, 0.3), shut = [...body, ...loop, ...head, ...head], wide2 = corners(-0.98, 0.8, -1.17, 0.98, 0.86, 0.63), pts = shut.map(p => p.clone());
  const goal = [...body, ...loop, ...head, ...wide2].map(p => p.clone()), high = [...head, ...wide2].map(p => p.y);
  let o = 0, then = 0, over = false, held = false, left = 0, area; const LONG = 950;
  const want = () => (held || over ? 1 : 0), show = () => { button.ariaPressed = held; button.textContent = held ? "Put them back" : "Let the VMs out"; dispatchEvent(new Event("ksw:lid")); poke(); }, hits = e => { const q = frontBox.getBoundingClientRect(), x = e.clientX - q.left, y = e.clientY - q.top; return area && x > area[0] && x < area[1] && y > area[2] && y < area[3]; };
  // Point at it and it opens. A click or a tap keeps it open, and the next one puts all of it back.
  const point = yes => { frontBox.classList.toggle("over", yes); clearTimeout(left); if (yes) { if (!over) { over = true; show(); } } else if (over) left = setTimeout(() => { over = false; show(); }, 260); };
  if (!still) { frontBox.addEventListener("pointermove", e => { if (e.pointerType === "mouse") point(!!hits(e) && !e.target.closest("button")); }, { passive: true }); frontBox.addEventListener("pointerleave", () => point(false)); }
  frontBox.addEventListener("click", e => { if (e.target.closest("button")) { held = !held; if (!held) { clearTimeout(left); over = false; } } else if (hits(e)) held = !held; else return; show(); });
  button.hidden = false;
  // What the test reads.
  ksw.n2 = () => ({ open: o, held, hood: hood.position.y, area, cords: slack.map(({ p, was }) => { let top = -9, low = 9; for (let i = 1; i < was.length; i += 3) { top = Math.max(top, p.array[i] - was[i]); low = Math.min(low, p.array[i] - was[i]); } return [low, top]; }), vms: Array.from({ length: all }, (_, i) => { vm.m.getMatrixAt(i, m4); return [m4.elements[13], m4.elements[0]]; }) });
  return { s, cam, draw(now, r, R) {
    const dt = Math.min(60, now - then); then = now; const to = want(); if (o !== to) { o = still ? to : to > o ? Math.min(1, o + dt / LONG) : Math.max(0, o - dt / LONG * 1.5); poke(); }
    // Where there is room, the VMs stand further apart.
    const big = W >= 900, far = big && R.h > 560 ? 0.235 : 0.186; if (far !== pitch) { pitch = far; UP = 0.81 + (all - 1) * pitch; hung = -1; high.forEach((y, i) => { goal[goal.length - high.length + i].y = y + UP; }); }
    pose(o); n2.step(now, tide.t * 0.8, tide.k); fan.rotation.y = -tide.t * 9;
    const k = smooth(0, 0.8, o); pts.forEach((p, i) => p.lerpVectors(shut[i], goal[i], k)); at.set(0.15, mix(0.6, 1.6, k), 0.2); around(from, at, -0.4 + turn(now, r), mix(0.3, 0.24, k), 11);
    // On a wide screen the slant takes the upper left corner of the box, and on a phone its upper edge. The names of the VMs need room on the right.
    const top = big ? 0.09 : 0.14, low = big ? 0.12 : 66 / R.h, side = big ? 0.09 : 0.07, short = !big || R.w < 430 || R.h < 470, need = Math.max(...names.map((_, n) => room("v-" + n, short).w)), right = big ? mix(0.05, Math.max(0.05, (need + (short ? 12 : 4)) / R.w - 0.03), k) : side; frontBox.classList.toggle("tight", short); fit(cam, from, at, pts, { x: R.x + R.w * side, y: R.y + R.h * top, w: R.w * (1 - side - right), h: R.h * (1 - top - low) }, 0);
    const [l, rr, t, b] = spread(pts, cam, tip); area = [l - R.x - 10, rr - R.x + 10, t - R.y - 10, b - R.y + 10];
    // The names stand in a column to the right of the case, clear of it, of its cover and of the cable at its side. A line goes from each one to its VM.
    const col = spread(edge, cam, tip)[1] + (big ? 22 : 12); names.forEach((i, n) => { const [, right, up, low] = spread(slab.map(p => tip2.copy(p).setY(p.y + home(i)).clone()), cam, tip); label("v-" + n, col, (up + low) / 2, R, o > 0.93, col - right - 9); });
  } };
})();

/* ── The way to GitLab ───────────────────────────────────── */

// Where things stand, as [x, z]. On a phone the way goes up the picture, and on a wide screen to the right.
const S = 1.45, GW = VM.w * S / 2, SPOTS = {
  wide: { laptop: [-3.35, 0.45], edge: [-0.85, 0.35], house: [-0.85, -2.2], gateway: [1.25, 0.35], authentik: [3.6, -2.15], gitlab: [3.6, -0.6], docker: [3.6, 0.95], games: [3.6, 2.5] },
  tall: { laptop: [-1.45, 3.2], edge: [-1.45, -0.6], house: [-1.45, -3.3], gateway: [1.35, 3.7], games: [1.35, 1.85], docker: [1.35, -0.35], gitlab: [1.35, -2.2], authentik: [1.35, -4.3] },
};
const SIZE = { laptop: [0.95, 0.09, 1.28], edge: [0.8, 0.13, 0.57], house: [0.38, 2.06, 0.44], ...Object.fromEntries(["gateway", "authentik", "gitlab", "docker", "games"].map(n => [n, [GW, VM.h * S, VM.d * S / 2]])) };   // half as wide, as high and half as deep as a thing is, for its name
const LOW = 0.075, TABLE = 1.28, EDGE = [0.75, 0.55];   // how high the cables lie, how wide the table is, and half of the router
/** The corners that each cable goes round, from its start to its end. Both ends are on a machine, and no two of them cross. */
const cables = tall => {
  const p = SPOTS[tall ? "tall" : "wide"], [gx, gz] = p.gateway, [ex, ez] = p.edge, [lx, lz] = p.laptop, out = {};
  out.net = tall ? [[lx + 0.42, lz - 1.2], [lx + 0.42, ez + EDGE[1]]] : [[lx + TABLE - 0.01, ez], [ex - EDGE[0], ez]];
  out.wan = tall ? [[ex + EDGE[0], ez], [0, ez], [0, gz], [gx - GW, gz]] : [[ex + EDGE[0], ez], [gx - GW, gz]];
  out.house = [[p.house[0], ez - EDGE[1]], [p.house[0], p.house[1] + 0.42]];
  (tall ? ["games", "docker", "gitlab", "authentik"] : ["authentik", "gitlab", "docker", "games"]).forEach((n, i) => { const [x, z] = p[n], from = gz + (i - 1.5) * 0.17, way = tall ? gx + GW + 0.24 + i * 0.15 : gx + GW + [0.32, 0.55, 0.55, 0.32][i], end = tall ? x + GW : x - GW; out[n] = [[gx + GW, from], [way, from], [way, z], [end, z]]; });
  return out;
};
// What the request runs through on each hop. "-" is the way back.
const LEGS = [[], ["net"], ["wan"], ["authentik"], ["-authentik", "gitlab"], ["-gitlab", "-wan", "-net"]], ON = { laptop: 0, edge: 1, gateway: 2, authentik: 3, gitlab: 4 }, HOPS = ["dns", "edge", "caddy", "authentik", "oidc", "gitlab"], CLICK = { laptop: "dns", edge: "edge", gateway: "caddy", authentik: "authentik", gitlab: "gitlab" };
const lead = long => { const m = new T.MeshStandardMaterial({ color: "#7d746b", roughness: 0.45, metalness: 0.05 }), u = m.userData = { lit: { value: 0 }, head: { value: -9 }, span: { value: long } }; m.defines.USE_UV = "";
  m.onBeforeCompile = q => { Object.assign(q.uniforms, u); q.fragmentShader = q.fragmentShader.replace("#include <common>", "#include <common>\nuniform float lit,head,span;").replace("#include <color_fragment>", "#include <color_fragment>\nfloat reach=1.-smoothstep(lit-.004,lit+.004,vUv.x);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.165,.003),reach);").replace("#include <emissivemap_fragment>", "float gap=(vUv.x-head)*span;totalEmissiveRadiance+=vec3(.22,.065,.0)*reach+vec3(1.6,1.2,.7)*exp(-gap*gap*22.);"); }; return m; };
// A straight cable that goes round its corners in a small bend.
const route = (pts, y) => { const path = new T.CurvePath(), p = pts.map(([x, z]) => v3(x, y, z)), R = 0.16; let at = p[0]; p.slice(1, -1).forEach((q, i) => { const a = q.clone().sub(p[i]).setLength(R), b = p[i + 2].clone().sub(q).setLength(R), one = q.clone().sub(a), two = q.clone().add(b); path.add(new T.LineCurve3(at, one)); path.add(new T.QuadraticBezierCurve3(one, q, two)); at = two; }); path.add(new T.LineCurve3(at, p.at(-1))); return path; };
/** Makes a whole thing darker. 1 is as it is. */
const dimmer = g => { const seen = new Map(); g.traverse(o => { if (!o.material) return; const one = m => { if (!seen.has(m)) { const c = m.clone(); seen.set(m, { c, color: c.color.clone(), glow: c.emissiveIntensity }); } return seen.get(m).c; }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); }); return k => seen.forEach(({ c, color, glow }) => { c.color.copy(color).multiplyScalar(k); if (glow !== undefined) c.emissiveIntensity = glow * k; }); };

// A laptop on a small round table, with a coffee and a YubiKey. What stands on the screen is what he would see.
function shop() {
  const g = new T.Group(), top = 0.09, wood = paint(512, 512, (c, b) => { b(0, 0, 512, 512, "#6e4a2e"); for (let i = 0; i < 130; i++) { const y = i * 4 + Math.sin(i * 7) * 2; c.strokeStyle = i % 3 ? "rgba(40,22,10,.28)" : "rgba(180,130,84,.25)"; c.lineWidth = 1 + i % 4 * 0.5; c.beginPath(); c.moveTo(0, y); c.bezierCurveTo(150, y + Math.sin(i) * 9, 340, y - Math.cos(i * 2) * 9, 512, y); c.stroke(); } });
  const table = mesh(new T.CylinderGeometry(TABLE, TABLE, top, 72), [plain("#3f2917", 0.6, 0.05), new T.MeshStandardMaterial({ map: wood, roughness: 0.55 }), plain("#3f2917")], 0, top / 2, 0); g.add(table);
  const lap = new T.Group(), alu = plain("#a9a6a4", 0.4, 0.35); lap.position.set(-0.12, top, 0.1); lap.rotation.y = -0.12; g.add(lap); const base = block(1.5, 1.02, 0.05, 0.06, alu, 0, 0.027, 0, 0.012); base.rotation.x = -Math.PI / 2; lap.add(base);
  const deck = paint(1024, 680, (c, b) => { b(0, 0, 1024, 680, "#a5a2a0"); c.fillStyle = "#141313"; for (let r = 0; r < 6; r++) { const list = r === 5 ? [1.2, 1.2, 1.2, 5.6, 1.2, 1.2, 1.2] : Array(13).fill(1), unit = 900 / list.reduce((a, b) => a + b, 0); let x = 62; for (const w of list) { c.beginPath(); c.roundRect(x + 4, 44 + r * 56 + (r ? 0 : 14), w * unit - 8, r ? 48 : 34, 7); c.fill(); x += w * unit; } } c.fillStyle = "#8f8c8a"; c.beginPath(); c.roundRect(330, 412, 364, 236, 14); c.fill(); });
  const keys = decal(1.44, 0.96, new T.MeshStandardMaterial({ map: deck, roughness: 0.5, metalness: 0.15 }), 0, 0.0545, 0); keys.rotation.x = -Math.PI / 2; lap.add(keys);
  const lid = new T.Group(); lid.position.set(0, 0.05, -0.5); lid.rotation.x = -0.32; lap.add(lid); const back = mesh(new T.CylinderGeometry(0.024, 0.024, 1.2, 16), plain("#3a393b"), 0, 0.045, -0.5); back.rotation.z = Math.PI / 2; lap.add(back); lid.add(block(1.5, 1, 0.032, 0.06, alu, 0, 0.5, -0.02, 0.008), decal(1.45, 0.95, plain("#070707", 0.3), 0, 0.505, -0.002));
  const say = paint(1024, 640, () => {}), c = say.image.getContext("2d"), b = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); }; lid.add(decal(1.38, 0.8625, new T.MeshBasicMaterial({ map: say, toneMapped: false }), 0, 0.51, 0)); say.anisotropy = 16;
  const TEXT = [["Looking", "it up"], ["Knock,", "knock"], ["Who's", "there?"], ["Touch", "your key"], ["Checking", "the token"], ["I'm in."]]; let shown = -1;
  const screen = i => { if (i === shown) return; shown = i; const end = i === 5, ink = end ? "#070606" : WARM; b(0, 0, 1024, 640, end ? ORANGE : "#1b1613"); b(0, 0, 1024, 84, end ? "#070606" : "#3a322b"); for (const x of [44, 84, 124]) { c.fillStyle = ORANGE; c.beginPath(); c.arc(x, 42, 12, 0, 7); c.fill(); } c.fillStyle = end ? "#2a2320" : "#1b1613"; c.beginPath(); c.roundRect(180, 18, 780, 48, 24); c.fill(); c.strokeStyle = c.fillStyle = "#c6b9ab"; c.lineWidth = 5; c.beginPath(); c.arc(222, 38, 9, Math.PI, 0); c.stroke(); c.fillRect(210, 38, 24, 17); b(252, 38, 300, 8, "#c6b9ab");
    c.fillStyle = ink; c.textBaseline = "alphabetic"; c.textAlign = "left"; const list = TEXT[i], big = end ? 230 : 158; c.letterSpacing = "-5px"; const type = k => { c.font = `italic 900 ${k}px Display,sans-serif`; }; type(big); const most = Math.max(...list.map(t => c.measureText(t.toUpperCase()).width)); type(Math.min(big, big * 880 / most)); list.forEach((t, n) => c.fillText(t.toUpperCase(), 66, (end ? 440 : 300) + n * 150)); c.letterSpacing = "0px"; if (!end) for (let k = 0; k < 6; k++) b(68 + k * 92, 548, 76, 16, k <= i ? ORANGE : "#4a4038"); say.needsUpdate = true; };
  // The key sits in the port on the right. Its round field lights up when it wants to be touched.
  const key = new T.Group(), gold = new T.MeshStandardMaterial({ color: "#d9a637", metalness: 0.5, roughness: 0.35, emissive: "#ff9a1a", emissiveIntensity: 0 }), ring = flat(ORANGE); key.position.set(0.75, 0.03, 0.24); lap.add(key); const slab = block(0.3, 0.13, 0.03, 0.05, plain("#2f2e31", 0.45, 0.1), 0.19, 0, 0, 0.006); slab.rotation.x = -Math.PI / 2; key.add(box(0.06, 0.016, 0.07, plain("#c9ccd0", 0.35, 0.5), 0.02, 0, 0), slab);
  const disc = mesh(new T.CylinderGeometry(0.04, 0.04, 0.006, 32), gold, 0.16, 0.018, 0), halo = mesh(new T.TorusGeometry(0.085, 0.009, 8, 40), ring, 0.16, 0.024, 0); halo.rotation.x = Math.PI / 2; halo.castShadow = disc.castShadow = false; key.add(disc, halo);
  // A paper cup with its sleeve and lid.
  const cup = new T.Group(), paper = plain("#f3ece0", 0.7, 0), card = plain("#a8763f", 0.85, 0), cap = plain("#2c2a2b", 0.45, 0.05); cup.position.set(0.98, top, -0.28); g.add(cup); cup.add(mesh(new T.CylinderGeometry(0.2, 0.145, 0.54, 40), paper, 0, 0.27, 0), mesh(new T.CylinderGeometry(0.191, 0.168, 0.22, 40), card, 0, 0.29, 0), mesh(new T.CylinderGeometry(0.212, 0.212, 0.03, 40), cap, 0, 0.55, 0), mesh(new T.CylinderGeometry(0.17, 0.195, 0.05, 40), cap, 0, 0.588, 0)); const sip = mesh(new T.CylinderGeometry(0.014, 0.014, 0.004, 12), plain("#050505"), 0, 0.615, 0.12); cup.add(sip);
  return { g, screen, touch: k => { gold.emissiveIntensity = k * 1.2; halo.visible = k > 0.01; halo.scale.setScalar(mix(0.6, 1, k)); } };
}
// The router, as it is in the rack: the same front, on a table of its own.
function router() { const g = new T.Group(), k = 1.36, h = 0.092, d = EDGE[1] * 2 / k, q = new T.Group(), steel = plain("#dcd8d0", 0.4, 0.15); q.scale.setScalar(k); q.position.set(0, h * k / 2, EDGE[1]); g.add(q); q.add(box(WIDE, h, d, [steel, steel, steel, steel, skin(face("udm", 1, 4), 1.2), steel], 0, 0, -d / 2), trim("udm", 1, 4)); return g; }
// HamLab, small: posts, a few panels, four servers, the blue storage box and the batteries.
function lab() {
  const l = [[0, 0.04, 0, 0.74, 0.08, 0.84, "#5d5b5f"], [0, 2.02, 0, 0.74, 0.07, 0.84, "#77757a"], [0, 1, -0.4, 0.7, 1.92, 0.03, "#2f2e31"]], F = 0.36, unit = (y, h, c, more) => { l.push([0, y, -0.02, 0.58, h - 0.014, 0.74, c]); more?.(y, h); }, row = (n, c, w, h) => (y, t) => { for (let i = 0; i < n; i++) l.push([-0.24 + i * 0.48 / (n - 1), y, F, w, h || t * 0.5, 0.012, c]); };
  for (const x of [-1, 1]) l.push([x * 0.345, 1.02, 0.37, 0.05, 1.9, 0.07, "#8a888d"], [x * 0.355, 1.02, -0.05, 0.03, 1.9, 0.72, "#4a484c"]);
  unit(1.92, 0.07, "#434144", row(9, "#8d8a84", 0.03)); unit(1.84, 0.07, "#e2ded6", row(6, "#5a574f", 0.05)); unit(1.76, 0.07, "#434144", row(12, "#1c56c0", 0.022)); unit(1.68, 0.07, "#e2ded6", row(12, "#4b4842", 0.024)); unit(1.6, 0.07, "#434144", row(12, "#c9a873", 0.022)); unit(1.52, 0.07, "#c9c5bd", row(14, "#4b4842", 0.02));
  for (let i = 0; i < 4; i++) unit(1.28 - i * 0.14, 0.13, i === 3 ? "#4b4a4c" : "#a5a29d", row(8, i === 3 ? "#2a292b" : "#3b393a", 0.045, 0.075)); unit(0.63, 0.26, "#2f62b5", y => { for (const x of [-0.17, 0, 0.17]) l.push([x, y + 0.02, F, 0.13, 0.13, 0.012, "#16161a"]); }); for (const y of [0.3, 0.17]) unit(y, 0.12, "#565459", row(10, "#29282a", 0.02));
  const g = new T.Group(); g.add(parts(l)); return g;
}

const mapBox = $("#trace .box"), trace = (() => {
  const s = world(true); light(s, 0.62); shade(s, 6, 0, 0).visible = false; s.sun.position.set(-3, 9, 5);
  const desk = shop(), edge = router(), house = lab(), vm = fleet(5), five = ["gateway", "authentik", "gitlab", "docker", "games"], dimEdge = dimmer(edge), dimHouse = dimmer(house); s.add(desk.g, edge, house, vm.g); dimHouse(0.95);
  // Both plans are made at once, as a phone can be turned. Each cable is a tube with a plug at both ends.
  const nets = {}, plugs = plain("#c98b46", 0.35, 0.6); for (const shape of ["wide", "tall"]) { const g = new T.Group(), all = {}, ends = []; for (const [n, pts] of Object.entries(cables(shape === "tall"))) { const path = route(pts, LOW), long = path.getLength(), m = lead(long), t = mesh(new T.TubeGeometry(path, Math.max(24, Math.round(long * 14)), 0.03, 10), m); t.castShadow = false; g.add(t); all[n] = m.userData; for (const [a, b] of [[0, 1], [pts.length - 1, pts.length - 2]]) { const d = [Math.sign(pts[b][0] - pts[a][0]), Math.sign(pts[b][1] - pts[a][1])]; ends.push([pts[a][0] + d[0] * 0.05, LOW, pts[a][1] + d[1] * 0.05, d[0] ? 0.14 : 0.09, 0.08, d[1] ? 0.14 : 0.09, "#ffffff"]); } } g.add(parts(ends, plugs)); s.add(g); nets[shape] = { g, all }; }
  const lit = { laptop: 1, edge: 0, gateway: 0, authentik: 0, gitlab: 0 }, OFF = new T.Color("#5d5754"), own = new T.Color("#cf7105"), hue = new T.Color(); let hop = ksw.hop, from = hop, since = -1e9, then = 0, over, shape;
  // How far the request is in this hop: 0 at the start, and one more after each cable.
  const way = now => still ? LEGS[hop].length : from === hop - 1 ? clamp((now - since) / 280, 0, LEGS[hop].length) : LEGS[hop].length;
  addEventListener("ksw:hop", e => { from = hop; hop = e.detail; since = performance.now(); mapBox.dataset.hop = hop; poke(); });
  // Boxes that nobody sees, to find out what the mouse is on.
  const ray = new T.Raycaster(), spot = new T.Vector2(), solid = {}; for (const [n, w, h, d] of [["laptop", 2.4, 0.9, 2.2], ["edge", 1.6, 0.2, 1.2], ...five.slice(0, 3).map(n => [n, GW * 2 + 0.1, 0.3, 1])]) { solid[n] = new T.Mesh(new T.BoxGeometry(w, h, d).translate(0, h / 2, 0)); solid[n].name = n; }
  const cam = camera(24, 1, 60), under = e => { const q = mapBox.getBoundingClientRect(); if (e.clientX < q.left || e.clientX > q.right || e.clientY < q.top || e.clientY > q.bottom) return; spot.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(spot, cam); return ray.intersectObjects(Object.values(solid), false)[0]?.object.name; };
  const aim = n => { if (n === over) return; over = n; mapBox.classList.toggle("over", !!n); poke(); }; mapBox.addEventListener("pointermove", e => { if (e.pointerType === "mouse") aim(under(e)); }, { passive: true }); mapBox.addEventListener("pointerleave", () => aim()); mapBox.addEventListener("click", e => { const n = under(e); if (n) ksw.pick(CLICK[n]); });
  const look = v3(0, 0, 0), eye = v3(0, 0, 0), tip = v3(0, 0, 0), turn = turner(), frame = { wide: [...corners(-4.6, 0, -0.8, -2.1, 0.1, 1.72), ...corners(-4.1, 1, -0.5, -2.7, 1.1, -0.4), ...corners(-1.22, 2, -2.6, -0.48, 2.06, -1.8), ...corners(2.9, 0, -2.6, 4.32, 0.2, 2.95)], tall: [...corners(-2.7, 0, 1.95, -0.2, 0.1, 4.5), ...corners(-1.8, 2, -3.7, -1.1, 2.06, -2.9), ...corners(0.6, 0, -4.75, 2.75, 0.2, 4.15)] };
  const place = big => { const p = SPOTS[shape = big]; for (const n in nets) nets[n].g.visible = n === big; for (const [o, n] of [[desk.g, "laptop"], [edge, "edge"], [house, "house"]]) o.position.set(p[n][0], 0, p[n][1]); for (const n in solid) { solid[n].position.set(p[n][0], 0, p[n][1]); solid[n].updateMatrixWorld(); } };
  // What the test reads.
  ksw.trace = () => ({ hop, lit: { ...lit }, cables: Object.fromEntries(Object.entries(nets[shape].all).map(([n, u]) => [n, u.lit.value])), at: n => { const [x, z] = SPOTS[shape][n]; tip.set(x, 0.12, z).project(cam); return [(tip.x + 1) / 2 * W, (1 - tip.y) / 2 * H]; } });
  return { s, cam, draw(now, r, R) {
    const wide = R.w > 480 && R.w > R.h * 1.25, big = wide ? "wide" : "tall", dt = Math.min(60, now - then); then = now; if (big !== shape) place(big); mapBox.classList.toggle("tall", !wide); mapBox.classList.toggle("tight", R.w < 330);
    const p = way(now), legs = LEGS[hop], { all } = nets[shape]; if (p < legs.length) poke();
    for (const n in all) { all[n].lit.value = LEGS.slice(0, hop).some(l => l.includes(n)) ? 1 : 0; all[n].head.value = -9; }
    legs.forEach((l, i) => { const back = l[0] === "-", u = all[back ? l.slice(1) : l], q = clamp(p - i); if (!back) u.lit.value = Math.max(u.lit.value, q); if (q > 0 && q < 1) u.head.value = back ? 1 - q : q; });
    const there = p >= legs.length; for (const n in lit) { const goal = ON[n] < hop || (ON[n] === hop && there) ? 1 : n === over ? 0.35 : 0, to = still ? goal : goal > lit[n] ? Math.min(goal, lit[n] + dt / 180) : Math.max(goal, lit[n] - dt / 180); if (to !== lit[n]) poke(); lit[n] = to; }
    five.forEach((n, i) => { const [x, z] = SPOTS[shape][n]; vm.set(i, x, VM.h * S / 2, z, S, n === "docker" ? "#d9cbb6" : n === "games" ? OFF : hue.copy(OFF).lerp(own, lit[n])); }); dimEdge(mix(0.42, 1, lit.edge)); desk.screen(hop === 5 && !there ? 4 : hop); desk.touch(hop === 3 ? smooth(0, 1, lit.authentik) : 0);
    const broad = Math.max(...five.slice(1).map(n => room("t-" + n, wide).w)); look.set(0, 0, 0); around(eye, look, (wide ? -0.14 : 0) + turn(now, r) * 0.7, wide ? 0.74 : 0.8, 20); fit(cam, eye, look, frame[shape], wide ? { x: R.x + 14, y: R.y + R.h * 0.02, w: R.w - 14 - broad - 26, h: R.h * 0.96 - room("t-laptop", wide).h } : { x: R.x + 10, y: R.y + 6, w: R.w - 20, h: R.h - 12 - room("t-laptop", wide).h }, 0);
    // The names stand clear of all things. Beside the VMs they make a column on a wide screen, the one of the house is beside it, and the others are under their thing.
    const at = Object.fromEntries(Object.entries(SIZE).map(([n, [w, h, d]]) => { const [x, z] = SPOTS[shape][n]; return [n, spread(corners(x - w, 0, z - d, x + w, h, z + d), cam, tip)]; })), gap = wide ? 14 : 8;
    for (const n in SIZE) { const [l, right, t, b] = at[n]; const q = room("t-" + n, wide), y = (t + b) / 2 - q.h / 2, vmRow = five.indexOf(n) > 0;
      // A VM in front of this one can stand further to the right, and then the name goes past that one too.
      if (vmRow && wide) label("t-" + n, Math.max(...five.slice(1).filter(m => at[m][2] < y + q.h + 4 && at[m][3] > y - 4).map(m => at[m][1])) + gap, y, R, true); else if (n === "house") label("t-" + n, right + gap, y, R, true); else label("t-" + n, n === "laptop" ? (l + right - q.w) / 2 : Math.min(W - q.w - 8, l + (vmRow ? R.w < 330 ? -21 : -14 : 2)), b + 3, R, true); }
  } };
})();

for (const e of $$(".tip")) e.hidden = false;
run([{ id: "#top", scene: () => rack, tag: "v-" }, { id: "#trace", scene: () => trace, tag: "t-" }], { frame: now => tide.step(now) });
