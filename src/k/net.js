// "Where I work": a ground of 8,000 dots with a network on it. The thing next to the mouse gets a bracket, its name, and light that runs from it to the core.
import { T, ORANGE, WARM, still, clamp, smooth, v3, W, H, wide, mouse, gl, flat, camera, frameBox, poke, once, tags, pin, probe } from "./stage.js";
import { KINDS, net, way } from "./nodes.js";

export const network = tide => once(() => {
  const s = new T.Scene(), cam = camera(30, 0.5, 40), dummy = new T.Group(), tint = new T.Color(), cube = new T.BoxGeometry(1, 1, 1), DARK = "#100e0e", FORWARD = v3(0, 0, 1);
  /* The ground. It fades to the sides and to the front, so it has no edge. */
  const v = new Float32Array(24000); for (let i = 0; i < 8000; i++) { v[i * 3] = ((i % 160) - 79.5) * 0.17; v[i * 3 + 2] = (Math.floor(i / 160) - 25) * 0.34; }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { t: { value: 0 }, px: { value: 1 }, at: { value: new T.Vector2() } },
    vertexShader: "uniform float t,px;uniform vec2 at;varying float k,f;void main(){vec3 p=position;float d=distance(p.xz,at),e=distance(p.xz,vec2(6.,-3.));k=pow(max(0.,sin(d*1.6-t*2.2)),10.)*exp(-d*.2)+.6*pow(max(0.,sin(e*1.3-t*1.7)),14.)*exp(-e*.16);p.y+=k*.16;f=smoothstep(13.6,9.5,abs(p.x));vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*(17.+k*22.)/-q.z;}",
    fragmentShader: "varying float k,f;void main(){if(length(gl_PointCoord-.5)>.5)discard;gl_FragColor=vec4(mix(vec3(.95,.52,.05),vec3(1.,.957,.9),min(1.,k)),(.38+k*.45)*f);}" });
  const pts = new T.Points(g, m); pts.frustumCulled = false; s.add(pts);

  /* The things on it. Each line is a thin box, so it has a real width, and all of them are one draw call. */
  const build = phone => {
    const { size, mast, nodes, links } = net(phone), group = new T.Group(), bars = [], solids = [], discs = [], rings = [], far = z => 1 - 0.5 * smooth(2, -7, z); s.add(group);
    let who = 0; const bar = (a, b, w, color) => bars.push({ who, a: v3(...a), b: v3(...b), w: w * size, color }), solid = (x, y, z, w, h, d, color = DARK) => solids.push({ who, x, y, z, w, h, d, color });
    const crate = (x, z, w, h, d, y, color) => { solid(x, y + h / 2, z, w, h, d); const [l, r, f, b, t] = [x - w / 2, x + w / 2, z + d / 2, z - d / 2, y + h]; for (const [p, q] of [[[l, y, f], [r, y, f]], [[l, t, f], [r, t, f]], [[l, y, f], [l, t, f]], [[r, y, f], [r, t, f]], [[l, t, f], [l, t, b]], [[r, t, f], [r, t, b]], [[l, t, b], [r, t, b]]]) bar(p, q, 0.022, color); };
    nodes.forEach((n, i) => { who = i; const { x, z } = n, S = size;
      if (n.kind === "ap") { bar([x, 0, z], [x, 0.44 * S, z], 0.03, ORANGE); discs.push({ who, x, y: 0.47 * S, z, r: 0.21 * S, h: 0.06 * S, color: "#a8650f" }, { who, x, y: 0.505 * S, z, r: 0.19 * S, h: 0.012 * S, color: WARM }); for (const r of [0.36, 0.52, 0.68]) rings.push({ who, x, y: 0.48 * S, z, r: r * S, soft: 0.95 - r }); n.box = [0.5 * S, 0.62 * S, 0.33 * S]; }
      if (n.kind === "sw" || n.kind === "core") { const rows = n.kind === "core" ? 2 : 1, w = (rows > 1 ? 1.6 : 1.25) * S, h = 0.16 * S, d = 0.5 * S; for (let k = 0; k < rows; k++) { const y = 0.05 + k * (h + 0.05 * S); crate(x, z, w, h, d, y, ORANGE); const many = rows > 1 ? 14 : 11; for (let p = 0; p < many * 2; p++) solid(x - w / 2 + ((p >> 1) + 0.9) * w / (many + 0.8), y + h * (p % 2 ? 0.68 : 0.32), z + d / 2 + 0.006, w / many * 0.5, h * 0.2, 0.012, p % 7 === 2 ? WARM : "#c06a0b"); } n.box = [w * 0.62, rows * 0.24 * S + 0.12, rows * 0.1 * S + 0.05]; }
      if (n.kind === "tower") { const at = (k, c) => { const r = (0.34 - 0.25 * k) * S; return [x + [-r, r, r, -r][c % 4], mast * 0.86 * k, z + [r, r, -r, -r][c % 4]]; }, N = 5; for (let c = 0; c < 4; c++) { bar(at(0, c), at(1, c), 0.032, ORANGE); for (let k = 0; k < N; k++) { bar(at(k / N, c), at((k + 1) / N, c + 1), 0.019, ORANGE); bar(at((k + 1) / N, c), at((k + 1) / N, c + 1), 0.019, ORANGE); } }
        bar([x, mast * 0.86, z], [x, mast * 1.12, z], 0.028, ORANGE); for (const a of [0.4, 2.5, 4.6]) solid(x + Math.sin(a) * 0.17 * S, mast * 0.93, z + Math.cos(a) * 0.17 * S, 0.09 * S, 0.34 * S, 0.05 * S, WARM); n.box = [0.55 * S, mast * 1.2, mast * 0.56]; } });
    const make = (geo, list, color) => { const q = new T.InstancedMesh(geo, flat("#ffffff"), Math.max(1, list.length)); q.frustumCulled = false; list.forEach((o, i) => { color(o, i, q); q.setColorAt(i, tint.set(o.color ?? ORANGE)); }); group.add(q); return { q, list }; };
    const lay = (o, i, q) => { dummy.position.copy(o.a).lerp(o.b, 0.5); dummy.quaternion.setFromUnitVectors(FORWARD, probe.copy(o.b).sub(o.a).normalize()); dummy.scale.set(o.w, o.w, o.a.distanceTo(o.b) + o.w * 0.5); dummy.updateMatrix(); q.setMatrixAt(i, dummy.matrix); }, put = (x, y, z, a, b, c, i, q) => { dummy.position.set(x, y, z); dummy.quaternion.identity(); dummy.scale.set(a, b, c); dummy.updateMatrix(); q.setMatrixAt(i, dummy.matrix); };
    const ring = new T.TorusGeometry(1, 0.017, 6, 48).rotateX(Math.PI / 2), sets = [make(cube, bars, lay), make(cube, solids, (o, i, q) => put(o.x, o.y, o.z, o.w, o.h, o.d, i, q)), make(new T.CylinderGeometry(1, 1, 1, 48), discs, (o, i, q) => put(o.x, o.y, o.z, o.r, o.h, o.r, i, q))], waves = make(ring, rings, (o, i, q) => put(o.x, o.y, o.z, o.r, o.r, o.r, i, q));
    /* The links. Each piece knows how far it is from the core, so the light runs on around a bend and from link to link. */
    const length = p => p.slice(1).reduce((n, q, i) => n + Math.hypot(...q.map((x, k) => x - p[i][k])), 0), home = i => { const l = links.find(l => l.from === i); return l ? length(l.pts) + home(nodes[i].up) : 0; };
    const pieces = links.flatMap(l => { let left = home(l.from); return l.pts.slice(1).map((b, i) => { const a = l.pts[i], n = Math.hypot(...b.map((x, k) => x - a[k])), o = { from: l.from, a: v3(...a), b: v3(...b), w: (l.air ? 0.02 : 0.026) * size, far: left, near: left - n, air: l.air ? 1 : 0 }; left -= n; return o; }); });
    const geo = cube.clone(), lit = new Float32Array(pieces.length); geo.setAttribute("run", new T.InstancedBufferAttribute(new Float32Array(pieces.flatMap(p => [p.far, p.near, p.air])), 3)); geo.setAttribute("lit", new T.InstancedBufferAttribute(lit, 1));
    const light = new T.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 0 } },
      vertexShader: "attribute vec3 run;attribute float lit;varying float d,l,a,f;void main(){d=mix(run.x,run.y,position.z+.5);l=lit;a=run.z;vec4 p=instanceMatrix*vec4(position,1.);f=1.-.5*smoothstep(2.,-7.,p.z);gl_Position=projectionMatrix*modelViewMatrix*p;}",
      fragmentShader: "uniform float t,k;varying float d,l,a,f;void main(){if(a>.5&&fract(d*2.5)>.55)discard;float g=fract((d+t)/2.6),p=smoothstep(.0,.05,g)*smoothstep(.3,.05,g);vec3 c=mix(vec3(.36,.2,.04),vec3(.95,.52,.05),l);c=mix(c,vec3(1.,.957,.9),p*max(l,k*.55));gl_FragColor=vec4(c*mix(f,1.,l),1.);}" });
    const lines = new T.InstancedMesh(geo, light, pieces.length); lines.frustumCulled = false; pieces.forEach((o, i) => lay(o, i, lines)); group.add(lines);
    /* What is picked, and its way to the core, get their full color. All the rest steps back. */
    const show = new Float32Array(nodes.length); let first = true;
    return { group, nodes, size, turn(pick, t, k) {
      const on = way(nodes, pick); let moves = first; first = false; nodes.forEach((n, i) => { const to = on.includes(i) ? 1 : 0, next = still || Math.abs(to - show[i]) < 0.01 ? to : show[i] + (to - show[i]) * 0.2; if (next !== show[i]) { show[i] = next; moves = true; } });
      light.uniforms.t.value = t * 3.4; light.uniforms.k.value = k; if (moves) { poke(); for (const { q, list } of [...sets, waves]) { list.forEach((o, i) => { const n = nodes[o.who], dark = o.color === DARK; q.setColorAt(i, tint.set(o.color ?? ORANGE).multiplyScalar(dark ? 1 : (o.color === WARM ? 0.72 + 0.28 * show[o.who] : (0.5 + 0.5 * show[o.who]) * (o.soft ? Math.min(1, o.soft + 0.5 * show[o.who]) : 1)) * (show[o.who] > 0.5 ? 1 : far(n.z)))); }); q.instanceColor.needsUpdate = true; } pieces.forEach((p, i) => { lit[i] = show[p.from]; }); geo.attributes.lit.needsUpdate = true; }
      // The signal goes out from the one that is picked. The others keep their rings.
      waves.list.forEach((o, i) => { if (!o.busy && nodes[pick] !== nodes[o.who]) return; o.busy = nodes[pick] === nodes[o.who]; const r = o.busy && !still ? (0.22 + ((o.r / size - 0.22) / 0.6 + t * 0.7) % 1 * 0.6) * size : o.r; put(o.x, o.y, o.z, r, r, r, i, waves.q); }); waves.q.instanceMatrix.needsUpdate = true;
    } };
  };

  /* The bracket: four corners that face the eye, always on top. */
  const frame = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ color: WARM, toneMapped: false, depthTest: false }), 8); frame.frustumCulled = false; frame.renderOrder = 9; s.add(frame);
  /* A finger leaves the glass at once, so the last tap counts until the page scrolls on. */
  let tap = null; addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") { tap = [e.clientX, e.clientY, scrollY]; poke(); } }, { passive: true });
  const sets = {}, tag = tags["n-net"], where = v3(0, 0, 0), look = v3(0, 0, 0), spot = v3(0, 0, 0), right = v3(0, 0, 0), up = v3(0, 0, 0); let pick = -1, was = "", x = -4;
  const corners = (n, S) => { const [w, h, mid] = n.box, L = Math.min(w, h) * 0.32, t = 0.028 * S; right.set(1, 0, 0).applyQuaternion(cam.quaternion); up.set(0, 1, 0).applyQuaternion(cam.quaternion); let i = 0; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const flatOne of [0, 1]) { dummy.position.set(n.x, mid, n.z).addScaledVector(right, a * (w - (flatOne ? L / 2 : t / 2))).addScaledVector(up, b * (h / 2 + 0.06 - (flatOne ? t / 2 : L / 2))); dummy.quaternion.copy(cam.quaternion); dummy.scale.set(flatOne ? L : t, flatOne ? t : L, t); dummy.updateMatrix(); frame.setMatrixAt(i++, dummy.matrix); } frame.instanceMatrix.needsUpdate = true; };
  return { s, cam, draw(now, r, R) {
    const phone = R.w < 700, map = sets[phone] ??= build(phone); for (const k in sets) sets[k].group.visible = sets[k] === map; const p = clamp((H - R.y) / (R.h + H));
    where.set(0, phone ? 4.4 : 3.9, phone ? 11.5 : 10.6); look.set(0, phone ? 0.75 : 0.85, -1); frameBox(cam, where, look, R, 0.01, 0.5);
    const to = still || mouse.px < 0 ? -4 : mouse.sx * 9; x = Math.abs(to - x) < 0.004 ? to : x + (to - x) * 0.08; m.uniforms.t.value = 2.2 + (still ? 0 : tide.t); m.uniforms.px.value = gl.getPixelRatio() * R.h / 340; m.uniforms.at.value.set(x, 1.5);
    /* The nearest thing to the mouse or the last tap. Without one, the scroll goes from thing to thing. */
    if (tap && Math.abs(scrollY - tap[2]) > 60) tap = null; const [mx, my] = tap ? [tap[0], tap[1] + tap[2] - scrollY] : [mouse.px, mouse.py];
    let best = -1; if (mx >= Math.max(0, R.x) && mx <= R.x + R.w && my >= R.y && my <= R.y + R.h) { let near = 1e9; map.nodes.forEach((n, i) => { probe.set(n.x, n.box[2], n.z).project(cam); const d = Math.hypot((probe.x + 1) / 2 * W - mx, ((1 - probe.y) / 2 * H - my) * 1.4); if (d < near) { near = d; best = i; } }); }
    if (best < 0) { const tour = map.nodes.map((n, i) => i).filter(i => Math.abs(map.nodes[i].x) < (phone ? 3.2 : 5.5) && map.nodes[i].kind !== "core"); best = tour[Math.min(tour.length - 1, Math.floor(clamp((p - 0.25) / 0.6) * tour.length))]; }
    if (best !== pick) { pick = best; poke(); } map.turn(pick, still ? 0.4 : tide.t, tide.k); const n = map.nodes[pick]; corners(n, map.size);
    if (tag) { const name = KINDS[n.kind]; if (name !== was) { was = tag.textContent = name; tag.wide = undefined; } spot.set(n.x, n.box[2], n.z).addScaledVector(right, n.box[0] + 0.08).addScaledVector(up, n.box[1] / 2 + (!phone ? 0 : n.kind === "tower" ? -0.4 : 0.24)); pin("n-net", spot, cam, { left: R.x, top: R.y, bottom: R.y + R.h - 20 }, true); }
  } };
});
