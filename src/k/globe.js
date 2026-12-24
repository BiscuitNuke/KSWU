// The globe on /attacks/: a line from each country that knocked to the jar in Rochester. Further down, each country gets a bar for what it sent.
import { T, ORANGE, WARM, still, $, clamp, mix, smooth, v3, W, H, wide, mouse, gl, root, world, mesh, flat, camera, frameBox, poke, tags, pin, probe, grab } from "./stage.js";
import { n } from "./day.js";

const rad = Math.PI / 180, on = (lat, lon, r = 1) => v3(r * Math.cos(lat * rad) * Math.sin(lon * rad), r * Math.sin(lat * rad), r * Math.cos(lat * rad) * Math.cos(lon * rad));
const HOME = [43.16, -77.61], home = on(...HOME), START = [26, -40], TALL = 0.42, MOST = 80;   // Rochester, city level. START: the first view, with both sides of the Atlantic. MOST: lines in all

export const globe = land => {
  const s = world(false), g = new T.Group(), cam = camera(30, 1, 12), ksw = window.ksw, el = $("#globe .box"), part = $("#from"), top = $("#top"); s.add(g); s.environmentIntensity = 0.7; s.hemi.intensity = 0.5; s.sun.intensity = 1.2; s.sun.position.set(-4, 5, 5);
  g.add(new T.Mesh(new T.SphereGeometry(0.992, 72, 48), new T.MeshStandardMaterial({ color: "#0e0c0a", metalness: 0.1, roughness: 0.85 })));

  /* The land: one dot for each 1.5 degrees, fewer to the poles, so that they stay even. */
  const spots = []; for (let r = 0; r < land.h; r++) { const lat = land.top - (r + 0.5) * (land.top - land.bottom) / land.h, many = Math.round(land.w * Math.cos(lat * rad)); for (let k = 0; k < many; k++) { const c = Math.floor((k + 0.5) / many * land.w); if (parseInt(land.rows[r][c >> 2], 16) >> (3 - (c & 3)) & 1) { const p = on(lat, -180 + (k + 0.5) / many * 360); spots.push(p.x, p.y, p.z); } } }
  const dots = new T.BufferGeometry(); dots.setAttribute("position", new T.Float32BufferAttribute(spots, 3));
  const ground = new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { px: { value: 1 }, low: { value: 0 } },
    vertexShader: "uniform float px;varying float f,z;void main(){vec4 q=modelViewMatrix*vec4(position,1.);f=smoothstep(-.02,.3,dot(normalize(normalMatrix*position),normalize(-q.xyz)));gl_Position=projectionMatrix*q;z=px*.0165/-q.z*(.5+.5*f);gl_PointSize=z+1.;}",
    fragmentShader: "uniform float low;varying float f,z;void main(){float d=length(gl_PointCoord-.5)*(z+1.);float a=smoothstep(z*.5+.5,z*.5-.5,d);if(a<.02)discard;gl_FragColor=vec4(vec3(.95,.52,.05)*mix(1.,.42,low),(.3+.7*f)*a);}" }); const land3 = new T.Points(dots, ground); land3.renderOrder = 1; g.add(land3);
  // A thin edge, only where the page behind it is black. On orange the dark ball has an edge of its own.
  const rim = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.BackSide, uniforms: { cut: { value: new T.Vector2(0, 0) } }, vertexShader: "varying vec3 n,v;void main(){vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;v=-q.xyz;gl_Position=projectionMatrix*q;}", fragmentShader: "uniform vec2 cut;varying vec3 n,v;void main(){float e=abs(dot(normalize(n),normalize(v)));if(gl_FragCoord.y>cut.x+cut.y*gl_FragCoord.x)discard;gl_FragColor=vec4(.95,.52,.05,smoothstep(0.,.05,e));}" }); g.add(new T.Mesh(new T.SphereGeometry(1.008, 96, 64), rim));

  /* The jar in Rochester. It stands on the ground, and each hit makes it jump a little. */
  const jar = new T.Group(), honey = new T.MeshStandardMaterial({ color: "#b86200", emissive: "#ff9a1f", emissiveIntensity: 0.7, roughness: 0.4 }), turned = (list, m) => mesh(new T.LatheGeometry(list.map(p => new T.Vector2(...p)), 32), m); jar.add(turned([[0, -0.4], [0.27, -0.4], [0.4, -0.2], [0.42, 0.02], [0.33, 0.22], [0.24, 0.27], [0.29, 0.36], [0.24, 0.36], [0.2, 0.3], [0, 0.3]], new T.MeshStandardMaterial({ color: WARM, roughness: 0.45, emissive: WARM, emissiveIntensity: 0.3 })), turned([[0, 0.33], [0.29, 0.33], [0.32, 0.35], [0.3, 0.375], [0, 0.4]], honey)); g.add(jar);
  for (const [a, y] of [[0.3, 0.12], [1.5, 0.2], [2.7, 0.06], [4.4, 0.15]]) { const run = mesh(new T.SphereGeometry(0.055, 12, 10), honey, Math.cos(a) * 0.34, (0.35 + y) / 2, Math.sin(a) * 0.34); run.scale.y = (0.35 - y) / 0.1; jar.add(run); }
  jar.quaternion.setFromUnitVectors(v3(0, 1, 0), home);

  /* The lines and the hits. Each is a ribbon that always faces the eye, drawn in one go for all of them. */
  const SEG = 48, strip = [], idx = []; for (let i = 0; i <= SEG; i++) strip.push(i / SEG, -1, 0, i / SEG, 1, 0); for (let i = 0; i < SEG; i++) idx.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  const view = { value: new T.Vector2(1, 1) }, bow = "vec3 at(float u){float o=acos(clamp(dot(a,home),-1.,1.));vec3 p=(sin((1.-u)*o)*a+sin(u*o)*home)/max(.001,sin(o));return p*(1.005+(.03+.06*o)*sin(3.14159*u)+.045*smoothstep(.9,1.,u));}";
  const ribbons = (many, width, more, fragment) => { const q = new T.InstancedBufferGeometry(); q.setAttribute("position", new T.Float32BufferAttribute(strip, 3)); q.setIndex(idx); q.instanceCount = many; const a = new T.InstancedBufferAttribute(new Float32Array(many * 3).fill(0.6), 3), b = new T.InstancedBufferAttribute(new Float32Array(many * 2), 2); q.setAttribute("a", a); q.setAttribute("b", b);
    const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: 2, uniforms: { home: { value: home }, view, width: { value: width }, ...more }, fragmentShader: fragment, vertexShader: "attribute vec3 a;attribute vec2 b;uniform float width;uniform vec3 home;uniform vec2 view;varying float s,k,c;" + bow + "void main(){s=position.x;k=b.x;c=b.y;vec4 p=projectionMatrix*modelViewMatrix*vec4(at(s),1.),q=projectionMatrix*modelViewMatrix*vec4(at(s+(s<.5?.02:-.02)),1.);vec2 d=(q.xy/q.w-p.xy/p.w)*view;d=length(d)>1e-4?normalize(d):vec2(1.,0.);p.xy+=vec2(-d.y,d.x)/view*position.y*width*p.w;gl_Position=p;}" });
    const o = new T.Mesh(q, m); o.frustumCulled = false; o.renderOrder = 2; g.add(o); return { o, a, b, u: m.uniforms }; };
  // One line for each country, stronger the more it sent. Light runs along them while the page scrolls.
  const lines = ribbons(MOST, 1.7, { run: { value: 0 }, glow: { value: 0 }, all: { value: 1 } }, "uniform float run,glow,all;varying float s,k,c;void main(){float d=fract(s-run+c*.618)-.5,p=exp(-d*d*180.)*glow,a=k*mix(.75,1.,s)*all+p*step(.01,k)*all*.7;if(a<.01)discard;gl_FragColor=vec4(1.,.957,.9,min(1.,a));}");
  const FLY = 1150, POOL = 40, hits = ribbons(POOL, 3, { t: { value: 0 } }, `uniform float t;varying float s,k,c;void main(){float h=(t-k)/${FLY}.*1.35,a=step(s,h)*smoothstep(h-.35,h,s);if(a<.01)discard;gl_FragColor=vec4(1.,.957,.9,a);}`); for (let i = 0; i < POOL; i++) hits.b.setX(i, -1e6); let slot = 0, lands = -1;
  // The bars, one for each country, all on one scale. On the first view they are only the dots that the lines start from.
  const M = new T.Matrix4(), d = new T.Group(), color = new T.Color(), cream = new T.Color(WARM), amber = new T.Color(ORANGE), bars = new T.InstancedMesh(new T.CylinderGeometry(1, 1, 1, 14).translate(0, 0.5, 0), flat("#ffffff"), MOST), UP = v3(0, 1, 0); bars.frustumCulled = false; g.add(bars);
  const one = new T.Mesh(lines.o.geometry.clone(), lines.o.material.clone()); one.geometry.instanceCount = 1; one.frustumCulled = false; one.visible = false; one.renderOrder = 3; one.material.uniforms.view = view; one.material.uniforms.width.value = 2.4; g.add(one);   // the line of the country that is picked

  let list = [], known = {}, seen = null, time = 0;
  const fill = () => {
    const day = ksw.knock, most = Math.max(1, ...day.countries.map(c => c[2])); list = day.countries.filter(c => day.where[c[0]]).slice(0, MOST).map(([cc, name, many], i) => ({ i, cc, name, many, at: day.where[cc], p: on(...day.where[cc]), h: known[cc]?.h || 0, tall: many / most * TALL, k: 0.2 + 0.75 * (Math.log(many + 1) / Math.log(most + 1)) ** 3 })); known = Object.fromEntries(list.map(c => [c.cc, c]));
    for (let i = 0; i < MOST; i++) { const c = list[i]; if (c) lines.a.setXYZ(i, c.p.x, c.p.y, c.p.z); lines.b.setXY(i, c && !ksw.playing ? c.k : 0, i); } lines.a.needsUpdate = lines.b.needsUpdate = true; bars.count = list.length;
    // What came in since the last time flies in, one by one. On the first read nothing is new.
    const all = day.events; if (seen !== null && !ksw.playing && !still) queue.push(...all.filter(e => e.t > seen).slice(-24).map((e, i, a) => [time + 600 + i * Math.min(4000, 48000 / a.length), e.cc])); seen = all.at(-1)?.t ?? seen; poke();
  };
  const queue = [], fire = (cc, now) => { const c = known[cc]; if (!c) return; if (ksw.playing && !lines.b.getX(c.i)) { lines.b.setX(c.i, c.k); lines.b.needsUpdate = true; } if (still) return; hits.a.setXYZ(slot, c.p.x, c.p.y, c.p.z); hits.b.setXY(slot, now, 0); hits.a.needsUpdate = hits.b.needsUpdate = true; slot = (slot + 1) % POOL; lands = now; };
  let next = 0; addEventListener("ksw:knock", fill); addEventListener("ksw:play", () => { queue.length = 0; next = 0; fill(); });

  /* The turn. Each aim is a place on the globe that comes to the middle. It gets there in time, never by frame, and a hand takes over at once. */
  const now3 = { yaw: -START[1], pitch: START[0] }, tween = { from: [-START[1], START[0]], to: [-START[1], START[0]], start: -1e6, ms: 1 }; let ball = 200, m = 0, m0 = 0, m1 = 0, mt = -1e6, slide = 0, pick = "", over = null, tide = 0, last = 0, was = scrollY, thump = 0;
  const hand = grab(el, { tilt: 1.3, speed: () => 1 / ball, tap: () => { if (over) ksw.pick(over.cc); } });
  const aim = (yaw, pitch, now) => { if (Math.abs(tween.to[0] - yaw) < 0.01 && Math.abs(tween.to[1] - pitch) < 0.01 && !hand.x && !hand.y) return; const a = now3.yaw + hand.x / rad, b = clamp(now3.pitch + hand.y / rad, -80, 80), way = ((yaw - a) % 360 + 540) % 360 - 180; hand.home(); now3.yaw = a; now3.pitch = b; Object.assign(tween, { from: [a, b], to: [a + way, pitch], start: now, ms: still ? 1 : 420 + Math.hypot(way, pitch - b) * 3.4 }); };
  // A bar is easy to read from the side. So a country stands a third of the way to the edge, with the jar on the other side of the middle if it fits.
  const beside = c => { const o = Math.acos(clamp(c.p.dot(home), -1, 1)), k = Math.min(0.5, 38 * rad / Math.max(0.01, o)), q = c.p.clone().multiplyScalar(Math.sin((1 - k) * o)).addScaledVector(home, Math.sin(k * o)).normalize(), lat = Math.asin(q.y) / rad; return [-Math.atan2(q.x, q.z) / rad, clamp(lat - (o < 0.75 ? 30 : 6), -22, 40)]; };
  const chosen = () => known[ksw.land]; let goal = ""; const turnTo = now => { const c = m1 && chosen(), id = c ? c.cc + pick : "start"; if (id === goal) return; goal = id; const [y, p] = c ? beside(c) : [-START[1], START[0]]; aim(y, p, now); };
  addEventListener("ksw:land", e => { pick = e.detail; goal = goal === "start" ? goal : ""; poke(); });
  addEventListener("scroll", () => { tide = 1; }, { passive: true });

  const eye = v3(0, 0, 0), look = v3(0, 0, 0), tip = v3(0, 0, 0), ease = (a, b, k) => Math.abs(b - a) < 0.0005 ? b : a + (b - a) * k;
  fill();
  return { s, cam, draw(now, r, R) {
    time = now; const dt = Math.min(80, now - last), k = still ? 1 : 1 - Math.exp(-dt / 130); last = now; let moves = false; const go = (a, b, k) => { const q = ease(a, b, k); if (q !== a) moves = true; return q; };
    // Two views: the lines, and from the next part on the bars.
    const want = part.getBoundingClientRect().top < H * (wide ? 0.55 : 0.5) ? 1 : 0; if (want !== m1) { m1 = want; m0 = m; mt = now; } m = still ? m1 : mix(m0, m1, smooth(0, 480, now - mt)); if (m !== m1) moves = true;
    turnTo(now); const t = smooth(0, tween.ms, now - tween.start); now3.yaw = mix(tween.from[0], tween.to[0], t); now3.pitch = mix(tween.from[1], tween.to[1], t); if (t < 1) moves = true;
    slide = go(slide, 12 * clamp(-r.top / Math.max(1, r.height - H)), k); g.rotation.set(clamp(now3.pitch * rad + hand.y, -1.45, 1.45), (now3.yaw - slide + 6) * rad + hand.x, 0);
    const dist = mix(5, wide ? 5.5 : 5, m), ratio = gl.getPixelRatio(); ball = R.h / 2 / Math.tan(cam.fov * Math.PI / 360) / Math.sqrt(dist * dist - 1); frameBox(cam, eye.set(0, 0, dist), look.set(0, 0.02, 0), R, 1, 0); g.updateMatrixWorld(true);
    // Where the orange of the page ends, in pixels from the lower left.
    const e = top.getBoundingClientRect(), em = parseFloat(getComputedStyle(root).fontSize); rim.uniforms.cut.value.set((H - e.bottom) * ratio, clamp(e.width * 0.07, 2.6 * em, 11 * em) / e.width);
    ground.uniforms.px.value = ratio * R.h * 1.866; ground.uniforms.low.value = m; view.value.set(W, H);

    /* The hits: the ones of the day that plays, or the ones that just came in. */
    if (ksw.playing) { const all = ksw.knock.events; let few = 0; while (next < all.length && all[next].t <= ksw.at) { if (few++ < 3) fire(all[next].cc, now); else if (known[all[next].cc]) lines.b.setX(known[all[next].cc].i, known[all[next].cc].k); next++; } moves = true; }
    while (queue.length && queue[0][0] <= now) fire(queue.shift()[1], now); if (queue.length) moves = true;
    hits.u.t.value = now; const fly = now - lands < FLY * 1.2; if (fly) moves = true; hits.o.visible = fly && m < 0.5; thump = 0; if (!still) for (let i = 0; i < POOL; i++) { const q = now - hits.b.getX(i) - FLY * 0.74; if (q > 0 && q < 260) thump = Math.max(thump, Math.sin(q / 260 * Math.PI)); }
    jar.scale.setScalar(0.125 * (1 + thump * 0.16)); jar.position.copy(home).multiplyScalar(1 + 0.4 * jar.scale.x);
    tide = Math.max(0, tide - dt / 1300); if (tide > 0 && !still) moves = true; lines.u.glow.value = still ? 0 : smooth(0, 0.5, tide); lines.u.run.value += Math.min(80, Math.abs(scrollY - was)) * 0.0011 + (still ? 0 : dt * 0.00035 * tide); was = scrollY; lines.u.all.value = 1 - m; lines.o.visible = m < 0.99;

    /* What is under the mouse: the nearest foot or top of a bar on this side of the globe. */
    const place = (c, h) => tip.copy(c.p).multiplyScalar(1 + h).applyMatrix4(g.matrixWorld), front = c => { place(c, 0); return probe.copy(eye).sub(tip).dot(tip) > 0.12; };
    let near = wide ? 30 : 34, best = null; if (!hand.held && mouse.px >= R.x && mouse.px <= R.x + R.w && mouse.py >= R.y && mouse.py <= R.y + R.h && !mouse.busy) for (const c of list) { if (!front(c)) continue; for (const h of [0, c.h]) { place(c, h).project(cam); const q = Math.hypot((tip.x + 1) / 2 * W - mouse.px, (1 - tip.y) / 2 * H - mouse.py) - (c === over ? 8 : 0); if (q < near) { near = q; best = c; } } } over = best; el.classList.toggle("over", !!over);

    const c0 = m1 ? chosen() : null; for (const c of list) { c.h = go(c.h, Math.max(0.012, c.tall * m1), k); const thick = mix(0.014, 0.0165, m) * (c === over ? 1.5 : 1); d.position.copy(c.p); d.quaternion.setFromUnitVectors(UP, c.p); d.scale.set(thick, Math.max(0.012, c.h), thick); d.updateMatrix(); bars.setMatrixAt(c.i, d.matrix); const lit = c === over || c === c0; bars.setColorAt(c.i, color.copy(cream).lerp(lit ? cream : amber, m)); } bars.instanceMatrix.needsUpdate = true; if (bars.instanceColor) bars.instanceColor.needsUpdate = true;
    one.visible = !!c0 && m > 0.5; if (one.visible) { const u = one.material.uniforms, a = one.geometry.attributes; a.a.setXYZ(0, c0.p.x, c0.p.y, c0.p.z); a.b.setXY(0, 0.8 * smooth(0.5, 1, m), 0); a.a.needsUpdate = a.b.needsUpdate = true; u.glow.value = lines.u.glow.value; u.run.value = lines.u.run.value; }
    const named = over || c0, tag = tags.where; if (named && tag.dataset.cc !== named.cc + named.many) { tag.dataset.cc = named.cc + named.many; tag.firstChild.textContent = named.name; tag.lastChild.textContent = `${n(named.many)} attack${named.many === 1 ? "" : "s"}`; tag.wide = undefined; }
    const shown = named && front(named); pin("where", shown ? place(named, named.h) : tip, cam, { left: R.x, right: R.x + R.w, top: R.y + 36, bottom: R.y + R.h }, !!shown);
    if (moves) poke();
    ksw.globe = { yaw: now3.yaw - slide + hand.x / rad, pitch: now3.pitch + hand.y / rad, mode: m, lines: list.length, over: over?.cc || "", land: c0?.cc || "", hits: lands };
  } };
};
