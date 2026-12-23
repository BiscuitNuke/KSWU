// The network under "Where I work": what stands where, how it is linked, and the quiet blocks around it. HamLab stands in the middle. It is a drawing, and the city is made up.
// No 3D in here, so a test can follow each link.
// Each place is [u, v] as the eye sees it: u goes to the right and v comes nearer. The streets are turned by TURN, and the network follows them.
export const TURN = 0.46, KINDS = ["lab", "sw", "ap", "tower"];
const C = Math.cos(TURN), S = Math.sin(TURN), turned = ([u, v]) => [u * C - v * S, u * S + v * C];
// Each switch has its access points beside it. The towers stand far back.
const WIDE = { towers: [[-8.6, -5.6], [9, -5.8]], groups: [[[-4.4, 1.7], [[-6.9, 3], [-7.3, 0.2]]], [[4.5, 2.1], [[7.1, 2.6], [7.6, 0.4]]], [[3.6, -3.4], [[6.2, -3.3], [1.9, -6]]]] };
const PHONE = { towers: [[-3.2, -5.4]], groups: [[[-2.5, 1.7], [[-3.2, -0.9], [-1.3, 3.7]]], [[2.5, 1.5], [[3.2, -1.2], [2.6, 3.6]]]] };
export const LOW = 0.05;   // how high the cables lie
/** A cable runs along the streets with one bend of 45 degrees. */
const bend = ([ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, d = Math.min(Math.abs(dx), Math.abs(dz)), mid = [ax + Math.sign(dx) * d, az + Math.sign(dz) * d]; return [[ax, az], mid, [bx, bz]].filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 0.01); };
/** All things and links. `up` is the next one on the way to the rack. The cables of the towers go in at the back, so no two lie on each other. A link holds [x, y, z] points, from the thing to its `up`. */
export function net(phone) {
  const { towers, groups } = phone ? PHONE : WIDE, nodes = [], add = (kind, at, up) => { const [x, z] = turned(at); return nodes.push({ kind, u: at[0], v: at[1], x, z, up }) - 1; };
  add("lab", [0, 0], -1); for (const [at, aps] of groups) { const sw = add("sw", at, 0); for (const ap of aps) add("ap", ap, sw); } for (const t of towers) add("tower", t, 0);
  return { nodes, links: nodes.flatMap((n, i) => n.up < 0 ? [] : [{ from: i, pts: bend([n.x, n.z], [nodes[n.up].x, nodes[n.up].z - (n.kind === "tower" ? 0.6 : 0)]).map(([x, z]) => [x, LOW, z]) }]) };
}
/** The things from one to the core, itself first. */
export const way = (nodes, i) => { const out = []; for (; i >= 0 && out.length < 9; i = nodes[i].up) out.push(i); return out; };
/** How far a block at x, z is from the nearest cable. */
const clear = (links, x, z) => Math.min(...links.flatMap(l => l.pts.slice(1).map(([bx, , bz], i) => { const [ax, , az] = l.pts[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - ax - dx * t, z - az - dz * t); })));
/** The city: [x, z, width, height, depth, light] for each block. It is low, in three tones of grey, and it keeps away from the rack and the cables. The same one comes out each time. */
export function city(nodes, links) {
  let seed = 51; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, out = [];
  for (let i = -22; i < 23; i++) for (let k = -22; k < 23; k++) {
    const x = i * 1.25 + Math.floor(i / 3) * 0.5, z = k * 1.05 + Math.floor(k / 2) * 0.45, w = 0.75 + rnd() * 0.35, d = 0.6 + rnd() * 0.3, h = 0.12 + rnd() ** 2 * 0.75, tone = [0.055, 0.08, 0.115][rnd() * 3 | 0], u = x * C + z * S, v = z * C - x * S;
    if (v > 7 || v < -17 || Math.abs(u) > 22 || Math.hypot(u, v * 1.1) < 3.6 || clear(links, x, z) < 0.85 || nodes.some(n => Math.hypot(x - n.x, z - n.z) < 1.5)) continue;
    out.push([x, z, w, Math.min(h, v > 1 ? 0.3 : 1), d, tone]);
  }
  return out;
}
