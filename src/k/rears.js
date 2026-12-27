// The backs of the units in the rack, from photos and papers of the real ones. Nobody sees a back before a unit is out and turned, so each is made at that time, once for each kind.
// One set of parts for all: a painted plate, small boxes and round things on it, jacks and outlets. Seen from behind, x goes from left to right in px, 1024 for the width of a unit.
import { T, mesh, plain } from "./stage.js";
import { WIDE, U, brush, contacts, deep, host, jacks, outlet, paint2, parts, skin } from "./gear.js";
import { DUCT, JACKS } from "./ports.js";

const S = WIDE / 1024, INK = "#0b0b0c", TIN = "#c9ccce", GREEN = "#4dff88", BLUE = "#2f66c4", disc = new T.CylinderGeometry(0.5, 0.5, 1, 24).rotateX(Math.PI / 2);
const made = {};
export const rear = (kind, h, id) => made[kind + (kind === "patch" || kind === "cable" ? id : "")] ??= build(kind, h, id);

function build(kind, h, id) {
  const out = new T.Group(), t = (h * U - 0.008) / S, d = deep(kind, h), l = [], dots = [], ports = [], power = []; let base = 0;
  const X = x => (x - 512) * S, Y = y => (t / 2 - y) * S, thing = to => (x, y, w, hh, z, c, from = 0) => to.push([X(x), Y(y), base + (from + z) / 2, w * S, hh * S, z - from, c]), put = thing(l), dot = (x, y, r, z, c, from) => thing(dots)(x, y, r * 2, r * 2, z, c, from);
  // The four walls of an opening: an inlet, a cage, a plug. What is in it is on the paint.
  const rim = (x, y, w, hh, z, c, k = 4) => { for (const s of [-1, 1]) { put(x + s * (w + k) / 2, y, k, hh + k * 2, z, c); put(x, y + s * (hh + k) / 2, w, k, z, c); } };
  const plate = paint2(1024, t, innerWidth > 900 ? 2 : 1.5, (g, b, lamp) => {
    // A host that is off, or that nobody knows about, has no light.
    const led = (x, y, w, hh, c) => /parked|unsure/.test(kind) ? b(x, y, w, hh, "#26282a") : lamp(x, y, w, hh, c);
    const mid = (x, y, w, hh, c) => b(x - w / 2, y - hh / 2, w, hh, c), ring = (x, y, r, w, c, a = 0, e = 7) => { g.beginPath(); g.lineWidth = w; g.strokeStyle = c; g.arc(x, y, r, a, e); g.stroke(); };
    const metal = (a, c) => { const q = g.createLinearGradient(0, 0, 0, t); q.addColorStop(0, a); q.addColorStop(1, c); g.fillStyle = q; g.fillRect(0, 0, 1024, t); for (let i = 0; i < 160; i++) b((i * 379) % 1024 - 200, (i * 0.618 % 1) * t, 300 + i * 53 % 400, 0.6, i % 2 ? "rgba(255,255,255,.07)" : "rgba(0,0,0,.08)"); b(0, 0, 1024, 2, "rgba(255,255,255,.4)"); b(0, t - 3, 1024, 3, "rgba(0,0,0,.5)"); };
    // Holes in sheet metal: dark, with light on the lower edge.
    const holes = (x, y, w, hh, p = 9, o = 6) => { for (let v = y; v + o <= y + hh; v += p) for (let u = x; u + o <= x + w; u += p) { b(u, v, o, o, INK); b(u, v + o, o, 1, "rgba(255,255,255,.35)"); } };
    const slants = (x, y, w, hh) => { g.save(); g.beginPath(); g.roundRect(x, y, w, hh, 6); g.clip(); g.lineCap = "round"; for (const [q, c] of [[1.5, "rgba(255,255,255,.25)"], [0, "#060606"]]) { g.strokeStyle = c; g.lineWidth = 7; for (let v = y + 12; v < y + hh; v += 27) for (let u = x - 20; u < x + w + 20; u += 15) { g.beginPath(); g.moveTo(u, v + 9 + q); g.lineTo(u + 15, v - 9 + q); g.stroke(); } } g.restore(); };
    const seam = (x, y, w, hh, c = "rgba(0,0,0,.55)") => { g.lineWidth = 1.6; g.strokeStyle = c; g.strokeRect(x, y, w, hh); g.strokeStyle = "rgba(255,255,255,.22)"; g.strokeRect(x + 1.6, y + 1.6, w, hh); };
    const bolt = (x, y, r = 5) => { dot(x, y, r, 0.004, "#b3b1ad"); mid(x, y, r * 3, r * 3, "rgba(0,0,0,.25)"); put(x, y, r * 1.2, 1.6, 0.0045, "#3a3a3a"); };
    const lines = (x, y, n, w = 60) => { for (let i = 0; i < n; i++) b(x, y + i * 5, w - i * 17 % 30, 1.6, "rgba(90,90,90,.8)"); };
    const jack = (x, y, up) => { ports.push([x, y, up]); contacts(b, [[x, y, up]]); }, cage = (x, y, w = 24, hh = 17) => { mid(x, y, w, hh, INK); mid(x, y + hh / 3, w * 0.7, 3, "#8a7440"); rim(x, y, w, hh, 0.007, TIN, 3); };
    const usb = (x, y, c, w = 27, hh = 10) => { mid(x, y, w, hh, INK); rim(x, y, w, hh, 0.004, TIN, 2); put(x, y - 2, w * 0.8, 3.5, 0.003, c); };
    const plug = (x, y, c) => { mid(x, y, 66, 25, c === INK ? "#8d9093" : c); mid(x, y, 34, 15, c); for (let i = 0; i < 9; i++) mid(x - 12 + i % 5 * 6 + (i > 4) * 3, y - 3 + (i > 4) * 6, 1.8, 1.8, "#e8e2d0"); rim(x, y, 32, 13, 0.007, TIN, 3); for (const s of [-1, 1]) dot(x + s * 27, y, 4, 0.007, "#cdb684"); };
    const inlet = (x, y) => { mid(x, y, 54, 38, "#050505"); rim(x, y, 52, 36, 0.009, "#29292b", 6); for (const s of [-1, 1]) { put(x + s * 13, y + 4, 4, 12, 0.007, TIN); put(x + s * 24, y - 16, 6, 6, 0.0085, "#29292b"); } put(x, y - 7, 4, 12, 0.007, TIN); };
    const fan = (x, y, r, hub = "#2b2c2e") => { ring(x, y, r / 2, r, "#0c0c0d"); for (let i = 0; i < 7; i++) { const a = i * 0.8976; g.beginPath(); g.fillStyle = i % 2 ? "#3a3b3e" : "#323336"; g.moveTo(x, y); g.arc(x, y, r * 0.94, a, a + 0.62); g.fill(); } g.fillStyle = hub; g.beginPath(); g.arc(x, y, r * 0.4, 0, 7); g.fill(); for (const q of [0.62, 0.86]) ring(x, y, r * q, 1.6, "#a9acae"); mid(x, y, r * 1.9, 1.6, "#a9acae"); mid(x, y, 1.6, r * 1.9, "#a9acae"); ring(x, y, r, 2.5, "rgba(255,255,255,.3)"); };
    // A power supply that comes out by its handle: a lever, the inlet, the handle, the fan.
    const supply = (x, y, w, hh, c, lever) => { b(x, y, w, hh, INK); b(x + 2, y + 2, w - 4, hh - 4, "#6f7275"); b(x + 2, y + 2, w - 4, 2, "#b9bcbe"); const m = y + hh / 2, r = hh * 0.4; put(x + 9, m + 4, 11, 32, 0.024, lever); inlet(x + 54, m); fan(x + w - r - 8, m, r, c); for (const s of [-1, 1]) for (const q of [-1, 1]) dot(x + w - r - 8 + s * r * 0.88, m + q * r * 0.88, 3, 0.003, TIN); const k = x + w - r * 2 - 24; for (const s of [-1, 1]) put(k, m + s * hh * 0.36, 9, 7, 0.036, "#1d1d1f"); put(k, m, 9, hh * 0.72, 0.036, "#1d1d1f", 0.029); holes(x + 92, y + 6, Math.max(0, k - x - 104), hh - 12, 8, 5); led(x + 22, y + 7, 5, 5, GREEN); };
    // The bracket of a card slot, lying or standing.
    const slot = (x, y, w, hh, card) => { b(x, y, w, hh, "#b4b7b9"); seam(x, y, w, hh); if (card) { cage(x + 34, y + hh / 2); cage(x + 74, y + hh / 2); led(x + 96, y + hh / 2 - 6, 4, 3, GREEN); holes(x + 108, y + 6, w - 116, hh - 12); } else holes(x + 9, y + 5, w - 16, hh - 9); };
    const cord = (x, y, cx, cy, r) => { dot(x, y, 15, 0.014, "#161617"); dot(x, y, 10, 0.03, "#222224"); const p = [[x, y, 0.02], [x, y, 0.06]]; for (let i = 0; i < 50; i++) { const a = Math.PI / 2 + i * 0.4, q = r - (i > 47 ? (i - 47) * 7 : 0); p.push([cx + Math.cos(a) * q, cy - Math.sin(a) * q, 0.045 + i * 0.0009 + (i % 5) * 0.0015]); } const e = p.at(-1); out.add(mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(([u, v, z]) => new T.Vector3(X(u), Y(v), z))), 180, 0.0062, 7), plain("#1b1b1d", 0.55, 0))); put(e[0], e[1], 22, 24, e[2] + 0.02, "#2e2e31", e[2] - 0.01); for (const s of [-1, 1]) put(e[0] + s * 5, e[1], 2, 9, e[2] + 0.04, "#cdb684", e[2] + 0.02); put(cx, cy - r, 9, 30, 0.1, "#3a3a3d", 0.036); };

    if (host(kind)) {
      metal("#a4a7a9", "#8b8e91"); slot(48, 7, 240, 30); slot(48, 44, 240, 30, 1); b(48, 80, 270, 3, "rgba(0,0,0,.4)");
      b(46, 88, 128, 88, "#2b2d30"); plug(86, 110, "#1b6f74"); plug(86, 152, BLUE); jack(154, 110); usb(154, 139, BLUE); usb(154, 159, BLUE); jack(214, 112); jack(214, 150); dot(17, 152, 7, 0.005, "#d9dbdd"); dot(35, 152, 5, 0.002, INK); led(14, 128, 6, 6, "#4c8dff");
      holes(250, 92, 74, 80); holes(334, 10, 226, 92); seam(330, 6, 236, 100); b(436, 140, 104, 34, "#b4b7b9"); seam(436, 140, 104, 34); cage(466, 158); cage(506, 158); holes(334, 142, 92, 30);
      for (const x of [580, 634]) { b(x, 12, 42, 150, "#b4b7b9"); seam(x, 12, 42, 150); holes(x + 6, 24, 32, 126, 11, 8); } holes(694, 14, 78, 142); seam(688, 8, 88, 156);
      for (const [x, y] of [[306, 60], [606, 171], [730, 171]]) dot(x, y, 8, 0.012, "#3f7fe0");
      for (const x of [340, 568]) put(x, 122, 12, 14, 0.05, "#c3c6c8"); put(454, 122, 240, 14, 0.05, "#c3c6c8", 0.04);
      for (const y of [2, 92]) supply(796, y, 222, 86, "#1f7a5c", "#f0701c");
    }
    if (kind === "hl15") {
      metal("#55565a", "#434448"); slants(26, 26, 210, 28); slants(266, 26, 350, 262); slants(660, 26, 270, 96);
      // The power supply stands on its side. Its place is the one that you see from above.
      b(26, 78, 186, 368, "#0a0a0b"); g.save(); g.beginPath(); g.rect(34, 86, 170, 352); g.clip(); g.lineWidth = 2; g.strokeStyle = "#45464a"; for (let i = -40; i < 60; i++) for (const k of [-1, 1]) { g.beginPath(); g.moveTo(119 + i * 12 - k * 200, 86); g.lineTo(119 + i * 12 + k * 200, 438); g.stroke(); } g.restore(); b(54, 292, 116, 148, "#1a1a1c"); b(98, 304, 40, 26, INK); put(118, 317, 34, 20, 0.007, "#2f2f32"); put(118, 317, 2, 10, 0.0075, "#e8e8e8"); inlet(118, 392); for (const [x, y] of [[38, 90], [200, 90], [38, 434], [200, 434]]) bolt(x, y, 7);
      b(282, 318, 344, 126, "#b9bbbd"); seam(282, 318, 344, 126); plug(334, 416, INK); jack(402, 346); usb(402, 392, "#222"); usb(402, 418, "#222"); usb(450, 392, BLUE); usb(450, 418, BLUE); jack(516, 356); jack(516, 404); plug(580, 418, BLUE);
      for (let i = 0; i < 7; i++) { const x = 653 + i * 47; b(x - 19, 150, 38, 278, INK); if (i === 2) { mid(x, 289, 34, 274, TIN); cage(x, 330); cage(x, 372); holes(x - 13, 168, 28, 130, 9, 6); } else if (i === 5) { mid(x, 289, 34, 274, TIN); holes(x - 13, 170, 28, 240, 9, 6); } else { mid(x, 289, 32, 274, BLUE); for (let k = 0; k < 17; k++) b(x - 9, 166 + k * 15, 18, 7, INK); } put(x, 142, 34, 10, 0.012, i === 2 || i === 5 ? TIN : BLUE); }
      dot(982, 74, 15, 0.012, "#1a1a1c"); dot(982, 74, 10, 0.014, "#34353a"); for (const x of [250, 512, 640, 1006]) bolt(x, 452, 4);
    }
    if (kind === "udm" || kind === "switch") {
      metal("#dcd9d2", "#c2bfb8"); for (let i = 0; i < 5; i++) { b(34 + i * 194, 8, 180, 4, INK); b(34 + i * 194, 12, 180, 1, "#fff"); }
      mid(112, 54, 142, 40, INK); rim(112, 54, 142, 38, 0.006, "#1c1c1e"); for (let i = 0; i < 20; i++) { const x = 92 + (i % 10) * 9, y = 47 + (i > 9 ? 13 : 0); put(x, y, 7, 9, 0.003, "#2e2e31"); put(x, y, 2.4, 2.4, 0.0035, "#d8b463"); }
      b(40, 17, 62, 15, "#f3f1ec"); lines(44, 20, 3, 50); lines(724, 40, 4, 66); mid(908, 50, 70, 54, "#1a1a1c"); inlet(908, 50); put(966, 50, 9, 24, 0.012, "#e8e5de"); for (const x of [22, 512, 1000]) bolt(x, 74);
    }
    if (kind === "core") {
      metal("#b2b4b6", "#94979a"); jack(36, 46); jack(88, 46); usb(130, 34, "#222"); dot(130, 58, 4, 0.002, INK); for (const y of [27, 58]) cage(176, y, 42, 20);
      for (const x of [252, 476]) { b(x, 3, 96, t - 6, INK); b(x + 2, 5, 92, t - 10, "#303236"); g.save(); g.beginPath(); g.roundRect(x + 10, 11, 76, 60, 12); g.clip(); b(x, 0, 96, t, "#0b0b0c"); g.lineWidth = 1.8; g.strokeStyle = "#85888c"; for (let q = 0; q < 9; q++) for (let r = 0; r < 8; r++) { g.beginPath(); for (let k = 0; k < 7; k++) g.lineTo(x + 8 + q * 10.4 + Math.cos(k * 1.0472) * 6, 8 + r * 12 + (q % 2) * 6 + Math.sin(k * 1.0472) * 6); g.stroke(); } g.restore(); put(x + 48, 78, 58, 6, 0.03, "#d9a441"); bolt(x + 11, 14, 6); led(x + 84, 76, 5, 5, GREEN); }
      seam(354, 4, 116, t - 9); bolt(366, 43); bolt(458, 43); supply(594, 2, 208, t - 5, "#2b2c2e", "#f0701c"); b(808, 2, 208, t - 5, "#a9acae"); seam(810, 4, 204, t - 9); bolt(822, 43); bolt(1002, 43); lines(28, 66, 2, 40);   // his has one power supply, so the second bay has its cover on
    }
    if (kind === "ups") {
      metal("#39393c", "#2c2c2e"); seam(8, 6, 572, t - 14); g.save(); for (let k = 1; k < 6; k++) { g.lineWidth = 11; g.strokeStyle = "#060606"; g.setLineDash([15, 5]); g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(136 + Math.cos(i * 1.0472) * k * 16, 90 + Math.sin(i * 1.0472) * k * 15.5); g.stroke(); } g.restore();
      dot(282, 52, 20, 0.008, "#0d0d0e"); dot(282, 52, 11, 0.017, "#c5281c"); cord(282, 116, 392, 86, 50); seam(320, 18, 146, 74); bolt(330, 82, 4); bolt(456, 28, 4);
      jack(492, 44); jack(540, 44); plug(500, 140, INK); mid(562, 140, 22, 22, "#e6e1d2"); mid(562, 140, 12, 12, INK); rim(562, 140, 20, 20, 0.005, TIN, 3); b(446, 136, 6, 6, "#6b201a"); for (const x of [634, 700, 766, 912]) { power.push([x, 46, Math.PI], [x, 134, 0]); }
      for (const [x, y] of [[24, 20], [24, 156], [258, 20], [258, 156], [588, 20], [588, 156], [998, 20], [998, 156]]) bolt(x, y, 6);
    }
    if (kind === "pdu") { metal("#38383b", "#2b2b2d"); for (const x of [70, 214, 358, 502, 676, 850]) power.push([x, t / 2, Math.PI / 2]); cord(966, 43, 966, 43, 38); bolt(918, 43); }
    if (kind === "modem") { metal("#3a3a3c", "#2c2c2e"); for (let i = 0; i < 40; i++) for (const y of [22, 44]) { b(92 + i * 21, y, 13, 14, INK); b(92 + i * 21, y + 14, 13, 1, "#77777a"); } b(120, 84, 220, 68, "#eceae4"); lines(134, 94, 4, 120); for (let i = 0; i < 34; i++) b(134 + i * 5.4, 122, 1 + i * 7 % 3, 20, INK); dot(620, 118, 17, 0.006, "#8d8a84"); dot(620, 118, 12, 0.03, "#cbb989"); dot(620, 118, 7, 0.0305, "#efeade"); dot(620, 118, 1.6, 0.032, "#8a6d2f"); dot(720, 118, 4, 0.002, INK); dot(836, 118, 17, 0.007, "#19191b"); dot(836, 118, 11, 0.0075, "#020202"); dot(836, 118, 3.5, 0.009, TIN); for (const x of [26, 998]) for (const y of [22, 158]) bolt(x, y); }
    if (kind === "patch") {
      metal("#353437", "#29282b"); const back = JACKS[id].map(([x]) => [1024 - x, t / 2 + 4]);
      if (id === 7) back.forEach(([x, y]) => { for (const s of [-1, 1]) { put(x, y + s * 11, 25, 12, 0.062, "#e9e6de", 0.05); ["#2f66c4", "#e2761b", "#3a9a4c", "#8a5a34"].forEach((c, i) => put(x - 9 + i * 6, y + s * 11, 2.6, 13, 0.064, c, 0.05)); } });
      else { base = 0.05; back.forEach(([x, y]) => { ports.push([x, y]); put(x, y, 27, 21, 0.0008, "#050505"); for (let i = 0; i < 8; i++) put(x - 9 + i * 2.6, y - 4, 1.4, 8, 0.0012, "#b08d45"); }); base = 0; }
      put(512, t - 9, 940, 8, 0.13, "#8f8d92", 0.122); for (const x of [46, 512, 978]) put(x, t - 9, 14, 6, 0.125, "#6d6b70"); for (const x of [16, 1008]) bolt(x, 43);
    }
    if (kind === "cable") {
      metal("#363538", "#2a292c"); if (id === 5) { brush(b, 30, 12, 964, 60); rim(512, 42, 960, 56, 0.014, "#59575c"); for (let i = 0; i < 5; i++) put(130 + i * 191, 42, 7, 60, 0.045, "#454448", 0.038), put(130 + i * 191, 14, 7, 6, 0.045, "#454448"), put(130 + i * 191, 70, 7, 6, 0.045, "#454448"); }
      else { brush(b, 20, 18, 984, 48); for (const y of [15, 69]) put(512, y, 984, 8, 0.008, "#59575c"); for (let i = 0; i < 7; i++) for (const y of [15, 69]) dot(50 + i * 154, y, 3, 0.01, "#a9a7ab"); }
      for (const x of [11, 1013]) bolt(x, 42, 4);
    }
    if (kind === "blank") { metal("#39383b", "#2b2a2d"); for (const y of [5, t - 5]) put(512, y, 1016, 9, 0.03, "#59575c"); for (const x of [340, 684]) { seam(x - 16, 24, 32, t - 48); put(x, t / 2, 16, t - 60, 0.012, "#59575c"); } for (const x of [22, 1002]) for (const y of [48, t / 2, t - 48]) { put(x, y, 24, 24, 0.008, "#a9a7ab"); dot(x, y, 6, 0.0085, INK); } }
    if (kind === "tiny") for (const x of [291, 733]) for (const y of [51, 130]) {
      base = 0.4355 - d; const u = x; mid(x, y, 379, 73, "#29292b"); seam(x - 189, y - 36, 378, 72); b(x - 163, y - 27, 134, 25, INK); for (let i = 0; i < 17; i++) mid(x - 159 + i * 8, y - 14.5, 2, 25, "#4c4c50"); mid(x - 96, y - 14.5, 134, 2, "#4c4c50"); seam(x + 22, y - 29, 142, 28); bolt(x + 30, y - 15, 3); bolt(x + 156, y - 15, 3); dot(x - 8, y - 14, 5, 0.004, "#77747a");
      usb(u - 138, y + 14, "#f2c21a", 26, 11); usb(u - 98, y + 14, "#222", 34, 9); usb(u - 53, y + 14, "#222"); usb(u - 12, y + 14, "#222", 32, 9); usb(u + 28, y + 14, "#222"); usb(u + 64, y + 14, BLUE); usb(u + 99, y + 14, BLUE); jack(u + 143, y + 17); base = 0;
    }
  });
  // What is on the sides: the studs for the rails, or a row of vents.
  if (host(kind) || kind === "hl15") for (const k of [-1, 1]) for (const z of [0.12, 0.7, 1.3]) dots.push([k * 0.555, -0.02, -z, 0.02, 0.02, 0.02, "#d0ccc6"]);
  if (["udm", "switch", "core"].includes(kind)) for (const k of [-1, 1]) for (let i = 0; i < 14; i++) l.push([k * WIDE / 2, 0, -d + 0.1 + i * 0.022, 0.002, 0.05, 0.011, INK]);
  for (const [x, y] of power) put(x, y, 66, 66, 0.0025, INK);
  const skinned = skin(plate, 1); if (kind === "tiny") skinned.alphaTest = 0.5; const z = kind === "tiny" ? 0.4355 - d : 0;
  out.add(mesh(new T.PlaneGeometry(WIDE, t * S), skinned, 0, 0, z + 0.001)); if (l.length) out.add(parts(l)); if (dots.length) out.add(parts(dots, undefined, disc));
  if (ports.length) { const m = jacks(ports, "#c2beb7", t / 2); m.position.z = id === 9 ? 0.05 : z; out.add(m); }
  if (power.length) { const m = new T.InstancedMesh(outlet(), plain(kind === "ups" ? "#d9d5cc" : "#5c5a5f", 0.55, 0), power.length), at = new T.Matrix4(); power.forEach(([x, y, r], i) => m.setMatrixAt(i, at.makeRotationZ(r).setPosition(X(x), Y(y), 0.0045))); out.add(m); }
  out.rotation.y = Math.PI; out.position.z = -d - (id === DUCT.slot ? DUCT.deep : 0); out.userData.bits = l.length + dots.length + ports.length + power.length; return out;
}
