// One small object for each project. Rows show them, on Home and on the projects page.
import { T, still, mesh, box, hot, steel, once, shelf } from "./stage.js";
import { bezel, clover, n2copy } from "./gear.js";

/* ── Builds: one object per row, placed on the row in pixels ── */

const work = once(() => {
  const group = (...m) => { const g = new T.Group(); g.add(...m); return g; }, turned = (o, x, y = 0, z = 0) => { o.rotation.set(x, y, z); return o; };
  const make = {
    honeypot() { const jar = mesh(new T.LatheGeometry([[0, -0.4], [0.27, -0.4], [0.4, -0.2], [0.42, 0.02], [0.33, 0.22], [0.24, 0.27], [0.29, 0.36], [0.24, 0.36], [0.2, 0.3], [0, 0.3]].map(p => new T.Vector2(...p)), 28), steel), h = [mesh(new T.CylinderGeometry(0.225, 0.225, 0.03, 24), hot, 0, 0.34)]; [[0.2, 0.3], [1.5, 0.18], [3.6, 0.38], [5, 0.22]].forEach(([a, l]) => { const d = mesh(new T.CylinderGeometry(0.035, 0.05, l, 10), hot, Math.cos(a) * 0.31, 0.32 - l / 2, Math.sin(a) * 0.31), b = mesh(new T.SphereGeometry(0.055, 10, 10), hot, Math.cos(a) * 0.33, 0.32 - l, Math.sin(a) * 0.33); h.push(d, b); }); return group(jar, ...h); },
    raskal() { const g = n2copy(); g.scale.setScalar(0.44); g.position.set(0, -0.3, -0.05); return group(g); },
    hamlab() { const g = new T.Group(); for (let i = 0; i < 4; i++) { const u = group(box(1.1, 0.19, 0.95, steel, 0, 0, 0), bezel(i + 1, i < 3)); u.children[1].position.z = 0.482; u.position.set(i === 1 ? 0.07 : 0, 0.39 - i * 0.26, i === 1 ? 0.2 : 0); g.add(u); } g.scale.setScalar(0.72); return group(g); },
    raskalai() { const pins = []; for (let i = 0; i < 7; i++) for (const k of [-1, 1]) { pins.push(box(0.04, 0.03, 0.12, hot, -0.27 + i * 0.09, 0, k * 0.42), box(0.12, 0.03, 0.04, hot, k * 0.42, 0, -0.27 + i * 0.09)); } return turned(group(box(0.72, 0.1, 0.72, steel, 0, 0, 0), box(0.36, 0.05, 0.36, hot, 0, 0.07, 0), ...pins), 0.75); },
    hambot() { return group(clover(1.12)); },
    "flight-wall"() { const wing = (pts, y, z) => { const h = new T.Shape(); pts.forEach(([x, v], i) => i ? h.lineTo(x, v) : h.moveTo(x, v)); const m = mesh(new T.ExtrudeGeometry(h, { depth: 0.025, bevelEnabled: false }), steel, 0, y, z); m.rotation.x = Math.PI / 2; return m; }; const body = turned(mesh(new T.CylinderGeometry(0.075, 0.06, 0.78, 14), steel), Math.PI / 2), nose = turned(mesh(new T.ConeGeometry(0.075, 0.16, 14), hot, 0, 0, 0.47), Math.PI / 2), fin = box(0.02, 0.2, 0.13, hot, 0, 0.13, -0.33); return turned(group(body, nose, fin, wing([[-0.5, -0.12], [0, 0.12], [0.5, -0.12], [0.5, -0.2], [0, -0.06], [-0.5, -0.2]], 0, 0), wing([[-0.2, -0.36], [0, -0.26], [0.2, -0.36], [0.2, -0.41], [0, -0.37], [-0.2, -0.41]], 0.02, 0)), 0.62, 0, 0.22); },
  };
  return shelf("#work", make, (o, id, now, k, dt) => { o.a += dt * (0.00045 + k * 0.0042); o.rotation.set(id === "hambot" ? 0.05 : 0.32, still ? 0.4 : o.a, 0); });
});

export { work };
