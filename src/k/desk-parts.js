// What the parts of the desk PC are made of. It is only needed when one of them comes out, so it loads then.
import { T, v3 } from "./stage.js";
import { X, Y, solids } from "./pipes.js";

export function parts({ put, part, drum, hoop, strokes, within, fill, collars, hub, cap, L, F, O, K, slab, chip }) {
  const P = Math.PI;
  const bars = (list, m = L, w = 0.018) => { const o = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), m, list.length), d = new T.Group(), a = v3(0, 0, 0), b = v3(0, 0, 0), up = v3(0, 1, 0); list.forEach(([x0, y0, z0, x1, y1, z1], i) => { a.set(X(x0), Y(y0), z0); b.set(X(x1), Y(y1), z1); d.position.lerpVectors(a, b, 0.5); d.scale.set(w, a.distanceTo(b) + w * 0.5, w); d.quaternion.setFromUnitVectors(up, b.sub(a).normalize()); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.frustumCulled = false; return put(o); };
  const edge = (x0, y0, z0, x1, y1, z1) => [[x0, y0, z0, x1, y1, z0], [x0, y0, z1, x1, y1, z1]], each = (n, f) => Array.from({ length: n }, (_, i) => f(i));
  // Fans, all with one call for the blades: seven of them, a hub, a ring and four screws. `way` is where they blow.
  const fans = (list, way, r) => {
    const leaf = new T.Shape(); leaf.moveTo(0.24, -0.1); leaf.quadraticCurveTo(0.62, -0.34, 0.93, -0.2); leaf.lineTo(0.95, 0.12); leaf.quadraticCurveTo(0.6, 0.02, 0.27, 0.16); leaf.closePath(); const turn = new T.Group(); turn.quaternion.setFromUnitVectors(v3(0, 0, 1), way);
    const set = (geo, m, places) => { const o = new T.InstancedMesh(geo, m, list.length * places.length), d = new T.Group(); let n = 0; for (const at of list) for (const [x, y, z, a, k] of places) { d.position.set(x * r, y * r, z).applyQuaternion(turn.quaternion).add(at); d.quaternion.copy(turn.quaternion); d.rotateZ(a); d.scale.setScalar(k * r); d.updateMatrix(); o.setMatrixAt(n++, d.matrix); } o.frustumCulled = false; return put(o); };
    set(new T.CircleGeometry(1, 40), fill, [[0, 0, 0.006, 0, 1]]); set(new T.ShapeGeometry(leaf, 5), F, each(7, i => [0, 0, 0.014, i / 7 * P * 2, 1])); set(new T.RingGeometry(0.97, 1.03, 48), L, [[0, 0, 0.018, 0, 1]]); set(new T.RingGeometry(0.2, 0.25, 28), K, [[0, 0, 0.02, 0, 1]]); set(new T.RingGeometry(0.045, 0.085, 14), L, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * 0.92, y * 0.92, 0.018, 0, 1]));
  };
  const rings = (list, z, out = 0.05, m = L) => { const o = new T.InstancedMesh(new T.RingGeometry(out * 0.55, out, 18), m, list.length), d = new T.Group(); list.forEach(([x, y], i) => { d.position.set(X(x), Y(y), z); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.frustumCulled = false; return put(o); };
  const tank = (cx, w) => {       // a pump with its reservoir: the wheel behind its window, a fill cap with a grip, the seams and the screws
    const x = X(cx), z = -0.05, R = w / 200, by = z + R + 0.1; const face = put(new T.Mesh(new T.CylinderGeometry(0.25, 0.25, 0.1, 40).rotateX(P / 2), collars)); face.position.set(x, Y(628), by - 0.03); const wine = put(new T.Mesh(new T.CircleGeometry(0.2, 36), hub)); wine.position.set(x, Y(628), by + 0.024); fans([v3(x, Y(628), by + 0.018)], v3(0, 0, 1), 0.2);
    drum(0.13, 146, 160, cap, x - 0.18, z, 30); hoop(0.13, 146, x - 0.18, z, K); hoop(0.13, 159, x - 0.18, z, L); bars(each(16, i => { const a = i / 16 * P * 2, u = cx - 18 + Math.cos(a) * 13.4, d = z + Math.sin(a) * 0.134; return [u, 148, d, u, 158, d]; }), L, 0.012);
    for (const y of [196, 578]) hoop(R + 0.02, y, x, z, K, 0.016); bars(each(8, i => { const a = (i + 0.5) / 8 * P * 2, u = cx + Math.cos(a) * (R + 0.02) * 100, d = z + Math.sin(a) * (R + 0.02); return [u, 584, d, u, 606, d]; }), F, 0.03); bars([[cx, 200, z - 0.2, cx, 560, z - 0.2]], F, 0.05);
  };
  const MORE = {
    roof() { fans(each(4, i => v3(X(306 + i * 183), Y(44), -0.1)), v3(0, 1, 0), 0.7); bars(each(4, i => [214 + i * 183 + 1, 43.4, -0.9, 214 + i * 183 + 1, 43.4, 0.7]).slice(1), L); bars(each(46, i => [250 + i * 12.6, 140.5, -0.8, 250 + i * 12.6, 140.5, 0.32]), F, 0.014); bars([...edge(236, 116, 0.426, 236, 140, -0.9), ...edge(844, 116, 0.426, 844, 140, -0.9), [236, 140.6, -0.9, 236, 140.6, 0.42], [844, 140.6, -0.9, 844, 140.6, 0.42]], K); rings([[225, 128], [855, 128]], 0.43, 0.045); },
    side() { fans(each(3, i => v3(X(947), Y(225 + i * 172), -0.14)), v3(1, 0, 0), 0.7); bars([140, 311, 483, 654].map(y => [947, y, -0.9, 947, y, 0.62]), L); bars(each(38, i => [875.4, 216 + i * 11.4, -0.8, 875.4, 216 + i * 11.4, 0.36]), F, 0.014); bars([[875, 212, -0.9, 875, 212, 0.62], [875, 646, -0.9, 875, 646, 0.62]], K); },
    pc1() {
      part(284, 186, 416, 308, 8, -0.795, -0.74, O, 0.02); rings([[297, 199], [403, 199], [297, 295], [403, 295]], 0.39, 0.045, K); rings([[283, 163], [598, 163], [283, 319], [598, 319], [440, 163]], -0.79, 0.045);
      for (const y of [262, 280, 298]) { part(428, y, 490, y + 8, 1, -0.8, -0.72); strokes([[432, y + 4, 486, y + 4]], -0.712, F); } part(420, 164, 492, 176, 2, -0.8, -0.55); strokes(each(9, i => [426 + i * 7.5, 166, 426 + i * 7.5, 174]), -0.54, L, 0.012); part(566, 200, 602, 240, 2, -0.8, -0.72); rings([[584, 220]], -0.71, 0.1);
      strokes(each(4, i => [502 + i * 15, 311, 508 + i * 15, 311]), -0.288, O, 0.04); strokes(each(4, i => [505 + i * 15, 210, 505 + i * 15, 300]), -0.29, F, 0.04); bars(each(4, i => [500 + i * 15, 164, -0.55, 510 + i * 15, 164, -0.55]), K, 0.03);
      const chips = new T.Group(); slab.add(chips); chip(chips); within(chips, () => { for (const x of [390, 462]) { part(x, 439, x + 62, 453, 1, 0, 0.05); strokes([[x + 4, 446, x + 10, 446]], 0.06, O, 0.07); strokes(each(3, i => [x + 20 + i * 14, 446, x + 28 + i * 14, 446]), 0.06, L, 0.06); } });
    },
    gpu() {
      strokes([[262, 393, 300, 393], [300, 393, 300, 383], [300, 383, 340, 383], [340, 383, 340, 403], [340, 403, 380, 403], [380, 403, 380, 393], [380, 393, 396, 393], [500, 393, 520, 393], [520, 393, 520, 383], [520, 383, 556, 383], [556, 383, 556, 403], [556, 403, 588, 403]], 0.036, hub, 0.05);
      rings([[250, 380], [250, 406], [594, 380], [594, 406], [390, 380], [506, 380]], 0.036, 0.035); rings([[404, 396], [492, 396], [404, 420], [492, 420]], 0.63, 0.035); strokes(each(24, i => [300 + i * 4.2, 413, 300 + i * 4.2, 418]), -0.6, O, 0.024); part(300, 411, 402, 419, 1, -0.66, -0.61);
      bars(each(26, i => [262 + i * 13, 351.4, -0.72, 262 + i * 13, 351.4, -0.12]), F, 0.014); part(238, 346, 244, 430, 1, -0.8, 0.1, K); bars(each(3, i => [237.4, 372 + i * 16, -0.6, 237.4, 372 + i * 16, -0.3]), L, 0.07);
    },
    pc2() { rings([[237, 615], [237, 691], [483, 615], [483, 691]], -0.24, 0.045); rings([[250, 626], [358, 626], [250, 644], [358, 644]], 0.27, 0.03, K); part(238, 614, 370, 656, 4, -0.248, -0.2, O, 0.02); part(376, 658, 432, 666, 1, -0.25, -0.18); strokes([[380, 662, 428, 662]], -0.17, F); for (const y of [622, 640]) part(472, y, 489, y + 13, 1, -0.25, -0.08); part(376, 616, 428, 628, 2, -0.25, -0.1); strokes(each(7, i => [381 + i * 7, 618, 381 + i * 7, 626]), -0.09, L, 0.012); strokes(each(2, i => [441 + i * 14, 667, 448 + i * 14, 667]), -0.01, O, 0.035); },
    flow1: () => meter("flow1"), flow2: () => meter("flow2"), resA: () => tank(676, 80), resB: () => tank(796, 80),
  };
  const meter = name => { const [x0, y0, x1, y1, a, b] = solids[name].box, x = (x0 + x1) / 2, y = (y0 + y1) / 2; bars([[x0 + 10, y0, 1], [x1 - 10, y0, 1], [x0 + 10, y1, 1], [x1 - 10, y1, 1]].map(([u, v]) => [u, v, a, u, v, b]), L); const o = put(new T.Mesh(new T.RingGeometry(0.245, 0.27, 48), K)); o.position.set(X(x), Y(y), b + 0.012); const back = put(new T.Mesh(new T.RingGeometry(0.2, 0.24, 40), L)); back.position.set(X(x), Y(y), a - 0.004); bars(each(12, i => { const q = i / 12 * P * 2; return [x + Math.cos(q) * 25, y + Math.sin(q) * 25, b + 0.012, x + Math.cos(q) * 28, y + Math.sin(q) * 28, b + 0.012]; }), F, 0.014); };
  return MORE;
}
