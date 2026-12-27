// The real hardware, drawn once and used on many pages: rack faces and insides, N2, Clover and the card.
import { T, ORANGE, MILK, still, $, clamp, smooth, mix, v3, W, H, wide, mouse, room, world, shade, gloss, mesh, box, paint, camera, frameBox, poke, once, plain, pane, block, decal } from "./stage.js";
import { CAGES, DUCT, JACKS, LEADS } from "./ports.js";
import { PORT, CAGE, SWY, FRONT, KVM, SHELL, THIN } from "./cables.js";

const U = 0.1, TOP = 2.4, WIDE = 1.09, DEEP = 1.7;
// Faces and insides, drawn from the real rack. Two layers per face: what it looks like, and what lights up.
function paint2(w, h, k, fn) {
  const mk = q => { const c = document.createElement("canvas"); c.width = w * q; c.height = h * q; const g = c.getContext("2d"); g.scale(q, q); return [c, g]; }, [c, g] = mk(k), [c2, g2] = mk(1);
  g2.fillStyle = "#000"; g2.fillRect(0, 0, w, h); const b = (x, y, a, d, f) => { g.fillStyle = f; g.fillRect(x, y, a, d); }, led = (x, y, a, d, f) => { b(x, y, a, d, f); g2.fillStyle = f; g2.fillRect(x, y, a, d); }; fn(g, b, led, g2);
  return [c, c2].map(q => { const t = new T.CanvasTexture(q); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 16; return t; });
}
const GREEN2 = "#4dff88", ICE = "#8fc7ff", RED2 = "#ff4326";
const skin = ([map, glow], k = 1.5) => new T.MeshStandardMaterial({ polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1, map, emissiveMap: glow, emissive: "#ffffff", emissiveIntensity: k, metalness: 0.12, roughness: 0.52 });
const DRIVES = { 1: [12, 13, 14, 15], 2: [1, 2], 3: [1, 2], 4: [1, 2] };   // which of the 24 bays have a drive
const SOCKETS = [212, 338, 464, 591, 718, 846];   // six on each power strip, as in his first drawing
// The dark inside of a jack with its eight contacts. The frame around it is a real one, see jacks().
const contacts = (b, l) => { for (const [x, y, up] of l) { b(x - 14, y - 11, 28, 22, "#070707"); for (let p = 0; p < 8; p++) b(x - 9.2 + p * 2.5, up ? y + 1 : y - 8, 1.3, 7, "#b08d45"); } };
// Two rows of bristles that meet in the middle. What goes to the back of the rack goes through them.
const brush = (b, x, y, w, h) => { b(x, y, w, h, "#050505"); for (let i = 0; i < w * 1.3; i++) { const k = i * 7 % 5; b(x + i / 1.3, i % 2 ? y + h / 2 - k / 2 : y, 1, h / 2 + k / 2 - 1, i * 3 % 5 ? "#262628" : "#59595d"); } };
function face(kind, h, id = 0) {
  return paint2(1024, 94 * h, (innerWidth > 900 ? 2 : 1) * (CAGES[id] && !host(kind) ? 1.5 : 1), (g, b, led) => {
    const t = 94 * h, speck = (x, y, w, d, n, c) => { for (let i = 0; i < n; i++) { const a = Math.sin(i * 91.7) * 43758.5, q = Math.sin(i * 37.3) * 24634.6; b(x + (a - Math.floor(a)) * w, y + (q - Math.floor(q)) * d, 1.2, 1.2, c); } };
    const steel = () => { const q = g.createLinearGradient(0, 0, 0, t); for (const [k, c] of [[0, "#ffffff"], [0.05, "#efede8"], [0.5, "#dedbd5"], [0.93, "#c3c0ba"], [1, "#8a8782"]]) q.addColorStop(k, c); g.fillStyle = q; g.fillRect(0, 0, 1024, t); for (let i = 0; i < 180; i++) b((i * 379) % 1024 - 200, (i * 0.618 % 1) * t, 300 + i * 53 % 400, 0.5, i % 2 ? "rgba(255,255,255,.16)" : "rgba(90,86,80,.09)"); }, iron = c => { b(0, 0, 1024, t, c); b(0, 0, 1024, 2, "#4a4a4a"); b(0, t - 2, 1024, 2, "#000"); };
    const pit = (x, y, w, h, c = "#cbc8c1") => { b(x - 1, y - 1, w + 2, h + 2, "#9b9790"); b(x, y, w, h, c); b(x, y + h, w, 1.5, "#ffffff"); };   // a pressed-in field
    const lcd = y => { b(0, y - 2, 54, 54, "#8d8a84"); b(1, y - 1, 52, 52, "#111113"); led(4, y + 2, 46, 46, "#17246b"); for (let i = 0; i < 70; i++) { const a = Math.sin(i * 12.9) * 4375.5, q = Math.sin(i * 78.2) * 2463.6; led(5 + (a - Math.floor(a)) * 42, y + 3 + (q - Math.floor(q)) * 42, 2, 2, i % 3 ? "#4d74ff" : "#c8d8ff"); } };
    if (kind === "udm") { steel(); lcd(21); for (const x of [76, 332]) { pit(x, 12, 250, 70, "#e4e1db"); b(x + 3, 15, 244, 1, "#ffffff"); b(x + 212, 38, 26, 18, "#c9c5be"); b(x + 212, 38, 26, 2, "#8d8a84"); b(x + 8, 74, 200, 2, "#b4b0a9"); led(x + 240, 70, 4, 4, "#e9f1ff"); } pit(714, 7, 146, 52); pit(899, 27, 38, 28); }
    if (kind === "switch") { steel(); lcd(22); for (let q = 0; q < 3; q++) pit(73 + q * 275, 16, 268, 56); pit(905, 17, 78, 54); }
    // Its port lights are for something else, so there are none on the paint. The uplink module has four cages, two thumb screws and the lights of the switch over it.
    if (kind === "core") { steel(); for (const y of [4, 76]) for (let i = 0; i < 143; i++) for (let r = 0; r < 3; r++) { g.fillStyle = "#4b4842"; g.beginPath(); g.arc(5 + i * 5.9 + (r % 2) * 2.95, y + 2 + r * 5, 1.9, 0, 7); g.fill(); } for (let q = 0; q < 4; q++) pit(12 + q * 210, 18, 208, 56, "#8d8981"); pit(856, 36, 162, 42, "#dcd8cf"); for (let i = 0; i < 4; i++) { led(868 + i * 14, 16, 6, 5, GREEN2); led(868 + i * 14, 25, 6, 5, i ? "#59655c" : GREEN2); } g.fillStyle = "#6d6a64"; g.beginPath(); g.arc(1002, 23, 6, 0, 7); g.fill(); g.fillStyle = "#efede8"; g.beginPath(); g.arc(1002, 22.5, 4.5, 0, 7); g.fill(); }
    if (kind === "patch") { iron("#232323"); if (id === 7) for (let q = 0; q < 4; q++) b(16 + q * 258, 18, 222, 9, "#e8e5de"); else for (let c = 0; c < 24; c += 8) b(10 + c * 42.2, 8, 326, 9, "#a9a59d"); for (const [x] of JACKS[id]) { b(x - 4, id === 7 ? 6 : 74, 8, 6, "#d8d5cd"); } }
    if (kind === "cable") { iron("#1f1f1f"); if (id === 5) { brush(b, 26, 10, 972, 68); for (const [[n, end]] of LEADS) if (n === 5) { const x = JACKS[6][+end.slice(4)][0]; g.fillStyle = "#020202"; g.beginPath(); g.ellipse(x, DUCT.y + 1, 9, 17, 0, 0, 7); g.fill(); } } else brush(b, 20, 24, 984, 48); }
    if (kind === "pdu") { iron("#222"); for (const x of SOCKETS) b(x - 31, 16, 62, 62, "#000"); b(958, 14, 50, 66, "#6d6967"); led(962, 18, 42, 58, "#a81f14"); led(976, 34, 14, 26, RED2); }
    if (kind === "modem") { iron("#2f2f2f"); speck(0, 0, 1024, t, 5200, "#4a4a4a"); speck(0, 0, 1024, t, 2600, "#161616"); g.fillStyle = "#5b5b5b"; for (const f of [0, 1]) { g.beginPath(); const y0 = f ? 168 : 22, y1 = f ? 142 : 48; g.moveTo(252, f ? y0 - 6 : y0 + 12); g.quadraticCurveTo(620, f ? 156 : 40, 764, f ? y0 + 6 : y0 - 8); g.lineTo(764, y1); g.lineTo(252, y1); g.fill(); } b(262, 48, 490, 94, "#060606"); led(306, 112, 3, 22, "#cfd6de"); led(336, 112, 3, 22, "#cfd6de"); g.lineWidth = 5; g.strokeStyle = "#a9a9a9"; g.beginPath(); g.arc(680, 92, 17, 0, 7); g.stroke(); b(884, 70, 40, 34, "#dfe3e6"); }
    if (kind === "blank") { iron("#262626"); }
    if (kind === "ups") { iron("#262523"); b(6, 4, 1012, t - 8, "#363431"); b(466, 6, 3, t - 12, "#0b0b0b"); for (let c = 0; c < 12; c++) { if (c === 8) continue; const x = 34 + c * 52 + (c > 8 ? -20 : 0); for (let r = 0; r < 7; r++) { const y = 22 + r * 22 + (c % 2) * 11; if (y < t - 18) { b(x, y, 40, 7, "#050505"); b(x, y + 7, 40, 1, "#3b3834"); } } } b(700, 8, 4, t - 16, "#0b0b0b"); b(738, 18, 180, 160, "#0a0a0a"); const q = g.createLinearGradient(742, 22, 914, 174); q.addColorStop(0, "#5a5346"); q.addColorStop(0.5, "#3b372f"); q.addColorStop(1, "#6a6252"); g.fillStyle = q; g.fillRect(742, 22, 172, 152); b(742, 22, 172, 3, "#8c8270"); b(820, 160, 80, 5, "#a89b82"); b(928, 8, 3, t - 16, "#0b0b0b"); led(956, 42, 18, 18, ICE); b(962, 48, 6, 6, "#1b1a19"); for (const y of [84, 112, 140]) { b(960, y, 9, 6, "#cfccc4"); b(954, y + 10, 21, 3, "#8b8880"); } for (const [x, y] of [[16, 16], [16, t - 26], [1000, 16], [1000, t - 26]]) b(x, y, 9, 9, "#050505"); }
    if (host(kind)) {
      const on = kind === "dell"; b(0, 0, 1024, t, "#080808"); b(0, 0, 1024, 3, "#8f8c86");
      for (let i = 0; i < 24; i++) {
        const x = 67 + i * 36.9; b(x, 5, 35, t - 9, "#000");
        if (DRIVES[id].includes(i)) { b(x + 1.5, 7, 32, t - 13, "#3f4245"); b(x + 1.5, 7, 6, t - 13, "#c6c9cd"); b(x + 27.5, 7, 6, t - 13, "#c6c9cd"); for (let q = 0; q < 10; q++) for (const c of [10, 19]) b(x + c, 50 + q * 11, 7, 7, "#0a0a0a"); b(x + 8, 24, 19, 19, "#17181a"); g.fillStyle = "#e2571b"; g.beginPath(); g.arc(x + 17.5, 33, 6.5, 0, 7); g.fill(); if (on) { led(x + 9, 12, 7, 6, GREEN2); led(x + 20, 12, 7, 6, GREEN2); } b(x + 8, 166, 19, 8, "#9a9da1"); }
        else { b(x + 1.5, 7, 32, t - 13, "#262829"); b(x + 3, 9, 2.5, t - 17, "#4a4c4f"); b(x + 29, 9, 3, t - 17, "#0b0b0c"); for (let q = 0; q < 15; q++) b(x + 15.5, 14 + q * 9, 4, 4.5, "#050505"); b(x + 9, 144, 17, 30, "#0c0c0d"); b(x + 9, 144, 2, 30, "#5b5d60"); b(x + 24, 144, 2, 30, "#5b5d60"); b(x + 12, 172, 3, 3, "#c9cbcd"); b(x + 20, 172, 3, 3, "#c9cbcd"); }
      }
    }
    if (kind === "hl15") { b(0, 0, 1024, t, "#070707"); for (const x of [183, 512, 842]) { for (let i = 0; i < 9; i++) { const a = i * 0.698; g.beginPath(); g.lineWidth = 34; g.strokeStyle = i % 2 ? "#141414" : "#191919"; g.moveTo(x + Math.cos(a) * 30, t / 2 - 13 + Math.sin(a) * 30); g.quadraticCurveTo(x + Math.cos(a + 0.25) * 80, t / 2 - 13 + Math.sin(a + 0.25) * 80, x + Math.cos(a + 0.65) * 128, t / 2 - 13 + Math.sin(a + 0.65) * 128); g.stroke(); } g.fillStyle = "#202020"; g.beginPath(); g.arc(x, t / 2 - 13, 38, 0, 7); g.fill(); } }
    if (!host(kind)) contacts(b, JACKS[id] || []);
    // Black gear on a black page disappears. Lift the darks to graphite, and leave the lights and the white gear alone.
    const lift = { patch: "#302f30", cable: "#302f30", pdu: "#302f30", modem: "#2b2a2b", blank: "#353435", ups: "#2c2b2b", dell: "#1d1c1b", parked: "#1d1c1b", unsure: "#1d1c1b", hl15: "#141414" }[kind];
    if (lift) { g.save(); g.globalCompositeOperation = "screen"; b(0, 0, 1024, t, lift); g.restore(); }
  });
}
// Many small boxes, one draw call. Each is [x, y, z, w, h, d, colour].
const chip = new T.MeshStandardMaterial({ color: "#ffffff", metalness: 0.3, roughness: 0.5 }), cube = new T.BoxGeometry(1, 1, 1);
function parts(list, mat = chip, form = cube) {
  const m = new T.InstancedMesh(form, mat, list.length), d = new T.Group(), c = new T.Color();
  list.forEach(([x, y, z, w, h, dp, col], i) => { d.position.set(x, y, z); d.scale.set(w, h, dp); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.set(col)); });
  m.castShadow = m.receiveShadow = true; return m;
}
// A power outlet: a raised plate with the two slots and the round hole really cut through, so you look into the dark behind it.
let socket; const outlet = () => {
  if (socket) return socket; const s = pane(0.062, 0.062, 0.008), slot = (x, y, h) => { const o = new T.Shape(); o.moveTo(x - 0.0036, y - h); o.lineTo(x + 0.0036, y - h); o.lineTo(x + 0.0036, y + h); o.lineTo(x - 0.0036, y + h); s.holes.push(o); }, pin = new T.Shape();
  slot(-0.013, 0.009, 0.0115); slot(0.013, 0.009, 0.0095); pin.absarc(0, -0.0165, 0.0062, 0, Math.PI * 2); s.holes.push(pin);
  return socket = new T.ExtrudeGeometry(s, { depth: 0.004, bevelThickness: 0.002, bevelSize: 0.0018, bevelSegments: 2, curveSegments: 5 });
};
const portX = px => (px / 1024 - 0.5) * WIDE, glowing = new T.MeshBasicMaterial({ color: "#ffffff", toneMapped: false });
// "dell" runs, "parked" is off, and "unsure" is a host that the feed says nothing about: no light and no screen that would say more than anybody knows.
const host = kind => /dell|parked|unsure/.test(kind), railed = kind => host(kind) || kind === "hl15" || kind === "ups", holes = h => (h > 3 ? [h * U / 2 - 0.024, h % 2 ? 0.026 : 0.024] : [h * U / 2 - 0.024]).flatMap(y => [-y, y]);   // where a unit is screwed to the posts
// How deep each thing is. Panels are plates, not boxes.
const deep = (kind, h) => ({ patch: 0.05, cable: 0.04, blank: 0.02, tiny: 0.85, pdu: 0.22 })[kind] ?? DEEP * (h > 1 ? 0.92 : 0.5);
// Many shapes, one mesh.
function fuse(list, tint) {
  const g = new T.BufferGeometry(), all = list.map(q => q.index ? q.toNonIndexed() : q); for (const k of ["position", "normal"]) g.setAttribute(k, new T.Float32BufferAttribute(all.flatMap(q => [...q.attributes[k].array]), 3));
  if (tint) { const c = new T.Color(); g.setAttribute("color", new T.Float32BufferAttribute(all.flatMap((q, i) => Array(q.attributes.position.count).fill(c.set(tint[i]).toArray()).flat()), 3)); } return g;
}
// One screw: a round head with a cross in it, a washer, and a thread. Its middle is the front of the ear. The two that you see from close by are fine ones, with a real thread:
// a turn to the left brings it out by PITCH, so the thread stands still in the hole while the screw comes out.
const PITCH = 0.017, turned = g => g.rotateX(Math.PI / 2), cross = (a, b) => [[a, a], [a, b], [-a, b], [-a, a], [-b, a], [-b, -a], [-a, -a], [-a, -b], [a, -b], [a, -a], [b, -a], [b, a]];
function screw(fine) {
  const head = new T.Shape(), x = new T.Shape(); head.absarc(0, 0, 0.0115, 0, Math.PI * 2); cross(fine ? 0.0025 : 0.0032, fine ? 0.0092 : 0.0098).forEach(([u, v], i) => x[i ? "lineTo" : "moveTo"](u, v)); head.holes.push(x);
  const thread = fine ? new T.PlaneGeometry(1, 1, 20, 72) : turned(new T.LatheGeometry(Array.from({ length: 9 }, (_, i) => new T.Vector2(i && i < 8 ? i % 2 ? 0.0066 : 0.0048 : 0, -0.056 + i * 0.007)), 5));
  if (fine) { const p = thread.attributes.position; for (let i = 0; i < p.count; i++) { const a = (p.getX(i) + 0.5) * Math.PI * 2, z = (p.getY(i) - 0.5) * 0.058, k = ((z / PITCH - a / Math.PI / 2) % 1 + 1) % 1, r = (0.0052 + 0.0022 * Math.max(0, 1 - Math.abs(k - 0.5) * 3)) * Math.min(1, (z + 0.058) / 0.008 + 0.25); p.setXYZ(i, Math.cos(a) * r, Math.sin(a) * r, z); } thread.computeVertexNormals(); }
  return fuse([new T.ExtrudeGeometry(head, { depth: 0.0025, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: fine ? 5 : 1, curveSegments: fine ? 20 : 6 }).translate(0, 0, 0.005), new T.CircleGeometry(0.0115, fine ? 24 : 10).translate(0, 0, fine ? 0.0045 : 0.0078), turned(new T.CylinderGeometry(0.0165, 0.0165, 0.002, fine ? 40 : 11)).translate(0, 0, 0.001), thread], ["#c4c0ba", "#0a0909", "#8d8a86", "#b5b1aa"]);
}
// The driver bit that undoes them: a cross that fits the slot, a shaft, a hex and the holder. Its tip is at zero, and it comes from the front.
function driver() {
  const tip = new T.Shape(); cross(0.0018, 0.0078).forEach(([u, v], i) => tip[i ? "lineTo" : "moveTo"](u, v));
  const rod = (a, b, len, from, n) => turned(new T.CylinderGeometry(b, a, len, n)).translate(0, 0, from + len / 2);
  return fuse([new T.ExtrudeGeometry(tip, { depth: 0.01, bevelEnabled: false }), rod(0.0082, 0.0088, 0.05, 0.009, 20), rod(0.009, 0.0135, 0.008, 0.058, 6), rod(0.0135, 0.0135, 0.06, 0.066, 6), rod(0.021, 0.021, 0.014, 0.118, 28), rod(0.0185, 0.0215, 0.02, 0.132, 28), rod(0.0215, 0.0215, 0.05, 0.152, 10), rod(0.0215, 0.012, 0.012, 0.202, 28)], ["#a9a6a2", "#a9a6a2", "#8b8884", "#8b8884", "#f2850d", "#4a484b", "#4a484b", "#4a484b"]);
}
// The three fans of the storage box, behind its grilles. Each is a dark plate with nine blades, so that you see it turn.
function rotor() {
  const blade = i => { const o = new T.Shape(), a = i * Math.PI * 2 / 9, at = (r, d) => [Math.cos(a + d) * r, Math.sin(a + d) * r]; o.moveTo(...at(0.03, 0)); o.quadraticCurveTo(...at(0.09, 0.12), ...at(0.136, 0.42)); o.lineTo(...at(0.136, 0.78)); o.quadraticCurveTo(...at(0.09, 0.5), ...at(0.03, 0.5)); return new T.ShapeGeometry(o, 5).translate(0, 0, 0.003); };
  return fuse([new T.CircleGeometry(0.142, 40), ...Array.from({ length: 9 }, (_, i) => blade(i)), new T.CircleGeometry(0.036, 24).translate(0, 0, 0.005)], ["#101011", ...Array(9).fill("#4c4b4f"), "#2a2a2c"]);
}
// Somebody with four feet walked over this one. It is warm up there.
const paws = () => paint(512, 768, g => { g.clearRect(0, 0, 512, 768); g.fillStyle = "rgba(236,226,212,.34)"; [[150, 700, 0.1], [235, 590, -0.05], [170, 470, 0.12], [262, 360, 0.02], [205, 240, 0.18], [306, 140, 0.1]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); for (const [u, v, w, h] of [[0, 12, 21, 17], [-25, -13, 8, 11], [-9, -27, 8, 12], [10, -27, 8, 12], [26, -13, 8, 11]]) { g.beginPath(); g.ellipse(u, v, w, h, 0, 0, 7); g.fill(); } g.restore(); }); });
// The shelf at 11: a tray with his four Lenovo Tinys lying flat, two and two. On edge they are 4U high, and there are only 2U here.
function tinies(l, t) {
  const f = -t / 2; l.push([0, f + 0.006, -0.42, 1.1, 0.012, 0.84, "#59575a"], [0, f + 0.013, -0.004, 1.1, 0.026, 0.008, "#6a686b"]); for (const k of [-1, 1]) l.push([k * 0.536, f + 0.03, -0.42, 0.008, 0.06, 0.84, "#4d4b4e"]);
  for (const x of [-0.235, 0.235]) for (const n of [0, 1]) {
    const y = f + 0.054 + n * 0.084, put = (u, v, w, h, c, z = 0.001) => l.push([x + u, y + v, -0.022 + z, w, h, 0.006, c]);
    l.push([x, y, -0.23, 0.403, 0.0776, 0.411, "#4d4b4f"]); put(0, 0, 0.403, 0.0776, "#48464a", -0.001); put(0, 0.0375, 0.403, 0.003, "#8a888b"); put(0, -0.0375, 0.403, 0.0025, "#59575a");
    for (let i = 0; i < 13; i++) put(-0.168 + i * 0.0128, 0, 0.0058, 0.046, "#050505");   // the vent
    for (const u of [0.035, 0.07, 0.105]) { put(u, 0, 0.026, 0.013, "#a5a29d"); put(u, -0.0015, 0.021, 0.0065, "#0a0a0a", 0.0025); }
    put(0.165, 0, 0.028, 0.028, "#9a979b"); put(0.165, 0, 0.021, 0.021, "#19181a", 0.0025); put(0.165, 0.002, 0.0025, 0.011, "#d8d5cf", 0.004);
  }
}
// The frame of a jack, with the notch for the latch cut out, so you look into it. One mesh for all jacks of a unit.
let mouth; const jacks = (l, color, mid) => {
  if (!mouth) { mouth = new T.Shape(); const w = 0.0158, h = 0.0128, hole = new T.Shape(); mouth.moveTo(-w, -h); mouth.lineTo(w, -h); mouth.lineTo(w, h); mouth.lineTo(-w, h); [[-0.0125, 0.0095], [0.0125, 0.0095], [0.0125, -0.0055], [0.0058, -0.0055], [0.0058, -0.0102], [-0.0058, -0.0102], [-0.0058, -0.0055], [-0.0125, -0.0055]].forEach(([x, y], i) => hole[i ? "lineTo" : "moveTo"](x, y)); mouth.holes.push(hole); mouth = new T.ExtrudeGeometry(mouth, { depth: 0.008, bevelEnabled: false }); }
  const m = new T.InstancedMesh(mouth, chip, l.length), at = new T.Matrix4(), c = new T.Color(color);
  l.forEach(([x, y, up], i) => { at.makeRotationZ(up ? Math.PI : 0).setPosition(portX(x), (mid - y) * U / 94, 0.0005); m.setMatrixAt(i, at); m.setColorAt(i, c); }); return m;
};
function trim(kind, h, id) {                  // what sticks out of the front
  const t = h * U - 0.008, l = [], lights = [], out = new T.Group();
  if (host(kind)) {
    const on = kind === "dell", blk = "#363537";
    // No two faces share a plane, or they fight for the same pixels and flash: the ears sit a hair low, the lips a hair proud.
    l.push([-0.584, 0, 0.03, 0.062, t - 0.004, 0.06, blk], [0.584, 0, 0.03, 0.062, t - 0.004, 0.06, blk], [0, t / 2 - 0.0005, 0.02, 1.23, 0.005, 0.045, "#cbc8c1"], [0, -t / 2 + 0.0005, 0.02, 1.23, 0.005, 0.045, "#8d8a84"]);
    l.push([-0.598, -0.028, 0.061, 0.028, 0.004, 0.003, "#d8d5cd"], [0.6, -0.016, 0.061, 0.028, 0.004, 0.003, "#d8d5cd"]);
    l.push([0.562, 0.036, 0.061, 0.013, 0.036, 0.004, "#8d8a84"], [0.562, 0.036, 0.0632, 0.007, 0.028, 0.002, "#050505"], [0.595, 0.038, 0.061, 0.02, 0.046, 0.004, "#77746e"], [0.595, 0.038, 0.0632, 0.013, 0.036, 0.002, "#0b0b0b"], [0.562, -0.018, 0.061, 0.013, 0.036, 0.004, "#8d8a84"], [0.562, -0.018, 0.0632, 0.007, 0.028, 0.002, "#050505"], [0.564, -0.062, 0.061, 0.01, 0.024, 0.004, "#77746e"]);
    lights.push([-0.561, 0.052, 0.062, 0.006, 0.042, 0.003, on ? "#4c8dff" : "#1b1d22"], [0.562, 0.079, 0.062, 0.014, 0.014, 0.004, on ? GREEN2 : "#16231a"]);
  } else if (kind === "hl15") for (const k of [-1, 1]) l.push([k * 0.5775, 0, 0.004, 0.065, t, 0.012, "#434144"]);
  else {
    const white = ["udm", "switch", "core"].includes(kind), c = white ? "#d9d6cf" : "#434144";
    for (const k of [-1, 1]) { l.push([k * 0.5775, 0, 0.004, 0.065, t, 0.012, c]); }
    if (kind === "pdu") { const m = new T.InstancedMesh(outlet(), plain("#67656a", 0.55, 0), SOCKETS.length), at = new T.Matrix4(); SOCKETS.forEach((x, i) => { m.setMatrixAt(i, at.makeTranslation(portX(x), 0, 0.0065)); l.push([portX(x), 0, 0.002, 0.074, 0.074, 0.004, "#a19d97"], [portX(x), 0, 0.0025, 0.066, 0.066, 0.0052, "#000000"]); }); out.add(m); }
    if (kind === "tiny") tinies(l, t);
    if (kind === "cable" && id === 5) l.push([0, 0.0415, -0.013, 1.09, 0.013, 0.044, "#434144"], [0, -0.0395, -0.013, 1.09, 0.017, 0.044, "#434144"], ...[-1, 1].map(k => [k * 0.53, 0, -0.013, 0.03, 0.09, 0.044, "#434144"]), [0, 0.0335, 0.012, 1.02, 0.004, 0.03, "#5a585c"]);   // a real opening, so the leads go into it
    }
  if (JACKS[id] && !host(kind)) out.add(jacks(JACKS[id], { 7: "#4c4b50", 9: "#c9a873", 10: "#dcd8cf" }[id] ?? "#c2beb7", h * 47));
  // A cage for fiber: four walls and the dark. A light under each jack that has a lead in it.
  if (CAGES[id] && !host(kind)) { const v = y => (47 - y) * U / 94; if (kind === "core") l.push([portX(937), v(57), 0.003, 0.172, 0.043, 0.006, "#d9d5cc"], ...[862, 1012].map(x => [portX(x), v(57), 0.01, 0.011, 0.02, 0.012, "#8d8a84"]));
    for (const [x, y] of CAGES[id]) l.push([portX(x), v(y), 0.006, 0.029, 0.0225, 0.009, "#a5a29c"], [portX(x), v(y), 0.0066, 0.0245, 0.0175, 0.009, "#0b0b0c"], [portX(x), v(y) + 0.0125, 0.012, 0.012, 0.0025, 0.006, "#d9d6cf"]);
    if (id !== 10) for (const q of LEADS.flat()) if (q[0] === id && typeof q[1] === "number") { const [x, y, up] = JACKS[id][q[1]]; lights.push([portX(x - 9), v(up ? y - 15.5 : y + 15.5), 0.003, 0.007, 0.003, 0.003, q[1] % 5 ? GREEN2 : ORANGE]); } }
  if (kind === "patch") for (const [x] of JACKS[id]) l.push([portX(x), -0.004, -0.075, 0.03, 0.04, 0.05, "#77747a"]);   // the backs of the jacks
  if (railed(kind)) for (const k of [-1, 1]) l.push([k * 0.549, -0.02, -0.74, 0.007, 0.036, 1.4, "#8f8d92"]);   // the part of the rail that is on the unit
  for (const y of holes(h)) for (const k of [-1, 1]) l.push([k * 0.588, y, host(kind) ? 0.0605 : 0.0105, 0.02, 0.02, 0.002, "#060506"]);
  out.add(parts(l)); if (lights.length) { const m = parts(lights, glowing); m.castShadow = false; out.add(m); } return out;
}
// The hexagon bezel: five whole hexagons across, the rows above and below cut off by the edge.
const bezel = (() => {
  const top = 0.0955, S = 0.0586, KX = 1.12, A = S * Math.sqrt(3) / 2, a = A - 0.0042, q = a * 2 / Math.sqrt(3), lip = top - 0.0042, end = 0.47, plate = new T.Shape();
  [[-end, -top], [end, -top], [end, top], [-end, top]].forEach(([x, y], i) => i ? plate.lineTo(x, y) : plate.moveTo(x, y));
  const ccw = p => p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0) > 0;
  const hole = pts => { const p = ccw(pts) ? [...pts].reverse() : pts, h = new T.Shape(); p.forEach(([x, y], i) => i ? h.lineTo(x * KX, y) : h.moveTo(x * KX, y)); h.closePath(); plate.holes.push(h); };
  const cut = (pts, keep, at) => { const o = []; pts.forEach((p, i) => { const n = pts[(i + 1) % pts.length], f = at(p), g = at(n); if (f <= keep) o.push(p); if ((f <= keep) !== (g <= keep)) { const u = (keep - f) / (g - f); o.push([p[0] + (n[0] - p[0]) * u, p[1] + (n[1] - p[1]) * u]); } }); return o; };
  const hexagon = (x, y) => [[x - q, y], [x - q / 2, y - a], [x + q / 2, y - a], [x + q, y], [x + q / 2, y + a], [x - q / 2, y + a]], E = (end - 0.006) / KX;
  for (let c = -2.5; c <= 2.5; c += 0.5) { const x = c * S * 3; for (const y of Number.isInteger(c) ? [0, 2 * A, -2 * A] : [A, -A]) { let p = hexagon(x, y); p = cut(p, lip, v => v[1]); p = cut(p, lip, v => -v[1]); p = cut(p, E, v => v[0]); p = cut(p, E, v => -v[0]); if (p.length > 2) hole(p); } }
  const geo = new T.ExtrudeGeometry(plate, { depth: 0.008, bevelEnabled: true, bevelThickness: 0.0075, bevelSize: 0.0028, bevelSegments: 3, curveSegments: 1 });
  const metal = new T.MeshStandardMaterial({ color: "#d3cabb", metalness: 0.62, roughness: 0.34, emissive: "#8d8578", emissiveIntensity: 0.22 }), satin = new T.MeshStandardMaterial({ color: "#2a2a2b", metalness: 0.15, roughness: 0.6 });
  return (n, on) => {
    const g = new T.Group(); g.add(mesh(geo, metal));
    for (const k of [-1, 1]) g.add(box(0.074, 0.191, 0.03, satin, k * 0.509, 0, 0.006)); g.add(box(0.044, 0.13, 0.004, gloss, -0.509, -0.008, 0.0215));
    const lock = mesh(new T.CylinderGeometry(0.0135, 0.0135, 0.02, 20), satin, -0.422, 0.052, 0.02); lock.rotation.x = Math.PI / 2; g.add(lock);
    // LCD strip, top right: three buttons and a screen. Blue means healthy.
    const strip = paint2(512, 72, 1, (c, b, led, c2) => { b(0, 0, 512, 72, "#0c0c0d"); c.strokeStyle = "#d8d5cd"; c.lineWidth = 3; for (const [x, p] of [[150, [[11, 0], [0, 7], [11, 14]]], [180, [[0, 7], [5, 13], [15, 1]]], [212, [[0, 0], [11, 7], [0, 14]]]]) { c.beginPath(); p.forEach(([u, v], i) => c[i ? "lineTo" : "moveTo"](x + u, 20 + v)); c.stroke(); } b(248, 14, 104, 25, "#10151d"); if (on !== false) for (const k of on ? [c, c2] : [c]) { k.fillStyle = on ? "#1d55b4" : "#2e3034"; k.fillRect(250, 16, 100, 21); k.fillStyle = on ? "#eaf3ff" : "#a9a6a1"; k.font = "700 17px Mono,monospace"; k.fillText(`HOST 0${n}`, 260, 32); } });
    g.add(box(0.315, 0.0505, 0.022, [satin, satin, satin, satin, skin(strip, 1.3), satin], 0.302, 0.0695, 0.013));   // tall enough to hide the whole bar behind it, or half a bar shimmers under its edge
    // The badge sits where the maker's would. This one says whose lab it is.
    const badge = paint(512, 104, c => { c.clearRect(0, 0, 512, 104); c.font = "700 92px Txt,sans-serif"; c.textAlign = "center"; c.fillStyle = "#fff"; const k = 470 / c.measureText("HAMLAB").width; c.scale(k, 1); c.fillText("HAMLAB", 256 / k, 84); }), b1 = new T.MeshStandardMaterial({ map: badge, color: "#e6e1d8", transparent: true, metalness: 0.3, roughness: 0.4, emissive: "#e6e1d8", emissiveIntensity: 0.12, emissiveMap: badge }), p = mesh(new T.PlaneGeometry(0.212, 0.04), b1, 0, 0, 0.0245); g.add(p);
    g.traverse(o => { o.castShadow = o.receiveShadow = false; });   // the bars are thinner than a shadow can draw, so shadows on them only shimmer
    return g;
  };
})();
// The storage box's face plate: three ring grilles and a row of slanted vents, really cut out.
const facePlate = (() => {
  let geo; const w = 1.09, h = 0.492, R = 0.149;
  const make = () => {
    const s = new T.Shape(), x1 = w / 2, y1 = h / 2 - 0.002, nx = 0.41, nr = 0.024; s.moveTo(-x1, -y1); s.lineTo(x1, -y1); s.lineTo(x1, y1); for (const c of [nx, -nx]) { s.lineTo(c + nr, y1); for (let i = 1; i < 10; i++) { const a = -Math.PI * i / 10; s.lineTo(c + Math.cos(a) * nr, y1 + Math.sin(a) * nr); } s.lineTo(c - nr, y1); } s.lineTo(-x1, y1); s.closePath();
    const spoke = [1.5, 3.02, 4.62, 6.24], lean = (k, r) => spoke[k % 4] + (k > 3 ? 6.2832 : 0) - 0.42 * (1 - r / R) ** 1.4, half = r => (0.0042 + 0.0105 * (1 - r / R) ** 1.6) / r;
    for (const cx of [-0.352, 0, 0.352]) for (let i = 0; i < 7; i++) { const ro = R - i * 0.0193, ri = ro - 0.0137; for (let k = 0; k < 4; k++) { const o = new T.Shape(), n = Math.max(5, Math.ceil(ro * 110)), at = (r, u) => { const a0 = lean(k, r) + half(r), a1 = lean(k + 1, r) - half(r), a = a0 + (a1 - a0) * u; return [cx + Math.cos(a) * r, 0.013 + Math.sin(a) * r]; }; for (let j = 0; j <= n; j++) o[j ? "lineTo" : "moveTo"](...at(ri, j / n)); for (let j = n; j >= 0; j--) o.lineTo(...at(ro, j / n)); o.closePath(); s.holes.push(o); } }
    for (let i = 0; i < 31; i++) { const x = -0.45 + i * 0.0312, o = new T.Shape(); o.moveTo(x, -0.197); o.lineTo(x + 0.021, -0.173); o.lineTo(x + 0.031, -0.173); o.lineTo(x + 0.01, -0.197); o.closePath(); s.holes.push(o); }
    return new T.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: false, curveSegments: 1 });
  };
  return () => {
    const map = paint(2048, 924, (g, b) => {
      b(0, 0, 2048, 924, "#3b3b3d"); const X = u => (u / w + 0.5) * 2048, Y = v => (0.5 - v / h) * 924, poly = (pts, f) => { g.fillStyle = f; g.beginPath(); pts.forEach(([u, v], i) => g[i ? "lineTo" : "moveTo"](X(u), Y(v))); g.fill(); };
      const q = g.createLinearGradient(0, 0, 2048, 460); q.addColorStop(0, "#5078b4"); q.addColorStop(0.35, "#6695dc"); q.addColorStop(0.7, "#5c8bd2"); q.addColorStop(1, "#4a73b2");
      poly([[-0.56, 0.25], [0.56, 0.25], [0.56, 0.135], [0.5, 0.12], [0.42, 0.012], [-0.56, 0.012]], q); for (let i = 0; i < 240; i++) b(0, i * 1.9, 2048, 0.8, i % 3 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.05)"); b(0, Y(0.045), X(0.44), 3, "rgba(10,20,40,.55)"); b(0, Y(0.16), 2048, 2, "rgba(255,255,255,.18)");
      poly([[-0.56, -0.115], [-0.2, -0.115], [-0.168, -0.15], [-0.236, -0.2], [-0.56, -0.2]], "#5c8bd2"); for (let i = 0; i < 4; i++) { const u = -0.33 + i * 0.032; poly([[u, -0.122], [u + 0.012, -0.122], [u + 0.032, -0.142], [u + 0.012, -0.162], [u, -0.162], [u + 0.02, -0.142]], "#2a2a2b"); }
      g.lineWidth = 3; const trace = (pts, c) => { g.strokeStyle = c; g.beginPath(); pts.forEach(([u, v], i) => g[i ? "lineTo" : "moveTo"](X(u), Y(v))); g.stroke(); }; trace([[-0.56, -0.088], [-0.14, -0.088], [-0.1, -0.108], [0.56, -0.108]], "#7d8187"); trace([[-0.56, -0.096], [-0.15, -0.096]], "#5c8bd2"); trace([[0.56, -0.122], [-0.12, -0.122], [-0.15, -0.146], [0.56, -0.146]], "#7d8187"); trace([[-0.22, -0.246], [-0.165, -0.207], [0.56, -0.207]], "#6695dc"); trace([[0.08, -0.108], [0.115, -0.08], [0.3, -0.08]], "#7d8187"); for (let i = 0; i < 6; i++) poly([[0.36 + i * 0.03, -0.153], [0.372 + i * 0.03, -0.153], [0.39 + i * 0.03, -0.134], [0.378 + i * 0.03, -0.134]], "#c9ccd2");
      for (let i = 0; i < 11; i++) poly([[-0.13 + i * 0.044, -0.236], [-0.105 + i * 0.044, -0.236], [-0.088 + i * 0.044, -0.216], [-0.113 + i * 0.044, -0.216]], "#6695dc");
      g.fillStyle = "#f2f3f5"; g.font = "700 46px Txt,sans-serif"; g.textAlign = "right"; g.fillText("100 TB", X(0.528), Y(-0.236));
    }); map.wrapS = map.wrapT = 1001; map.repeat.set(1 / w, 1 / h); map.offset.set(0.5, 0.5);
    const g = new T.Group(), edge = new T.MeshStandardMaterial({ color: "#3a3c40", metalness: 0.4, roughness: 0.45 }), m = mesh(geo ??= make(), [new T.MeshStandardMaterial({ map, metalness: 0.28, roughness: 0.42, emissiveMap: map, emissive: "#ffffff", emissiveIntensity: 0.1 }), edge], 0, 0, 0.045); g.add(m); for (const x of [-0.41, 0.41]) g.add(box(0.05, 0.03, 0.004, new T.MeshStandardMaterial({ color: "#5078b4", roughness: 0.5 }), x, 0.228, 0.034));
    for (const [x, y, r, d] of [[-0.494, 0.218, 0.0135, 0.034], [0.482, 0.218, 0.0135, 0.034], [-0.52, 0.176, 0.006, 0.005], [0.52, 0.176, 0.006, 0.005], [-0.52, -0.172, 0.006, 0.005], [0.52, -0.205, 0.006, 0.005]]) { const c = mesh(new T.CylinderGeometry(r, r, d, 18), gloss, x, y, 0.057 + d / 2); c.rotation.x = Math.PI / 2; g.add(c); }
    g.traverse(o => { o.receiveShadow = false; });
    return g;
  };
})();
function insides(kind, h, d) {                // looking down with the lid off. Heights are from the floor of the case
  const f = -h * U / 2 + 0.008, l = [], put = (x, y, z, w, hh, dp, c) => l.push([x, f + y + hh / 2, z, w, hh, dp, c]), pcb = "#1c3a24", tin = "#c4c7ca", ink = "#141516";
  if (kind === "hl15") {
    const blue = "#2f66c4"; put(0, 0, -0.02, 1.07, 0.44, 0.02, ink); put(0, 0, -0.075, 1.05, 0.4, 0.05, "#0c0c0c"); put(0, 0.36, -0.125, 1.06, 0.03, 0.05, ink); put(0, 0.385, -0.125, 0.07, 0.02, 0.05, "#2b2c2e");
    put(0, 0.05, -0.3, 1.0, 0.012, 0.3, pcb);
    for (let i = 0; i < 16; i++) put(-0.504 + i * 0.0672, 0.06, -0.3, 0.0045, 0.345, 0.29, "#aeb2b6");
    for (let i = 0; i < 15; i++) { const x = -0.4704 + i * 0.0672; put(x, 0.065, -0.3, 0.053, 0.315, 0.262, "#4b4f54"); put(x, 0.38, -0.3, 0.053, 0.003, 0.262, "#7f848a"); put(x, 0.3825, -0.3, 0.043, 0.002, 0.236, "#5d6167"); for (const z of [-0.195, -0.405]) put(x, 0.384, z, 0.01, 0.002, 0.01, "#16181a"); put(x, 0.384, -0.3, 0.026, 0.002, 0.1, "#c9ccd0"); put(x, 0.417, -0.485, 0.022, 0.003, 0.014, "#ffffff"); }
    put(0, 0.395, -0.485, 1.06, 0.02, 0.07, blue); put(0, 0.3, -0.522, 1.06, 0.115, 0.006, blue); put(0, 0.395, -0.6, 1.06, 0.012, 0.13, blue); for (const x of [-0.345, 0, 0.345]) { put(x, 0.03, -0.6, 0.3, 0.36, 0.075, ink); for (const k of [-1, 1]) put(x + k * 0.12, 0.408, -0.6, 0.012, 0.004, 0.012, "#0a0a0a"); }
    put(-0.13, 0.012, -1.1, 0.74, 0.008, 0.78, "#16301d");
    for (let i = 0; i < 7; i++) { put(-0.45 + i * 0.05, 0.02, -1.14, 0.014, 0.026, 0.3, ink); put(-0.45 + i * 0.05, 0.12, d < 1.5 ? -1.4 : -1.535, 0.036, 0.26, 0.006, blue); }
    put(-0.4, 0.04, -1.24, 0.008, 0.17, 0.46, "#256b3a"); put(-0.386, 0.09, -1.26, 0.024, 0.08, 0.12, tin); put(-0.25, 0.04, -1.2, 0.008, 0.2, 0.4, "#1d4f2b"); put(-0.232, 0.06, -1.22, 0.03, 0.15, 0.3, "#3a3d41"); for (let i = 0; i < 4; i++) { put(-0.41 - i * 0.012, 0.03, -0.88 - i * 0.01, 0.009, 0.16, 0.2, "#3b78dc"); }
    for (const k of [-1, 1]) for (let i = 0; i < 4; i++) { put(0.075 + k * (0.13 + i * 0.022), 0.02, -1.06, 0.01, 0.02, 0.38, ink); put(0.075 + k * (0.13 + i * 0.022), 0.035, -1.06, 0.006, 0.085, 0.35, i % 2 ? "#1f6b38" : "#27457c"); }
    put(0.075, 0.02, -1.08, 0.13, 0.05, 0.15, tin); for (let i = 0; i < 15; i++) put(0.075, 0.09 + i * 0.0145, -1.13, 0.18, 0.005, 0.15, i % 2 ? "#dfe1e3" : "#aeb2b6"); put(0.075, 0.31, -1.13, 0.18, 0.006, 0.15, "#eceded"); for (const x of [0.02, 0.13]) for (const z of [-1.09, -1.13, -1.17]) put(x, 0.316, z, 0.014, 0.008, 0.014, "#c67a45"); put(0.075, 0.08, -1.025, 0.18, 0.21, 0.045, ink);
    put(0.42, 0.01, -1.32, 0.19, 0.36, 0.46, "#1a1b1d"); put(0.42, 0.371, -1.32, 0.17, 0.003, 0.42, "#242628"); put(0.385, 0.375, -1.32, 0.02, 0.002, 0.24, "#e9eaec"); for (let i = 0; i < 6; i++) put(0.35 + (i % 3) * 0.035, 0.03 + i * 0.03, -0.98 + (i % 2) * 0.05, 0.03, 0.05, 0.2, "#0d0d0e");
    put(0, 0, -d + 0.012, 1.07, 0.46, 0.012, ink); put(0.14, 0.23, -d + 0.02, 0.32, 0.16, 0.006, "#2b2c2e"); return parts(l);
  }
  put(0, 0, -0.012, 1.05, 0.17, 0.014, ink); put(0, 0.15, -0.18, 1.05, 0.014, 0.32, "#aeb2b6"); put(0, 0.164, -0.31, 1.05, 0.004, 0.02, "#7d8186"); put(-0.34, 0.1645, -0.17, 0.2, 0.002, 0.2, "#f0efec"); put(0.02, 0.1645, -0.17, 0.38, 0.002, 0.2, "#f0efec"); for (let i = 0; i < 9; i++) put(-0.13 + i * 0.038, 0.167, -0.17, 0.022, 0.002, 0.1, "#e8701c"); put(0.36, 0.1645, -0.17, 0.18, 0.002, 0.2, "#d3d6da"); put(0.36, 0.167, -0.17, 0.13, 0.002, 0.12, "#5a5e63");
  put(0, 0, -0.98, 1.05, 0.006, 1.1, pcb);
  for (const k of [-1, 1]) put(k * 0.505, 0.02, -0.43, 0.03, 0.15, 0.13, "#3f7fe0");
  for (let i = 0; i < 6; i++) { const x = -0.4 + i * 0.16; put(x, 0.006, -0.43, 0.15, 0.15, 0.1, "#101112"); put(x, 0.156, -0.43, 0.14, 0.006, 0.09, "#1d1f21"); put(x - 0.035, 0.162, -0.43, 0.034, 0.002, 0.04, "#f0efec"); put(x + 0.035, 0.16, -0.43, 0.04, 0.012, 0.022, "#e8701c"); }
  for (const c of [-0.265, 0.265]) {
    put(c, 0.006, -0.76, 0.17, 0.03, 0.27, "#8b8f94"); for (let q = 0; q < 19; q++) put(c - 0.081 + q * 0.009, 0.034, -0.76, 0.0035, 0.1, 0.265, q % 2 ? "#e6e8ea" : "#b4b8bc"); for (const z of [-0.66, -0.86]) put(c, 0.134, z, 0.03, 0.006, 0.018, "#f5f5f3");
    for (const k of [-1, 1]) for (let i = 0; i < 8; i++) { const x = c + k * (0.099 + i * 0.0195); put(x, 0.006, -0.76, 0.011, 0.026, 0.36, "#0c0d0e"); for (const z of [-0.585, -0.935]) put(x, 0.03, z, 0.009, 0.03, 0.012, "#eceded"); if (i % 2 === 0) { put(x, 0.022, -0.76, 0.0055, 0.09, 0.325, "#1f6b38"); for (let m = 0; m < 5; m++) put(x + 0.0035, 0.05, -0.64 - m * 0.06, 0.003, 0.045, 0.036, "#0e0f10"); } }
  }
  for (const y of [0.002, 0.092]) { put(-0.415, y, -1.33, 0.22, 0.085, 0.44, "#54585d"); put(-0.415, y + 0.085, -1.33, 0.2, 0.002, 0.4, "#8b8f94"); }
  put(-0.06, 0.006, -1.1, 0.24, 0.06, 0.16, "#27292c"); put(-0.08, 0.02, -1.36, 0.1, 0.05, 0.14, "#c9ccd0"); for (let i = 0; i < 5; i++) put(-0.12 + i * 0.05, 0.006, -1.24, 0.022, 0.03, 0.022, "#3f7fe0");
  put(0.29, 0.12, -1.26, 0.42, 0.006, 0.46, "#b9bdc1"); for (const x of [0.12, 0.29, 0.46]) put(x, 0.01, -1.26, 0.008, 0.11, 0.46, "#9a9ea3"); put(0.2, 0.05, -1.26, 0.13, 0.008, 0.34, "#1f6b38"); put(0.38, 0.05, -1.26, 0.13, 0.008, 0.34, "#1f6b38"); put(0.2, 0.058, -1.22, 0.07, 0.03, 0.09, tin); put(0.38, 0.058, -1.22, 0.07, 0.03, 0.09, tin);
  put(0, 0, -d + 0.012, 1.05, 0.17, 0.012, "#6f7276"); return parts(l);
}
/* ── Clover ──────────────────────────────────────────────── */

// A thick die-cut of her. The picture's alpha is also its height: 0.5 is the edge, and from there it swells up to the face, so light and a glint move over it.
const cutout = (() => { let t; return () => { if (t) return t; const c = document.createElement("canvas"); c.width = c.height = 8; t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; const im = new Image(); im.src = new URL("img/gear/clover.webp", import.meta.url).href; im.decode().then(() => { t.dispose(); t.image = im; t.needsUpdate = true; poke(); }, () => {}); return t; }; })();
function clover(size) {
  const g = new T.Group(), map = cutout(), N = 9, D = size * 0.09, fine = new T.PlaneGeometry(size, size, 36, 36), plate = new T.PlaneGeometry(size, size, 1, 36), look = (color, back) => { const m = new T.MeshBasicMaterial({ map, alphaTest: 0.5, side: 2, color, toneMapped: false }); m.customProgramCacheKey = () => "cat" + back + size;
    m.onBeforeCompile = q => { const f = (at, add) => { q.fragmentShader = q.fragmentShader.replace(at, at + "\n" + add); }; if (!back) return f("#include <map_fragment>", "diffuseColor.rgb=diffuse;");
      q.vertexShader = q.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\ntransformed.z+=${(back * size * 0.2).toFixed(4)}*max(0.,texture2D(map,uv).a-.5);`).replace("#include <common>", "#include <common>\nuniform sampler2D map;"); f("#include <common>", "uniform mat3 normalMatrix;");
      f("#include <map_fragment>", `vec2 e=vec2(.012,0.);vec3 n=normalize(normalMatrix*vec3(texture2D(map,vMapUv-e.xy).a-texture2D(map,vMapUv+e.xy).a,texture2D(map,vMapUv-e.yx).a-texture2D(map,vMapUv+e.yx).a,${(back * 0.12).toFixed(2)}));diffuseColor.rgb=diffuseColor.rgb*(.62+.46*max(0.,dot(n,normalize(vec3(-.45,.6,.75)))))+.3*pow(max(0.,dot(n,normalize(vec3(-.3,.45,1.)))),26.);`); }; return m; };
  for (let i = 0; i < N; i++) { const end = i === N - 1 ? 1 : i ? 0 : -1, p = new T.Mesh(end ? fine : plate, look(end ? "#ffffff" : i % 2 ? "#c9b699" : "#e6d6bd", end)); p.position.z = (i / (N - 1) - 0.5) * D; g.add(p); } return g;
}

/* ── N2, from the real one: gateway, MS-01, name plate, KVM ─ */

/** Its parts that come off have a name: shell, lid, kvm, and cord for the two thin cables at the back. */
function n2box() {
  const named = (name, o) => { o.name = name; return o; };
  const g = new T.Group(), milk = plain(MILK, 0.42, 0.12), ink = plain("#39383a", 0.5, 0.05), glass = plain("#101013", 0.06, 0.2);
  // The gateway. Eight copper ports, two fiber cages, two slots along the top edge.
  g.add(block(2.14, 0.33, 1.5, 0.055, milk, 0, SWY, 0, 0.022));
  const f = paint2(1000, 140, 2, (c, b, led) => {
    b(0, 0, 1000, 140, MILK); for (const [x, w] of [[24, 486], [530, 446]]) b(x, 4, w, 7, "#0a0a0a"); led(958, 4, 18, 7, "#ff3a1c"); c.fillStyle = "#0a0a0a"; c.beginPath(); c.arc(62, 50, 5, 0, 7); c.fill();
    for (let i = 0; i < 8; i++) { const x = 500 + PORT(i) * 480 - 28; b(x, 44, 57, 54, "#8f8a82"); b(x + 3, 47, 51, 48, "#0b0b0b"); for (let p = 0; p < 8; p++) b(x + 9 + p * 5, 49, 2.6, 15, "#b08d45"); b(x + 18, 84, 21, 11, "#1a1a1a"); if (i > 3) { led(x + 6, 48, 11, 5, "#ff4a22"); led(x + 40, 48, 11, 5, "#ff4a22"); } b(x + 22, 106, 13, 3, "#a49d91"); }
    for (let i = 0; i < 2; i++) { const x = 500 + CAGE(i) * 480 - 42; b(x, 44, 84, 56, "#9a958d"); b(x + 5, 49, 74, 46, "#101010"); led(x + 35, 22, 13, 11, "#ff3a1c"); }
  });
  // skin() steps back so that the ports and handles on a rack face show. This one is a sheet on a solid block, so it has to step forward, or it sinks into the block on a screen with one pixel per pixel.
  const ports = skin(f, 1.3); ports.polygonOffsetFactor = ports.polygonOffsetUnits = -1; g.add(decal(1000 / 480, 140 / 480, ports, 0, SWY - 0.005, FRONT + 0.0015));
  // The MS-01. The slanted vents are really cut through, so the green inside shows.
  const y = 0.615, z = 0.7, w = 1.96, h = 0.48, face = pane(w - 0.016, h - 0.016, 0.05), th = 0.87, C = Math.cos(th), S = Math.sin(th), hw = 0.0098;
  const open = (px, py) => Math.abs(px) < 0.925 && Math.abs(py) < 0.2 && !(px > -0.36 && px < 0.1 && py < -0.035) && !(px > 0.1 && px < 0.44 && py < 0.07 - (px - 0.1) * 0.25 && py > -0.2 + (px - 0.1) * 0.1);
  const pill = (ax, ay, bx, by) => { const o = new T.Shape(), nx = S * hw, ny = C * hw; o.moveTo(ax + nx, ay + ny); o.lineTo(bx + nx, by + ny); o.lineTo(bx + C * hw, by - S * hw); o.lineTo(bx - nx, by - ny); o.lineTo(ax - nx, ay - ny); o.lineTo(ax - C * hw, ay + S * hw); o.closePath(); face.holes.push(o); };
  for (let i = 0; i < 40; i++) { const x0 = -1.24 + i * 0.056, L = 0.4 / S, N = 40; let a = -1; const stop = 14 + (i * 7) % 13; for (let k = 0; k <= N + 1; k++) { const t = k / N * L, px = x0 + t * C, py = 0.2 - t * S, ok = k <= N && open(px, py) && k !== stop; if (ok && a < 0) a = k; if (!ok && a >= 0) { if (k - 1 - a > 4) { const u = a / N * L, v = (k - 1) / N * L; pill(x0 + u * C, 0.2 - u * S, x0 + v * C, 0.2 - v * S); } a = -1; } } }
  const front = mesh(new T.ExtrudeGeometry(face, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.004, bevelSegments: 2, curveSegments: 6 }), plain("#424143", 0.42, 0.1), 0, y, z - 0.028); g.add(front);
  g.add(named("shell", block(w, h, 1.8, 0.055, ink, 0, y, z - 0.97, 0.01)));
  const guts = paint2(980, 240, 1, (c, b, led, c2) => { b(0, 0, 980, 240, "#040404"); for (let i = 0; i < 90; i++) b(20 + i * 10.6, 30, 3, 180, "#161616"); for (const [x, yy, r, k] of [[560, 95, 120, 0.9], [840, 105, 150, 1], [700, 60, 90, 0.4]]) for (const q of [c, c2]) { const e = q.createRadialGradient(x, yy, 4, x, yy, r); e.addColorStop(0, `rgba(70,255,110,${k})`); e.addColorStop(1, "rgba(20,120,40,0)"); q.fillStyle = e; q.fillRect(0, 0, 980, 240); } });
  g.add(decal(w - 0.06, h - 0.04, skin(guts, 1.5), 0, y, z - 0.0615));
  // Vent holes in the lid.
  const lid = paint(1024, 940, (c, b) => { b(0, 0, 1024, 940, "#4a494b"); for (let r = 0; r < 30; r++) for (let q = 0; q < 50; q++) { const x = 70 + q * 18 + (r % 2) * 9, v = 250 + r * 16; c.fillStyle = "#020202"; c.beginPath(); c.arc(x, v, 5, 0, 7); c.fill(); c.fillStyle = "#77757a"; c.fillRect(x - 3, v + 5, 6, 1); } });
  const top = decal(w - 0.1, 1.68, new T.MeshStandardMaterial({ map: lid, roughness: 0.5, metalness: 0.05 }), 0, y + h / 2 + 0.0015, z - 0.95); top.rotation.x = -Math.PI / 2; g.add(named("lid", top));
  // Two USB ports, half hidden by the plate.
  for (const x of [-0.235, -0.085]) { g.add(box(0.136, 0.056, 0.008, plain("#6e6b66", 0.35, 0.8), x, y - 0.105, z + 0.004)); g.add(box(0.12, 0.04, 0.009, plain("#050505"), x, y - 0.105, z + 0.0045)); g.add(box(0.1, 0.014, 0.01, plain("#2e6fd6", 0.5), x, y - 0.096, z + 0.0048)); }
  // The engraved plate: red over cream, letters cut through to the cream.
  g.add(box(0.774, 0.516, 0.016, plain("#efe6d6", 0.5), -0.63, y + 0.004, z + 0.038));
  const tag = paint(1024, 680, (c, b) => { b(0, 0, 1024, 680, "#a8121f"); for (let i = 0; i < 170; i++) b(0, i * 4, 1024, 1, i % 2 ? "rgba(255,255,255,.02)" : "rgba(0,0,0,.05)"); c.strokeStyle = "#f3dcc4"; c.lineWidth = 36; c.lineCap = "round"; c.lineJoin = "round"; c.beginPath(); c.moveTo(196, 520); c.lineTo(196, 205); c.lineTo(392, 520); c.lineTo(392, 205); c.stroke(); c.beginPath(); c.moveTo(690, 300); c.bezierCurveTo(690, 170, 868, 170, 868, 302); c.bezierCurveTo(868, 385, 780, 420, 690, 520); c.lineTo(878, 520); c.stroke(); });
  g.add(box(0.766, 0.508, 0.014, [0, 0, 0, 0, 1, 0].map(k => k ? new T.MeshStandardMaterial({ map: tag, roughness: 0.34, metalness: 0.05, emissiveMap: tag, emissive: "#ffffff", emissiveIntensity: 0.12 }) : plain("#a8121f", 0.4)), -0.63, y + 0.004, z + 0.0535));
  // The KVM on top, in a group of its own, as it goes up with the lid. A soft dark box whose front bends up, with the screen on it. All its ports are at the back.
  const { mm, y: ky, back } = KVM, { rings, face: glassAt } = SHELL, cord = plain("#151515", 0.6, 0.1), hull = plain("#3b3c41", 0.48, 0.12), n = rings[0].length, body = new T.BufferGeometry();
  body.setAttribute("position", new T.Float32BufferAttribute([...rings.flat(2), ...rings[0].flat()], 3)); { const at = [], last = rings.length * n; for (let r = 0; r + 1 < rings.length; r++) for (let q = 0; q < n; q++) { const a = r * n + q, b2 = r * n + (q + 1) % n; at.push(a, b2, a + n, b2, b2 + n, a + n); } for (let q = 1; q + 1 < n; q++) at.push(last, last + q + 1, last + q); body.setIndex(at); } body.computeVertexNormals(); const kvm = named("kvm", new T.Group()); g.add(kvm); kvm.add(mesh(body, hull));
  kvm.add(parts([[0, ky + mm, back + 38 * mm, 60 * mm, 3 * mm, 66 * mm, "#101012"], ...Array.from({ length: 26 }, (_, i) => [(i % 2 ? 1 : -1) * 42 * mm, ky + 17 * mm, back + (8 + (i >> 1) * 4.6) * mm, 0.004, 5 * mm, 2 * mm, "#0b0b0c"]), ...[[KVM.net, 15, 12.5], [KVM.hdmi, 15.5, 6], [[0, KVM.hdmi[1]], 15.5, 6], [KVM.usb, 10, 4], [[KVM.hdmi[0], KVM.usb[1]], 10, 4], [[KVM.net[0], KVM.usb[1] + 0.01], 14, 6]].map(([[x, yy], a, b]) => [x, yy, back - 0.001, a * mm, b * mm, 0.006, "#8d8a84"])]));
  // The screen: locked by day, black while I sleep. It says nothing that it doesn't know.
  const { w: gw, h: gh, r: gr, at: ga, tilt } = glassAt, pad = new T.Mesh(new T.ShapeGeometry(pane(gw, gh, gr), 8), plain("#060607", 0.12, 0.2)), lock = paint(512, 230, c => { c.fillStyle = "#060607"; c.fillRect(0, 0, 512, 230); c.lineWidth = 11; c.strokeStyle = c.fillStyle = "#e8f1ff"; c.beginPath(); c.arc(256, 74, 25, Math.PI, 0); c.lineTo(281, 98); c.moveTo(231, 74); c.lineTo(231, 98); c.stroke(); c.beginPath(); c.roundRect(214, 94, 84, 62, 10); c.fill(); c.fillStyle = "#060607"; c.beginPath(); c.arc(256, 124, 9, 0, 7); c.fill(); c.fillStyle = "#9fc2ff"; c.font = "700 34px Txt,sans-serif"; c.textAlign = "center"; c.fillText("Locked", 256, 200); });
  const shown = decal(gw * 0.74, gw * 0.74 * 230 / 512, new T.MeshBasicMaterial({ map: lock, toneMapped: false }), 0, 0, 0.0015), front2 = new T.Group(); front2.add(pad, shown); front2.position.set(ga[0], ga[1], ga[2]); front2.rotation.x = tilt; pad.receiveShadow = true; kvm.add(front2);
  const doze = () => { const h = +new Date().toLocaleString("en-US", { timeZone: "America/New_York", hour: "numeric", hourCycle: "h23" }), up = h >= 7 && h < 23; if (up !== lock.up) { lock.up = up; shown.material.color.setScalar(up ? 1 : 0); poke(); } }; doze(); setInterval(doze, 60000);
  kvm.add(box(0.13, 0.05, 0.1, cord, KVM.hdmi[0], KVM.hdmi[1], back - 0.05), box(0.08, 0.034, 0.08, cord, KVM.usb[0], KVM.usb[1], back - 0.04));
  g.add(box(0.12, 0.04, 0.09, cord, KVM.usb[0], y - 0.015, z - 1.91), box(0.12, 0.04, 0.09, cord, KVM.hdmi[0], y - 0.015, z - 1.91));
  for (const at of Object.values(THIN)) g.add(named("cord", mesh(new T.TubeGeometry(new T.CatmullRomCurve3(at.map(p => v3(...p)), false, "centripetal"), 50, 0.012, 8), cord)));
  return g;
}

let n2made; const n2copy = () => (n2made ??= n2box()).clone();   // built once, shown three times

/* ── KSW-BC-01: the card, in your hands ──────────────────── */

const card = once(() => {
  // KSW-BC-01 REV A, 85.60 x 53.98 x 0.8 mm, 25 mm to a unit. The two images hold the real board layers:
  // red is silkscreen, green is exposed gold, blue is copper (also under the mask).
  const MM = 1 / 25, w = 85.6 * MM, h = 53.98 * MM, r = 3.18 * MM, s = world(true), g = new T.Group(); s.add(g);
  s.environment = room("#1a1410", [[22, 7, 0, 8, 13, "#fffaf2", 2.4], [3, 16, -14, 0, 7, "#ffffff", 3.4], [3, 16, 14, 2, 6, "#ffd9a8", 3.4], [30, 5, 0, -13, 5, ORANGE, 1]]); s.environmentIntensity = 0.34; s.hemi.groundColor.set("#777"); s.hemi.intensity = 0.7; s.sun.color.set("#fff");
  s.sun.position.set(-2.5, 3.5, 9); s.sun.intensity = 1.1; s.sun.shadow.radius = 6; shade(s, 6, 0, 0.42).rotation.set(0, 0, 0); s.children.at(-1).position.set(0, 0, -1.6);
  const shape = new T.Shape(); shape.moveTo(-w / 2 + r, -h / 2); shape.lineTo(w / 2 - r, -h / 2); shape.absarc(w / 2 - r, -h / 2 + r, r, -Math.PI / 2, 0); shape.lineTo(w / 2, h / 2 - r); shape.absarc(w / 2 - r, h / 2 - r, r, 0, Math.PI / 2); shape.lineTo(-w / 2 + r, h / 2); shape.absarc(-w / 2 + r, h / 2 - r, r, Math.PI / 2, Math.PI); shape.lineTo(-w / 2, -h / 2 + r); shape.absarc(-w / 2 + r, -h / 2 + r, r, Math.PI, Math.PI * 1.5);
  for (const x of [5.6, 7.6, 9.6]) { const o = new T.Shape(); o.absarc(w / 2 - x * MM, (48.75 - 26.99) * MM, 0.15 * MM, 0, Math.PI * 2, true); shape.holes.push(o); }   // the three plated holes, really drilled
  const layers = () => { const c = document.createElement("canvas"); c.width = c.height = 1; const t = new T.CanvasTexture(c); t.anisotropy = 16; return { value: t }; };
  const uni = { mF: layers(), mB: layers(), px: { value: new T.Vector2(1 / 2568, 1 / 1619) } };
  for (const [k, f] of [["mF", "pcb-front.webp"], ["mB", "pcb-back.webp"]]) { const im = new Image(); im.src = new URL("img/gear/" + f, import.meta.url).href; im.decode().then(() => { const c = document.createElement("canvas"); c.width = wide ? 2568 : 2048; c.height = Math.round(c.width * 1619 / 2568); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); const t = new T.CanvasTexture(c); t.anisotropy = 16; uni[k].value.dispose(); uni[k].value = t; poke(); }); }
  const board = new T.MeshStandardMaterial({ color: "#ffffff" });
  board.onBeforeCompile = m => {
    Object.assign(m.uniforms, uni);
    m.vertexShader = m.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vC;varying float vS;varying vec3 vT,vB;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvC=position.xy;vS=sign(normal.z);vT=normalMatrix*vec3(vS,0.,0.);vB=normalMatrix*vec3(0.,1.,0.);");
    m.fragmentShader = m.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D mF,mB;uniform vec2 px;varying vec2 vC;varying float vS;varying vec3 vT,vB;const vec3 AU=vec3(.88,.56,.15);
vec3 art(vec2 u){return mix(texture2D(mF,u).rgb,texture2D(mB,u).rgb,step(0.,vS));}
float hgt(vec2 u){vec3 a=art(u);return a.b*.7+a.r*.35;}`)
      .replace("#include <color_fragment>", `vec2 cu=vec2(.5+vC.x*vS/${w.toFixed(4)},.5+vC.y/${h.toFixed(4)});vec3 lay=art(cu);float ink=lay.r,au=lay.g*(1.-ink),cop=lay.b*(1.-lay.g)*(1.-ink);
diffuseColor.rgb=mix(mix(vec3(.004)+cop*vec3(.012,.0115,.011),AU*2.6,au),vec3(.5),ink);`)
      .replace("#include <roughnessmap_fragment>", "float roughnessFactor=mix(mix(.44,.27,au),.8,ink);").replace("#include <metalnessmap_fragment>", "float metalnessFactor=au;")
      .replace("#include <normal_fragment_maps>", "vec2 e=max(px*1.5,fwidth(cu)*.75);normal=normalize(normal-(normalize(vT)*(hgt(cu+vec2(e.x,0.))-hgt(cu-vec2(e.x,0.)))+normalize(vB)*(hgt(cu+vec2(0.,e.y))-hgt(cu-vec2(0.,e.y))))*.45);")
      .replace("#include <emissivemap_fragment>", "totalEmissiveRadiance=AU*.27*au+vec3(.6,.6,.585)*ink;");
  };
  const body = mesh(new T.ExtrudeGeometry(shape, { depth: 0.8 * MM, bevelEnabled: false, curveSegments: 16 }), [board, new T.MeshStandardMaterial({ color: "#7c6334", roughness: 0.75 })], 0, 0, -0.4 * MM); body.receiveShadow = false; g.add(body);

  // Tap to flip, drag to spin, look closer to read the small print.
  const box = $("#contact"), pad = $("#spin"), near = $("#near"), PI = Math.PI;
  let spin = 0, turn = 0, held = false, moved = 0, lx = 0, ly = 0, zoom = 0, close = false, sx = 0, sy = 0, unit = 0.01, fit = 600; const ZOOM = () => wide ? 1.65 : 2.7, pan = { x: 0, y: 0 };
  const flip = () => { spin = (Math.round(spin / PI) + 1) * PI; poke(); };
  const look2 = on => { close = on; box.toggleAttribute("data-near", on); near.setAttribute("aria-pressed", on); near.textContent = on ? "Back up" : "Look closer"; if (on) { pan.x = Math.min(0, W / 2 * w / (fit * ZOOM()) - w * 0.53); pan.y = 0; } poke(); };
  pad.addEventListener("pointerdown", e => { held = true; moved = 0; lx = e.clientX; ly = e.clientY; pad.setPointerCapture(e.pointerId); });
  pad.addEventListener("pointermove", e => { if (!held) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; moved += Math.abs(dx) + Math.abs(dy); if (close) { pan.x = clamp(pan.x - dx * unit, -w / 2, w / 2); pan.y = clamp(pan.y + dy * unit, -h / 2, h / 2); } else spin += dx * 0.009; poke(); });
  for (const t of ["pointerup", "pointercancel"]) pad.addEventListener(t, () => { held = false; if (!close) spin = Math.round(spin / PI) * PI; poke(); });
  pad.addEventListener("click", e => { if (e.detail === 0 || moved < 7) flip(); }); $("#flip").addEventListener("click", flip); near.addEventListener("click", () => look2(!close)); addEventListener("keydown", e => { if (e.key === "Escape" && close) look2(false); }); $("#cardctl").hidden = false;
  addEventListener("ksw:flip", flip); const cam = camera(32), where = v3(0, 0, 7), look = v3(0, 0, 0);
  return { s, cam, draw(now, r, R) {
    const p = clamp((H - r.top) / (r.height + H)), q = { width: R.w, height: R.h, top: R.y, bottom: R.y + R.h }, ease = still ? 1 : 0.13; if (close && (q.bottom < 0 || q.top > H)) look2(false);
    turn += (spin - turn) * ease; zoom += ((close ? 1 : 0) - zoom) * ease; sx += (pan.x - sx) * (still ? 1 : 0.3); sy += (pan.y - sy) * (still ? 1 : 0.3); if (Math.abs(spin - turn) + Math.abs((close ? 1 : 0) - zoom) > 0.002) poke();
    const sway = still ? 0 : 1 - zoom, calm = 1 - zoom, yaw = mix(-1.5, 0.1, smooth(0.08, 0.36, p)) * calm + turn + mouse.sx * 0.16 * calm;
    g.rotation.set((-0.09 + Math.sin(now / 2100) * 0.025 * sway) * calm + mouse.sy * 0.08 * calm, yaw, 0.035 * calm * Math.cos(turn)); g.position.y = Math.sin(now / 1800) * 0.03 * sway; g.position.z = -1.3 * calm * Math.abs(Math.sin(yaw));   // edge on it comes near, and its box would cut it
    const face = Math.cos(yaw) < 0 ? "front" : "back"; if (box.dataset.side !== face) box.dataset.side = face;
    const tan = Math.tan(cam.base * PI / 360) * 2, z = w * R.h / (tan * (fit = Math.min(q.width * 0.94, q.height * w / h * 0.86)) * mix(1, ZOOM(), zoom)) * (1 + 0.32 * Math.abs(Math.sin(yaw)) * calm); unit = tan * z / R.h;
    where.set(sx * zoom, sy * zoom, z); look.set(sx * zoom, sy * zoom, 0); frameBox(cam, where, look, R, 0.01, 0.12 * calm);
  } };
});

export { brush, contacts, jacks, outlet, deep, fuse, holes, host, railed, screw, driver, PITCH, rotor, paws, DRIVES, glowing, U, TOP, WIDE, DEEP, paint2, skin, face, parts, trim, portX, cube, bezel, facePlate, insides, clover, PORT, CAGE, SWY, FRONT, n2box, n2copy, card };
