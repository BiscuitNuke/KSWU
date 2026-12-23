// The network under "Where I work": what stands where, and how it is linked. It is a drawing of the job, not a map of a real place.
// No 3D in here, so a test can follow each link.
export const KINDS = { ap: "access point", sw: "switch", core: "core switch", tower: "cell tower" };
// Each switch has its access points around it. Towers stand at the back. A phone has less room, so it gets fewer and larger things.
const WIDE = { size: 1, core: [0.1, 0.9], towers: [[-8.6, -5.4], [-3.1, -6.8], [3.7, -6.4], [9.2, -5]], groups: [
  [[-4.3, 2.1], [[-5.6, 3.2], [-2.7, 3.1], [-6.2, 1.2]]], [[-6.2, -1.5], [[-8.4, -0.9], [-7.8, -2.6], [-5.3, -2.9], [-4.3, -0.6]]], [[-0.7, -3], [[-2.6, -2.3], [-1.9, -4.2], [0.7, -4.3], [1.4, -2.2]]],
  [[4, 2.3], [[2.4, 3.3], [5.3, 3.4], [6.2, 1.3]]], [[6.1, -1.7], [[4, -0.7], [4.7, -3.1], [7.9, -2.9], [8.4, -0.8]]]] };
const PHONE = { size: 1.35, core: [0, 1.2], towers: [[-3.6, -5], [3.9, -5.6]], groups: [[[-2.7, 0], [[-4.3, -1.9], [-2.9, 2.7]]], [[2.8, -0.2], [[4.5, -2.1], [3, 2.7]]], [[0.1, -3], [[-1.8, -4], [1.7, -3.9]]]] };
/** A link runs along the ground with one bend of 45 degrees, as the traces on a board do. */
const bend = ([ax, az], [bx, bz]) => { const dx = bx - ax, dz = bz - az, d = Math.min(Math.abs(dx), Math.abs(dz)), mid = [ax + Math.sign(dx) * d, az + Math.sign(dz) * d]; return [[ax, az], mid, [bx, bz]].filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 0.01); };
/** All things and links. `up` is the next one on the way to the core. A link holds [x, y, z] points, from the thing to its `up`. */
export function net(phone) {
  const { size, core, towers, groups } = phone ? PHONE : WIDE, nodes = [{ kind: "core", x: core[0], z: core[1], up: -1 }], add = (kind, [x, z], up) => nodes.push({ kind, x, z, up }) - 1, mast = 2.75 * size, Y = 0.05;
  for (const [at, aps] of groups) { const sw = add("sw", at, 0); for (const ap of aps) add("ap", ap, sw); }
  // The towers talk to each other over the air. The one that is nearest to the core has the cable.
  const near = towers.reduce((a, t, i) => Math.abs(t[0] - core[0]) < Math.abs(towers[a][0] - core[0]) ? i : a, 0), first = nodes.length; towers.forEach((t, i) => add("tower", t, i === near ? 0 : first + i + Math.sign(near - i)));
  const links = nodes.flatMap((n, i) => { if (n.up < 0) return []; const to = nodes[n.up], air = n.kind === "tower" && to.kind === "tower"; return [{ from: i, air, pts: air ? [[n.x, mast, n.z], [to.x, mast, to.z]] : [...(n.kind === "tower" ? [[n.x, mast, n.z]] : []), ...bend([n.x, n.z], [to.x, to.z]).map(([x, z]) => [x, Y, z])] }]; });
  return { size, mast, nodes, links };
}
/** The things from one to the core, itself first. */
export const way = (nodes, i) => { const out = []; for (; i >= 0 && out.length < 9; i = nodes[i].up) out.push(i); return out; };
