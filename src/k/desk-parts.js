// What the parts of the desk PC are made of. It is only needed when one of them comes out, so it loads then.
import { T, v3 } from "./stage.js";
import { X, Y, solids } from "./pipes.js";

export function parts({ put, part, drum, hoop, strokes, within, fill, collars, hub, cap, L, F, O, K, frame, rects, row, slot2 }) {
  const P = Math.PI;
  const bars = (list, m = L, w = 0.018) => { const o = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1), m, list.length), d = new T.Group(), a = v3(0, 0, 0), b = v3(0, 0, 0), up = v3(0, 1, 0); list.forEach(([x0, y0, z0, x1, y1, z1], i) => { a.set(X(x0), Y(y0), z0); b.set(X(x1), Y(y1), z1); d.position.lerpVectors(a, b, 0.5); d.scale.set(w, a.distanceTo(b) + w * 0.5, w); d.quaternion.setFromUnitVectors(up, b.sub(a).normalize()); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.frustumCulled = false; return put(o); };
  const edge = (x0, y0, z0, x1, y1, z1) => [[x0, y0, z0, x1, y1, z0], [x0, y0, z1, x1, y1, z1]], each = row;
  // Fans, all with one call for the blades: seven of them, a hub, a ring and four screws. `way` is where they blow.
  const fans = (list, way, r) => {
    const leaf = new T.Shape(); leaf.moveTo(0.24, -0.1); leaf.quadraticCurveTo(0.62, -0.34, 0.93, -0.2); leaf.lineTo(0.95, 0.12); leaf.quadraticCurveTo(0.6, 0.02, 0.27, 0.16); leaf.closePath(); const turn = new T.Group(); turn.quaternion.setFromUnitVectors(v3(0, 0, 1), way);
    const set = (geo, m, places) => { const o = new T.InstancedMesh(geo, m, list.length * places.length), d = new T.Group(); let n = 0; for (const at of list) for (const [x, y, z, a, k] of places) { d.position.set(x * r, y * r, z).applyQuaternion(turn.quaternion).add(at); d.quaternion.copy(turn.quaternion); d.rotateZ(a); d.scale.setScalar(k * r); d.updateMatrix(); o.setMatrixAt(n++, d.matrix); } o.frustumCulled = false; return put(o); };
    set(new T.CircleGeometry(1, 40), fill, [[0, 0, 0.006, 0, 1]]); set(new T.ShapeGeometry(leaf, 5), F, each(7, i => [0, 0, 0.014, i / 7 * P * 2, 1])); set(new T.RingGeometry(0.97, 1.03, 48), L, [[0, 0, 0.018, 0, 1]]); set(new T.RingGeometry(0.2, 0.25, 28), K, [[0, 0, 0.02, 0, 1]]); set(new T.RingGeometry(0.045, 0.085, 14), L, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [x * 0.92, y * 0.92, 0.018, 0, 1]));
  };
  const rings = (list, z, out = 0.05, m = L) => { const o = new T.InstancedMesh(new T.RingGeometry(out * 0.55, out, 18), m, list.length), d = new T.Group(); list.forEach(([x, y], i) => { d.position.set(X(x), Y(y), z); d.updateMatrix(); o.setMatrixAt(i, d.matrix); }); o.frustumCulled = false; return put(o); };
  const tank = (cx, w) => {       // a pump with its reservoir: a fill cap with a grip, the seams, and the screws that hold the pump. Nothing on it turns
    const x = X(cx), z = -0.05, R = w / 200;
    drum(0.13, 146, 160, cap, x - 0.18, z, 30); hoop(0.13, 146, x - 0.18, z, K); hoop(0.13, 159, x - 0.18, z, L); bars(each(16, i => { const a = i / 16 * P * 2, u = cx - 18 + Math.cos(a) * 13.4, d = z + Math.sin(a) * 0.134; return [u, 148, d, u, 158, d]; }), L, 0.012);
    for (const y of [196, 578]) hoop(R + 0.02, y, x, z, K, 0.016); bars(each(8, i => { const a = (i + 0.5) / 8 * P * 2, u = cx + Math.cos(a) * (R + 0.02) * 100, d = z + Math.sin(a) * (R + 0.02); return [u, 584, d, u, 606, d]; }), F, 0.03); bars([[cx, 200, z - 0.2, cx, 560, z - 0.2]], F, 0.05);
  };
  const MORE = {
    roof() { fans(each(4, i => v3(X(306 + i * 183), Y(44), -0.1)), v3(0, 1, 0), 0.7); bars(each(4, i => [214 + i * 183 + 1, 43.4, -0.9, 214 + i * 183 + 1, 43.4, 0.7]).slice(1), L); bars(each(46, i => [250 + i * 12.6, 140.5, -0.8, 250 + i * 12.6, 140.5, 0.32]), F, 0.014); bars([...edge(236, 116, 0.426, 236, 140, -0.9), ...edge(844, 116, 0.426, 844, 140, -0.9), [236, 140.6, -0.9, 236, 140.6, 0.42], [844, 140.6, -0.9, 844, 140.6, 0.42]], K); rings([[225, 128], [855, 128]], 0.43, 0.045); },
    side() { fans(each(3, i => v3(X(947), Y(225 + i * 172), -0.14)), v3(1, 0, 0), 0.7); bars([140, 311, 483, 654].map(y => [947, y, -0.9, 947, y, 0.62]), L); bars(each(38, i => [875.4, 216 + i * 11.4, -0.8, 875.4, 216 + i * 11.4, 0.36]), F, 0.014); bars([[875, 212, -0.9, 875, 212, 0.62], [875, 646, -0.9, 875, 646, 0.62]], K); },
    pc1() {
      const z = -0.79; rings([282, 418, 538].flatMap(x => [154, 320, 477].map(y => [x, y])), z, 0.042, K); rings([[312, 204], [384, 204], [312, 276], [384, 276]], -0.4, 0.035, K);
      // Around the socket: chokes, the traces to the memory and its latches. On the right edge: power, USB and SATA. Below: the other slots, the battery, sound and the headers.
      rects([...each(7, i => [308 + i * 13, 183, 317 + i * 13, 192]), ...each(6, i => [290, 196 + i * 13, 299, 205 + i * 13])], z, L); strokes(each(12, i => [398, 206 + i * 6, 462, 190 + i * 8]), z, F, 0.012); strokes(each(4, i => [[469 + i * 15, 163, 477 + i * 15, 163], [469 + i * 15, 316, 477 + i * 15, 316]]).flat(), z, K, 0.035);
      part(529, 190, 541, 250, 1, -0.8, -0.66); rects(each(12, i => [531, 192.5 + i * 4.7, 535, 195.5 + i * 4.7]).concat(each(12, i => [536, 192.5 + i * 4.7, 540, 195.5 + i * 4.7])), -0.65, F, 0.008); part(420, 151, 450, 160, 1, -0.8, -0.68); strokes(each(4, i => [424 + i * 7, 155, 428 + i * 7, 155]), -0.67, F, 0.03);
      for (let i = 0; i < 4; i++) part(530, 346 + i * 22, 543, 364 + i * 22, 1, -0.8, -0.68, L, 0.014); strokes(each(4, i => [534, 350 + i * 22, 534, 360 + i * 22]), -0.67, F, 0.03);
      slot2(292, 362, 398); slot2(292, 462, 398); rings([[410, 432]], z, 0.09); for (const [a, b] of [[-0.68, -0.48], [-0.38, -0.18]]) { bars([[290, 430.5, a, 384, 430.5, a], [290, 430.5, b, 384, 430.5, b], [290, 430.5, a, 290, 430.5, b], ...each(3, i => [316 + i * 24, 430.5, a, 316 + i * 24, 430.5, b])], K, 0.014); bars([[384, 430.5, a, 384, 430.5, b]], O, 0.04); }   // two sticks lie on the M.2 card
      rings(each(5, i => [282, 380 + i * 14]), z, 0.04); rects([[288, 334, 306, 350], [320, 334, 334, 344], [440, 334, 470, 350]], z, F); strokes(each(9, i => [296 + i * 26, 477, 312 + i * 26, 477]), z, O, 0.03); strokes(each(6, i => [430 + i * 5, 386, 430 + i * 5, 330 - i * 3]), z, F, 0.012);
      // The ports at the back, on the left edge.
      bars(each(6, i => [274, 162 + i * 17, -0.62, 274, 172 + i * 17, -0.62]), K, 0.05);
    },
    gpu() {
      // Its face looks down in the case. So it is drawn lying: here x is along the card, y goes from the front (365) to the slot (475).
      const face = new T.Group(); face.rotation.x = P / 2; face.position.y = Y(398) - 0.004; put(face);
      within(face, () => {
        const low = -0.262; frame(262, 369, 506, 469, 6, 0, K, 0.026); frame(269, 376, 499, 462, 4, 0.002, F, 0.012);
        // The chip under its fins, eight memory chips around it, and the power stages on both sides.
        frame(338, 394, 394, 450, 3, 0.004, O, 0.026); strokes(each(12, i => [344 + i * 4, 399, 344 + i * 4, 445]), 0.004, K, 0.013); rects([...[0, 1, 2].flatMap(i => [[312, 392 + i * 21, 329, 409 + i * 21], [403, 392 + i * 21, 420, 409 + i * 21]]), [344, 377, 361, 389], [371, 377, 388, 389]], 0.004, L, 0.016);
        rects([...each(8, i => [276, 379 + i * 10.2, 285, 387 + i * 10.2]), ...each(8, i => [458, 379 + i * 10.2, 467, 387 + i * 10.2]), ...each(8, i => [474, 379 + i * 10.2, 488, 387 + i * 10.2])], 0.004, F, 0.012);
        // The coolant: in at the first port, through the fins, past the power stages and out at the second.
        strokes([[366, 370, 366, 396], [366, 448, 366, 456], [300, 456, 446, 456], [300, 384, 300, 456], [446, 370, 446, 456]], 0.008, hub, 0.055);
        rings([[268, 375], [500, 375], [268, 463], [500, 463], [330, 463], [430, 463], [330, 383], [430, 383]], 0.01, 0.034, K);
        // The board itself, wider than the block, with the gold contacts at the slot and the power socket at the front.
        frame(244, 365, 526, 475, 2, low, L, 0.022); rects([...each(5, i => [511, 372 + i * 12, 520, 380 + i * 12]), [249, 372, 257, 392], [249, 420, 257, 440]], low, F, 0.012); rings([[515, 440], [515, 454], [253, 456]], low, 0.045);
        part(292, 475, 398, 483, 1, low - 0.04, low, F, 0.012); strokes(each(24, i => [295 + i * 4 + (i > 3 ? 6 : 0), 476, 295 + i * 4 + (i > 3 ? 6 : 0), 482]), low + 0.004, O, 0.024); part(476, 356, 504, 367, 1, low - 0.02, low + 0.1); rects(each(6, i => [479 + i * 4, 359, 481.5 + i * 4, 364]), low + 0.11, K, 0.008);
        // The bracket with its ports, on the left.
        bars(each(4, i => [234, 372 + i * 20, -0.12, 234, 386 + i * 20, -0.12]), L, 0.06);
      });
    },
    pc2() {
      const z = -0.79; rings([[242, 514], [417, 514], [242, 689], [417, 689]], z, 0.042, K); rings([[284, 568], [356, 568], [284, 640], [356, 640]], -0.4, 0.035, K); rects([...each(7, i => [268 + i * 13, 536, 277 + i * 13, 545]), [264, 656, 330, 678], [336, 656, 352, 672]], z, L); strokes(each(9, i => [368, 572 + i * 7, 383, 566 + i * 9]), z, F, 0.012);
      part(414, 560, 422, 612, 1, -0.8, -0.66); strokes(each(10, i => [416, 564 + i * 5, 420, 564 + i * 5]), -0.65, F, 0.02); strokes(each(2, i => [[387 + i * 15, 527, 395 + i * 15, 527], [387 + i * 15, 680, 395 + i * 15, 680]]).flat(), z, K, 0.035); rings([[250, 622], [250, 640]], z, 0.05); strokes(each(4, i => [240, 520 + i * 20, 240, 532 + i * 20]), -0.41, F, 0.03);
    },
    flow1: () => meter("flow1"), flow2: () => meter("flow2"), resA: () => tank(676, 80), resB: () => tank(796, 80),
  };
  const meter = name => { const [x0, y0, x1, y1, a, b] = solids[name].box, x = (x0 + x1) / 2, y = (y0 + y1) / 2; bars([[x0 + 10, y0, 1], [x1 - 10, y0, 1], [x0 + 10, y1, 1], [x1 - 10, y1, 1]].map(([u, v]) => [u, v, a, u, v, b]), L); const o = put(new T.Mesh(new T.RingGeometry(0.245, 0.27, 48), K)); o.position.set(X(x), Y(y), b + 0.012); const back = put(new T.Mesh(new T.RingGeometry(0.2, 0.24, 40), L)); back.position.set(X(x), Y(y), a - 0.004); bars(each(12, i => { const q = i / 12 * P * 2; return [x + Math.cos(q) * 25, y + Math.sin(q) * 25, b + 0.012, x + Math.cos(q) * 28, y + Math.sin(q) * 28, b + 0.012]; }), F, 0.014); };
  return MORE;
}
