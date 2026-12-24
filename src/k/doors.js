// What stands behind each of the five doors: a computer with a login, a terminal, a printer, a controller on its rail, and a desk phone.
// Each one stands still until somebody comes to its row. No maker's name on any of them.
import { T, ORANGE, still, $, clamp, smooth, poke, mesh, box, block, decal, plain, flat, paint, lit, once, shelf } from "./stage.js";

const set = (...parts) => { const g = new T.Group(); g.add(...parts); return g; }, tube = (points, r, m, n = 24) => mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p))), n, r, 8), m);
/** A screen that is painted again only when what is on it changes. */
const screen = (w, h, draw, k = 1) => { let was; const m = lit(paint(w, h, (g, b) => draw(g, b, 0)), k), g = m.map.image.getContext("2d"), b = (x, y, a, c, f) => { g.fillStyle = f; g.fillRect(x, y, a, c); }; m.show = i => { if (i === was) return; was = i; draw(g, b, i); m.map.needsUpdate = true; }; return m; };

const make = () => {
  const bone = plain("#ddd4c4", 0.55, 0.04), ink = plain("#1d1a18", 0.45, 0.2), grey = plain("#3d3936", 0.5, 0.2), metal = plain("#a9a49c", 0.35, 0.75), dot = (c, x, y, z, r = 0.02) => { const o = mesh(new T.SphereGeometry(r, 10, 8), flat(c), x, y, z); o.castShadow = false; return o; };
  return {
    // Six dots go in, and it says no.
    "door-windows"() {
      const face = screen(560, 340, (g, b, i) => { b(0, 0, 560, 340, "#0f4fa8"); b(0, 0, 560, 150, "#1a66cc"); g.textAlign = "center"; g.fillStyle = "#dbe9ff"; g.beginPath(); g.arc(280, 98, 50, 0, 7); g.fill(); g.fillStyle = "#1a66cc"; g.beginPath(); g.arc(280, 84, 19, 0, 7); g.fill(); g.beginPath(); g.arc(280, 138, 32, Math.PI, 0); g.fill(); g.fillStyle = "#fff"; g.font = "600 34px Txt"; g.fillText("Administrator", 280, 196); b(150, 218, 260, 46, "#fff"); b(364, 218, 46, 46, "#0b3a80"); g.fillStyle = "#0e0c0b"; for (let k = 0; k < Math.min(i, 6); k++) { g.beginPath(); g.arc(176 + k * 26, 241, 7, 0, 7); g.fill(); } if (i > 6) { g.fillStyle = "#ffd9c9"; g.font = "600 28px Txt"; g.fillText("Wrong password", 280, 304); } });
      const g = set(block(1.2, 0.75, 0.05, 0.02, ink, 0, 0.14, 0), decal(1.14, 0.69, face, 0, 0.145, 0.027), block(0.7, 0.42, 0.08, 0.05, ink, 0, 0.14, -0.055), box(0.13, 0.36, 0.04, metal, 0, -0.3, -0.07), block(0.5, 0.3, 0.025, 0.04, metal, 0, -0.475, -0.02)); g.children.at(-1).rotation.x = -Math.PI / 2;
      g.time = 1500; g.play = p => face.show(Math.floor(p * 8.6)); return g;
    },
    // A real one from the eighties: a tube in a deep case, and the keyboard on its own cable.
    "door-ssh"() {
      const lines = ["login: root", "password:", "root@srv:~# id", "uid=0(root)", "root@srv:~# _"], face = screen(480, 360, (g, b, i) => { b(0, 0, 480, 360, "#0a0806"); g.fillStyle = ORANGE; g.font = "36px Mono"; lines.slice(0, 2 + i).forEach((l, k) => g.fillText(l, 34, 72 + k * 56)); }, 1.5);
      const glass = new T.PlaneGeometry(0.68, 0.51, 14, 10), q = glass.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, 0.045 - 0.3 * (q.getX(i) ** 2 + q.getY(i) ** 2)); glass.computeVertexNormals(); const pic = mesh(glass, face, 0, 0.17, 0.2); pic.castShadow = false;
      const back = mesh(new T.CylinderGeometry(0.46, 0.64, 0.5, 4, 1).rotateY(Math.PI / 4).rotateX(-Math.PI / 2).toNonIndexed(), bone, 0, 0.15, -0.2); back.geometry.computeVertexNormals(); back.scale.set(1.04, 0.84, 1);
      const caps = new T.InstancedMesh(new T.BoxGeometry(0.05, 0.03, 0.048), ink, 61), M = new T.Matrix4(); let n = 0; for (let r = 0; r < 4; r++) for (let k = 0; k < 15; k++) caps.setMatrixAt(n++, M.makeTranslation(-0.415 + k * 0.0593, 0.045, -0.095 + r * 0.06)); caps.setMatrixAt(n, M.makeScale(7, 1, 1).setPosition(0, 0.045, 0.145)); caps.frustumCulled = false;
      const board = set(block(0.98, 0.4, 0.05, 0.03, bone, 0, 0, 0.01), caps); board.children[0].rotation.x = -Math.PI / 2; board.rotation.x = 0.1; board.position.set(0, -0.4, 0.5);
      return Object.assign(set(block(0.96, 0.78, 0.17, 0.05, bone, 0, 0.15, 0.115), block(0.78, 0.6, 0.02, 0.05, ink, 0, 0.17, 0.198), pic, back, box(0.6, 0.12, 0.4, grey, 0, -0.29, -0.04), box(0.86, 0.05, 0.5, bone, 0, -0.37, -0.02), dot(ORANGE, 0.4, -0.175, 0.205, 0.014), board, tube([[0.36, -0.37, 0.34], [0.42, -0.385, 0.27], [0.36, -0.37, 0.2]], 0.014, ink)), { time: 1300, play: p => face.show(Math.floor(p * 3.6)) });
    },
    // The page comes out of the slot. The slot stands still, so only the part that is out is drawn.
    "door-web"() {
      const sheet = paint(300, 380, (g, b) => { b(0, 0, 300, 380, "#fffaf0"); g.fillStyle = "#100d0b"; const pad = (x, y, k) => { for (const [a, c, w, h] of [[0, 0, 30, 24], [-37, -31, 11, 15], [-13, -47, 11, 16], [13, -47, 11, 16], [37, -31, 11, 15]]) { g.beginPath(); g.ellipse(x + a * k, y + c * k, w * k, h * k, 0, 0, 7); g.fill(); } }; pad(150, 172, 2); for (let i = 0; i < 3; i++) b(46, 272 + i * 28, i === 2 ? 120 : 208, 11, "#8d8377"); });
      const page = decal(0.56, 0.7, new T.MeshStandardMaterial({ map: sheet, roughness: 0.8, side: 2, emissive: "#fffaf0", emissiveIntensity: 0.12 }), 0, 0, 0); page.geometry.translate(0, -0.35, 0); const out = set(page); out.position.set(0, 0.315, -0.14); out.rotation.x = -1.42;
      const g = set(block(1.08, 0.46, 0.84, 0.05, bone, 0, -0.02, 0), block(1.08, 0.24, 0.28, 0.05, bone, 0, 0.3, -0.28), box(0.7, 0.05, 0.02, ink, 0, 0.32, -0.14), box(1.09, 0.012, 0.845, grey, 0, -0.1, 0), block(0.3, 0.05, 0.02, 0.02, grey, 0, -0.17, 0.42), box(0.72, 0.014, 0.5, grey, 0, 0.212, 0.12), block(0.2, 0.1, 0.02, 0.015, ink, 0.4, 0.31, -0.135), dot("#7dff8a", 0.46, 0.31, -0.12, 0.013), box(1, 0.05, 0.76, ink, 0, -0.27, 0), out);
      g.time = 1100; g.play = p => { const k = smooth(0, 1, p); page.visible = k > 0.01; page.scale.y = Math.max(0.01, k); sheet.repeat.set(1, k); sheet.offset.set(0, 0); }; return g;
    },
    // A power supply, a controller and three modules on a rail. The wires go down into the duct.
    "door-ics"() {
      const g = set(box(1.42, 0.2, 0.03, metal, 0, 0.1, -0.2), box(1.42, 0.03, 0.06, metal, 0, 0.2, -0.17), box(1.42, 0.03, 0.06, metal, 0, 0, -0.17), box(1.42, 0.16, 0.24, bone, 0, -0.5, -0.08)), lamps = [], screws = [];
      for (let i = 0; i < 26; i++) g.add(box(0.022, 0.09, 0.012, grey, -0.67 + i * 0.0536, -0.475, 0.043));
      const pack = (x, w, m, d = 0.42) => { g.add(block(w - 0.012, 0.76, d, 0.02, m, x, 0.1, d / 2 - 0.15)); return d - 0.15; };
      { const z = pack(-0.5, 0.36, bone, 0.4); for (let i = 0; i < 7; i++) g.add(box(0.24, 0.014, 0.004, grey, -0.5, 0.42 - i * 0.03, z)); g.add(box(0.3, 0.12, 0.05, grey, -0.5, -0.2, z)); for (let i = 0; i < 4; i++) screws.push([-0.605 + i * 0.07, -0.2, z + 0.03]); g.add(dot("#7dff8a", -0.5, 0.1, z, 0.022)); }
      { const z = pack(-0.18, 0.28, ink); g.add(box(0.2, 0.12, 0.004, bone, -0.18, 0.36, z)); for (const y of [-0.06, -0.2]) g.add(box(0.13, 0.1, 0.012, metal, -0.18, y, z), box(0.1, 0.07, 0.014, plain("#050404"), -0.18, y, z)); for (let i = 0; i < 4; i++) lamps.push([-0.255 + i * 0.05, 0.22, z, 1]); }
      for (let k = 0; k < 3; k++) { const x = 0.07 + k * 0.2, z = pack(x, 0.2, grey); g.add(box(0.15, 0.34, 0.05, k === 1 ? plain("#c8650a") : bone, x, -0.08, z)); for (let i = 0; i < 6; i++) { lamps.push([x - 0.035, 0.4 - i * 0.045, z, 0], [x + 0.035, 0.4 - i * 0.045, z, 0]); if (i < 4) screws.push([x - 0.03, 0.05 - i * 0.08, z + 0.03], [x + 0.03, 0.05 - i * 0.08, z + 0.03]); }
        ["#d3341d", "#e8e2d7", "#2f6fd0"].forEach((c, i) => g.add(tube([[x - 0.045 + i * 0.045, -0.24, z - 0.01], [x - 0.045 + i * 0.045, -0.31, z + 0.03], [x - 0.045 + i * 0.045, -0.39, 0.1], [x - 0.045 + i * 0.045, -0.46, 0]], 0.011, plain(c), 14))); }
      const M = new T.Matrix4(), many = (list, geo, m) => { const o = new T.InstancedMesh(geo, m, list.length); list.forEach(([x, y, z], i) => o.setMatrixAt(i, M.makeTranslation(x, y, z))); o.frustumCulled = false; g.add(o); return o; }, on = new T.Color("#7dff8a"), off = new T.Color("#2c4a30"), hot = new T.Color("#ff4a2a"); many(screws, new T.CylinderGeometry(0.018, 0.018, 0.02, 10).rotateX(Math.PI / 2), metal); const lights = many(lamps, new T.BoxGeometry(0.034, 0.024, 0.012), flat("#ffffff")); let was;
      g.time = 1600; g.play = p => { const at = Math.floor(p * 16); if (at === was) return; was = at; lamps.forEach((l, i) => lights.setColorAt(i, l[3] ? (p >= 1 && i === 3 ? hot : on) : p >= 1 ? hot : (i * 5 + at * 3) % 7 < (at ? 3 : 2) ? on : off)); lights.instanceColor.needsUpdate = true; }; return g;
    },
    // It rings. The cord goes from the handset around into the side of the phone.
    "door-odds"() {
      const face = screen(300, 170, (g, b, i) => { b(0, 0, 300, 170, i ? "#ffe9cf" : "#4a4038"); if (i) { g.fillStyle = "#0e0c0b"; g.font = "600 40px Txt"; g.fillText("Unknown", 22, 68); g.font = "28px Mono"; g.fillText("calling", 22, 120); } }, 0.9), body = plain("#2b2725", 0.45, 0.15), tilt = -1.12, desk = new T.Group(); desk.rotation.x = tilt;
      desk.add(block(1.06, 0.86, 0.1, 0.05, body), decal(0.42, 0.25, face, 0.2, 0.24, 0.053), block(0.47, 0.3, 0.02, 0.02, ink, 0.2, 0.24, 0.045)); for (let r = 0; r < 4; r++) for (let k = 0; k < 3; k++) desk.add(block(0.09, 0.062, 0.035, 0.012, bone, 0.09 + k * 0.115, 0 - r * 0.085, 0.062)); for (let r = 0; r < 4; r++) desk.add(block(0.055, 0.062, 0.03, 0.012, r ? grey : plain("#d3341d"), 0.45, 0 - r * 0.085, 0.06));
      const hold = new T.Group(); hold.position.set(-0.32, 0, 0.13); hold.add(block(0.15, 0.62, 0.07, 0.03, body, 0, 0, 0.06), block(0.21, 0.23, 0.12, 0.05, body, 0, 0.29, 0.02), block(0.21, 0.23, 0.12, 0.05, body, 0, -0.29, 0.02)); desk.add(box(0.26, 0.8, 0.02, ink, -0.32, 0, 0.05), hold);
      const turns = 15, path = []; for (let i = 0; i <= turns * 10; i++) { const u = i / turns / 10, a = u * turns * Math.PI * 2, r = 0.028 * Math.min(1, u * 12, (1 - u) * 12), b = Math.PI * (0.08 + u * 0.92); path.push([-0.32 - Math.sin(b) * 0.36 + Math.cos(a) * r * Math.sin(b), -0.43 + 0.62 * (1 - Math.cos(b)) / 2 - 0.05 * Math.sin(b) + Math.cos(a) * r * Math.cos(b), 0.1 - 0.075 * u - 0.05 * Math.sin(b) + Math.sin(a) * r]); } desk.add(tube(path, 0.011, body, 240));
      const g = set(desk, box(0.8, 0.3, 0.06, body, 0, -0.12, -0.26)); g.children[1].rotation.x = -0.3; g.time = 1500;
      g.play = p => { face.show(p > 0.02 ? 1 : 0); const ring = p > 0 && p < 1 ? Math.sin(p * 84) * (Math.sin(p * Math.PI * 4) > 0 ? 1 : 0) : 0; hold.rotation.z = ring * 0.035; hold.position.z = 0.13 + Math.abs(ring) * 0.018; }; return g;
    },
  };
};

export const doors = once(() => {
  const all = make(), REST = { "door-windows": [0.12, -0.42], "door-ssh": [0.3, 0.52], "door-web": [0.5, 0.5], "door-ics": [0.2, -0.42], "door-odds": [0.3, 0.34] }, TOUCH = !matchMedia("(hover:hover)").matches;
  const group = id => () => { const g = new T.Group(), m = all[id](); m.play(0); g.add(m); return g; };
  const meet = (o, id) => { const el = $(`[data-ob="${id}"]`); o.row = el.closest(".row"); o.p = 0; o.row.addEventListener("pointerdown", () => { o.came = true; poke(); }); if (TOUCH) new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.came = true; poke(); } }, { rootMargin: "-14% 0px -20% 0px", threshold: 0.9 }).observe(el); };
  return shelf("#doors", Object.fromEntries(Object.keys(REST).map(id => [id, group(id)])), (o, id, now, _, dt) => {
    if (!o.row) meet(o, id); const thing = o.children[0].children[0];
    if (o.came) { o.until = now + 3000; o.came = false; } const open = now < o.until || !TOUCH && o.row.matches(":hover"), was = o.p;
    o.p = still ? +open : clamp(o.p + (open ? dt / thing.time : -dt / 350)); if (o.p !== was || now < o.until) poke(); if (o.p !== was) thing.play(o.p); o.rotation.set(...REST[id], 0);
  }, true);
});
