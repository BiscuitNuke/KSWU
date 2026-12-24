// The tubes of the desk PC: each end sits on a part, each loop is a closed circle of its own, and no tube goes through something.
import { BEND, FIT, FLOOR, TUBE, holes, loops, solids } from "../src/k/pipes.js";
const at = ([x, y, z]) => [x / 100, y / 100, z], add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k), sub = (a, b) => add(a, b, -1), len = a => Math.hypot(...a), unit = a => a.map(v => v / len(a));
/** How far a point is from the outside of a part. Below zero is in it. */
const from = ({ box, drum }, [x, y, z]) => {
  const d = box ? [Math.max(box[0] / 100 - x, x - box[2] / 100), Math.max(box[1] / 100 - y, y - box[3] / 100), Math.max(box[4] - z, z - box[5])] : [Math.hypot(x - drum[0] / 100, z - drum[1]) - drum[2], Math.max(drum[3] / 100 - y, y - drum[4] / 100)];
  return Math.hypot(...d.map(v => Math.max(0, v))) + Math.min(0, Math.max(...d));
};
const walk = pts => pts.slice(1).flatMap((b, i) => { const a = pts[i], n = Math.ceil(len(sub(b, a)) / 0.02); return Array.from({ length: n + 1 }, (_, k) => add(a, sub(b, a), k / n)); });
function check(loops) {
  const problems = [], runs = Object.entries(loops).flatMap(([loop, list]) => list.map(([a, b, ...pts]) => ({ a, b, name: `${loop}, ${a} to ${b}`, pts: pts.map(at) })));
  for (const { name, a, b, pts } of runs) {
    for (const [part, end, next] of [[a, pts[0], pts[1]], [b, pts.at(-1), pts.at(-2)]]) {
      const way = unit(sub(next, end)), gap = from(solids[part], end); if (Math.abs(gap) > 0.01) problems.push(`${name}: the end at ${part} is ${gap.toFixed(2)} away from it`);
      // The whole face of the fitting has to be on the part, and not only its middle.
      const side = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].filter(v => Math.abs(v.reduce((s, x, i) => s + x * way[i], 0)) < 0.5); if (side.some(v => [-FIT, FIT].some(k => from(solids[part], add(add(end, way, -0.035), v, k)) > 0.001))) problems.push(`${name}: the fitting at ${part} hangs over the side of it`);
    }
    pts.slice(1).forEach((p, i) => { const d = sub(p, pts[i]), need = pts.length === 2 ? FIT * 2 + 0.05 : i === 0 || i === pts.length - 2 ? FIT + BEND / 2 : BEND; if (d.filter(v => Math.abs(v) > 1e-6).length !== 1) problems.push(`${name}: a piece that isn't straight`); if (len(d) < need) problems.push(`${name}: a piece of ${len(d).toFixed(2)} has no room for its bend and its fitting`); });
    for (const [part, s] of Object.entries(solids)) { const mine = [part === a && pts[0], part === b && pts.at(-1)].filter(Boolean); if (walk(pts).some(p => !mine.some(m => len(sub(p, m)) <= FIT) && from(s, p) < TUBE)) problems.push(`${name}: goes through ${part}`); }
    if (walk(pts).some(p => Math.abs(p[1] - FLOOR / 100) < 0.011 && !holes.some(([x, z, r]) => Math.hypot(p[0] - x / 100, p[2] - z) + TUBE < r))) problems.push(`${name}: goes through the floor where there is no hole`);
  }
  runs.forEach((r, i) => { for (const q of runs.slice(i + 1)) { const w = walk(q.pts); if (walk(r.pts).some(p => w.some(v => len(sub(p, v)) < TUBE * 2))) problems.push(`${r.name} and ${q.name} run into each other`); } });
  const owner = {}; for (const [loop, list] of Object.entries(loops)) {
    list.forEach(([, b], i) => { const [next] = list[(i + 1) % list.length]; if (solids[b].unit !== solids[next].unit) problems.push(`${loop}: comes in at ${solids[b].unit} and goes on from ${solids[next].unit}`); });
    const units = list.map(([a]) => solids[a].unit); for (const kind of ["reservoir", "radiator", "flow meter", "block"]) if (!units.some(u => u.includes(kind))) problems.push(`${loop}: no ${kind}`);
    for (const u of units) { if (owner[u]) problems.push(`${u} is there twice: in ${owner[u]} and in ${loop}`); owner[u] = loop; }
  }
  return problems;
}
// Then break it in the ways that it was broken before, as a check that sees nothing also passes.
const FAULTS = {
  "a tube that starts in the air": l => l["PC 1"][0].splice(2, 4), "a fitting that stands away from the reservoir": l => { l["PC 1"][4][3][0] += 6; }, "a fitting that floats in front of its part": l => { for (const p of l["PC 1"][1].slice(2)) p[2] = 0.5; },
  "a loop that is open": l => l["PC 2"].pop(), "a tube that goes to the other loop": l => { l["PC 1"][4][1] = "capA"; }, "two tubes in the same place": l => { for (const p of l["PC 2"][2].slice(2)) p[2] = 0.26; }, "a tube through the graphics card": l => { for (const p of l["PC 2"][2].slice(2)) p[2] = -0.05; },
};
export default async () => {
  const problems = check(loops); for (const [what, change] of Object.entries(FAULTS)) { const l = structuredClone(loops); change(l); if (!check(l).length) problems.push(`this check doesn't see ${what}`); }
  for (const [loop, list] of Object.entries(loops)) console.log(`     ${loop}: ${[...list, list[0]].map(([a]) => solids[a].unit).join(" > ")}`);
  return problems;
};
