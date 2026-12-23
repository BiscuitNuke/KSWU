// "Where I work": HamLab in the middle, as the rack that he built, and a few cables that run to it through a quiet, dark city. Point at a thing and its way to the rack lights up.
import { T, WARM, still, smooth, v3, W, H, mouse, gl, camera, frameBox, poke, once, pin, probe } from "./stage.js";
import { LOW, TURN, city, net, way } from "./nodes.js";

const O = [0.95, 0.52, 0.05], SHELL = [0.93, 0.9, 0.85], BLUE = [0.16, 0.42, 0.85], grey = g => [g, g * 0.975, g * 0.94], turn = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), z * Math.cos(a) - x * Math.sin(a)];
// The picture goes to the black of the page at all four edges, so the city has no border.
const FADE = "uniform vec4 pane;uniform float t,run,px;float dim(){vec2 q=(gl_FragCoord.xy-pane.xy)/pane.zw;return smoothstep(.01,.2,q.x)*smoothstep(.99,.8,q.x)*smoothstep(.02,.16,q.y)*smoothstep(.98,.72,q.y);}vec3 dusk(vec3 c){return mix(vec3(.0275,.0235,.0235),c,dim());}";
// One material for all that is solid. `kind`: 0 a block of the city, 1 a part of the rack, 2 a part of the gear, dim until its way is lit, 3 the shell of an access point.
const VERTEX = "attribute vec4 look;attribute float lit;varying vec3 p,n,N,c;varying float k,l;void main(){p=position;n=abs(normal);c=look.rgb;k=look.a;l=lit;vec4 q=instanceMatrix*vec4(position,1.);N=normalize(mat3(instanceMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*q;}";
const FRAGMENT = "varying vec3 p,n,N,c;varying float k,l;" + FADE + `void main(){vec3 o=c*(k<.5?max(N.y,0.)*.8+max(N.z,0.)*.42+abs(N.x)*.22:.12+max(N.y,0.)*.7+max(N.z,0.)*.88+abs(N.x)*.24);
if(k>.5&&k<1.5&&c.r<.1){vec3 e=(.5-abs(p))/max(fwidth(p),1e-5)+step(.5,n)*1e4;o+=vec3(.5,.48,.45)*(1.-smoothstep(.4,1.3,min(e.x,min(e.y,e.z))/px));}
if(k>1.5&&k<2.5)o*=mix(.65,1.,l);
if(k>2.5){o=c*(.35+.65*max(N.y,N.z))*mix(.64,1.,l);if(n.z>.5&&p.z>0.){float d=length(p.xy),f=fwidth(d);o*=1.-.3*(1.-smoothstep(0.,f*1.4+.004,abs(d-.37)));vec2 b=abs(p.xy-vec2(0.,-.2))-vec2(.13,.012);o=mix(o,vec3(1.,.55,.06)*mix(.6,1.,l),1.-smoothstep(.008,.012+f,length(max(b,0.))));}}
gl_FragColor=vec4(k>.5&&k<1.5?o:dusk(o),1.);}`;

export const network = units => once(() => {
  const s = new T.Scene(), cam = camera(26, 2, 70), dummy = new T.Group(), cube = new T.BoxGeometry(1, 1, 1), FORWARD = v3(0, 0, 1); dummy.rotation.order = "YXZ";
  const uniforms = { t: { value: 0 }, run: { value: 0 }, px: { value: 1 }, pane: { value: new T.Vector4(0, 0, 1, 1) } }, paint = (vertexShader, fragmentShader, more) => new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader, ...more });
  const solid = paint(VERTEX, FRAGMENT), dots = paint("uniform float px;void main(){vec4 q=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*q;gl_PointSize=px*max(1.,26./-q.z);}", FADE + "void main(){gl_FragColor=vec4(1.,.93,.84,.2*dim());}", { transparent: true, depthWrite: false });

  const build = phone => {
    const { nodes, links } = net(phone), group = new T.Group(), boxes = [], rounds = [], shells = []; s.add(group);
    const make = (geo, list, mat = solid) => { geo = geo.clone(); const q = new T.InstancedMesh(geo, mat, list.length), lit = new Float32Array(list.length); q.frustumCulled = false;
      list.forEach(({ at, size, rx = 0, ry = 0, to }, i) => { dummy.position.set(...at); if (to) dummy.quaternion.setFromUnitVectors(FORWARD, probe.set(...to).normalize()); else dummy.rotation.set(rx, ry, 0); dummy.scale.set(...size); dummy.updateMatrix(); q.setMatrixAt(i, dummy.matrix); });
      const add = (name, get, n) => geo.setAttribute(name, new T.InstancedBufferAttribute(get, n)); add("lit", lit, 1); group.add(q); return { list, lit, geo, add }; }, solids = (geo, list) => { const m = make(geo, list); m.add("look", new Float32Array(list.flatMap(o => [...o.c, o.k])), 4); return m; };
    /* The parts of the gear. Each part says which thing it belongs to. `Z` is the size of the thing. */
    let who = 0, Z = 1, base = [0, 0, 0]; const put = p => p.map((q, i) => q * Z + base[i]), part = (list, k, c, x, y, z, w, h, d, ry, rx) => list.push({ who, k, c, at: put([x, y, z]), size: [w * Z, h * Z, d * Z], ry, rx }), box = (...a) => part(boxes, ...a), bar = (a, b, w, c, k = 2) => { const to = b.map((q, i) => (q - a[i]) * Z); boxes.push({ who, k, c, at: put(a.map((q, i) => (q + b[i]) / 2)), size: [w * Z, w * Z, Math.hypot(...to) + w * Z * 0.6], to }); };

    const lab = () => {   // his rack, 48 units high, with each unit in its own slot
      const U = 0.1, w = 1.36, d = 1.7, f = d / 2, top = 50 * U; box(1, grey(0.03), 0, U / 2, 0, w, U, d); box(1, grey(0.03), 0, top - U / 2, 0, w, U, d); box(1, grey(0.03), 0, top / 2, -f + 0.03, w, top, 0.06); for (const x of [-1, 1]) { box(1, grey(0.03), x * (w / 2 - 0.03), top / 2, 0, 0.06, top - U * 2, d); box(1, grey(0.13), x * (w / 2 - 0.1), top / 2, f - 0.05, 0.07, top - U * 2, 0.04); }
      const z = f - 0.03, small = (c, x, y, a, b) => box(1, c, x, y, z + 0.012, a, b, 0.012); for (const [slot, n, kind] of units) { const h = n * U, y = top - U * slot - h / 2, face = c => box(1, c, 0, y, f - 0.33, 1.1, h - 0.014, 0.6), row = (count, c, a, b, dy = 0, from = -0.42, to = 0.42) => { for (let i = 0; i < count; i++) small(c, from + (to - from) * i / (count - 1), y + dy, a, b); };
        if (kind === "pdu") { face(grey(0.14)); row(6, grey(0.45), 0.05, 0.04); }
        else if (kind === "modem") { face(grey(0.2)); small(grey(0.11), 0, y, 0.6, 0.1); }
        else if (kind === "udm") { face(SHELL); row(8, grey(0.11), 0.045, 0.045, 0, 0, 0.42); }
        else if (kind === "switch" || kind === "core") { face(SHELL); for (const dy of [-0.02, 0.02]) row(20, grey(0.11), 0.03, 0.026, dy, -0.42, 0.36); if (kind === "core") row(4, O, 0.02, 0.05, 0, 0.42, 0.5); }
        else if (kind === "patch") { face(grey(0.16)); row(20, grey(0.5), 0.026, 0.04); }
        else if (kind === "tiny") for (const x of [-0.26, 0.26]) for (const e of [-0.045, 0.045]) { box(1, grey(0.17), x, y + e, f - 0.3, 0.48, 0.075, 0.5); small(O, x + 0.19, y + e, 0.018, 0.018); }
        else if (kind === "dell") { face(grey(0.44)); for (const dy of [-0.045, 0, 0.045]) row(14, grey(0.11), 0.044, 0.03, dy, -0.42, 0.34); small([0.5, 0.75, 1], 0.46, y, 0.03, 0.03); }
        else if (kind === "hl15") { face(BLUE); for (const x of [-0.34, 0, 0.34]) for (const [r, c] of [[0.32, grey(0.11)], [0.12, BLUE]]) part(rounds, 1, c, x, y + 0.05, z + 0.012 + (r < 0.2) * 0.008, r, 0.014, r, 0, Math.PI / 2); row(12, grey(0.11), 0.05, 0.03, -0.18); }
        else if (kind === "ups") { face(grey(0.19)); row(12, grey(0.11), 0.02, 0.11, 0, -0.44, 0.1); small([0.6, 0.55, 0.38], 0.36, y, 0.15, 0.1); }
        else face(grey(kind === "blank" ? 0.18 : 0.11)); }
      return [1.25, 5.3, 2.5, top]; };
    const access = () => {   // one unit high: 48 ports in four groups, four cages for the way up, lights at the left
      Z = 0.85; const w = 2, h = 0.3, d = 0.9, z = d / 2 + 0.012; box(2, grey(0.3), 0, 0.17, 0, w, h, d); box(2, grey(0.46), 0, 0.17, d / 2, w + 0.16, h, 0.03);
      for (let p = 0; p < 48; p++) box(2, grey(0.05), -0.8 + (p >> 1) * 0.056 + (p / 12 | 0) * 0.03, p % 2 ? 0.235 : 0.115, z, 0.044, 0.08, 0.02); for (let i = 0; i < 4; i++) box(2, grey(0.75), 0.71 + i * 0.075, 0.17, z, 0.056, 0.08, 0.02); for (let i = 0; i < 3; i++) box(2, O, -0.92, 0.24 - i * 0.06, z, 0.03, 0.03, 0.02);
      return [1.1, 0.8, 0.12]; };
    const point = () => {   // a thin square with bowed sides, which leans on its bracket
      Z = 0.62; const lean = -0.8, y = 0.5; for (const x of [-0.18, 0.18]) bar([x, 0, -0.2], [x, 0.5, -0.12], 0.05, grey(0.4)); box(2, grey(0.3), 0, y - 0.055, -0.055, 0.5, 0.5, 0.05, 0, lean); part(shells, 3, SHELL, 0, y, 0, 1, 1, 1, 0, lean); return [0.45, 0.78, 0.3]; };
    const mast = () => {   // a lattice with three sides of antennas, their radio units, a dish, and the cables down the middle
      Z = 1; const h = 3.1, W3 = Math.PI * 2 / 3, metal = grey(0.5), at = (k, c) => { const r = 0.34 - 0.24 * k; return [[-r, r, r, -r][c % 4], h * k, [r, r, -r, -r][c % 4]]; }, N = 7; for (let c = 0; c < 4; c++) { bar(at(0, c), at(1, c), 0.036, metal); for (let i = 0; i < N; i++) { bar(at(i / N, c), at((i + 1) / N, c + 1), 0.017, metal); bar(at((i + 1) / N, c), at((i + 1) / N, c + 1), 0.017, metal); } }
      bar([0, 0, 0], [0, h - 0.3, 0], 0.05, grey(0.2)); bar([0, h, 0], [0, h + 0.36, 0], 0.022, metal); const y = h - 0.16, r = 0.44, wide = 0.42;
      for (let j = 0; j < 3; j++) { const a = j * W3 - TURN, spot = (x, z, up) => { const [q, e] = turn(x, z, a); return [q, y + up, e]; }; for (const up of [-0.13, 0.13]) bar(spot(-wide, r, up), spot(wide, r, up), 0.022, metal); for (const e of [-1, 1]) bar([0, y, 0], spot(e * wide * 0.6, r, -0.1), 0.02, metal);
        for (const i of [-1, 0, 1]) { const [x, , z] = spot(i * wide * 0.86, r + 0.07, 0), [u, , v] = spot(i * wide * 0.86, r - 0.05, 0); box(2, SHELL, x, y, z, 0.12, i ? 0.52 : 0.4, 0.06, a); box(2, grey(0.4), u, y - 0.03, v, 0.1, 0.17, 0.08, a); } }
      const [x, z] = turn(0.1, 0.2, -TURN); part(rounds, 2, SHELL, x, h - 0.75, z, 0.4, 0.13, 0.4, -TURN, Math.PI / 2); return [0.7, h + 0.6, h / 2 + 0.15]; };
    nodes.forEach((n, i) => { who = i; Z = 1; base = [n.x, 0, n.z]; const [w, h, mid, top] = { lab, sw: access, ap: point, tower: mast }[n.kind](); n.box = [w, h, mid]; if (top) n.top = top; });

    solids(cube, [{ k: 0, c: grey(0.03), at: [0, -0.05, 0], size: [140, 0.1, 140] }, ...city(nodes, links).map(([x, z, w, h, d, g]) => ({ k: 0, c: grey(g), at: [x, h / 2, z], size: [w, h, d] }))]);
    const q = new T.Shape(); q.moveTo(-0.4, -0.45); q.quadraticCurveTo(0, -0.53, 0.4, -0.45); q.lineTo(0.45, -0.4); q.quadraticCurveTo(0.53, 0, 0.45, 0.4); q.lineTo(0.4, 0.45); q.quadraticCurveTo(0, 0.53, -0.4, 0.45); q.lineTo(-0.45, 0.4); q.quadraticCurveTo(-0.53, 0, -0.45, -0.4);
    const gear = [solids(cube, boxes), solids(new T.CylinderGeometry(0.5, 0.5, 1, 28), rounds), solids(new T.ExtrudeGeometry(q, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.035, bevelSize: 0.03, bevelOffset: -0.03, bevelSegments: 2, curveSegments: 5 }), shells)];
    /* 8,000 dots on the ground, in line with the streets. */
    const v = []; for (let i = 0; i < 8000; i++) { const [x, z] = turn((i % 160 - 79.5) * 0.2, (Math.floor(i / 160) - 34) * 0.32, -TURN); v.push(x, 0.01, z); } const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); const pts = new T.Points(g, dots); pts.frustumCulled = false; group.add(pts);

    /* The links. Each piece knows how far it is from the rack, so the light runs on around a bend and from link to link. */
    const length = p => p.slice(1).reduce((n, q, i) => n + Math.hypot(...q.map((x, k) => x - p[i][k])), 0), home = i => { const l = links.find(l => l.from === i); return l ? length(l.pts) + home(nodes[i].up) : 0; };
    const pieces = links.flatMap(l => { let left = home(l.from); return l.pts.slice(1).map((b, i) => { const a = l.pts[i], to = b.map((x, k) => x - a[k]), n = Math.hypot(...to), o = { who: l.from, at: a.map((x, k) => (x + b[k]) / 2), to, size: [phone ? 0.05 : 0.035, phone ? 0.05 : 0.035, n + 0.02], run: [left, left - n] }; left -= n; return o; }); });
    const wires = make(cube, pieces, paint("attribute vec2 way;attribute float lit;varying float d,l;void main(){d=mix(way.x,way.y,position.z+.5);l=lit;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position*vec3(1.+l,1.+l,1.),1.);}",
      "varying float d,l;" + FADE + "void main(){float g=fract((d+t*3.4)/5.),p=smoothstep(.0,.04,g)*smoothstep(.22,.04,g);vec3 c=mix(vec3(.64,.35,.04),vec3(1.,.56,.06),l);c=mix(c,vec3(1.,.957,.9),p*max(l*.9,run*.6));gl_FragColor=vec4(dusk(c),1.);}")); wires.add("way", new Float32Array(pieces.flatMap(p => p.run)), 2);

    /* What is picked, and its way to the rack, get their full light. */
    const show = new Float32Array(nodes.length), all = [...gear, wires];
    return { group, nodes, light(pick) { const on = way(nodes, pick); let moves = false; show.forEach((x, i) => { const to = on.includes(i) ? 1 : 0, next = still || Math.abs(to - x) < 0.01 ? to : x + (to - x) * 0.2; if (next !== x) { show[i] = next; moves = true; } }); if (moves) { poke(); for (const { list, lit, geo } of all) { list.forEach((o, i) => { lit[i] = show[o.who]; }); geo.attributes.lit.needsUpdate = true; } } } };
  };

  /* The bracket: four corners that face the eye, always on top. */
  const frame = new T.InstancedMesh(cube, new T.MeshBasicMaterial({ color: WARM, toneMapped: false, depthTest: false }), 8); frame.frustumCulled = false; frame.renderOrder = 9; s.add(frame);
  /* A finger leaves the glass at once, so the last tap counts until the page scrolls on. */
  let tap = null; addEventListener("pointerdown", e => { if (e.pointerType !== "mouse") { tap = [e.clientX, e.clientY, scrollY]; poke(); } }, { passive: true });
  const sets = {}, where = v3(0, 0, 0), look = v3(0, 0, 0), right = v3(0, 0, 0), up = v3(0, 0, 0); let pick = -1, time = 0, push = 0, last = 0, was = scrollY;
  const corners = n => { const [w, h, mid] = n.box, L = Math.min(w, h) * 0.3, t = 0.035; right.set(1, 0, 0).applyQuaternion(cam.quaternion); up.set(0, 1, 0).applyQuaternion(cam.quaternion); let i = 0; for (const a of [-1, 1]) for (const b of [-1, 1]) for (const flatOne of [0, 1]) { dummy.position.set(n.x, mid, n.z).addScaledVector(right, a * (w - (flatOne ? L / 2 : t / 2))).addScaledVector(up, b * (h / 2 + 0.06 - (flatOne ? t / 2 : L / 2))); dummy.quaternion.copy(cam.quaternion); dummy.scale.set(flatOne ? L : t, flatOne ? t : L, t); dummy.updateMatrix(); frame.setMatrixAt(i++, dummy.matrix); } frame.instanceMatrix.needsUpdate = true; };
  return { s, cam, draw(now, r, R) {
    const phone = R.w < 700, map = sets[phone] ??= build(phone); if (pick >= map.nodes.length) pick = -1; for (const k in sets) sets[k].group.visible = sets[k] === map;
    // The eye stands still. Only light runs, while the page scrolls or another thing is picked, and it rests soon after.
    const D = phone ? 17 : 20, V = phone ? 0 : -0.3; look.set(-V * Math.sin(TURN), phone ? 2.2 : 1.85, V * Math.cos(TURN)); where.set(-Math.sin(TURN) * 0.9 * D, 0.436 * D, Math.cos(TURN) * 0.9 * D).add(look); frameBox(cam, where, look, R, phone ? 1.2 : 2.1, 0);
    const ratio = gl.getPixelRatio(), dt = Math.min(60, now - last) / 1000; last = now; uniforms.px.value = ratio; uniforms.pane.value.set(R.x * ratio, (H - R.y - R.h) * ratio, R.w * ratio, R.h * ratio);
    if (tap && Math.abs(scrollY - tap[2]) > 60) tap = null; const [mx, my] = tap ? [tap[0], tap[1] + tap[2] - scrollY] : [mouse.px, mouse.py];
    // The nearest thing to the mouse or the last tap, if it is near enough. It changes only when another one is clearly nearer, or it would flicker between two.
    let best = -1; if (mx >= Math.max(0, R.x) && mx <= R.x + R.w && my >= R.y && my <= R.y + R.h) { const far = map.nodes.map((n, i) => { probe.set(n.x, n.box[2], n.z).project(cam); return Math.hypot((probe.x + 1) / 2 * W - mx, ((1 - probe.y) / 2 * H - my) * (i ? 1 : 0.5)) - (i === pick ? 24 : 0); }), near = Math.min(...far); if (near < (phone ? 60 : 110)) best = far.indexOf(near); }
    if (scrollY !== was || best !== pick) push = 1; was = scrollY; pick = best; if (!still && push) { push = Math.max(0, push - dt / 1.6); time += dt * smooth(0, 0.6, push); poke(); } uniforms.t.value = still ? 0.4 : time; uniforms.run.value = still ? 0.5 : smooth(0, 0.6, push);
    map.light(pick); frame.visible = pick >= 0; if (pick >= 0) corners(map.nodes[pick]); const n = map.nodes[0]; pin("n-lab", probe.set(n.x, n.top, n.z), cam, { left: R.x, top: R.y - 6, bottom: R.y + R.h }, true);
  } };
});
