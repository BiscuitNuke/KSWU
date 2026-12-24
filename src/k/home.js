// The scenes on the home page. Each one draws into its own box and nowhere else.
import { T, ORANGE, RED, WARM, still, $, $$, clamp, smooth, mix, v3, W, H, wide, lazy, mouse, gl, world, shade, hot, mesh, box, paint, lit, camera, frameBox, poke, once, tags, pin, probe, fit, corners, plain, flat, dim, block, decal, comb, grab, orbit, run } from "./stage.js";
import { deep, fuse, holes, host, railed, screw, driver, PITCH, rotor, paws, DRIVES, glowing, U, TOP, WIDE, DEEP, paint2, skin, face, parts, trim, portX, cube, bezel, facePlate, insides, clover, PORT, CAGE, SWY, FRONT, n2copy, card } from "./gear.js";
import { desk } from "./desk.js";
import { work } from "./objects.js";
import { each, sum } from "./day.js";
import { BLUE, FIBER, KVM } from "./cables.js";
import { listed } from "./hosts.js";
import { DUCT, JACKS, LEADS, end } from "./ports.js";
import { network } from "./net.js";
import { VIEW, knot } from "./knot.js";

const data = JSON.parse(document.getElementById("data").textContent), ksw = window.ksw, attack = $("#attack");

// What flows, flows while the visitor does something: a scroll, the mouse, a tap. It slows down and stops about two seconds after that.
const tide = { t: 0, d: 0, v: 0, y: 0, k: 0, push: 0, then: 0, step(now) { const gone = now - tide.then, dt = Math.min(60, gone) / 1000; tide.then = now; if (tide.push) poke(); tide.push = Math.max(0, tide.push - Math.min(600, gone) / 2400); tide.k = still ? 0 : smooth(0, 0.6, tide.push); tide.t += dt * tide.k;
  if (dt) { tide.v += (Math.min(4, Math.abs(scrollY - tide.y) / dt / 1000) - tide.v) * 0.15; tide.d += dt * tide.k * (0.6 + tide.v * 1.5); } tide.y = scrollY; } };   // d is the data in the cables: the faster the scroll, the faster it runs
for (const e of ["scroll", "pointermove", "pointerdown", "keydown", "ksw:own"]) addEventListener(e, () => { if (!still) tide.push = 1; }, { passive: true });

// Light that runs inside a cable. It is drawn in the material, so it bends with the cable and costs no draw call. One light every `far`, in one direction or both.
const live = (color, glow, hot) => { const m = new T.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.05, emissive: glow }), u = { run: { value: new T.Vector4(1, 0, 0, 0) }, hot: { value: new T.Color(hot) }, two: { value: 1 } }; m.defines.USE_UV = ""; m.userData = u;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec4 run;uniform vec3 hot;uniform float two;float dot1(float x){x=fract(x+.5)-.5;return exp(-x*x*420.);}").replace("#include <emissivemap_fragment>", "float core=pow(max(0.,dot(normal,normalize(vViewPosition))),1.4);totalEmissiveRadiance+=hot*core*run.w*(dot1(vUv.x*run.x-run.y)+two*dot1(vUv.x*run.x+run.z));"); }; return m; };
const send = (m, long, far, out, back = 0) => m.userData.run.value.set(long / far, out % 1, back % 1, tide.k);

// What the feed says about the servers. Without a fresh list nobody knows which server is off, so all four look the same. This stands above the scenes that read it.
const hear = () => { const lab = ksw.live, list = listed(lab); ksw.hosts = list || ["on", "on", "on", "on"]; ksw.listed = !!list; ksw.lab = Array.isArray(lab?.services) ? lab.services : []; }; hear(); addEventListener("ksw:lab", hear);

/* ── N1: the rack, whole and in pieces ───────────────────── */

const rack = (() => {
  // Powder coat. Near black against the orange, graphite once the page turns black, so the edges always read.
  const coat = new T.MeshStandardMaterial({ color: "#3f3e40", metalness: 0.35, roughness: 0.46, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
  const s = world(true), g = new T.Group(), frame = new T.Group(), units = [], cache = {}; s.add(g); g.add(frame);
  const wires = () => new T.LineBasicMaterial({ color: ORANGE, transparent: true, opacity: 0 }), rims = [[-7, 2, -4], [6, -1, -6]].map(p => { const l = new T.DirectionalLight("#ffa238", 0); l.position.set(...p); s.add(l); return l; });
  const mid = TOP - 24 * U;
  for (const k of [-1, 1]) { frame.add(box(0.07, 5, 0.09, coat, k * 0.61, mid, -0.053), box(0.05, 5, DEEP + 0.2, coat, k * 0.68, mid, -DEEP / 2)); }
  frame.add(box(1.42, 0.09, DEEP + 0.3, coat, 0, TOP + 0.1, -DEEP / 2), box(1.42, 0.12, DEEP + 0.3, coat, 0, TOP - 48 * U - 0.1, -DEEP / 2));
  frame.add(box(1.36, 5, 0.03, coat, 0, mid, -DEEP - 0.08));
  { const l = []; for (let n = 0; n < 48; n++) for (const y of [0.024, 0.076]) for (const k of [-1, 1]) l.push([k * 0.588, TOP - n * U - y, -0.008, 0.02, 0.02, 0.002, "#060506"]); const m = parts(l); m.castShadow = false; frame.add(m); }   // the holes in the posts, as in his drawing
  frame.add(box(1.09, 0.035, 1.1, coat, 0, TOP - 14 * U + 0.03, -0.55));   // the empty shelf
  // Where each unit goes in the blast. The four hosts come out as a staircase, so you can see into each one.
  const spots = { 15: [0, 1.4, 0.1], 17: [0, 1.02, 0.5], 19: [0, 0.64, 0.9], 21: [0, 0.26, 1.3], 24: [0, -0.72, 0.9] };
  const tub = new T.MeshStandardMaterial({ color: "#5c5d61", metalness: 0.4, roughness: 0.42, side: 2, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });   // the outline always wins over the face behind it
  data.units.forEach(([n, h, kind, name], i) => { const wire = wires();
    const pe = host(kind), id = pe ? +name.at(-1) : n, open = pe || kind === "hl15", d = deep(kind, h), a = new T.Group(), side = open ? tub : coat, lidOff = tub.clone();
    const m = box(WIDE, h * U - 0.008, d, [side, side, open ? lidOff : coat, side, kind === "tiny" ? coat : skin(face(kind, h, id), kind === "parked" ? 0 : 1.5), side], 0, 0, -d / 2 - (n === DUCT.slot ? DUCT.deep : 0)); a.add(m); m.visible = kind !== "tiny"; { const q = m.geometry; q.clearGroups(); for (const [from, n, k] of open ? [[0, 12, 0], [12, 6, 2], [18, 6, 0], [24, 6, 4], [30, 6, 0]] : [[0, 24, 0], [24, 6, 4], [30, 6, 0]]) q.addGroup(from, n, k); } m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry), wire));
    const y = TOP - (n - 1) * U - h * U / 2, ears = trim(kind, h, id); a.position.y = y; g.add(a); m.userData.i = i; a.add(ears);
    let guts = null, lid = null, bez = null; if (pe) { bez = bezel(id, kind === "dell"); a.add(bez); } if (kind === "hl15") a.add(facePlate());
    if (open) { guts = insides(kind, h, d); lid = box(WIDE + 0.004, 0.008, d * 0.99, tub.clone(), 0, 0, 0); lid.material.transparent = true; lid.add(new T.LineSegments(new T.EdgesGeometry(lid.geometry), wires())); if (pe) lid.add(parts([[0, 0.006, 0.1, 0.05, 0.005, 0.16, "#ffffff"], [0, 0.01, 0.12, 0.03, 0.006, 0.09, "#16161a"], ...[-0.45, 0.45].map(x => [x, 0.005, 0.66, 0.05, 0.004, 0.025, "#4c8dff"])], lid.material)); a.add(guts, lid); }
    const at = spots[n]; units.push({ near: 0, p: 0, q: 0, a, m, d, ears, line: wire, id, guts, lid, lidOff, bez, y, n, h, kind, name, out: at ? v3(at[0], at[1] - y, at[2]) : v3(0, n < 15 ? (y - mid) * 0.62 + 0.02 : (y - mid) * 0.24, 0.4), turn: at || n < 11 ? 0 : ((i * 5 % 7) - 3) * 0.018, tip: at || n < 11 ? 0 : ((i * 3 % 5) - 2) * 0.012 });
  });
  // The feed says which hosts run. A parked host and a dead one are both dark, and their lid stays on. A host that nobody knows about is neutral. Each look is made once.
  const looks = new Map(), hosts = units.filter(u => u.bez), wear = (u, kind) => {
    if (u.kind === kind) return; looks.set(u.id + u.kind, [u.m.material[4], u.ears, u.bez]); const key = u.id + kind;
    if (!looks.has(key)) looks.set(key, [skin(face(kind, u.h, u.id), kind === "dell" ? 1.5 : 0), trim(kind, u.h, u.id), bezel(u.id, { dell: true, parked: false }[kind])]);
    u.a.remove(u.ears, u.bez); [u.m.material[4], u.ears, u.bez] = looks.get(key); u.a.add(u.ears, u.bez); u.kind = kind;
  }, dress = () => { hosts.forEach((u, i) => wear(u, ksw.listed && { on: "dell", off: "parked", parked: "parked" }[ksw.hosts[i]] || "unsure")); poke(); };
  dress(); addEventListener("ksw:lab", dress);
  const at = n => units.find(u => u.n === n), Y = n => at(n).y;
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
  // Things for those who look. The fans of the storage box turn and the drives of a host blink while somebody points at it or has it out, and only if the feed doesn't say that it is down.
  const blades = new T.InstancedMesh(rotor(), new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 }), 3); at(24).a.add(blades);
  hosts.forEach(u => { u.lamps = parts(DRIVES[u.id].flatMap(i => [9, 20].map(x => [portX(70.5 + i * 36.9 + x), u.h * U / 2 - 0.0168, 0.0035, 0.0085, 0.0075, 0.003, "#ffffff"])), glowing); u.lamps.castShadow = false; u.lamps.visible = false; u.a.add(u.lamps); });
  const runs = u => u.bez ? u.kind === "dell" : ksw.lab?.find(x => x?.name === "Storage")?.state !== "down", tint = new T.Color(); let turned = 0;
  const alive = (u, dt) => {
    const live = !still && u && (u.bez || u.kind === "hl15") && runs(u) ? u : null; if (live) turned += dt / 1000 * smooth(0, 0.6, tide.push);
    if (live?.kind === "hl15" || !blades.set) { blades.set = true; [-0.352, 0, 0.352].forEach((x, i) => { step.position.set(x, 0.013, 0.03); step.rotation.set(0, 0, i * 0.4 - turned * 5); step.scale.setScalar(1); step.updateMatrix(); blades.setMatrixAt(i, step.matrix); }); step.rotation.set(0, 0, 0); blades.instanceMatrix.needsUpdate = true; }
    hosts.forEach(h => { h.lamps.visible = h === live; if (h !== live) return; for (let i = 0; i < h.lamps.count; i++) h.lamps.setColorAt(i, tint.set("#4dff88").multiplyScalar(i % 2 ? 1 : Math.sin(turned * (9 + i * 1.7) + i * 5) + Math.sin(turned * (23 - i) + i) > -0.2 ? 1 : 0.08)); h.lamps.instanceColor.needsUpdate = true; });
  };
  // The core switch has 24 ports in a row, and a day has 24 hours. So its lights are the day on the honeypot: the last hour is on the right, and a brighter light is more attacks.
  const ports = parts(Array.from({ length: 24 }, (_, i) => [portX(JACKS[10][i][0]), 0.0011, 0.006, 0.026, 0.0026, 0.009, "#ffffff"]), glowing); ports.castShadow = false; at(10).a.add(ports);
  const count = () => { const n = ksw.day.hours.map(sum), most = Math.max(1, ...n); n.forEach((x, i) => ports.setColorAt(i, tint.set("#4dff88").multiplyScalar(0.05 + 1.15 * (x / most) ** 0.7))); ports.instanceColor.needsUpdate = true; poke(); }; count(); addEventListener("ksw:day", count);
  { const p = new T.PlaneGeometry(0.93, 1.4).rotateX(-Math.PI / 2), q = mesh(p, new T.MeshStandardMaterial({ map: paws(), transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }), 0, U - 0.0035, -0.78); q.castShadow = false; at(43).a.add(q); }
  const floor = shade(s, 6, TOP - 48 * U - 0.17), cam = camera(34, 0.6, 40), where = v3(0, 0, 0), look = v3(0, 0, 0);
  // Taking it apart: 0 is a working rack, 1 is every unit on its own, and all of it hangs on the scroll, so it also runs backwards.
  // First, from close by, a driver undoes the lowest unit. Then the others follow in a quick wave to the top: the screws wind out and drop, the unit gives a little and
  // slides straight out on its rails. When the last one is out, the frame goes back, and only then the stack opens up. So nothing ever passes through anything.
  const last = units.length - 1, step = new T.Group(), bolts = [], slides = [], RUN = 0.052; let first;   // the screw that the driver undoes
  units.forEach((u, i) => {
    const low = i === last, all = holes(u.h); u.from = low ? 0.03 : 0.215 + (last - 1 - i) / (last - 1) * 0.25; u.free = low ? 0.2 : u.from + 0.07;
    all.forEach((y, q) => [-1, 1].forEach(k => { const lead = low && q && k < 0, [on, off] = low ? [lead ? 0.07 : 0.1, 0.18] : [u.from + q / all.length * 0.012, u.from + q / all.length * 0.012 + 0.055]; bolts.push({ u, k, y, on, off, low, big: Math.min(host(u.kind) ? 1.15 : 1.35, 1 + Math.max(0, last - i - 1) * 0.12), z: host(u.kind) ? 0.0615 : 0.0115, spin: 9 + (bolts.length * 7 % 5) }); if (lead) first = bolts.at(-1); }));
    if (railed(u.kind)) for (const k of [-1, 1]) slides.push([u, k]);
  });
  const metal = new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.36 }), sets = [false, true].map(low => { const l = bolts.filter(b => b.low === low), m = new T.InstancedMesh(screw(low), metal, l.length); m.frustumCulled = false; g.add(m); return [m, l]; }), bit = mesh(driver(), metal); bit.castShadow = bit.receiveShadow = false; g.add(bit);
  const ground = TOP - 48 * U - 0.2, undo = (b, e) => {
    // It winds out, wobbles when the thread ends, goes a little to the side, clear of everything below it, and falls with its own weight.
    const t = b.t = mix(smooth(b.on, b.off, e), clamp((e - b.on) / (b.off - b.on)), 0.6), loose = b.low ? 0.012 : 0.002, d = clamp((e - b.off - loose) / 0.075), side = smooth(0, 0.14, d), fall = 7 * Math.max(0, d - 0.09) ** 2, rock = Math.sin(clamp((e - b.off) / (loose + 0.01)) * Math.PI * 3) * 0.16 * (e > b.off ? 1 : 0) * (1 - side);
    b.fall = fall; step.position.set(b.k * (0.588 + 0.1 * side), b.u.y + b.y - fall, b.z + t * RUN * b.big + 0.13 * side); step.rotation.set(d * b.spin * 0.8 + rock, rock * 0.6 + d * b.spin * 0.3, b.k * b.y * 40 + t * RUN / PITCH * Math.PI * 2); step.scale.setScalar(step.position.y < ground || d >= 1 ? 0 : b.big); step.updateMatrix();   // from further away they are a little larger, or nobody sees them turn
  };
  // Two more parts to each rail: one stays in the frame, one goes half the way.
  const rail = x => { const m = parts(slides.map(([u, k]) => [k * x, u.y - 0.02, -0.75, 0.007, 0.036, 1.4, x > 0.56 ? "#6d6b70" : "#a3a0a6"])); frame.add(m); return m; }, middle = rail(0.557); rail(0.5655);
  const pose = e => {
    const back = smooth(0.63, 0.8, e), k = smooth(0.78, 1, e);
    units.forEach((u, i) => { const give = smooth(u.free, u.free + 0.01, e), go = smooth(u.free + 0.014, u.free + 0.09, e), pull = 0.022 * give + (Math.max(0.4, u.out.z) - 0.022) * go, sag = 0.004 * give * (1 - smooth(u.free + 0.01, u.free + 0.03, e)); u.pull = pull; u.line.opacity = Math.max(go * (1 - go) * 4, k * 0.5); u.a.position.set(u.out.x * k, u.y - sag + u.out.y * k, mix(pull, u.out.z, k)); u.a.rotation.set(u.tip * k + sag * 2.5, u.turn * k, 0);   // three degrees at most, so the gear stays easy to read
      if (u.lid) { const o = u.kind === "parked" ? smooth(0, 0.5, u.q) : smooth(0.45, 1, k), there = 1 - smooth(0, 0.45, u.q), tall = u.kind === "hl15"; u.guts.visible = o > 0.01 && (me.out < 0 || me.out === i || units[me.out].q < 0.98); u.lidOff.visible = o < 0.01; u.lid.position.set(0, u.h * U / 2 + (tall ? 0.42 : 0.09) * o, -u.d / 2 - (tall ? 1.15 : 1.4) * o); u.lid.rotation.x = (tall ? 0.42 : 0.05) * o; u.lid.material.opacity = there; u.lid.children[0].material.opacity = u.line.opacity * there; u.lid.visible = there > 0; } if (u.bez) { const o = u.id === 2 ? smooth(0.5, 1, k) * (1 - u.q) : 0; u.bez.position.set(-0.1 * o, -0.1 * o, 0.034 + 0.42 * o); u.bez.rotation.set(0.3 * o, 0.16 * o, 0); } });
    frame.position.z = -2.2 * back; frame.scale.setScalar(1 + back * 0.25);
    for (const [m, l] of sets) if (m.visible = e < 0.64) { l.forEach((b, i) => { undo(b, e); m.setMatrixAt(i, step.matrix); }); m.instanceMatrix.needsUpdate = true; }
    // The driver: up from below, in, a small push into the slot, along with the screw, and out.
    if (bit.visible = e > 0.025 && e < 0.24) {
      undo(first, Math.min(e, first.off)); bit.position.set(-0.588, first.u.y + first.y - 0.6 * (1 - smooth(0.025, 0.055, e) + smooth(0.21, 0.24, e)), first.z + first.t * RUN + 0.0052 - 0.0022 * smooth(0.06, 0.064, e) * (1 - smooth(0.064, 0.07, e)) + 0.11 * (1 - smooth(0.048, 0.064, e) + smooth(0.184, 0.2, e))); bit.rotation.z = step.rotation.z; undo(first, e);
    }
    step.rotation.set(0, 0, 0);
    slides.forEach(([u, side], i) => { step.position.set(side * 0.557, u.y - 0.02, -0.75 + u.pull / 2 * (1 - back)); step.scale.set(0.007, 0.036, 1.4); step.updateMatrix(); middle.setMatrixAt(i, step.matrix); }); middle.instanceMatrix.needsUpdate = true;
  };
  const shot = (n, dx, dy, dz) => { const u = at(n); return [v3(u.out.x + dx, u.y + u.out.y + dy, u.out.z + dz), v3(u.out.x, u.y + u.out.y, u.out.z)]; };
  const stops = [[v3(0, 0, 0), v3(0, 0, 0)], [v3(4.1, mid + 2.35, 12.3), v3(0.1, mid + 0.68, 0.3)], shot(4, 0.75, 0.42, 2.5), shot(10, -0.4, 0.4, 2.5), [v3(1.5, 2.45, 5.15), v3(0.02, 0.7, 0.86)], [v3(-0.95, 0.76, 3.95), v3(0, -0.72, 0.52)], shot(43, 0.7, 0.4, 2.5)];
  const part = $("#n1"), steps = $$("#n1 [data-step]"), rest = new T.Color("#b9a28c"), night = new T.Color("#4a4038"), onOrange = new T.Color("#3f3e40"), onBlack = new T.Color("#6b6a6d"), away = v3(2.9, 1.1, 8.6), side = v3(0.948, 0, -0.319), ink = floor.material.opacity;
  // Beside the words, or under them? The layout decides, so ask the layout.
  const beside = R => R.w < W * 0.9, aim = v3(0, 0, 0), tall = v3(0, 0, 0), corner = v3(0.6, 0.3, 0.74).normalize(), aside = (R, far, at = 0.79) => (W * at - R.x - R.w / 2) * (2 * far * Math.tan(cam.base * Math.PI / 360)) / R.h;
  // The opening shot: the whole rack, right of the words. On a phone, closer in, with its feet behind the black.
  const open = R => { const wide = beside(R), far = wide ? 1 : 0.7, [w, l] = stops[0]; l.set(0, wide ? 0 : 0.8, 0); if (wide) l.addScaledVector(side, -aside(R, away.length())); w.copy(l).addScaledVector(away, far); };
  // A piece that somebody pulls out comes to the front of the picture and turns, so you see its front, its top and what is inside. All the others go dark behind it.
  // It hangs on the camera, so it looks the same at each step. It comes out of the stack before it turns, and a click moves it, not the scroll.
  // The veil only makes darker what is there. On empty places it draws nothing, so it can't lie on a word beside the rack.
  const veil = mesh(new T.PlaneGeometry(9, 9), new T.MeshBasicMaterial({ color: "#070606", transparent: true, depthWrite: false, toneMapped: false, blending: 5, blendSrc: 200, blendDst: 205, blendSrcAlpha: 200, blendDstAlpha: 201 })), to = v3(0, 0, 0), ahead = v3(0, 0, 0), goal = new T.Group(), DIST = 1.6; veil.castShadow = veil.receiveShadow = false; s.add(veil); let then = 0;
  const ease = (from, want, by) => still || Math.abs(want - from) <= by ? want : from + Math.sign(want - from) * by;
  // The backs are a script of their own. It comes when somebody points at a piece or pulls one out.
  let rear, asked; const fetchBacks = () => { asked ??= import("./rears.js").then(m => { rear = m.rear; poke(); }, () => { setTimeout(() => { asked = null; }, 30000); }); };
  const handle = (now, R) => {
    const dt = Math.min(60, now - then); then = now; let most = 0; cam.getWorldDirection(ahead);
    units.forEach((u, i) => {
      const near = ease(u.near, i === me.hover && me.out < 0 ? 1 : 0, dt / 160), p = ease(u.p, i === me.out ? 1 : 0, dt / 620); if (near !== u.near || p !== u.p) poke(); u.near = near; u.p = p; u.q = smooth(0, 1, p); most = Math.max(most, u.q);
      const far = cam.position.distanceTo(u.a.position); u.a.position.z += 0.024 * far * smooth(0, 1, near); u.a.scale.setScalar(1); const k = ENDS.indexOf(u.n); if (k >= 0) { leads.own.off.value[k].copy(u.a.position).setY(u.a.position.y - u.y); leads.own.gone.value[k] = smooth(0, 0.3, p); }
      // Its back comes with it. Only a piece that is out has one, as nobody can see the others from behind.
      if ((p || near) && !rear) fetchBacks(); if (p && rear && u.back?.name !== u.kind) { if (u.back) u.a.remove(u.back); u.back = rear(u.kind, u.h, u.id).clone(); u.back.name = u.kind; u.a.add(u.back); } if (u.back) u.back.visible = p > 0; if (!p) return;
      const tall = 2 * DIST * Math.tan(cam.fov * Math.PI / 360), broad = tall * R.w / R.h, cut = me.room / R.h, size = Math.min(0.8 * broad / (1.13 + u.d * 0.39), 0.62 * tall * (0.96 - cut) / (u.h * U * 0.88 + u.d * 0.48)), b = smooth(0.25, 1, p);
      goal.quaternion.copy(cam.quaternion); goal.rotateX(0.5 + me.turn.y); goal.rotateY(-0.4 + me.turn.x);
      to.set(0, 0, u.d / 2 * size).applyQuaternion(goal.quaternion).add(cam.position).addScaledVector(ahead, DIST); to.y += tall * cut / 2;   // the card stands under it
      u.a.position.z += Math.min(u.d + 0.1, far * 0.4) * smooth(0, 0.45, p); u.a.position.lerp(to, b); u.a.quaternion.slerp(goal.quaternion, b); u.a.scale.setScalar(mix(1, size, b));
    });
    send(leads.m, 1, 1.6, tide.d * 0.7, tide.d * 0.5); alive(units[me.out < 0 ? me.hover : me.out], dt); veil.visible = most > 0; veil.material.opacity = 0.8 * most; veil.position.copy(cam.position).addScaledVector(ahead, 2.15); veil.quaternion.copy(cam.quaternion);
  };
  // Where a unit is in the window, in px.
  const place = u => { u.a.updateWorldMatrix(true, false); const xs = [], ys = []; for (const c of corners(-0.615, -u.h * U / 2, -u.d, 0.615, u.h * U / 2, 0.06)) { c.applyMatrix4(u.a.matrixWorld).project(cam); xs.push((c.x + 1) / 2 * W); ys.push((1 - c.y) / 2 * H); } return { l: Math.min(...xs), r: Math.max(...xs), t: Math.min(...ys), b: Math.max(...ys) }; };
  // What the tests read: how far each unit is out, and how far its screws are.
  ksw.rack = () => ({ e: me.e, fans: turned, plugs: ENDS.map((n, i) => [n, ...leads.own.off.value[i].toArray()]), tips: leads.tips, hours: Array.from({ length: 24 }, (_, i) => { ports.getColorAt(i, tint); return tint.g; }), turn: { ...me.turn }, units: units.map(u => ({ n: u.n, name: u.name, kind: u.kind, y: u.a.position.y, z: u.a.position.z, out: u.p, inside: !!u.guts?.visible, back: u.back?.visible ? u.back.userData.bits : 0, lit: !!u.lamps?.visible, at: place(u), screws: bolts.filter(b => b.u === u).map(b => b.t ?? 1), fall: bolts.filter(b => b.u === u).map(b => b.fall ?? 0) })) });
  const me = {
    s, cam, units, mid, place, e: 0, hover: -1, out: -1, room: 90, turn: { x: 0, y: 0 },
    // One rack, start to finish. The black edge coming up the page is what sets it off.
    draw(now, r, R) {
      const wide = beside(R), edge = part.getBoundingClientRect().top, way = scrollY / Math.max(1, edge + scrollY - R.h), e = me.e = still ? ((wide ? edge < H * 0.55 : way > 0.6) ? 1 : 0) : wide ? clamp((scrollY / Math.max(1, edge + scrollY) - 0.02) / 0.93) : clamp((way - 0.28) / 0.68); pose(e); open(R);
      let t = e; const line = H * (wide ? 0.5 : 0.66);
      steps.forEach((st, i) => { if (i) t += smooth(line + H * (wide ? 0.38 : 0.22), line - H * 0.05, st.getBoundingClientRect().top); });
      t = clamp(t, 0, stops.length - 1.001); const i = Math.floor(t), f = still ? Math.round(t - i) : i ? t - i : 0, dusk = smooth(0.02, 0.45, e);
      where.lerpVectors(stops[i][0], stops[i + 1][0], f); look.lerpVectors(stops[i][1], stops[i + 1][1], f);
      // First right up to the corner of the lowest unit, where the driver works. Then a step back, and up along the rack with the screws. Then all the way back, as the stack needs the room.
      cam.near = 0.6; let calm = 0.3;
      if (!i && !still) {
        const down = smooth(0, 0.1, e), up = smooth(0.19, 0.3, e), lowest = units[last].y, far = wide ? clamp(6 * R.h / W, 4.1, 9) : 3.4, near = wide ? 1.7 : 1.3;
        aim.copy(away).normalize().lerp(corner, down).lerp(tall.copy(away).normalize(), up).normalize(); look.set(0, wide ? 0 : 0.8, 0).lerp(tall.set(-0.555, lowest - 0.012, 0.05), down).lerp(tall.set(0, mix(-1.6, 1.5, clamp((e - 0.22) / 0.36)), 0.2), up);
        const d = Math.exp(mix(mix(Math.log(away.length() * (wide ? 1 : 0.7)), Math.log(near), down), Math.log(far), up)); if (wide) look.addScaledVector(tall.set(aim.z, 0, -aim.x).normalize(), -aside(R, d, 0.79 + 0.05 * down * (1 - up))); where.copy(look).addScaledVector(aim, d);
        const out = smooth(0.61, 1, e); where.lerp(stops[1][0], out); look.lerp(stops[1][1], out); cam.near = clamp(d * 0.3, 0.12, 0.6); calm = 0.3 * Math.min(1, d / 5);
      }
      // Nothing here moves on its own. The scroll is the only thing that drives the rack, so it stands still when you do.
      frameBox(cam, where, look, R, 0.86, calm); handle(now, R); rims.forEach((l, k) => { l.intensity = [2, 1.5][k] * dusk; });
      const lamp = smooth(4.5, 5.6, t);   // the UPS units sit low, so bring a lamp
      s.hemi.groundColor.lerpColors(rest, night, dusk); s.hemi.intensity = mix(1.35, 1.45, dusk) + lamp * 0.8; s.sun.intensity = mix(2.6, 2.6, dusk) + lamp * 1.2; s.sun.color.set("#ffffff"); s.environmentIntensity = mix(0.9, 1.35, dusk); coat.color.lerpColors(onOrange, onBlack, dusk); floor.visible = e < 0.3; floor.material.opacity = ink * (1 - e / 0.3);
      const all = e > 0.92 && t < 1.45 && me.out < 0;
      units.forEach(u => { if (!tags["u" + u.n]) return; u.a.updateWorldMatrix(true, false); pin("u" + u.n, probe.clone().set(WIDE / 2, 0, 0).applyMatrix4(u.a.matrixWorld), cam, R2(R), all && wide); });
    },
  }; const R2 = R => ({ left: R.x, top: R.y, bottom: R.y + R.h });
  return me;
})();

/* ── Attack skyline: every slab is 100 attacks ───────────── */

const key = $("#a-key"), plainKey = key.textContent, legend = () => { const k = each(ksw.day.hours); key.textContent = `Each little server is ${k === 1 ? "one attack" : k.toLocaleString("en-US") + " attacks"}. Black ones hit remote desktop, file shares and databases, white ones hit everything else.`; };
legend(); addEventListener("ksw:day", legend); $("#world").addEventListener("webglcontextlost", () => { removeEventListener("ksw:day", legend); key.textContent = plainKey; });   // the plain bars are back
const city = once(() => {
  const s = world(true), g = new T.Group(); s.add(g); s.fog = new T.Fog(ORANGE, 17, 38); s.environmentIntensity = 0.9;
  s.sun.position.set(-7, 9, 7.5); s.sun.intensity = 2.5; shade(s, 11, 0, 0.62); s.sun.shadow.camera.far = 40;
  const rim = new T.DirectionalLight("#ffd9a8", 1.5); rim.position.set(8, 5, -6); s.add(rim);
  const X = i => (i - 11.5) * 0.55, TALL = 4.503, SW = 0.46, SD = 0.62, gap = 0.012, big = tags.hour, words = $("#attack .words");
  // Two server fronts: a dark one with a hexagon bezel for remote desktop, a pale one with slots for the rest.
  const front = pale => paint2(256, 64, 3, (c, b, led) => {
    b(0, 0, 256, 64, pale ? "#efe6d8" : "#0f0e0d"); b(0, 0, 256, 2.5, pale ? "#ffffff" : "#57504a"); b(0, 61, 256, 3, pale ? "#a89d8d" : "#000"); for (const x of [0, 240]) { b(x, 0, 16, 64, pale ? "#d9cfbf" : "#1f1c1a"); b(x + 6, 14, 4, 9, pale ? "#6d655a" : "#050505"); b(x + 6, 40, 4, 9, pale ? "#6d655a" : "#050505"); }
    if (pale) { for (let i = 0; i < 24; i++) b(24 + i * 6.6, 16, 3.2, 33, "#7f7567"); led(196, 18, 9, 9, ORANGE); b(196, 34, 34, 13, "#6d655a"); }
    else { c.strokeStyle = "#b9ab98"; c.lineWidth = 2.4; c.save(); c.beginPath(); c.rect(21, 7, 172, 50); c.clip(); for (let q = -1; q < 13; q++) for (let r = -1; r < 4; r++) { const S = 10.4, x = 26 + q * S * 1.5, y = 10 + (r * 2 + (q & 1)) * S * 0.866; c.beginPath(); for (let k = 0; k < 6; k++) c[k ? "lineTo" : "moveTo"](x + Math.cos(k * 1.0472) * S, y + Math.sin(k * 1.0472) * S); c.closePath(); c.stroke(); } c.restore(); led(202, 12, 28, 9, "#ff7a14"); led(204, 34, 7, 7, "#ff7a14"); led(218, 34, 7, 7, "#7dff8a"); b(202, 48, 28, 5, "#2d2925"); }
  });
  const side = pale => paint(64, 32, (c, b) => { b(0, 0, 64, 32, pale ? "#e3d9c9" : "#191614"); b(0, 0, 64, 2, pale ? "#fff" : "#4a433d"); for (let i = 0; i < 9; i++) b(8 + i * 5.6, 11, 2.6, 10, pale ? "#a2978a" : "#050404"); });
  const skins = pale => { const f = skin(front(pale), pale ? 0.8 : 1.6), e = new T.MeshStandardMaterial({ map: side(pale), roughness: 0.5, metalness: pale ? 0.05 : 0.35 }), l = plain(pale ? "#f1e8da" : "#24201d", 0.5, pale ? 0.05 : 0.4); return [e, e, l, l, f, l]; };
  // Cut each hour into slabs. The last slab of each kind is cut to size, so the height is the real count. The worst hour always has the same height.
  let list, towers, most; const ROOM = 24 * 52, cells = [0, 1].map(pale => { const m = new T.InstancedMesh(cube, skins(pale), ROOM); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.setColorAt(0, new T.Color(1, 1, 1)); g.add(m); return m; }), bit = new T.Group(), tone = new T.Color();
  const cut = () => { const { hours } = ksw.day, one = each(hours); most = Math.max(1, ...hours.map(sum)); list = [[], []]; towers = hours.map((h, i) => {
    let y = 0.1, n = 0;
    [h[2], sum(h) - h[2]].forEach((q, kind) => { for (let left = q; left > 0; left -= one) { const t = Math.min(one, left) / most * TALL; list[kind].push({ i, y: y + t / 2, t: Math.max(0.006, t - gap), n: n++ }); y += t; } });
    return { top: y, sum: sum(h), n, k: 0, g: still ? 1 : 0 };
  }); cells.forEach((m, kind) => { m.count = Math.min(ROOM, list[kind].length); }); };
  const lay = () => list.forEach((l, pale) => { l.slice(0, ROOM).forEach((c, j) => { const t = towers[c.i], q = smooth(0, 1, clamp((t.g * 1.15 - c.n / t.n) * 9)), out2 = 1 + t.k * 0.12; bit.position.set(X(c.i), c.y + (1 - q) * 0.1, t.k * 0.42); bit.scale.set(SW * out2 * Math.max(0.0001, q), c.t, SD * Math.max(0.0001, q)); bit.updateMatrix(); cells[pale].setMatrixAt(j, bit.matrix); cells[pale].setColorAt(j, tone.setScalar(1 + t.k * (pale ? 0.25 : 1.5))); }); cells[pale].instanceMatrix.needsUpdate = true; cells[pale].instanceColor.needsUpdate = true; });
  // The rail it all stands on, with the hours printed on the front.
  const L = 13.5, area = $("#attack .box"); let RH, pts;
  const blk = plain("#151211", 0.4, 0.5), front2 = lit(paint(1, 1, () => {}), 1), base = box(1, 1, 1.5, [blk, blk, blk, blk, front2, blk], 0, 0, 0.12); g.add(base); for (const z of [-0.2, 0.2]) g.add(box(L - 0.2, 0.012, 0.025, hot, 0, 0.106, z)).children.at(-1).castShadow = false;
  // Where there is less room, the numbers on the rail are larger and there are fewer of them.
  const rail = (clock, tight) => { RH = tight ? 0.46 : 0.28; base.scale.set(L, RH, 1); base.position.y = 0.1 - RH / 2; pts = corners(-6.75, 0.1 - RH, 0.86, 6.75, 0.1, 0.86).concat(corners(1.9, 4.75, 0.3, 6.2, 4.75, 0.3)); const RP = RH * 200, step = tight ? 6 : 3; front2.map.dispose(); const fine = tight ? 1 : 2; front2.map = front2.emissiveMap = paint(2700 * fine, RP * fine, (c, b) => { c.scale(fine, fine); b(0, 0, 2700, RP, "#0c0b0a"); c.font = `700 ${RP * 0.71}px Txt,sans-serif`; c.textAlign = "center"; for (let i = 0; i < 24; i++) { const x = (X(i) / L + 0.5) * 2700; b(x - 1.5, 0, 3, i % step ? 9 : 15, ORANGE); if (i % step === 0) { c.fillStyle = WARM; c.fillText(clock[i], Math.max(x, RP * 1.4), RP * 0.9); } } }); };
  // The live day comes in after the saved one, and the hours move on while the page is open.
  let was = "", printed = "", placed = "", drop = 0; const load = () => { cut(); was = ""; const key = ksw.day.clock.join() + wide; if (key !== printed) { printed = key; rail(ksw.day.clock, !wide); } poke(); }; load(); addEventListener("ksw:day", load);
  // The mouse lifts the stack that it is on and shows its number. The hour that was picked stays picked.
  let pick = ksw.hour, over = -1; const say = () => { big.textContent = towers[over < 0 ? pick : over].sum.toLocaleString("en-US"); big.full = undefined; poke(); }, hover = i => { if (i !== over) { over = i; say(); } }; addEventListener("ksw:hour", e => { pick = e.detail; say(); }); say();
  // Grab the chart and pull across it to move through the day.
  const dial = $("#hour"), under = e => { let at = 0, near = 1e9; towers.forEach((_, i) => { probe.set(X(i), 0.6, 0).project(cam); const d = Math.abs((probe.x + 1) / 2 * W - e.clientX); if (d < near) { near = d; at = i; } }); return at; }, turn = e => { const at = under(e); hover(-1); if (+dial.value !== at) { dial.value = at; dial.dispatchEvent(new Event("input")); } };
  let pull = false; area.classList.add("grab"); area.addEventListener("pointerdown", e => { pull = true; area.setPointerCapture(e.pointerId); turn(e); }); area.addEventListener("pointermove", e => { if (pull) turn(e); else if (e.pointerType === "mouse") hover(under(e)); }); area.addEventListener("pointerleave", () => hover(-1)); for (const t of ["pointerup", "pointercancel"]) area.addEventListener(t, () => { pull = false; });
  const cam = camera(30), A = v3(-2.7, 3.55, 15.5), B2 = v3(1.7, 3.85, 15.5); let glide, glideAt; const where = v3(0, 0, 0), look = v3(0, 1.4, 0);
  return {
    s, cam,
    draw(now, r, B) {
      // One slow turn over the whole way through the window. It glides after the scroll, so a step of the wheel is no jerk.
      const p = clamp((H - r.top) / (r.height + H)); const gone = Math.min(100, now - (glideAt ?? now)); glideAt = now; glide = still || lazy || glide === undefined || Math.abs(p - glide) < 0.0004 ? p : glide + (p - glide) * (1 - Math.exp(-gone / 230)); if (glide !== p) poke(); where.lerpVectors(A, B2, glide);
      const lay2 = R => { g.scale.y = clamp(R.h / R.w * 2.35, 0.5, 1.45); fit(cam, where, look, pts.map(q => q.clone().setY(q.y * g.scale.y)), R, 0, true); }, side = W * 0.03;
      let R = wide ? { x: side, y: B.y + B.h * 0.14, w: W - side * 2, h: B.h * 0.86 - 12 } : { x: 10, y: B.y + 40, w: W - 20, h: B.h - 48 }; lay2(R);
      // The words stand on the side where the stacks are low, or above the chart. Lower it until no stack is behind them, from the first view of the scroll to the last.
      // Once for each size and day: worked out in each frame, the chart would jump while the page moves.
      const t = words.getBoundingClientRect(), low = Math.max(...[...words.children].map(e => e.getBoundingClientRect().bottom));
      if (wide && attack.dataset.words === "top") { const y = low + 50; R = { ...R, y, h: B.y + B.h - 12 - y }; lay2(R); } else if (wide) {
        const down = k => ({ ...R, y: R.y + B.h * 0.05 * k, h: R.h - B.h * 0.05 * k }), now2 = [W, H, ksw.day.end, attack.dataset.words, Math.round(low - B.y), Math.round(t.left), Math.round(t.right)].join();
        if (now2 !== placed) { placed = now2; const at = where.clone(); for (drop = 0; drop < 8; drop++) { const clear = [0, 0.5, 1].every(v => { where.lerpVectors(A, B2, v); lay2(down(drop)); return !towers.some((q, i) => { probe.set(X(i) - 0.35, (q.top + 0.16) * g.scale.y, 0).project(cam); const x = (probe.x + 1) / 2 * W, y = (1 - probe.y) / 2 * H; probe.set(X(i) + 0.35, 0, 0.5).project(cam); return x < t.right + 8 && (probe.x + 1) / 2 * W > t.left - 8 && y < low + 14; }); }); if (clear) break; } where.copy(at); }
        R = down(drop); lay2(R);
      }
      // The stacks grow while the section comes up, and the last one is done before the headline reaches the top of the window. From there on no hour looks smaller than it is.
      towers.forEach((t, i) => { const goal = i === pick ? 1 : i === over ? 0.55 : 0; t.k = still ? goal : Math.abs(goal - t.k) < 0.004 ? goal : t.k + (goal - t.k) * 0.16; if (t.k !== goal) poke(); t.g = still ? 1 : smooth(H * (0.8 - i * 0.01), H * (0.36 - i * 0.01), r.top); });
      const key = towers.map(t => t.k.toFixed(3) + t.g.toFixed(3)).join(); if (key !== was) { was = key; lay(); }
      const shown = over < 0 ? pick : over, q = towers[shown]; probe.set(X(shown), (q.top + 0.16) * g.scale.y, q.k * 0.42); const spot = probe.clone(), tip = spot.clone().project(cam), x = (tip.x + 1) / 2 * W, w = big.full ??= big.offsetWidth, beside = wide && attack.dataset.words !== "top" && (1 - tip.y) / 2 * H - big.offsetHeight < low;
      // The number stays off the words: a little to the side of its stack, or away. The slider says it too. At the first and the last hour it stays inside the window.
      const free = beside ? attack.dataset.words === "left" ? Math.max(x, t.right + w / 2 + 6) : Math.min(x, t.left - w / 2 - 6) : x, mid = clamp(free, 8 + w / 2, W - 8 - w / 2);
      big.wide = Math.max(w, 34); big.style.translate = `calc(-50% + ${(mid - Math.min(x, W - 8 - big.wide)).toFixed(1)}px) -100%`; pin("hour", spot, cam, r, (q.g > 0.98 || still) && (!beside || mid === free && Math.abs(free - x) < 70));
    },
  };
});

/* ── Zones: own one, see what it reaches ─────────────────── */

const zones = once(() => {
  const s = world(false), cam = camera(30), tiles = {}, beams = []; s.environmentIntensity = 1; s.sun.intensity = 3.2; s.sun.position.set(-5, 8, 7); s.hemi.intensity = 1.5; s.sun.castShadow = true; { const c = s.sun.shadow.camera; s.sun.shadow.mapSize.set(2048, 2048); s.sun.shadow.bias = -0.0008; c.left = c.bottom = -5; c.right = c.top = 5; c.far = 30; }
  const spots = { internet: [-2.15, 0, 0.55], honeypot: [0.12, 0, 1.75], servers: [2.3, 0, 0.6], house: [-1.2, 0, -1.95], site: [1.2, 0, -2.1] };
  // Every zone is a circuit board tile with something real on it and a lit edge.
  const board = paint(1024, 720, (c, b) => { b(0, 0, 1024, 720, "#16110d"); c.strokeStyle = "#4a2c10"; c.lineWidth = 5; for (let i = 0; i < 26; i++) { const y = 30 + i * 27, a = (i * 97) % 340 + 40, l = 90 + (i * 53) % 260; c.beginPath(); c.moveTo(0, y); c.lineTo(a, y); c.lineTo(a + 40, y + 40); c.lineTo(a + 40 + l, y + 40); c.stroke(); c.fillStyle = "#8a4d12"; c.beginPath(); c.arc(a + 44 + l, y + 40, 9, 0, 7); c.fill(); c.fillStyle = "#16110d"; c.beginPath(); c.arc(a + 44 + l, y + 40, 4, 0, 7); c.fill(); } for (const [x, y] of [[36, 36], [988, 36], [36, 684], [988, 684]]) { c.fillStyle = "#c98b46"; c.beginPath(); c.arc(x, y, 18, 0, 7); c.fill(); c.fillStyle = "#050403"; c.beginPath(); c.arc(x, y, 9, 0, 7); c.fill(); } });
  for (const [k, p] of Object.entries(spots)) {
    const t = new T.Group(), rim = flat(ORANGE), top = new T.MeshStandardMaterial({ map: board, roughness: 0.5, metalness: 0.3, emissive: ORANGE, emissiveIntensity: 0 }); t.position.set(...p); s.add(t);
    const a = block(1.72, 1.24, 0.12, 0.07, plain("#6a5a4c", 0.5, 0.2)), e = block(1.75, 1.27, 0.03, 0.08, rim, 0, 0, 0, 0.004), m = decal(1.68, 1.2, top, 0, 0.0615, 0); a.rotation.x = e.rotation.x = m.rotation.x = -Math.PI / 2; e.position.y = -0.045; e.castShadow = false; t.add(a, e, m); tiles[k] = { t, rim, top };
  }
  const F = 0.062, on = (k, ...o) => o.forEach(x => tiles[k].t.add(x));
  // The internet: a globe with real coastlines, and the attack coming in.
  const ball = new T.Group(); ball.position.set(0, F + 0.63, 0); { const l = [], R = 0.5, { w, h, top, bottom, rows } = data.land, d = new T.Group(), c = new T.Color(); const at = (la, lo, r = R) => { const a = la * Math.PI / 180, o = lo * Math.PI / 180; return v3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r); };
    for (let y = 0; y < h; y++) { const la = top - (y + 0.5) * (top - bottom) / h, n = Math.max(1, Math.round(w * Math.cos(la * Math.PI / 180))); for (let q = 0; q < n; q++) { const x = Math.floor((q + 0.5) / n * w); if (parseInt(rows[y][x >> 2], 16) >> (3 - (x & 3)) & 1) l.push(at(la, (q + 0.5) / n * 360 - 180)); } }
    const m = new T.InstancedMesh(new T.PlaneGeometry(1, 1).translate(0, 0, 0.5), flat("#ffffff"), l.length); m.castShadow = false; l.forEach((p, i) => { d.position.copy(p); d.lookAt(p.x * 2, p.y * 2, p.z * 2); d.scale.set(0.019, 0.019, 0.016); d.updateMatrix(); m.setMatrixAt(i, d.matrix); m.setColorAt(i, c.set(i % 13 ? ORANGE : WARM)); }); ball.add(m, mesh(new T.SphereGeometry(R - 0.006, 48, 32), plain("#0f0c0a", 0.22, 0.6)));
    for (const [la, lo, k] of [[51, 10, 1], [35, 105, 0.5], [-15, -52, 0.5], [21, 78, 0.5]]) { const a = at(la, lo), b2 = at(43, -77), v = a.clone().lerp(b2, 0.5); v.setLength(R * 1.75); const o = mesh(new T.TubeGeometry(new T.QuadraticBezierCurve3(a, v, b2), 40, k > 0.9 ? 0.009 : 0.0045, 6), flat(k > 0.9 ? RED : "#ffc27a")); o.castShadow = false; ball.add(o); } }
  on("internet", ball, mesh(new T.CylinderGeometry(0.05, 0.2, 0.1, 24), plain("#26201b", 0.35, 0.7), 0, F + 0.05, 0), mesh(new T.CylinderGeometry(0.022, 0.022, 0.1, 12), plain("#6b5a48", 0.3, 0.9), 0, F + 0.12, 0));
  // The honeypot: a comb full of honey, and the bait on top, a login window that never lets you in.
  const wax = plain("#e0a24a", 0.42, 0.3), honey = new T.MeshStandardMaterial({ color: "#b04e00", emissive: "#ff7a00", emissiveIntensity: 0.3, roughness: 0.12, metalness: 0.1 }), fill = block(1.34, 0.86, 0.1, 0.02, honey, 0, F + 0.05, 0.02), cells = mesh(comb(1.42, 0.94, 0.115, 0.16, 0.026, 0.075), wax, 0, F, 0.02); fill.rotation.x = cells.rotation.x = -Math.PI / 2; on("honeypot", fill, cells);
  const login = paint2(640, 420, 1, (c, b, led, c2) => { for (const q of [c, c2]) { q.fillStyle = q === c ? "#1a4f9c" : "#0b2a58"; q.fillRect(0, 0, 640, 420); q.fillStyle = "#e9eef6"; q.beginPath(); q.arc(320, 110, 46, 0, 7); q.fill(); q.fillStyle = "#1a4f9c"; q.beginPath(); q.arc(320, 98, 18, 0, 7); q.fill(); q.beginPath(); q.arc(320, 152, 32, Math.PI, 0); q.fill(); q.textAlign = "center"; q.fillStyle = "#fff"; q.font = "700 38px Txt,sans-serif"; q.fillText("Administrator", 320, 212); q.fillRect(170, 238, 300, 50); q.fillStyle = "#1b1b1b"; q.font = "700 40px Txt,sans-serif"; q.fillText("••••••••", 320, 278); q.fillStyle = "#ffd0c4"; q.font = "700 30px Txt,sans-serif"; q.fillText("Wrong password. Again.", 320, 342); } });
  const screen = new T.Group(); screen.add(block(0.78, 0.53, 0.045, 0.02, plain("#17181a", 0.35, 0.5), 0, 0.42, 0, 0.006), decal(0.72, 0.47, new T.MeshBasicMaterial({ map: login[0], toneMapped: false }), 0, 0.42, 0.0235), box(0.07, 0.2, 0.03, plain("#24262a", 0.3, 0.8), 0, 0.1, -0.02), box(0.32, 0.018, 0.2, plain("#24262a", 0.3, 0.8), 0, 0.01, 0)); screen.position.set(0, F + 0.165, -0.12); screen.rotation.x = -0.06; on("honeypot", screen);
  // My servers: N2 itself.
  const mini = n2copy(); mini.scale.setScalar(0.66); mini.position.set(0, F, -0.02); on("servers", mini);
  // The house, lights on, nobody's in who shouldn't be.
  { const siding = paint(512, 256, (c, b) => { b(0, 0, 512, 256, "#b7a994"); for (let i = 0; i < 16; i++) { b(0, i * 16, 512, 2.5, "#8b7f6d"); b(0, i * 16 + 2.5, 512, 1.5, "#cdc0aa"); } }), wall = new T.MeshStandardMaterial({ map: siding, roughness: 0.75 }), trimm = plain("#efe5d3", 0.6), tiles2 = paint(512, 256, (c, b) => { b(0, 0, 512, 256, "#5a4e47"); for (let r = 0; r < 12; r++) { b(0, r * 21, 512, 3, "#110e0c"); for (let q = 0; q < 17; q++) b(q * 32 + (r % 2) * 16, r * 21, 2.5, 21, "#151110"); } }), roof = new T.MeshStandardMaterial({ map: tiles2, roughness: 0.7 });
    const h = new T.Group(), W2 = 0.94, H2 = 0.42, D = 0.62, up = 0.32; h.add(box(W2, H2, D, wall, 0, H2 / 2, 0)); const end = new T.Shape(); end.moveTo(-D / 2, 0); end.lineTo(D / 2, 0); end.lineTo(0, up); end.closePath(); for (const x of [-W2 / 2, W2 / 2 - 0.02]) { const e = mesh(new T.ExtrudeGeometry(end, { depth: 0.02, bevelEnabled: false }), plain("#b7a994", 0.75), x, H2, 0); e.rotation.y = Math.PI / 2; h.add(e); }
    const slope = Math.hypot(D / 2, up) + 0.09, tilt = Math.atan2(up, D / 2); for (const k of [-1, 1]) { const r = box(W2 + 0.12, 0.028, slope, roof, 0, H2 + up / 2 - 0.02, k * (D / 4 + 0.025)); r.rotation.x = k * tilt; h.add(r); } h.add(box(0.11, 0.3, 0.11, plain("#6f3f2c", 0.8), 0.27, H2 + 0.27, -0.1), box(0.135, 0.025, 0.135, plain("#3a2a22"), 0.27, H2 + 0.42, -0.1));
    const z = D / 2, l = [], li = []; for (const x of [-0.33, 0.33]) { l.push([x, 0.25, z + 0.004, 0.2, 0.19, 0.012, "#efe5d3"], [x, 0.25, z + 0.014, 0.008, 0.155, 0.006, "#efe5d3"], [x, 0.25, z + 0.014, 0.165, 0.008, 0.006, "#efe5d3"]); li.push([x, 0.25, z + 0.009, 0.168, 0.158, 0.006, "#ffc46b"]); } l.push([0, 0.16, z + 0.004, 0.19, 0.32, 0.012, "#efe5d3"], [0, 0.155, z + 0.011, 0.145, 0.29, 0.008, "#a8121f"], [0.05, 0.15, z + 0.018, 0.012, 0.012, 0.008, "#f2c21a"], [0, 0.015, z + 0.07, 0.3, 0.03, 0.14, "#8b8378"], [0, 0.345, z + 0.07, 0.32, 0.018, 0.16, "#2b2522"], [-0.13, 0.18, z + 0.135, 0.014, 0.33, 0.014, "#efe5d3"], [0.13, 0.18, z + 0.135, 0.014, 0.33, 0.014, "#efe5d3"]); for (const y of [0.24]) { li.push([W2 / 2 + 0.004, y, -0.12, 0.006, 0.15, 0.15, "#ffc46b"], [W2 / 2 + 0.004, y, 0.13, 0.006, 0.15, 0.15, "#ffc46b"]); l.push([W2 / 2 + 0.002, y, -0.12, 0.006, 0.18, 0.18, "#efe5d3"], [W2 / 2 + 0.002, y, 0.13, 0.006, 0.18, 0.18, "#efe5d3"]); }
    const lights = parts(li, new T.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })); lights.castShadow = false; h.add(parts(l), lights); h.position.set(0, F, -0.06); h.scale.setScalar(1.16); on("house", h); }
  // ksw.dev: this page, standing on its own tile.
  { const web = paint2(1024, 680, 1, (c, b, led, c2) => { for (const q of [c, c2]) { const r = (x, y, w, h, f) => { q.fillStyle = f; q.fillRect(x, y, w, h); }; r(0, 0, 1024, 680, "#070606"); r(0, 0, 1024, 64, q === c ? "#2a2623" : "#141210"); ["#ff3b1f", ORANGE, "#7dff8a"].forEach((f, i) => { q.fillStyle = f; q.beginPath(); q.arc(38 + i * 34, 32, 10, 0, 7); q.fill(); }); r(170, 14, 520, 36, "#0c0b0a"); q.fillStyle = WARM; q.font = "400 24px Mono,monospace"; q.fillText("https://ksw.dev", 190, 40); r(0, 64, 1024, 400, ORANGE); q.fillStyle = "#070606"; q.font = "italic 900 118px Display,sans-serif"; q.fillText("I BUILD", 44, 210); q.fillText("NETWORKS.", 44, 320); q.font = "700 30px Txt,sans-serif"; q.fillText("Then I figure out how they break.", 50, 386); q.fillStyle = ORANGE; q.font = "italic 900 52px Display,sans-serif"; q.fillText("THE RACK", 44, 540); r(44, 566, 420, 12, "#6e655b"); r(44, 592, 360, 12, "#6e655b"); for (let i = 0; i < 6; i++) r(640, 492 + i * 28, 320, 21, i % 2 ? "#2d2824" : "#d3cabb"); } });
    const w = new T.Group(); w.add(block(1.3, 0.875, 0.05, 0.03, plain("#6a5e55", 0.5, 0.2), 0, 0.52, 0, 0.008), decal(1.25, 0.83, new T.MeshBasicMaterial({ map: web[0], toneMapped: false }), 0, 0.52, 0.0258), box(0.09, 0.14, 0.05, plain("#2a2622", 0.3, 0.8), 0, 0.06, -0.03), box(0.6, 0.022, 0.32, plain("#2a2622", 0.3, 0.8), 0, 0.011, 0)); w.position.set(0, F, -0.05); w.rotation.x = -0.05; on("site", w); }
  // Links. Each one starts in a socket on the edge of its board. An allowed one ends in a socket too, a blocked one on a wall around the corner of the board that it wants to get on.
  const HX = 0.78, HZ = 0.55, WH = 0.44, brick = new T.MeshStandardMaterial({ color: "#c4220c", emissive: RED, emissiveIntensity: 0.22, roughness: 0.4, metalness: 0.2 }), foot = plain("#2a100b", 0.4, 0.4), dark = plain("#2a2622", 0.35, 0.7), brass = plain("#c98b46", 0.35, 0.7), sheets = [0.5, 0.34].map(w => comb(w, WH, 0.07, 0.03, 0.026, 0.09));
  const plugIn = (g, p, way, m) => { const c = mesh(new T.CylinderGeometry(0.036, 0.042, 0.11, 16), m); c.position.copy(p).addScaledVector(way, 0.03); c.quaternion.setFromUnitVectors(v3(0, 1, 0), way); g.add(box(0.13, 0.06, 0.13, dark, p.x, F + 0.03, p.z), c); };
  data.flows.forEach(([a, b, ok]) => {
    const g = new T.Group(), d = v3(...spots[b]).sub(v3(...spots[a])), side = a === "servers" || b === "servers" || Math.abs(d.x) / 0.86 > Math.abs(d.z) / 0.62, right = Math.sign(d.x), m = live("#000000", ok ? ORANGE : RED, ok ? WARM : "#ffb3a3"); m.roughness = 1; m.toneMapped = false; m.userData.two.value = 0;
    // The place on the edge of a board, and the way out from there.
    const edge = (k, s) => { const [x, , z] = spots[k], dz = d.z * s; return (side || k === "internet") && k !== "site" ? [v3(x + right * s * HX, F + 0.07, z + (ok ? Math.abs(dz) > 2 ? -0.42 : -0.2 : 0.3)), v3(right * s, 0, 0)] : [v3(x + (k === "site" ? Math.sign(d.x * s) * 0.76 : clamp(d.x * s * 0.3, -0.5, 0.5)), F + 0.07, z + Math.sign(dz) * HZ), v3(0, 0, Math.sign(dz))]; };
    const [A, na] = edge(a, 1), [B, nb] = edge(b, -1), long = A.distanceTo(B) * 0.36, up = v3(0, 0.3, 0);
    if (!ok) { const [x, , z] = spots[b], w = new T.Group(), cx = x - right * 0.8, cz = z + 0.57, panel = (geo, wide, px, pz, turn) => { const p = new T.Group(); p.add(mesh(geo, brick, 0, WH / 2 + 0.03, -0.015), box(wide, 0.035, 0.075, foot, 0, 0.0175, 0)); p.position.set(px, F, pz); p.rotation.y = turn; w.add(p); };
      panel(sheets[0], 0.5, cx, cz - 0.25, Math.PI / 2); panel(sheets[1], 0.34, cx + right * 0.17, cz, 0); w.add(box(0.05, WH + 0.05, 0.05, brick, cx, F + WH / 2 + 0.025, cz)); g.add(w);
      if (side) B.set(cx - right * 0.02, F + 0.27, cz - 0.25); else B.set(cx + right * 0.17, F + 0.27, cz + 0.02); const ring = mesh(new T.CylinderGeometry(0.05, 0.05, 0.025, 20), foot); ring.position.copy(B); ring.quaternion.setFromUnitVectors(v3(0, 1, 0), nb); g.add(ring); }
    const c = new T.CubicBezierCurve3(A, A.clone().addScaledVector(na, long).add(up), B.clone().addScaledVector(nb, long).addScaledVector(up, ok ? 1 : 0.5), B), tube = mesh(new T.TubeGeometry(c, 80, 0.02, 10), m); tube.castShadow = false; g.add(tube);
    plugIn(g, A, c.getTangent(0), ok ? brass : foot); if (ok) plugIn(g, B, c.getTangent(1).negate(), brass);
    s.add(g); beams.push({ a, g, m, tube, long: c.getLength() });
  });
  // Pick a board: with a click or a tap on it or on its name. That is the same as its button in the list, which is there for the keyboard and for a screen reader.
  let born = -1e9, lit2 = ""; const zone = $("#zones .box"), button = k => k && $(`#own [data-z=${k}]`), solids = [], solid = (k, w, h, d, x, y, z) => { const q = box(w, h, d, dark, spots[k][0] + x, y, spots[k][2] + z); q.zone = k; q.updateMatrixWorld(); solids.push(q); };
  for (const k in spots) solid(k, 1.72, 0.12, 1.24, 0, 0, 0); solid("internet", 0.9, 1.1, 0.9, 0, 0.6, 0); solid("honeypot", 1.42, 0.12, 0.94, 0, 0.12, 0.02); solid("honeypot", 0.78, 0.6, 0.06, 0, 0.55, -0.12); solid("servers", 1.42, 0.62, 1.2, 0, 0.36, -0.1); solid("servers", 0.58, 0.32, 0.64, 0, 0.78, -0.03); solid("house", 1.12, 0.9, 0.76, 0, 0.5, -0.06); solid("site", 1.3, 0.9, 0.1, 0, 0.6, -0.05);
  const first = (x, y) => { point.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(point, cam); return ray.intersectObjects(solids, false)[0]; };
  const under = e => Object.keys(spots).find(k => { const t = tags["z-" + k], q = t?.style.opacity === "1" && t.getBoundingClientRect(); return q && e.clientX > q.left && e.clientX < q.right && e.clientY > q.top && e.clientY < q.bottom; }) || first(e.clientX, e.clientY)?.object.zone;
  const color = () => { for (const k in tiles) tiles[k].rim.color.copy(dim(ORANGE, k === ksw.own ? 1 : k === lit2 ? 0.75 : 0.34)); poke(); }, hover = k => { const now = button(k) ? k : ""; zone.dataset.over = !k ? "" : now ? "yes" : "no"; if (now !== lit2) { lit2 = now; color(); } };
  zone.addEventListener("pointermove", e => { if (e.pointerType === "mouse" && !hand.held) hover(under(e)); }); zone.addEventListener("pointerleave", () => hover());
  const set = z => { born = 0; beams.forEach(b => { b.g.visible = b.a === z; }); for (const k in tiles) { const me = k === z; tiles[k].top.emissiveIntensity = me ? 0.12 : 0; tags["z-" + k]?.toggleAttribute("data-on", me); } color(); };
  addEventListener("ksw:own", e => set(e.detail)); set(ksw.own); born = -1e9;
  const hand = grab(zone, { reach: 0.9, tilt: 0.4, tap: e => button(under(e))?.click() }), A = v3(2.6, 9.4, 12), B = v3(-2.6, 7.6, 13), where = v3(0, 0, 0), look = v3(0, 0.3, 0), pts = Object.values(spots).flatMap(([x, , z]) => corners(x - 0.88, -0.08, z - 0.64, x + 0.88, 0, z + 0.64).concat(corners(x - 0.5, 0.95, z - 0.2, x + 0.5, 0.95, z + 0.2), v3(x, -0.3, z + 0.85)));   // all of it, so nothing is cut off at any angle
  return {
    s, cam,
    draw(now, r, R) {
      const p = clamp((H - r.top) / (r.height + H)); where.lerpVectors(A, B, p); orbit(where, look, hand); fit(cam, where, look, pts, { x: R.x, y: R.y + R.h * 0.02, w: R.w, h: R.h * 0.92 }, 0.8);
      ball.rotation.y = still ? 0.9 : now / 9000; ball.rotation.x = 0.25;
      // A new pick runs out from its board. Then the data in it goes with the scroll.
      born ||= now; const grown = still ? 1 : smooth(0, 750, now - born); if (grown < 1) poke();
      beams.forEach(({ g, m, tube, long }, i) => { if (!g.visible) return; tube.geometry.setDrawRange(0, Math.floor(tube.geometry.index.count * grown / 60) * 60); send(m, long, 0.8, tide.d * 1.3 + i * 0.37); });
      for (const k in tiles) {
        const [x, , z] = spots[k], at = v3(x - (k === "site" && ksw.own === "servers" ? 0.45 : 0), -0.08, z + 0.66), t = tags["z-" + k]; let clear = true;
        // A name is away while something in front of its own board covers most of that place. One name steps aside for the link next to it. A name is centered, so only half of it has to fit on the right.
        if (t) { probe.copy(at).project(cam); t.tall ??= t.offsetHeight; const px = (probe.x + 1) / 2 * W, py = (1 - probe.y) / 2 * H, half = (t.wide ??= t.offsetWidth / 2) - 8, far = cam.position.distanceTo(at) - 0.2; clear = [-half, 0, half].flatMap(o => [4, t.tall - 4].map(v => { const q = first(px + o, py + v); return q && q.object.zone !== k && q.distance < far; })).filter(Boolean).length < 3; }
        pin("z-" + k, at, cam, r, clear);
      }
    },
  };
});

/* ── N2: the box this page comes out of, and what's under it ─ */

// Seven things on the mat. Each is [x, z] on the mat, what it says, and what it does.
const EGGS = [
  ["morse", -0.36, 1.86, "That's K2KSW in Morse. It's my callsign."],
  ["pins", -1.42, 1.13, "Check the pinout again. It's always DNS."],
  ["hex", -1.6, -0.42, "59 4F 55 is Y O U. You can finish it."],
  ["engine", 1.52, 1.2, "That's the Baja's engine. Closed deck, still a project. The rest of it is further down."],
  ["plane", 1.72, -0.46, "That's for the Flight Wall. It shows the planes over the house, heard by my own antenna."],
  ["button", 0.76, 0.06, "You pressed it. Nothing happened."],
  ["paws", -0.42, 0.16, "Clover was here. The box is warm."],
];
const node = once(() => {
  const s = world(true), g = new T.Group(); s.add(g); s.sun.position.set(-5, 8, 6); s.sun.intensity = 2.4; s.environmentIntensity = 0.95; shade(s, 5, -0.06, 0.5); s.hemi.color.set("#fff3e4"); s.hemi.intensity = 0.9;
  const MW = 4.42, MD = 3.02, MX = 0.16, MZ = 0.5, PX = 2048, PY2 = 1400, U2 = x => ((x - MX) / MW + 0.5) * PX, V2 = z => ((z - MZ) / MD + 0.5) * PY2;
  const print = paint(PX, PY2, (c, b) => {
    const grey = "#a8a298", soft2 = "#5e5a54"; b(0, 0, PX, PY2, "#1a1a1c"); c.strokeStyle = c.fillStyle = soft2; c.lineWidth = 3; c.lineCap = c.lineJoin = "round";
    const run2 = (...p) => { c.beginPath(); p.forEach(([x, y], i) => c[i ? "lineTo" : "moveTo"](x, y)); c.stroke(); }, pad = (x, y, r = 8) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }, say = (t, x, y, z = 26, a = "left") => { c.textAlign = a; c.font = `700 ${z}px Txt,sans-serif`; c.fillText(t, x, y); }, code = (t, x, y, z) => { c.textAlign = "left"; c.font = `400 ${z}px Mono,monospace`; c.fillText(t, x, y); };
    for (let i = 0; i < 8; i++) { const x = 1330 + i * 24; run2([x, 0], [x, 470 + i * 15], [x + 140, 610 + i * 15], [PX, 610 + i * 15]); } for (let i = 0; i < 6; i++) { const y = 1010 + i * 18; run2([620 + i * 10, y], [900 + i * 12, y], [980 + i * 12, y - 80], [1250, y - 80]); pad(1260, y - 80, 6); }
    for (const [x, y] of [[70, 70], [PX - 70, 70], [70, PY2 - 70], [PX - 70, PY2 - 70]]) { c.beginPath(); c.arc(x, y, 26, 0, 7); c.stroke(); pad(x, y, 10); }
    c.strokeStyle = c.fillStyle = grey; c.lineWidth = 4;
    // 1. Callsign, in Morse, as pads along the front edge.
    { let x = U2(-1.02); const y = V2(1.86); for (const l of ["-.-", "..---", "-.-", "...", ".--"]) { for (const q of l) { const w = q === "." ? 16 : 46; c.beginPath(); c.roundRect(x, y - 8, w, 16, 8); c.fill(); x += w + 13; } x += 26; } }
    // 2. The pinout. It's always the same pin.
    { const x = U2(-1.42), y = V2(0.86); say("J1 / THINGS THAT BREAK", x - 210, y - 26, 30); c.strokeRect(x - 62, y, 124, 280); ["DNS", "CERTS", "DNS", "MTU", "DNS", "ALSO DNS", "DNS", "ME"].forEach((t, r) => { const v = y + 24 + r * 33; b(x - 40, v - 9, 18, 18, grey); b(x + 22, v - 9, 18, 18, grey); c.fillStyle = grey; say(r % 2 ? t : "GND", x - 78, v + 9, 25, "right"); say(r % 2 ? "NC" : t, x + 78, v + 9, 25); }); }
    // 3. A message for people who read hex.
    code("59 4F 55 20", U2(-1.92), V2(-0.62), 38); code("46 4F 55 4E", U2(-1.92), V2(-0.5), 38); code("44 20 49 54", U2(-1.92), V2(-0.38), 38); say("ROM", U2(-1.92), V2(-0.76), 24);
    // 4. A flat-four, seen from above.
    { const x = U2(1.52), y = V2(1.2); c.strokeRect(x - 60, y - 150, 120, 300); for (const k of [-1, 1]) for (const [q, o] of [[-78, 0], [62, 18]]) { const cx = x + k * 130, cy = y + q + (k > 0 ? o : 18 - o) - 4; c.beginPath(); c.arc(cx, cy, 52, 0, 7); c.stroke(); c.beginPath(); c.arc(cx, cy, 40, 0, 7); c.stroke(); run2([x + k * 60, cy], [x + k * 78, cy]); pad(cx, cy, 6); } for (let i = 0; i < 5; i++) pad(x, y - 116 + i * 58, 9); say("CLOSED DECK", x, y + 196, 28, "center"); }
    // 5. What's overhead.
    { const x = U2(1.72), y = V2(-0.46); c.save(); c.translate(x, y); c.rotate(0.7); c.beginPath(); [[0, -78], [11, -52], [12, -20], [82, 26], [82, 42], [12, 20], [9, 58], [30, 76], [30, 86], [0, 78], [-30, 86], [-30, 76], [-9, 58], [-12, 20], [-82, 42], [-82, 26], [-12, -20], [-11, -52]].forEach(([p, q], i) => c[i ? "lineTo" : "moveTo"](p, q)); c.closePath(); c.fill(); c.restore(); say("NO STEP", x, y + 122, 26, "center"); }
    // 6. A button you shouldn't press. Hidden under the box.
    { const x = U2(0.76), y = V2(0.06); c.fillStyle = "#c4220c"; c.beginPath(); c.arc(x, y, 84, 0, 7); c.fill(); c.strokeStyle = "#ffb3a3"; c.lineWidth = 6; c.beginPath(); c.arc(x, y, 68, 0, 7); c.stroke(); c.fillStyle = "#fff4e6"; say("DO NOT", x, y - 4, 32, "center"); say("PRESS", x, y + 32, 32, "center"); }
    // 7. Paw prints. Hidden under the box.
    { c.fillStyle = "#e08a2e"; [[-0.92, 0.5, 0.9], [-0.7, 0.2, 0.7], [-0.4, 0.3, 1.1], [-0.2, -0.04, 0.8], [0.1, 0, 1.2]].forEach(([x, z, a]) => { c.save(); c.translate(U2(x), V2(z)); c.rotate(a); c.beginPath(); c.ellipse(0, 14, 24, 19, 0, 0, 7); c.fill(); for (const [p, q] of [[-27, -10], [-10, -27], [11, -27], [28, -10]]) { c.beginPath(); c.ellipse(p, q, 9, 12, p / 60, 0, 7); c.fill(); } c.restore(); }); say("CLOVER WAS HERE", U2(-0.42), V2(0.72), 34, "center"); }
  });
  const mat = block(4.5, 3.1, 0.05, 0.12, plain("#1a1a1c", 0.8, 0), MX, -0.03, MZ, 0.012), art = decal(MW, MD, new T.MeshStandardMaterial({ map: print, roughness: 0.85 }), MX, -0.0035, MZ); mat.rotation.x = art.rotation.x = -Math.PI / 2; g.add(mat, art);
  // The box and its cables move as one, so you can slide them off and look under.
  const rig = new T.Group(); rig.add(n2copy()); g.add(rig);
  const blue = plain("#1c56c0", 0.42, 0.05), lead = plain("#151515", 0.6, 0.1), white = plain("#f2eee6", 0.4), lc = plain("#2d6fc4", 0.35), tube = (pts, r, m) => { const c = new T.CatmullRomCurve3(pts, false, "centripetal"); rig.add(mesh(new T.TubeGeometry(c, 110, r, 10), m)); }, Z = FRONT, PY = SWY - 0.02;
  const rj = (x, m) => { rig.add(box(0.1, 0.085, 0.09, m, x, PY, Z + 0.035)); const b = mesh(new T.CylinderGeometry(0.03, 0.048, 0.13, 14), m, x, PY - 0.012, Z + 0.135); b.rotation.x = Math.PI / 2 + 0.18; rig.add(b); };
  { const [x, y] = KVM.net, z = KVM.back, b = mesh(new T.CylinderGeometry(0.03, 0.048, 0.13, 14), blue, x, y, z - 0.135); b.rotation.x = -Math.PI / 2; rig.add(box(0.1, 0.085, 0.09, blue, x, y, z - 0.035), b); }   // the same plug at the back of the KVM
  // Data in the four network cables and the four fibers. Each has its own rhythm.
  const wires = [...BLUE.map(q => [q, "#1c56c0", "#000", "#9fd0ff"]), ...FIBER.map(q => [q, "#ffe03a", "#82690c", "#ffffff", 1.8])].map(([{ x, r, at }, color, glow, hot, k = 1], i) => { const m = live(color, glow, dim(hot, k)), c = new T.CatmullRomCurve3(at.map(p => v3(...p)), false, "centripetal"), long = c.getLength(); if (i < 4) rj(x, blue); rig.add(mesh(new T.TubeGeometry(c, i < 4 ? 130 : 160, r, 10), m)); return { m, long, far: 1.15 + i * 5 % 7 * 0.13, a: 0.8 + i * 3 % 7 * 0.09, b: 0.75 + i * 4 % 7 * 0.1, o: i * 0.37 }; });
  // The lights at those ports. They are on, and one flashes when something comes in.
  const leds = new T.InstancedMesh(cube, flat("#ffffff"), 6), RED3 = new T.Color("#ff4a22"), FLASH = new T.Color("#fff3d0"), hue = new T.Color(); leds.castShadow = false; rig.add(leds);
  [...[4, 5, 6, 7].map(p => [PORT(p) - 0.034, 0.226, 0.023, 0.0105]), ...[0, 1].map(p => [CAGE(p), 0.2735, 0.027, 0.023])].forEach(([x, y, w, h], i) => leds.setMatrixAt(i, new T.Matrix4().makeScale(w, h, 0.004).setPosition(x, y, Z + 0.002)));
  { const x = PORT(0); rj(x, lead); tube([v3(x, PY - 0.01, Z + 0.1), v3(x - 0.04, PY - 0.05, Z + 0.24), v3(x - 0.3, 0.03, Z + 0.42), v3(-1.5, 0.028, Z + 0.34), v3(-1.78, 0.028, Z - 0.2), v3(-1.74, 0.028, -0.5), v3(-1.3, 0.028, -0.95), v3(-0.6, 0.028, -0.95)], 0.026, lead); }
  // Fiber runs off the front of the desk, toward you.
  for (const i of [0, 1]) rig.add(box(0.135, 0.075, 0.1, lc, CAGE(i), PY, Z + 0.04));
  for (const { x } of FIBER) { const b = mesh(new T.CylinderGeometry(0.017, 0.024, 0.2, 12), white, x, PY - 0.018, Z + 0.18); b.rotation.x = Math.PI / 2 + 0.2; rig.add(b); }
  rig.add(box(0.19, 0.05, 0.05, plain("#e0ae00", 0.5), 0.41, 0.026, Z + 1.15));
  // A small light next to the USB ports. It says K2KSW in Morse, 80 ms for a dot, and then it's dark for 4 seconds.
  const lamp = flat("#ffd08a"), bulb = mesh(new T.CylinderGeometry(0.021, 0.021, 0.012, 20), lamp, 0.046, 0.512, 0.706), call = ["-.-", "..---", "-.-", "...", ".--"].flatMap(l => [...[...l].flatMap(q => [...(q === "." ? [1] : [1, 1, 1]), 0]), 0, 0]); bulb.rotation.x = Math.PI / 2; bulb.castShadow = false; rig.add(bulb); while (call.at(-1) === 0) call.pop();
  const LIT = new T.Color("#ffd08a"), DARK = new T.Color("#4a2408"), blink = now => still || lazy || call[Math.floor(now % (call.length * 80 + 4000) / 80)];   // it stays on if the page doesn't draw all the time
  // Clover, who comes out when you find the paw prints. And a ring that marks what you touched.
  const cat = clover(1.15); cat.visible = false; cat.children[4].castShadow = true; g.add(cat); const ring = new T.LineLoop(new T.BufferGeometry(), new T.LineBasicMaterial({ color: ORANGE, transparent: true })); { const v = []; for (let i = 0; i < 48; i++) v.push(Math.cos(i / 48 * 6.2832), 0, Math.sin(i / 48 * 6.2832)); ring.geometry.setAttribute("position", new T.Float32BufferAttribute(v, 3)); } ring.visible = false; g.add(ring);
  let open = false, k = 0, t0 = -1e9, last = "", catT = -1e9; const got = new Set(), btn = $("#matbtn"), says = $("#matsay"), nest = $("#eggs");
  // Until two of them are found, a dashed ring says where to try next: first the engine, then the paws.
  const mark = () => { const next = got.size < 2 && ["engine", "paws"].find(n => !got.has(n)); spots.forEach(({ b }, i) => b.toggleAttribute("data-try", EGGS[i][0] === next)); };
  const spots = EGGS.map(([id, x, z, text], i) => { const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", `Something on the mat, ${i + 1} of ${EGGS.length}`); b.addEventListener("click", () => {
    got.add(id); b.dataset.got = ""; mark(); last = id; t0 = performance.now(); ring.position.set(x, 0.01, z); ring.visible = true; if (id === "paws") { catT = t0; cat.visible = true; } if (id === "button") { const m = rig.children[0]; m.position.y = 0.001; }
    says.textContent = `${text} ${got.size === EGGS.length ? "That's all seven." : `${got.size} of ${EGGS.length}.`}`; poke(); }); nest.append(b); return { b, at: v3(x, 0, z) }; }); mark();
  const lift = on => { open = on; btn.setAttribute("aria-pressed", on); btn.textContent = on ? "Put it back" : "Look under it"; says.textContent = on ? (got.size ? `${got.size} of ${EGGS.length} found.` : "There are seven things on this mat. Tap around.") : ""; poke(); };
  btn.addEventListener("click", () => lift(!open)); addEventListener("ksw:mat", () => lift(true)); $("#matctl").hidden = false;
  const cam = camera(26), where = v3(0, 0, 0), look = v3(0, 0, 0), over = v3(MX, 9.6, MZ + 3.4), down = v3(MX, 0, MZ), box1 = corners(-2.09, 0, -1, 2.41, 0, 2.05).concat(corners(-0.5, 1.33, 0.2, 0.5, 1.33, 0.2)), box2 = corners(MX - 2.25, 0, MZ - 1.55, MX + 2.25, 0, MZ + 1.55), pts = box1.map(p => p.clone());
  return { s, cam, draw(now, r, R) {
    lamp.color.copy(blink(now) ? LIT : DARK); k += ((open ? 1 : 0) - k) * (still ? 1 : 0.09); if (Math.abs((open ? 1 : 0) - k) > 0.002) poke(); else k = open ? 1 : 0;
    const p = smooth(0, 0.42, (H - R.y) / (R.h + H)), a = mix(-0.24, -0.06, p), q = smooth(0, 1, k); nest.hidden = !open || k < 0.95; where.set(Math.sin(a) * 10, mix(3.8, 3.6, p), Math.cos(a) * 10); look.set(0, 0.45, 0.3); where.lerp(over, q); look.lerp(down, q);
    rig.position.set(0, 0.5 * smooth(0, 0.3, q), -6.5 * q); rig.visible = q < 0.85; box1.forEach((v, i) => pts[i].copy(v).lerp(box2[Math.min(i, box2.length - 1)] || box2[7], q));
    const shake = last === "button" && !still ? Math.max(0, 1 - (now - t0) / 400) : 0; g.position.set(Math.sin(now / 17) * 0.025 * shake, 0, Math.cos(now / 13) * 0.02 * shake); if (shake) poke();
    fit(cam, where, look, pts, { x: R.x + 6, y: R.y + R.h * 0.03, w: R.w - 12, h: R.h * 0.92 }, 0.15 * (1 - q)); cam.frame.h *= 1.07;
    if (ring.visible) { const w = clamp((now - t0) / 900); ring.scale.setScalar(0.1 + w * 0.55); ring.material.opacity = still ? 0.9 : 1 - w; if (w < 1) poke(); }
    if (cat.visible) { const w = (now - catT) / 1000, up = still ? 1 : smooth(0, 0.4, w) * (1 - smooth(5, 5.6, w)); const land = still ? 1 : smooth(1.3, 1.75, w); cat.position.set(-0.42, 0.02 + up * mix(1, 0.44, land), -0.12); cat.scale.setScalar(Math.max(0.001, up)); cat.rotation.set(-0.8, still ? 0 : smooth(0, 1.7, w) * Math.PI * 2 + 0.16 * Math.sin(w * 1.6) * land, 0); /* she jumps out, turns once and lands on the mat */ if (w < 5.7) poke(); else cat.visible = still; }
    if (open) spots.forEach(({ b, at }) => { probe.copy(at).project(cam); b.style.transform = `translate(${((probe.x * 0.5 + 0.5) * W - R.x).toFixed(1)}px,${((-probe.y * 0.5 + 0.5) * H - R.y).toFixed(1)}px)`; });
    const hit = [0, 0, 0, 0, 0, 0]; wires.forEach(({ m, long, far, a, b, o }, i) => { const out = tide.d * a / far + o, back = tide.d * b / far + o * 1.7; send(m, long, far, out, back); const x = (back + 0.5) % 1 - 0.5, n = i < 4 ? i : 4 + (i - 4 >> 1); hit[n] = Math.max(hit[n], tide.k * Math.exp(-x * x * 160)); });
    hit.forEach((k, i) => leds.setColorAt(i, hue.lerpColors(RED3, FLASH, k))); leds.instanceColor.needsUpdate = true;
  } };
});

/* ── Seal: a knot tied from the commit hash ──────────────── */

const seal = once(() => {
  const s = new T.Scene(), g = new T.Group(), all = new T.Group(), ink = new T.LineBasicMaterial({ color: "#0b0705", transparent: true, opacity: 0.85 }); s.add(all); all.add(g);
  for (const line of knot(data.sha)) { const b = new T.BufferGeometry(); b.setAttribute("position", new T.Float32BufferAttribute(line.flat(), 3)); g.add(new T.LineLoop(b, ink)); }
  // It starts in the way that the picture shows it, so nothing jumps.
  const hand = grab($("#proof .box"), { tilt: 1.3 }), cam = camera(VIEW.angle), where = v3(0, 0, VIEW.far), look = v3(0, 0, 0), [tx, ty, tz] = VIEW.turn; let from = 0;
  return { s, cam, draw(now, r, R) { from ||= now; const p = clamp((H - R.y) / (R.h + H)) - 0.5; g.rotation.set(tx + p * 0.5, ty + (still ? 0 : (now - from) / 9000), tz + p * 2.4); all.rotation.set(hand.y, hand.x, 0); frameBox(cam, where, look, R, 1, 0.4); } };
});

for (const e of $$(".tip")) e.hidden = false;   // the pictures can't do any of it, so without the 3D nobody hears about it
/* ── The scan card. It names what the mouse is on: a piece of the rack, or a project ── */

// A piece that has nothing to say gets a small label with its name, not an empty card.
const label = $("#scan"), show = (name, lines, state) => { label.classList.toggle("on", !!name); label.classList.toggle("bare", !lines && !state); if (name) [["b", name], ["p", lines], ["span", state]].forEach(([tag, text]) => { label.querySelector(tag).textContent = text || ""; }); };
for (const r of $$(".row[data-scan]")) {
  const [name, state, ...lines] = r.dataset.scan.split("|");
  // Under the number, so it never covers a sentence. A finger has no hover, it opens the project.
  r.addEventListener("pointerenter", e => { if (e.pointerType !== "mouse") return; const q = r.lastElementChild.getBoundingClientRect(); show(name, lines.join("\n"), state); label.style.transform = `translate(${Math.min(q.left, W - 282)}px,${q.bottom + label.offsetHeight + 8 < H - 60 ? q.bottom + 8 : q.top - label.offsetHeight - 8}px)`; }); r.addEventListener("pointerleave", () => show());
}

const SAYS = { on: "Online", up: "Online", off: "Down", down: "Down", parked: "Parked on purpose", nodata: "No answer", unknown: "Can't reach it" }, ASKED = { hl15: "Storage", udm: "Edge router", core: "Core switch" };
// What the feed says about a unit. Nobody asks most of them, and then the card says nothing.
const stateOf = i => { const u = rack.units[i], own = ksw.lab?.find(s => s?.name === ASKED[u.kind]); return u.bez ? ksw.listed ? SAYS[ksw.hosts[rack.units.filter(x => x.bez).indexOf(u)]] : data.units[i][5] : own ? SAYS[own.state] ?? "" : ""; };
/* ── The rack by hand. Point at a piece and it comes forward. A click, a tap or Enter pulls it out, a drag turns it, and a click, Escape or a scroll puts it back ── */

const ray = new T.Raycaster(), point = new T.Vector2(), walk = $("#walk"), n1box = $("#walk .box"), pulls = $("#pulls"), [pull, next] = pulls.children, words = $$("[data-pull]"); let seen = -1, on = null, down = null, from = 0, focus = -1, want = -1;
const hit = (x, y) => {
  const q = n1box.getBoundingClientRect(); if (rack.e < 1 || x < q.left || x > q.right || y < q.top || y > q.bottom) return -1;
  point.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(point, rack.cam); return ray.intersectObjects(rack.out < 0 ? rack.units.map(u => u.m) : [rack.units[rack.out].m], false)[0]?.object.userData.i ?? -1;
};
const take = i => {
  if (i >= 0 && rack.e < 1) { want = i; return drive(700); }   // still coming apart: first go to where it is done
  want = -1; if (i === rack.out) return; rack.out = i; if (i >= 0) { rack.turn.x = rack.turn.y = 0; from = scrollY; }
  pull.textContent = i < 0 ? "Pull one out" : "Put it back"; next.hidden = i < 0; words.forEach(w => w.setAttribute("aria-pressed", data.units[i]?.[0] === +w.dataset.pull));
  $("#pulled").textContent = i < 0 ? "" : [data.units[i][3], data.units[i][4], stateOf(i)].filter(Boolean).join(". "); poke();
};
const go = by => take((Math.max(rack.out, by > 0 ? -1 : 0) + by + rack.units.length) % rack.units.length), aside = e => e.target.closest?.("a,button,input,[data-pull]");
addEventListener("pointermove", e => {
  if (!e.buttons) down = null;   // the button went up outside the window
  on = e.pointerType === "mouse" && e.target.closest?.("#walk") && !e.target.closest("a,button,h2,h3,p") ? [e.clientX, e.clientY] : null; if (!down) return;
  const dx = e.clientX - down.x, dy = e.clientY - down.y; down.x = e.clientX; down.y = e.clientY; down.far += Math.hypot(dx, dy); down.dx += dx; down.dy += dy; if (down.i < 0 || down.far < 7) return;
  // A finger that goes up or down scrolls the page. Only one that starts sideways turns the piece.
  if (!down.turns && down.touch && Math.abs(down.dy) > Math.abs(down.dx)) { down.i = -1; return; }
  down.turns = true; take(down.i); rack.turn.x += dx * 0.009; rack.turn.y = clamp(rack.turn.y + dy * 0.007, -0.9, 0.9); poke();
}, { passive: true });
addEventListener("pointerdown", e => { if (e.button || !e.isPrimary || aside(e)) return; const i = e.target.closest?.("#walk") ? hit(e.clientX, e.clientY) : -1; down = { i, x: e.clientX, y: e.clientY, dx: 0, dy: 0, far: 0, touch: e.pointerType !== "mouse" }; if (i >= 0 && !down.touch) e.preventDefault(); });
addEventListener("pointerup", () => { if (down && down.far < 7) take(down.i === rack.out ? -1 : down.i); down = null; }); addEventListener("pointercancel", () => { down = null; });
document.addEventListener("pointerleave", () => { on = null; });
// The same with the keys: two buttons under the words of the rack, and the names in its steps. Up and down go from piece to piece.
pulls.hidden = false; pull.addEventListener("click", () => rack.out < 0 ? go(1) : take(-1)); next.addEventListener("click", () => go(1));
pulls.addEventListener("keydown", e => { const by = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (by) { e.preventDefault(); go(by); } });
for (const w of words) {
  const i = data.units.findIndex(u => u[0] === +w.dataset.pull), flip = () => take(rack.out === i ? -1 : i); w.setAttribute("role", "button"); w.tabIndex = 0; w.setAttribute("aria-pressed", "false"); w.addEventListener("click", flip); w.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(); } });
  for (const [t, v] of [["focus", i], ["blur", -1], ["pointerenter", i], ["pointerleave", -1]]) w.addEventListener(t, () => { focus = v; poke(); });
}
addEventListener("keydown", e => { if (e.key === "Escape" && rack.out >= 0) { take(-1); e.stopImmediatePropagation(); } });
function scan() {
  if (want >= 0 && rack.e >= 1 && !driving) take(want);
  if (rack.out >= 0 && (rack.e < 1 || Math.abs(scrollY - from) > H * 0.2)) take(-1);   // the visitor goes on, so the piece goes back
  const over = on ? hit(...on) : -1; rack.hover = rack.out < 0 ? over >= 0 ? over : rack.e < 1 ? -1 : focus : -1; walk.classList.toggle("over", over >= 0); walk.classList.toggle("turns", over >= 0 && rack.out >= 0); walk.classList.toggle("held", !!down?.turns);
  const i = rack.out >= 0 ? rack.out : rack.hover;
  if (i !== seen) { seen = i; rack.units.forEach((u, n) => { const m = u.m.material[4]; if (m.emissiveMap) { m.emissiveIntensity = u.kind === "parked" || u.kind === "unsure" ? 0 : n === rack.hover ? 3 : 1.5; m.color.setScalar(n === rack.hover ? 1.7 : 1); } }); if (i < 0) show(); else show(data.units[i][3], data.units[i][4], stateOf(i)); poke(); }
  if (i < 0) return;
  if (rack.out >= 0 && rack.room !== label.offsetHeight + 24) { rack.room = label.offsetHeight + 24; poke(); }
  // The card stands beside the piece, or under it, or over it. Never on it.
  const q = n1box.getBoundingClientRect(), a = rack.place(rack.units[i]), w = label.offsetWidth, h = label.offsetHeight, x = clamp((a.l + a.r - w) / 2, Math.max(8, q.left + 8), W - 8 - w), y = clamp((a.t + a.b - h) / 2, 8, q.bottom - 8 - h), side = [[a.l - w - 14, y], [a.r + 14, y]], over2 = [[x, a.b + 12], [x, a.t - h - 12]];
  const [px, py] = (rack.out >= 0 ? [...over2, ...side] : [...side, ...over2]).find(([x, y]) => x >= Math.max(6, q.left) && x + w <= W - 6 && y >= 6 && y + h <= q.bottom - 6) || over2[0]; label.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`;
}
// Drives to the rack. A wheel, a finger or a key takes over at once. The button at the top does it slowly enough to see the screws turn.
let driving = false; const HANDS = ["wheel", "touchstart", "keydown", "pointerdown"];
function drive(ms, done) {
  if (driving) return; const part = $("#n1"), a = scrollY, b = part.getBoundingClientRect().top + a - (parseFloat(getComputedStyle(part).scrollMarginTop) || 0), start = performance.now(), end = () => { driving = false; for (const t of HANDS) removeEventListener(t, stop); }, stop = e => { if (e.timeStamp <= start) return; want = -1; end(); };   // not the key that started it
  driving = true; for (const t of HANDS) addEventListener(t, stop, { passive: true });
  let gone = 0, last = start; const move = () => { if (!driving) return; const now = performance.now(); gone += Math.min(now - last, 300); last = now;   // a slow frame waits, or the screws are skipped
    const t = still ? 1 : clamp(gone / ms); scrollTo({ top: a + (b - a) * (t < 0.15 ? 3.92 * t * t : t > 0.85 ? 1 - 3.92 * (1 - t) ** 2 : 1.176 * (t - 0.075)), behavior: "instant" }); if (t < 1) requestAnimationFrame(move); else { end(); done?.(); poke(); } }; move();
}
$('#top a[href="#n1"]').addEventListener("click", e => { if (still || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); drive(4600, () => { location.hash = "n1"; }); });
// Somebody who asked for the 3D by hand gets the longer first view now. What was in the window stays in the window.
if (!still && !walk.classList.contains("long")) { const n = $("#n1"), was = n.getBoundingClientRect().top; walk.classList.add("long"); if (was < H * 0.5) scrollBy({ top: n.getBoundingClientRect().top - was, behavior: "instant" }); }
const dial = $(".dial"), hello = $("#top .words");
run([
  // While the opening words are still on screen, nothing from the rack may fly past them.
  { id: "#walk", scene: () => rack, tag: "u", bleed: q => { const t = hello.getBoundingClientRect(); return [q.width < W * 0.9 && t.bottom > 0 ? Math.min(0, q.left - t.right - 6) : 0, 0, 0, 0]; } },
  { id: "#attack", scene: city, tag: "hour" }, { id: "#zones", scene: zones, tag: "z-" }, { id: "#proof", scene: seal }, { id: "#work", scene: work },
  { id: "#n2", scene: node, bleed: [900, 0, 0, 2000] }, { id: "#jobs", scene: network(data.units), tag: "n-" }, { id: "#me", scene: desk, tag: "d-" }, { id: "#contact", scene: card, bleed: [80, 14, 80, 14] },
], { frame: now => { tide.step(now); scan(); }, size: () => attack.style.setProperty("--dial", dial.offsetHeight + "px") });
