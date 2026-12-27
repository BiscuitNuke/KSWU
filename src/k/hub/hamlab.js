// HamLab: the rack as it stands in the basement, and below it the same rack, one layer at a time.
import { T, still, $, $$, clamp, smooth, mix, v3, W, H, camera, corners, fit, mouse, pin, poke, run, tags } from "../stage.js";
import { holes, host, screw, U, TOP, WIDE } from "../gear.js";
import { makeRack } from "../rack.js";
import { listed } from "../hosts.js";

const data = JSON.parse($("#data").textContent), ksw = window.ksw, DIM = 0.2;
// The feed says which servers run. That the fourth one is parked is the plan, so it is dark until the feed says something else.
const look = i => { const list = listed(ksw.live); return list ? { on: "dell", off: "parked", parked: "parked" }[list[i]] || "unsure" : i === 3 ? "parked" : "unsure"; };
const { s, g, frame, coat, units, mid, leads, ENDS, spin, rails } = makeRack(data.units, look), LOW = TOP - 48 * U;
coat.color.set("#6b6a6d"); s.hemi.groundColor.set("#3a3a3e"); s.hemi.intensity = 1.45; s.sun.intensity = 2.6; s.sun.color.set("#ffffff"); s.environmentIntensity = 1.35;
// Black steel: a cool light on the side that you see, and a little orange from behind on the left, so that only an edge is warm.
for (const [x, y, z, k, c] of [[-7, 2, -4, 0.35, "#ffa238"], [6, 2, -3, 0.35, "#dfe6f2"]]) { const l = new T.DirectionalLight(c, k); l.position.set(x, y, z); s.add(l); }
// Dark steel on a black page has no edge. So the four big plates of the cabinet get a thin light one, but only where the rest of it is dimmed.
const rim = new T.LineBasicMaterial({ color: "#e6e6ec" }), rims = frame.children.filter(o => [0.05, 1.42].includes(o.geometry.parameters.width)).map(o => { const l = new T.LineSegments(new T.EdgesGeometry(o.geometry), rim); l.position.copy(o.position); frame.add(l); return l; });
// The screws. They stay in the ears, so they come along.
const bolts = units.flatMap(u => holes(u.h).flatMap(y => [-1, 1].map(k => ({ u, k, y })))), heads = new T.InstancedMesh(screw(false), new T.MeshStandardMaterial({ vertexColors: true, metalness: 0.45, roughness: 0.36 }), bolts.length), step = new T.Group(); heads.frustumCulled = false; g.add(heads);

/* How bright each slot is. The units share their materials, so the light can't be in those. It is a list that every material reads: where a thing is in height says which slot it belongs to.
   The cabinet goes over all slots, so it has a number of its own, and it fades out toward the floor where the picture ends. It stays a little brighter than the units, or nobody sees that they are in a rack. */
const slots = { value: new Float32Array(50).fill(1) }, shell = { value: new T.Vector3(1, -9, -8) };
const tell = (m, own) => { const was = m.onBeforeCompile, light = own ? "vec2(lit.x,smoothstep(lit.y,lit.z,vTall))" : `vec2(lit[int(clamp((${TOP.toFixed(2)}-vTall)/${U}+.02,0.,48.))],1.)`; m.onBeforeCompile = (q, r) => { was?.call(m, q, r); q.uniforms.lit = own ? shell : slots;
    q.vertexShader = q.vertexShader.replace("#include <common>", "varying float vTall;\n#include <common>").replace("#include <project_vertex>", "#include <project_vertex>\nvec4 tall=vec4(transformed,1.);\n#ifdef USE_INSTANCING\ntall=instanceMatrix*tall;\n#endif\nvTall=(modelMatrix*tall).y;");
    q.fragmentShader = q.fragmentShader.replace("#include <common>", `varying float vTall;uniform ${own ? "vec3 lit" : "float lit[50]"};\n#include <common>`).replace("#include <colorspace_fragment>", `#include <colorspace_fragment>\nvec2 on=${light};gl_FragColor*=vec4(vec3(on.x*on.y),on.y*min(1.,on.x*${(1 / DIM).toFixed(1)}));`); };
  m.customProgramCacheKey = () => own + was?.toString().length + "lit"; m.needsUpdate = true; return m; };
const seen = new Map(), swap = own => o => { if (!o.material) return; const one = m => { const key = m.uuid + own; if (!seen.has(key)) seen.set(key, m.userData.lit ? m : (own || m.userData.shared ? tell(m.clone(), own) : tell(m, own))); const n = seen.get(key); n.userData.lit = true; return n; }; o.material = Array.isArray(o.material) ? o.material.map(one) : one(o.material); };
const wear = () => { frame.traverse(swap(true)); units.forEach(u => u.a.traverse(swap(false))); [heads].forEach(swap(false)); if (!leads.m.userData.lit) { tell(leads.m, false); leads.m.userData.lit = true; } poke(); };
wear(); addEventListener("ksw:lab", wear);   // a server that changes its look gets new parts

// What moves, moves while the visitor does something: the light in the leads and the fans. It stops about two seconds after that.
const tide = { t: 0, push: 0, then: 0, step(now) { const dt = Math.min(60, now - tide.then) / 1000; tide.then = now; if (tide.push) poke(); tide.push = Math.max(0, tide.push - dt / 2.4); tide.k = still ? 0 : smooth(0, 0.6, tide.push); tide.t += dt * tide.k; } };
for (const e of ["scroll", "pointerdown", "ksw:layer"]) addEventListener(e, () => { if (!still) tide.push = 1; }, { passive: true });

/** Puts every unit where it is: `out` is how far it is pulled, `light` how bright it is. */
const pose = (out, light, shellLight, low) => {
  for (const l of rims) l.visible = shellLight < 1;
  units.forEach((u, i) => {
    u.pull = out(u, i); u.a.position.set(0, u.y, u.pull); const b = light(u, i); for (let n = 0; n < u.h; n++) slots.value[u.n - 1 + n] = b; u.line.visible = false;
    // The lid stays in the rack while the server comes out, so you look into it. The parked one stays shut.
    if (u.lid) { const open = u.pull > 0.02 && u.kind !== "parked"; u.guts.visible = open; u.lidOff.visible = !open; u.lid.visible = open; u.lid.children[0].visible = false; u.lid.position.set(0, u.h * U / 2, -u.d / 2 - u.pull); }
    const k = ENDS.indexOf(u.n); if (k >= 0) leads.own.off.value[k].set(0, 0, u.pull);
  });
  shell.value.set(shellLight, low, low + 0.7); rails(); bolts.forEach(({ u, k, y }, i) => { step.position.set(k * 0.588, u.y + y, (host(u.kind) ? 0.0615 : 0.0115) + u.pull); step.rotation.z = k * y * 40; step.updateMatrix(); heads.setMatrixAt(i, step.matrix); }); heads.instanceMatrix.needsUpdate = true;
  leads.m.userData.run.value.set(1 / 1.6, tide.t * 0.9 % 1, tide.t * 0.6 % 1, tide.k); spin(tide.t * 5);
};
// The rack turns by twelve degrees on its way through the window. It follows the scroll by time and not by frame, so nothing jumps.
const turner = () => { let at, then = 0; return (now, r) => { const want = mix(-0.105, 0.105, clamp((H - r.top) / (r.height + H))), dt = Math.min(60, now - then); then = now; if (at === undefined || still) at = want; at += (want - at) * (1 - Math.exp(-dt / 170)); if (Math.abs(want - at) > 0.0004) poke(); else at = want; return at; }; };
const around = (from, look, yaw, high, far) => from.set(look.x + Math.sin(yaw) * Math.cos(high) * far, look.y + Math.sin(high) * far, look.z + Math.cos(yaw) * Math.cos(high) * far);

// The room around it has a white light on one side and a warm one on the other. The side of the cabinet that you see gets the white one, or it looks like wood.
/* ── The opening: all of it ──────────────────────────────── */

const whole = (() => {
  const cam = camera(30, 1, 40), from = v3(0, 0, 0), at = v3(0, mid, -0.7), turn = turner(), points = corners(-0.71, LOW - 0.17, -1.87, 0.71, TOP + 0.15, 0.06);
  return { s, cam, draw(now, r, R) {
    s.environmentRotation.y = Math.PI; pose(() => 0, () => 1, 1, -9); around(from, at, 0.46 + turn(now, r), 0.13, 11);
    // On a wide screen the slant takes the upper left corner of the box, and on a phone its upper edge.
    const wide = W >= 900, top = wide ? 0.1 : 0.17, side = wide ? 0.16 : 0.1; fit(cam, from, at, points, { x: R.x + R.w * side, y: R.y + R.h * top, w: R.w * (1 - side * (wide ? 1.4 : 2)), h: R.h * (0.93 - top) }, 0);
  } };
})();

/* ── Pick a layer ────────────────────────────────────────── */

// How far a unit comes out in a layer. The servers make a staircase, so that you can see into each one.
const OUT = { edge: { 2: 0.3, 4: 0.3 }, core: { 6: 0.22, 10: 0.3 }, compute: { 15: 0.24, 17: 0.62, 19: 1, 21: 1.38 }, storage: { 24: 1.05 } }, box = $("#layers .box"), layers = data.layers;
const floors = (() => {
  const cam = camera(26, 1, 40), from = v3(0, 0, 0), low = TOP - 29 * U, at = v3(0, (TOP + low) / 2, 0.1), turn = turner(), points = [...corners(-0.71, low, -1.5, 0.71, TOP + 0.15, 0.06), ...corners(-0.62, TOP - 22.1 * U, 0, 0.62, TOP - 20 * U, 1.44), ...corners(-0.62, TOP - 28.1 * U, 0, 0.62, TOP - 23 * U, 1.12)], ray = new T.Raycaster(), spot = new T.Vector2(), tip = v3(0, 0, 0);
  // Which layer a unit is in. Two layers have the same servers, so the first one counts.
  const home = n => Object.keys(layers).find(k => layers[k].includes(n)), state = units.map(() => ({ out: 0, lit: DIM, from: [0, DIM], to: [0, DIM], since: -1e9 })), GO = 420; let now = 0, layer, over;
  const aim = first => { layer = ksw.layer; const mine = layers[layer]; units.forEach((u, i) => { const q = state[i], on = mine.includes(u.n), dark = u.kind === "parked", to = [OUT[layer]?.[u.n] ?? 0, on ? dark ? 0.5 : 1 : over && home(u.n) === over ? 0.5 : DIM]; if (first) [q.out, q.lit] = to; if (to.join() === q.to.join()) return; q.from = [q.out, q.lit]; q.to = to; q.since = now + (on && to[0] !== q.out ? Math.max(0, mine.indexOf(u.n)) * 45 : 0); }); poke(); };
  const under = (x, y) => { const q = box.getBoundingClientRect(); if (x < q.left || x > q.right || y < q.top || y > q.bottom) return; spot.set(x / W * 2 - 1, 1 - y / H * 2); ray.setFromCamera(spot, cam); const hit = ray.intersectObjects(units.map(u => u.m), false)[0]; return hit && home(units[hit.object.userData.i].n); };
  const point = e => { const is = e.pointerType === "mouse" ? under(e.clientX, e.clientY) : undefined; if (is === over) return; over = is; box.classList.toggle("over", !!is && is !== layer); aim(); };
  box.addEventListener("pointermove", point, { passive: true }); box.addEventListener("pointerleave", () => { if (over) { over = undefined; box.classList.remove("over"); aim(); } }); box.addEventListener("click", e => { const is = under(e.clientX, e.clientY); if (is) ksw.pick(is); });
  addEventListener("ksw:layer", () => aim()); addEventListener("ksw:lab", () => aim()); aim(true);
  // What the test reads.
  ksw.floors = () => ({ layer, units: units.map((u, i) => ({ n: u.n, kind: u.kind, out: state[i].out, lit: state[i].lit, open: !!u.guts?.visible })), at: n => { const u = units.find(u => u.n === n); tip.set(0, u.y, u.pull + 0.06).project(cam); return [(tip.x + 1) / 2 * W, (1 - tip.y) / 2 * H]; } });
  return { s, cam, draw(t, r, R) {
    now = t; s.environmentRotation.y = 0; for (const q of state) { const k = still ? 1 : clamp((now - q.since) / GO), e = smooth(0, 1, k); q.out = mix(q.from[0], q.to[0], e); q.lit = mix(q.from[1], q.to[1], e); if (k < 1) poke(); }
    pose((u, i) => state[i].out, (u, i) => state[i].lit * smooth(34, 27, u.n), DIM * 1.9, low - 0.08); around(from, at, -0.5 + turn(now, r), 0.33, 11);
    const roomy = W >= 900, inset = { x: R.x + R.w * (roomy ? 0.03 : 0.05), y: R.y + R.h * 0.03, w: R.w * (roomy ? 0.68 : 0.9), h: R.h * 0.94 }; fit(cam, from, at, points, inset, 0);
    // The labels, from the top down. If two units are closer than two lines of text, the lower label moves down a little, so they never touch.
    let last = -1e9; for (const k in layers) for (const n of layers[k]) { const name = `l-${k}-${n}`, tag = tags[name]; if (!tag) continue; if (k !== layer || !roomy) { pin(name, tip, cam, R, false); continue; }
      const u = units.find(u => u.n === n), high = y => { tip.set(WIDE / 2 + 0.05, y, u.pull).project(cam); return (1 - tip.y) / 2 * H; }, y = high(u.y), px = high(u.y - 0.1) - y, want = Math.max(y, last + (tag.tall ??= tag.offsetHeight) + 5); last = want; tip.set(WIDE / 2 + 0.05, u.y - (want - y) / px * 0.1, u.pull); pin(name, tip, cam, { left: R.x, top: R.y - 9, bottom: R.y + R.h + 9 }, true); }
  } };
})();

for (const e of $$(".tip")) e.hidden = false;
run([{ id: "#top", scene: () => whole }, { id: "#layers", scene: () => floors, tag: "l-" }], { frame: now => tide.step(now) });
