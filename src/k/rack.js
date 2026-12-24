// N1, the rack: every unit in its place, the cabinet, the patch leads, the rails and the fans. Home takes it apart, and the HamLab page goes through its layers.
import { T, ORANGE, clamp, v3, world, mesh, box, poke } from "./stage.js";
import { deep, fuse, host, railed, rotor, U, TOP, WIDE, DEEP, skin, face, parts, trim, portX, bezel, facePlate, insides } from "./gear.js";
import { DUCT, LEADS, end } from "./ports.js";

// Light that runs inside a cable. It is drawn in the material, so it bends with the cable and costs no draw call. One light every `far`, in one direction or both.
export const live = (color, glow, hot) => { const m = new T.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.05, emissive: glow }), u = { run: { value: new T.Vector4(1, 0, 0, 0) }, hot: { value: new T.Color(hot) }, two: { value: 1 } }; m.defines.USE_UV = ""; m.userData = u;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 run;uniform vec3 hot;uniform float two;float dot1(float x){x=fract(x+.5)-.5;return exp(-x*x*420.);}").replace("#include <emissivemap_fragment>", "float core=pow(max(0.,dot(normal,normalize(vViewPosition))),1.4);totalEmissiveRadiance+=hot*core*run.w*(dot1(vUv.x*run.x-run.y)+two*dot1(vUv.x*run.x+run.z));"); }; return m; };

/** `units` is the list from lib/home.ts: slot, height, kind, name. `look(i)` says what the i-th server looks like now: dell runs, parked is dark, unsure is one that nobody knows about. It is asked again after each ksw:lab. */
export function makeRack(units, look) {
  // Powder coat. Near black against the orange, graphite once the page turns black, so the edges always read.
  const coat = new T.MeshStandardMaterial({ color: "#3f3e40", metalness: 0.35, roughness: 0.46, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const s = world(true), g = new T.Group(), frame = new T.Group(), all = []; s.add(g); g.add(frame);
  const wires = () => new T.LineBasicMaterial({ color: ORANGE, transparent: true, opacity: 0 });
  const mid = TOP - 24 * U;
  for (const k of [-1, 1]) { frame.add(box(0.07, 5, 0.09, coat, k * 0.61, mid, -0.053), box(0.05, 5, DEEP + 0.2, coat, k * 0.68, mid, -DEEP / 2)); }
  frame.add(box(1.42, 0.09, DEEP + 0.3, coat, 0, TOP + 0.1, -DEEP / 2), box(1.42, 0.12, DEEP + 0.3, coat, 0, TOP - 48 * U - 0.1, -DEEP / 2));
  frame.add(box(1.36, 5, 0.03, coat, 0, mid, -DEEP - 0.08));
  { const l = []; for (let n = 0; n < 48; n++) for (const y of [0.024, 0.076]) for (const k of [-1, 1]) l.push([k * 0.588, TOP - n * U - y, -0.008, 0.02, 0.02, 0.002, "#060506"]); const m = parts(l); m.castShadow = false; frame.add(m); }   // the holes in the posts, as in his drawing
  frame.add(box(1.09, 0.035, 1.1, coat, 0, TOP - 14 * U + 0.03, -0.55));   // the empty shelf
  const tub = new T.MeshStandardMaterial({ color: "#5c5d61", metalness: 0.4, roughness: 0.42, side: 2, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });   // the outline always wins over the face behind it
  units.forEach(([n, h, kind, name], i) => { const wire = wires();
    const pe = host(kind), id = pe ? +name.at(-1) : n, open = pe || kind === "hl15", d = deep(kind, h), a = new T.Group(), side = open ? tub : coat, lidOff = tub.clone();
    const m = box(WIDE, h * U - 0.008, d, [side, side, open ? lidOff : coat, side, kind === "tiny" ? coat : skin(face(kind, h, id), kind === "parked" ? 0 : 1.5), side], 0, 0, -d / 2 - (n === DUCT.slot ? DUCT.deep : 0)); a.add(m); m.visible = kind !== "tiny"; { const q = m.geometry; q.clearGroups(); for (const [from, n, k] of open ? [[0, 12, 0], [12, 6, 2], [18, 6, 0], [24, 6, 4], [30, 6, 0]] : [[0, 24, 0], [24, 6, 4], [30, 6, 0]]) q.addGroup(from, n, k); } m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry), wire));
    const y = TOP - (n - 1) * U - h * U / 2, ears = trim(kind, h, id); a.position.y = y; g.add(a); m.userData.i = i; a.add(ears);
    let guts = null, lid = null, bez = null; if (pe) { bez = bezel(id, kind === "dell"); a.add(bez); } if (kind === "hl15") a.add(facePlate());
    if (open) { guts = insides(kind, h, d); lid = box(WIDE + 0.004, 0.008, d * 0.99, tub.clone(), 0, 0, 0); lid.material.transparent = true; lid.add(new T.LineSegments(new T.EdgesGeometry(lid.geometry), wires())); if (pe) lid.add(parts([[0, 0.006, 0.1, 0.05, 0.005, 0.16, "#ffffff"], [0, 0.01, 0.12, 0.03, 0.006, 0.09, "#16161a"], ...[-0.45, 0.45].map(x => [x, 0.005, 0.66, 0.05, 0.004, 0.025, "#4c8dff"])], lid.material)); a.add(guts, lid); }
    all.push({ a, m, d, ears, line: wire, id, guts, lid, lidOff, bez, y, n, h, kind, name });
  });
  // The feed says which hosts run. A parked host and a dead one are both dark, and their lid stays on. A host that nobody knows about is neutral. Each look is made once.
  const looks = new Map(), hosts = all.filter(u => u.bez), wear = (u, kind) => {
    if (u.kind === kind) return; looks.set(u.id + u.kind, [u.m.material[4], u.ears, u.bez]); const key = u.id + kind;
    if (!looks.has(key)) looks.set(key, [skin(face(kind, u.h, u.id), kind === "dell" ? 1.5 : 0), trim(kind, u.h, u.id), bezel(u.id, { dell: true, parked: false }[kind])]);
    u.a.remove(u.ears, u.bez); [u.m.material[4], u.ears, u.bez] = looks.get(key); u.a.add(u.ears, u.bez); u.kind = kind;
  }, dress = () => { hosts.forEach((u, i) => wear(u, look(i))); poke(); };
  dress(); addEventListener("ksw:lab", dress);
  const at = n => all.find(u => u.n === n);
  // The patch leads, all in one mesh. Each end knows its unit and goes where the unit goes, so nothing hangs in the air. The lower unit slides first: the lead follows it
  // at once and bows over its front. Only when a piece is pulled out by hand, its leads come off. The light in them runs while the visitor moves, as in the cables of N2.
  const ENDS = [2, 4, 5, 6, 7, 9, 10], leads = (() => {
    const tips = [], all = [], which = [], tint = [], uv = [], c = new T.Color();
    LEADS.forEach(([a, b, color], i) => {
      const [p, q] = [a, b].map(e => { const [x, y] = end(e), u = at(e[0]); return [portX(x), u.y + (u.h * 47 - y) * U / 94, typeof e[1] === "number" ? 0.021 : e[1][0] === "c" ? 0.018 : 0]; }), thin = p[2] === 0.018 ? 0.0036 : 0.0056, long = p[1] - q[1], bow = 0.075 + Math.min(0.05, long * 0.2) + i % 3 * 0.004;
      const tube = new T.TubeGeometry(new T.CatmullRomCurve3([[p[0], p[1], p[2] ? 0.03 : -DUCT.deep - 0.01], ...(p[2] ? [] : [[p[0], p[1], 0.012]]), [p[0], p[1] - long * (p[2] ? 0.03 : 0.12), bow * (p[2] ? 0.8 : 0.62)], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2, bow], [q[0], q[1] + long * 0.03, bow * 0.8], [q[0], q[1], 0.03]].map(v => v3(...v))), 16, thin, 6), list = [tube, ...[p, q].filter(e => e[2]).map(e => new T.BoxGeometry(e[2], 0.0145, 0.036).translate(e[0], e[1], 0.018))];
      [p, q].forEach((e, k) => tips.push([[a, b][k][0], (e[0] / WIDE + 0.5) * 1024, e[1] - at([a, b][k][0]).y, e[2] ? 0 : tube.parameters.path.points[0].z]));
      for (const g of list) { const f = g.toNonIndexed(), y = f.attributes.position, u = f.attributes.uv; for (let k = 0; k < y.count; k++) { const w = f.type === "TubeGeometry" || g === tube ? u.getX(k) : (y.getY(k) > (p[1] + q[1]) / 2 ? 0 : 1); which.push(ENDS.indexOf(a[0]), ENDS.indexOf(b[0]), p[2] ? Math.min(1, w * 4) : clamp((w - 0.35) * 4), w); uv.push(w + i * 0.37, 0); tint.push(...c.set(color).toArray()); } all.push(f); }
    });
    const g2 = fuse(all), m = live("#ffffff", "#000000", "#9fd0ff"), own = { off: { value: ENDS.map(() => v3(0, 0, 0)) }, gone: { value: ENDS.map(() => 0) } }, base = m.onBeforeCompile; m.vertexColors = m.transparent = true;
    g2.setAttribute("which", new T.Float32BufferAttribute(which, 4)); g2.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)); g2.setAttribute("color", new T.Float32BufferAttribute(tint, 3));
    // Sideways and forward the lower end leads at once. A lead from the brush first goes over the lip of its panel, or the lip would cut it when the panel comes forward. In height it is shared out along the lead.
    m.onBeforeCompile = s => { base(s); Object.assign(s.uniforms, own); s.vertexShader = s.vertexShader.replace("#include <common>", "attribute vec4 which;uniform vec3 off[7];uniform float gone[7];varying float vOn;\n#include <common>").replace("#include <begin_vertex>", "#include <begin_vertex>\nvec3 hi=off[int(which.x)],lo=off[int(which.y)];float un=max(gone[int(which.x)],gone[int(which.y)]);transformed+=vec3(mix(hi.x,lo.x,which.w),mix(hi.y,lo.y,which.w),mix(hi.z,lo.z,which.z)+un*.16);vOn=1.-un;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", "varying float vOn;\n#include <common>").replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.a*=vOn;if(vOn<.01)discard;"); };
    const l = mesh(g2, m); l.castShadow = false; l.frustumCulled = false; g.add(l); return { m, own, tips };
  })();
  // The fans of the storage box, behind its grilles. spin() turns them, in radians.
  const blades = new T.InstancedMesh(rotor(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 }), 3), step = new T.Group(); at(24).a.add(blades);
  const spin = by => { [-0.352, 0, 0.352].forEach((x, i) => { step.position.set(x, 0.013, 0.03); step.rotation.set(0, 0, i * 0.4 - by); step.scale.setScalar(1); step.updateMatrix(); blades.setMatrixAt(i, step.matrix); }); step.rotation.set(0, 0, 0); blades.instanceMatrix.needsUpdate = true; }; spin(0);
  // Two more parts to each rail: one stays in the frame, one goes half the way of its unit. `pull` is how far a unit is out.
  const slides = all.filter(u => railed(u.kind)).flatMap(u => [-1, 1].map(k => [u, k])), rail = x => { const m = parts(slides.map(([u, k]) => [k * x, u.y - 0.02, -0.75, 0.007, 0.036, 1.4, x > 0.56 ? "#6d6b70" : "#a3a0a6"])); frame.add(m); return m; }, middle = rail(0.557); rail(0.5655);
  const rails = (left = 1) => { slides.forEach(([u, side], i) => { step.position.set(side * 0.557, u.y - 0.02, -0.75 + u.pull / 2 * left); step.scale.set(0.007, 0.036, 1.4); step.updateMatrix(); middle.setMatrixAt(i, step.matrix); }); middle.instanceMatrix.needsUpdate = true; };
  return { s, g, frame, coat, units: all, hosts, at, mid, wires, leads, ENDS, spin, rails };
}
