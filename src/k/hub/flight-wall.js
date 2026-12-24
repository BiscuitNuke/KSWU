// Flight Wall: the sign in my room, in its real proportions. One unit is 10 cm. Two LED panels, a printed mount, the small computer with its adapter board, the radio, the antenna and the power supply.
import { T, ORANGE, still, lazy, $, $$, clamp, smooth, mix, v3, W, H, world, mesh, box, block, paint, camera, fit, corners, pane, grab, pin, plain, poke, run } from "../stage.js";
import { cube, parts } from "../gear.js";
import { plane } from "./flight-wall-plane.js";
import { TALL, WIDE } from "../led.js";

const P = Math.PI, ksw = window.ksw, sign = ksw.sign, s = world(false), all = new T.Group(); s.add(all);
s.hemi.intensity = 1.5; s.hemi.groundColor.set("#4a4038"); s.sun.intensity = 2.7; s.sun.color.set("#ffffff"); s.environmentIntensity = 1.3; { const l = new T.DirectionalLight("#ffa238", 0.55); l.position.set(6, 2, -4); s.add(l); }
/** A group that moves when the sign comes apart: where to, and which part of the way it takes, so that one follows the other. */
const layers = {}, layer = (name, to, a, b) => { const g = new T.Group(); all.add(g); return Object.assign(layers[name] = g, { to: v3(...to), a, b }); };
const X = 5.12, Y = 1.28, FACE = 0, LED = -0.03, BACK = -0.145, WALL = -0.66;   // the two panels are 512 x 128 mm, and 14.5 mm deep
const face = layer("face", [0, 0, 1.5], 0, 0.55), leds = layer("leds", [0, 0, 0.75], 0.08, 0.66), frame = layer("frame", [0, 0, 0], 0, 1), pi = layer("pi", [0, 0, -0.72], 0.2, 0.82), hat = layer("hat", [0, 0, -1.4], 0.3, 1), power = layer("power", [0, 0, 0.62], 0.4, 1), fixed = layer("fixed", [0, 0, 0], 0, 1);

/* ── The LEDs ────────────────────────────────────────────── */

const paper = Object.assign(document.createElement("canvas"), { width: WIDE, height: TALL }), ink = paper.getContext("2d"), map = new T.CanvasTexture(paper); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 4;
// One round lamp per dot, with a hot middle and a little light on its neighbors. Where a dot is smaller than a pixel it becomes the average of the dots there, so that nothing shimmers.
const dots = body => new T.ShaderMaterial({ uniforms: { map: { value: map }, thick: { value: 0 } }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: `uniform sampler2D map;uniform float thick;varying vec2 u;
void main(){vec2 n=vec2(${WIDE}.,${TALL}.),q=u*n,c=(floor(q)+.5)/n,w=fwidth(q);float a=max(w.x,w.y),d=length(fract(q)-.5),far=smoothstep(.45,.95,a);${body}
#include <colorspace_fragment>
}` });
const lamp = dots("float r=.42,e=max(a*.75,.03),o=mix(1.-smoothstep(r-e,r+e,d),.55,far);vec3 t=mix(textureLod(map,c,0.).rgb,texture2D(map,u).rgb,far),g=textureLod(map,u,2.).rgb*.3+textureLod(map,u,3.5).rgb*.22;float on=max(t.r,max(t.g,t.b));vec3 hot=mix(t,vec3(1.),.32*on*(1.-smoothstep(0.,.3,d))*(1.-far));gl_FragColor=vec4(mix(vec3(.0022),mix(vec3(.011,.009,.008),hot*1.3,smoothstep(.02,.2,on)),o)+g*(1.-o*.6),1.);");
// The black face in front of them has a round hole for each LED. From the side it looks like smoked glass.
const mask = dots("float r=.44,e=max(a*.75,.03),o=mix(1.-smoothstep(r-e,r+e,d),.6,far);gl_FragColor=vec4(vec3(.012,.0115,.011),mix(.96,.06,o)*thick);"); mask.transparent = true; mask.side = 2;
const dark = plain("#626268", 0.5, 0.3), black = plain("#2a2a2d", 0.6, 0.25), GREEN = "#174a31";
leds.add(Object.assign(mesh(new T.PlaneGeometry(X, Y), lamp, 0, 0, LED + 0.004), { castShadow: false }));
const glass = mesh(new T.PlaneGeometry(X, Y), mask, 0, 0, FACE); glass.renderOrder = 5; face.add(glass);
{ const rim = (w, h, t, d, m) => { const k = pane(w, h, 0.02), o = pane(w - t * 2, h - t * 2, 0.012); k.holes.push(o); const g = new T.ExtrudeGeometry(k, { depth: d, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 2, curveSegments: 4 }); return mesh(g, m); }; layers.rim = rim;
  const r = rim(X - 0.004, Y - 0.004, 0.012, 0.012, dark); r.position.z = FACE - 0.014; face.add(r); leds.add(box(0.005, Y, 0.004, plain("#0a0a0a", 0.9), 0, 0, LED + 0.004)); }

/* ── The back of a panel: its board in a black plastic frame, with the chips, two data sockets and the power socket ── */

const SOCKETS = [[2.08, "in"], [0.48, "out"], [-0.48, "in"], [-2.08, "out"]], brass = "#c9a24a", board = [], bits = [];
for (const k of [-1, 1]) {
  const cx = k * X / 4, put = (x, y, z, w, h, d, c) => bits.push([cx + x, y, z, w, h, d, c]);
  board.push([cx, 0, LED - 0.014, X / 2 - 0.006, Y - 0.006, 0.028, GREEN]);
  for (const y of [-1, 1]) board.push([cx, y * (Y / 2 - 0.045), (BACK + LED) / 2 - 0.01, X / 2 - 0.012, 0.08, LED - BACK - 0.02, "#2c2c2f"]); for (const x of [-1, 1]) board.push([cx + x * (X / 4 - 0.045), 0, (BACK + LED) / 2 - 0.01, 0.08, Y - 0.17, LED - BACK - 0.02, "#2c2c2f"]);
  for (const x of [-0.42, 0.42]) board.push([cx + x, 0, (BACK + LED) / 2 - 0.004, 0.05, Y - 0.17, LED - BACK - 0.03, "#333336"]);
  for (let r = 0; r < 4; r++) for (let i = 0; i < 16; i++) { const x = -1.14 + i * 0.152, y = -0.42 + r * 0.28; if (Math.abs(Math.abs(x) - 0.42) < 0.05 || (Math.abs(y) < 0.2 && Math.abs(Math.abs(x) - 0.8) < 0.13) || (Math.abs(y) < 0.2 && Math.abs(x) < 0.12)) continue; put(x, y, LED - 0.036, 0.1, 0.06, 0.018, "#1b1b1d"); put(x, y, LED - 0.031, 0.094, 0.084, 0.006, "#a9adb2"); }
  for (let i = 0; i < 14; i++) put(-1.1 + i * 0.17, 0.53, LED - 0.032, 0.03, 0.05, 0.02, i % 3 ? "#b08d5a" : "#d8d2c4");
  for (const x of [-0.96, 0.96]) for (const y of [-1, 1]) put(x, y * 0.595, BACK + 0.004, 0.05, 0.05, 0.02, brass);
  // power: four pins in a white socket
  put(0, 0, LED - 0.075, 0.13, 0.27, 0.09, "#d9d4c8"); for (let i = 0; i < 4; i++) put(0, -0.09 + i * 0.06, LED - 0.121, 0.03, 0.03, 0.004, "#8d8f93");
}
for (const [x, kind] of SOCKETS) { for (const k of [-1, 1]) { bits.push([x + k * 0.042, 0, LED - 0.07, 0.012, 0.3, 0.08, "#232325"], [x, k * 0.146, LED - 0.07, 0.09, 0.012, 0.08, "#232325"]); } bits.push([x, 0, LED - 0.035, 0.08, 0.29, 0.01, "#232325"]); for (let i = 0; i < 16; i++) bits.push([x + (i % 2 ? 0.0127 : -0.0127), -0.089 + (i >> 1) * 0.0254, LED - 0.07, 0.006, 0.006, 0.06, brass]); bits.push([x + (kind === "in" ? 0.09 : -0.09), 0.1, LED - 0.0295, 0.05, 0.016, 0.003, "#e8e2d7"]); }
leds.add(parts(board), parts(bits));

/* ── The printed mount: a thin frame around the panels, two rails, and four feet with a keyhole ── */

{ const T0 = 0.05, w = X + T0 * 2 + 0.01, h = Y + T0 * 2 + 0.01, r = layers.rim(w, h, T0, 0.17, dark); r.position.z = -0.165; frame.add(r); layers.w = w; layers.h = h;
  const hole = o => { const k = new T.Shape(); k.absarc(0, 0.02, 0.048, -0.9, P + 0.9); k.lineTo(-0.022, -0.1); k.absarc(0, -0.1, 0.022, P, P * 2); k.closePath(); o.holes.push(k); return o; };
  for (const y of [-1, 1]) frame.add(box(X + 0.02, 0.09, 0.035, dark, 0, y * 0.49, -0.185));
  for (const x of [-2.2, 2.2]) { frame.add(box(0.16, Y + 0.04, 0.035, dark, x, 0, -0.186)); for (const y of [-1, 1]) { const foot = mesh(new T.ExtrudeGeometry(hole(pane(0.24, 0.3, 0.03)), { depth: 0.03, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.004, bevelSegments: 1, curveSegments: 6 }), dark, x, y * 0.47, WALL); frame.add(foot); for (const k of [-1, 1]) frame.add(box(0.03, 0.26, -0.2 - WALL, dark, x + k * 0.1, y * 0.47, (WALL - 0.2) / 2 + 0.01)); } } }

/* ── The computer. It is drawn with its parts toward you, and stands turned round, as they look at the wall ── */

const flip = (g, z) => { const q = new T.Group(); q.rotation.y = P; q.position.z = z; g.add(q); return q; }, PI = -0.3, HAT = -0.45;
{ const q = flip(pi, PI), l = [], put = (x, y, z, w, h, d, c) => l.push([x, y, z, w, h, d, c]), steel = "#b9bdc2";
  q.add(block(0.85, 0.56, 0.016, 0.03, plain("#1f7a45", 0.55, 0.1), 0, 0, 0, 0.003));
  for (const y of [-0.02 + 0.205, -0.02 + 0.025]) { put(0.355, y - 0.02, 0.085, 0.175, 0.15, 0.155, steel); put(0.4435, y - 0.02, 0.085, 0.002, 0.125, 0.13, "#17181a"); put(0.4445, y - 0.02 + 0, 0.117, 0.003, 0.11, 0.018, "#2f62c8"); put(0.4445, y - 0.02, 0.053, 0.003, 0.11, 0.018, "#2f62c8"); }
  put(0.335, -0.18, 0.075, 0.21, 0.16, 0.135, steel); put(0.4405, -0.18, 0.07, 0.002, 0.12, 0.09, "#17181a");
  put(-0.13, 0.01, 0.02, 0.15, 0.15, 0.024, "#c6c9cd"); put(0.04, 0.02, 0.015, 0.12, 0.15, 0.014, "#1b1b1d"); put(0.17, 0.03, 0.014, 0.08, 0.08, 0.012, "#1b1b1d"); put(-0.33, 0.13, 0.018, 0.12, 0.1, 0.02, "#c6c9cd"); put(0.19, -0.12, 0.014, 0.07, 0.07, 0.012, "#1b1b1d");
  put(-0.313, -0.25, 0.026, 0.09, 0.075, 0.033, steel); for (const x of [-0.165, -0.03]) put(x, -0.25, 0.024, 0.066, 0.07, 0.03, steel); put(0.11, -0.235, 0.04, 0.07, 0.13, 0.06, "#1b1b1d"); put(-0.41, 0, 0.012, 0.03, 0.2, 0.014, "#1b1b1d");
  put(-0.1, 0.245, 0.02, 0.51, 0.05, 0.025, "#1b1b1d"); for (let i = 0; i < 40; i++) put(-0.342 + (i >> 1) * 0.0254, 0.232 + i % 2 * 0.0254, 0.055, 0.007, 0.007, 0.07, brass);
  for (const [x, y] of [[-0.39, 0.245], [0.19, 0.245], [-0.39, -0.245], [0.19, -0.245]]) put(x, y, 0.009, 0.05, 0.05, 0.004, brass);
  // The printed tray that holds it, with a post under each corner.
  const tray = [[0, 0, -0.075, 0.98, 0.14, 0.03, "#3c3c40"], [0, 0.42, -0.1, 0.3, 0.16, 0.03, "#3c3c40"]]; for (const [x, y] of [[-0.39, 0.245], [0.19, 0.245], [-0.39, -0.245], [0.19, -0.245]]) l.push([x, y, -0.04, 0.06, 0.06, 0.06, "#3c3c40"], [x, y * 0.6, -0.075, 0.1, 0.26, 0.03, "#3c3c40"]); l.push(tray[0]); q.add(parts(l));

  // The radio stands in one of the USB ports: a dark metal stick, then the filter, then the cable.
  const y = 0.165, z = 0.085, skin = plain("#4a4a50", 0.38, 0.75), gold = plain("#d2aa52", 0.3, 0.9), silver = plain("#a9adb3", 0.32, 0.85), tube = (r, len, x, m, n = 20) => { const o = mesh(new T.CylinderGeometry(r, r, len, n).rotateZ(P / 2), m, x, y, z); q.add(o); return o; };
  q.add(box(0.12, 0.12, 0.045, silver, 0.49, y, z + 0.03), block(0.69, 0.27, 0.13, 0.025, skin, 0.89, y, z + 0.01, 0.008)); for (let i = 0; i < 9; i++) q.add(box(0.012, 0.2, 0.01, black, 0.72 + i * 0.045, y, z + 0.078));
  tube(0.032, 0.1, 1.27, gold); tube(0.05, 0.075, 1.33, gold, 6); q.add(block(0.42, 0.2, 0.1, 0.012, silver, 1.6, y, z, 0.006), box(0.3, 0.1, 0.004, plain("#e8e2d7", 0.8), 1.6, y, z + 0.052)); tube(0.032, 0.1, 1.85, gold); tube(0.05, 0.075, 1.89, gold, 6); tube(0.036, 0.13, 1.98, black);
}
{ const q = flip(hat, HAT), l = [], put = (x, y, z, w, h, d, c) => l.push([x, y, z, w, h, d, c]);
  const pcb = mesh(new T.ExtrudeGeometry(pane(0.65, 0.56, 0.03), { depth: 0.012, bevelEnabled: true, bevelThickness: 0.002, bevelSize: 0.002, bevelSegments: 1 }), plain("#26324f", 0.5, 0.15), -0.1, 0, -0.006); q.add(pcb);
  put(-0.1, 0.245, -0.045, 0.51, 0.05, 0.085, "#1b1b1d"); for (let i = 0; i < 40; i++) put(-0.342 + (i >> 1) * 0.0254, 0.232 + i % 2 * 0.0254, 0.012, 0.012, 0.012, 0.006, "#cfd2d6");
  // the socket for the ribbon
  for (const k of [-1, 1]) put(-0.12, 0.075 + k * 0.04, 0.05, 0.3, 0.012, 0.085, "#232325"), put(-0.12 + k * 0.146, 0.075, 0.05, 0.012, 0.09, 0.085, "#232325"); put(-0.12, 0.075, 0.014, 0.29, 0.08, 0.012, "#232325");
  for (const x of [-0.25, 0.0]) put(x, -0.06, 0.014, 0.11, 0.065, 0.014, "#1b1b1d"), put(x, -0.06, 0.009, 0.1, 0.09, 0.004, "#a9adb2");
  // the power jack and the two screw terminals
  put(0.05, -0.215, 0.06, 0.09, 0.14, 0.11, "#232325"); put(-0.17, -0.225, 0.055, 0.2, 0.1, 0.1, "#2f7f4e"); for (const x of [-0.22, -0.12]) put(x, -0.225, 0.107, 0.05, 0.05, 0.006, "#cfd2d6"), put(x, -0.277, 0.04, 0.055, 0.006, 0.05, "#141416");
  for (let i = 0; i < 6; i++) put(-0.37 + i * 0.05, 0.16, 0.012, 0.03, 0.018, 0.01, i % 2 ? "#b08d5a" : "#d8d2c4"); q.add(parts(l));
  // The jumper that he soldered: from one pin to another, and the flicker was gone.
  const a = -0.342 + 3 * 0.0254, b = -0.342 + 5 * 0.0254, w = new T.CatmullRomCurve3([v3(a, 0.232, 0.014), v3(a + 0.005, 0.205, 0.04), v3((a + b) / 2, 0.19, 0.045), v3(b - 0.005, 0.22, 0.045), v3(b, 0.2574, 0.014)]); q.add(mesh(new T.TubeGeometry(w, 20, 0.008, 8), new T.MeshStandardMaterial({ color: ORANGE, roughness: 0.45, emissive: ORANGE, emissiveIntensity: 0.25 })));
}

/* ── The antenna, and the power supply in its outlet. Both are on the same wall as the feet ── */

const antenna = new T.Group(), outlet = new T.Group(); fixed.add(antenna, outlet); const AX = 1.72, AZ = -0.46, OX = -0.5, OY = -1.28, milk = plain("#e6e1d6", 0.5, 0.02), iron = plain("#8d9095", 0.35, 0.8);
{ const rod = (r, y0, y1, m, r2 = r, n = 24) => antenna.add(mesh(new T.CylinderGeometry(r2, r, y1 - y0, n), m, AX, (y0 + y1) / 2, AZ));
  rod(0.075, 0.42, 1.92, milk); antenna.add(mesh(new T.SphereGeometry(0.075, 24, 12, 0, P * 2, 0, P / 2), milk, AX, 1.92, AZ)); rod(0.098, 0.2, 0.44, iron); rod(0.105, 0.24, 0.27, iron); rod(0.105, 0.36, 0.39, iron); rod(0.07, 0.1, 0.2, iron, 0.07, 6); rod(0.05, 0.02, 0.1, black);
  antenna.add(box(0.34, 0.2, 0.03, iron, AX, 0.32, WALL + 0.02), box(0.16, 0.07, 0.12, iron, AX, 0.32, WALL + 0.08)); }
{ const plate = pane(0.7, 1.14, 0.05), wall = plain("#b3ab9f", 0.6, 0.02), hole = y => { for (const [x, w, h] of [[-0.063, 0.024, 0.09], [0.063, 0.02, 0.075]]) { const o = new T.Shape(); o.moveTo(x - w / 2, y - h / 2); o.lineTo(x + w / 2, y - h / 2); o.lineTo(x + w / 2, y + h / 2); o.lineTo(x - w / 2, y + h / 2); plate.holes.push(o); } const g = new T.Shape(); g.absarc(0, y - 0.12, 0.028, 0, P * 2); plate.holes.push(g); };
  hole(0.26); hole(-0.18); outlet.add(mesh(new T.ExtrudeGeometry(plate, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01, bevelSegments: 2, curveSegments: 6 }), wall, OX, OY, WALL), box(0.5, 0.86, 0.3, plain("#55565c", 0.6, 0.3), OX, OY, WALL - 0.16), box(0.6, 1.04, 0.012, wall, OX, OY, WALL - 0.008));
  for (const y of [0.22, -0.22]) { const ring = pane(0.35, 0.3, 0.1); ring.holes.push(pane(0.33, 0.28, 0.092)); outlet.add(mesh(new T.ExtrudeGeometry(ring, { depth: 0.006, bevelEnabled: false }), black, OX, OY + y, WALL + 0.036)); } outlet.add(mesh(new T.CylinderGeometry(0.025, 0.025, 0.012, 16).rotateX(P / 2), iron, OX, OY, WALL + 0.044));
  power.add(block(0.62, 0.62, 0.34, 0.06, plain("#38383c", 0.5, 0.2), OX, OY + 0.17, WALL + 0.225, 0.02), mesh(new T.CylinderGeometry(0.045, 0.055, 0.1, 16), black, OX, OY + 0.52, WALL + 0.225)); for (const x of [-0.063, 0.063]) power.add(box(0.015, 0.062, 0.16, iron, OX + x, OY + 0.26, WALL - 0.02)); power.add(mesh(new T.CylinderGeometry(0.022, 0.022, 0.16, 12).rotateX(P / 2), iron, OX, OY + 0.14, WALL - 0.02)); }

/* ── The cables. Each end sits in something, and goes along when that something moves ── */

const off = name => layers[name].position, at = (name, x, y, z) => v3(x, y, z).add(off(name)), hx = x => -x, ropes = [];
const rope = (way, r, m, n = 44, sides = 9) => { const o = mesh(new T.TubeGeometry(new T.CatmullRomCurve3(way()), n, r, sides), m); all.add(o); o.frustumCulled = false; ropes.push(() => { const g = new T.TubeGeometry(new T.CatmullRomCurve3(way()), n, r, sides); for (const k of ["position", "normal"]) { o.geometry.attributes[k].copy(g.attributes[k]); o.geometry.attributes[k].needsUpdate = true; } g.dispose(); }); };
// A flat cable with sixteen wires and one red edge. `a` and `b` say which way it is wide at each end.
const strip = paint(8, 128, (g, b) => { for (let i = 0; i < 16; i++) { b(0, i * 8, 8, 8, i ? "#8f8d8a" : "#d0301c"); b(0, i * 8 + 6, 8, 2, "#4b4a49"); } }), flatM = new T.MeshStandardMaterial({ map: strip, roughness: 0.7, side: 2 });
const ribbon = (way, a, b, t0 = 0, t1 = 1) => { const N = 36, g = new T.PlaneGeometry(1, 1, N, 1), p = g.attributes.position, set = () => { const c = new T.CatmullRomCurve3(way()), d = v3(0, 0, 0); for (let i = 0; i <= N; i++) { const q = c.getPointAt(i / N); d.lerpVectors(a, b, smooth(t0, t1, i / N)).normalize().multiplyScalar(0.105); p.setXYZ(i, q.x + d.x, q.y + d.y, q.z + d.z); p.setXYZ(i + N + 1, q.x - d.x, q.y - d.y, q.z - d.z); } p.needsUpdate = true; g.computeVertexNormals(); }; set(); const o = mesh(g, flatM); o.frustumCulled = false; all.add(o); ropes.push(set); };
// The plug on each end of a ribbon.
for (const [x] of SOCKETS.slice(0, 3)) leds.add(box(0.07, 0.27, 0.07, plain("#1f1f21", 0.6), x, 0, LED - 0.1)); hat.add(box(0.27, 0.07, 0.07, plain("#1f1f21", 0.6), hx(-0.12), 0.075, HAT - 0.095));
const up = v3(0, 1, 0), QZ = LED - 0.135;
ribbon(() => [at("hat", 0.12, 0.075, HAT - 0.13), at("hat", 0.12, 0.1, HAT - 0.175), at("hat", 0.13, 0.2, HAT - 0.18), at("hat", 0.24, 0.33, HAT - 0.17), at("hat", 0.42, 0.35, HAT - 0.13), at("leds", 1.4, 0.22, QZ - 0.16), at("leds", 1.92, 0.04, QZ - 0.13), at("leds", 2.08, 0, QZ)], v3(1, 0, 0), v3(0, -1, 0), 0.08, 0.27);
ribbon(() => [at("leds", 0.48, 0, QZ), at("leds", 0.44, 0, QZ - 0.035), at("leds", 0.2, 0, QZ - 0.05), at("leds", -0.2, 0, QZ - 0.05), at("leds", -0.44, 0, QZ - 0.035), at("leds", -0.48, 0, QZ)], up, up);
// Power for the panels: red and black from the two screws to the white plug in the middle of each panel.
const red = plain("#c8321f", 0.5, 0.05), wire = plain("#46464b", 0.5, 0.1);
for (const k of [-1, 1]) { const x = k * X / 4; leds.add(box(0.11, 0.24, 0.06, plain("#e6e1d6", 0.6), x, 0, LED - 0.14)); [[red, -0.22, 0.045], [wire, -0.12, -0.045]].forEach(([m, sx, dy], i) => rope(() => [at("hat", hx(sx) + k * 0.012, -0.285, HAT - 0.04), at("hat", hx(sx) + k * 0.03, -0.36, HAT - 0.03), at("leds", x * 0.45, -0.42 - i * 0.035, QZ - 0.06), at("leds", x * 0.86, -0.3 - i * 0.035, QZ - 0.07), at("leds", x, dy - 0.03, QZ - 0.09), at("leds", x, dy, QZ - 0.03)], 0.016, m)); }
// From the power supply up to the jack on the adapter.
hat.add(mesh(new T.CylinderGeometry(0.04, 0.04, 0.16, 14), black, hx(0.05), -0.36, HAT - 0.06));
rope(() => [at("power", OX, OY + 0.55, WALL + 0.225), at("power", OX, OY + 0.66, WALL + 0.225), at("hat", hx(0.05) - 0.2, -0.62, HAT - 0.06), at("hat", hx(0.05), -0.5, HAT - 0.06), at("hat", hx(0.05), -0.43, HAT - 0.06)], 0.022, wire);
// From the filter along the lower rail to the antenna.
rope(() => [at("pi", hx(2.02), 0.165, PI - 0.085), at("pi", hx(2.16), 0.165, PI - 0.085), at("pi", hx(2.24), 0.02, PI - 0.1), at("pi", hx(2.1), -0.33, PI - 0.12), at("pi", -1.3, -0.44, PI - 0.12), v3(0, -0.47, -0.52).add(off("pi").clone().multiplyScalar(0.6)), v3(1.2, -0.46, -0.5), v3(AX - 0.1, -0.3, AZ), v3(AX, -0.08, AZ), v3(AX, 0.04, AZ)], 0.026, wire, 80);

/* ── A plane comes over ─────────────────────────────────── */

// It flies laps over the sign, seen a little from above: to the left in front, back to the right behind it. The nose points where it goes, and it leans into the turns.
// With less motion it hangs where the lap starts. `sky` is tipped toward us, `jet` goes around in it, and `lean` rolls.
const LAP = { ms: 15000, from: 0.95, wide: 1.25 }, sky = new T.Group(), jet = new T.Group(), lean = plane(); let flown = 0; s.add(sky); sky.add(jet); { const m = new T.Group(); m.rotation.y = -P / 2; m.add(lean); const roll = new T.Group(); roll.add(m); jet.add(roll); jet.roll = roll; } sky.rotation.x = 0.32;
const fly = (y, deep, gone) => {   // a phone has less room above the sign, so the lap is flatter there
  const a = LAP.from + flown / LAP.ms * P * 2, c = Math.cos(a), d = Math.sin(a), wide = LAP.wide, dx = -wide * d, dz = deep * c;
  jet.position.set(wide * c, Math.sin(a * 3) * 0.03, deep * d); jet.rotation.y = Math.atan2(dz, -dx); jet.roll.rotation.set(-0.12 - 0.24 * Math.min(2, wide * deep / Math.hypot(dx, dz) ** 3), 0, 0.04 + Math.sin(a * 2) * 0.05); sky.position.set(-0.4 - gone * 1.4, y + gone * 0.3, -gone * 6);
};

/* ── How it stands, turns and comes apart ───────────────── */

const spot = $("#top .box"), bar = $("#signbar"), round = $("#round"), hand = grab(spot, { tilt: 0.5, tap: e => touch(e) }), cam = camera(24, 4, 60), from = v3(0, 0, 0), look = v3(0, 0.1, -0.2), ray = new T.Raycaster(), eye = new T.Vector2();
// It stays in its box at each angle: the points of a drum around it, together and apart.
const drum = (r, y0, y1) => [0, 1, 2, 3, 4, 5, 6, 7].flatMap(i => [y0, y1].map(y => v3(Math.sin(i * P / 4) * r, y, Math.cos(i * P / 4) * r))), shut = drum(2.48, -1.95, 2.05), wide = drum(3.04, -2, 2.05), low1 = drum(2.48, -1.42, 1.42), low2 = drum(3.04, -1.5, 1.5), points = shut.map(p => p.clone());
const ease = (now, k, to, ms) => { if (k.to !== to) { k.from = k.v ?? to; k.to = to; k.at = now; } const t = still || k.v === undefined ? 1 : clamp((now - k.at) / ms); k.v = mix(k.from, k.to, t * t * (3 - 2 * t)); if (t < 1) poke(); return k.v; }, P1 = {}, P2 = {}, P3 = {};
const LIFT = 0.3; let tall, back = false, shown, drawn = "", since = -1e9, turned = 0, last = 0, pose = -1, sway, then = 0;
const touch = e => { eye.set(e.clientX / W * 2 - 1, 1 - e.clientY / H * 2); ray.setFromCamera(eye, cam); const hit = ray.intersectObject(all, true)[0]; if (!hit) return; let o = hit.object; while (o.parent !== all && o.parent) o = o.parent; o === face || (o === leds && Math.cos(all.rotation.y) > 0) ? ksw.next() : ksw.apart(); };
round.hidden = false; round.addEventListener("click", () => { back = !back; hand.home(); round.ariaPressed = back; round.textContent = back ? "Show the front" : "Turn it around"; poke(); }); addEventListener("ksw:sign", poke);
ksw.wall = () => ({ flown, jet: jet.getWorldPosition(v3(0, 0, 0)).toArray(), apart: P1.v, back, yaw: all.rotation.y, lit: [...ink.getImageData(0, 0, WIDE, TALL).data].filter((v, i) => i % 4 < 3 && v > 60).length, sum: ink.getImageData(0, 0, WIDE, TALL).data.reduce((n, v, i) => i % 4 < 3 ? n + v : n, 0), calls: ropes.length });   // what the test reads
// A new plane wipes in, column by column, as the real board does it.
const page = now => {
  if (sign.draw !== shown) { const key = `${sign.dim}${sign.at}${!!sign.real}`; if (key !== drawn) { since = shown ? now : -1e9; drawn = key; } shown = sign.draw; turned = 0; last = now; }
  const k = still ? 1 : clamp((now - since) / 420); if (turned === 1) { if (!still && !lazy && !sign.real && now - last > 7000) ksw.next(); return; }
  if (k < 1) { poke(); const w = Math.round(WIDE * k); ink.save(); ink.beginPath(); ink.rect(0, 0, w, TALL); ink.clip(); shown(ink); ink.restore(); ink.fillStyle = "#fff"; ink.fillRect(w, 0, 1, TALL); } else shown(ink); turned = k; map.needsUpdate = true;
};
const scene = { s, cam, draw(now, r, R) {
  page(now); const p = ease(now, P1, sign.apart ? 1 : 0, 1100), turn = ease(now, P2, back ? P : 0, 900), roomy = W >= 900, dt = Math.min(60, now - then); then = now;
  // It turns by twelve degrees while the page goes by. It follows by time and not by frame, so nothing jumps.
  const want = clamp((H - r.bottom) / -r.height, 0, 1); if (sway === undefined || still) sway = want; sway += (want - sway) * (1 - Math.exp(-dt / 170)); if (Math.abs(want - sway) > 0.0005) poke(); else sway = want;
  if (p !== pose || roomy !== tall) { pose = p; tall = roomy; antenna.scale.y = roomy ? 1 : 0.68; outlet.position.y = roomy ? 0 : LIFT; for (const n of ["face", "leds", "pi", "hat", "power"]) { const l = layers[n]; l.position.copy(l.to).multiplyScalar(smooth(l.a, l.b, p)); if (n === "power") l.position.y += outlet.position.y; } ropes.forEach(f => f()); points.forEach((q, i) => q.lerpVectors((roomy ? shut : low1)[i], (roomy ? wide : low2)[i], p)); mask.uniforms.thick.value = mix(0.12, 1, smooth(0, 0.5, p)); }
  all.rotation.set(mix(0.2, 0.3, p) + hand.y, mix(-0.52, -0.86, p) - sway * 0.21 + turn + hand.x, 0, "XYZ");
  const low = bar.offsetHeight + (roomy ? parseFloat(getComputedStyle(bar).bottom) + 14 : 12), head = roomy ? R.h * 0.13 : R.h * 0.1; from.set(0, 0.1, 15); fit(cam, from, look, points, { x: R.x + R.w * 0.035, y: R.y + head, w: R.w * 0.93, h: R.h - head - low }, 0);
  const gone = smooth(0, 0.7, p); if (!still) flown += dt; fly(roomy ? 1.72 : 1.2, roomy ? 1 : 0.5, gone); jet.scale.setScalar(Math.max(0.001, (roomy ? 1.4 : 1.1) * (1 - gone))); jet.visible = gone < 0.98;
  const read = roomy && R.w > 480 && p > 0.99 && turn % P < 0.001 && Math.abs(hand.x) + Math.abs(hand.y) < 0.4; for (const t of TAGS) { const on = read && t.when !== !back; t.post.visible = on; tip.copy(t.top); all.localToWorld(tip); pin("s-" + t.name, tip, cam, { left: R.x, right: R.x + R.w, top: R.y - 9, bottom: R.y + R.h }, on); }
} };
// A label stands at the end of a thin post on its part. Where: the part, x, where the post starts and ends, z. `when`: only in front (false hides it in front, true at the back), or on both sides.
const thin = new T.MeshBasicMaterial({ color: "#c6b9ab", toneMapped: false }), tip = v3(0, 0, 0), TAGS = [["face", -1.25, 0.62, 1.27, 1.5, false], ["leds", 0.15, 0.62, 1.72, 0.72, false], ["frame", 0.85, 0.66, 1.05, -0.1, false], ["frame2", -2.2, 0.66, 1.3, -0.1, true], ["pi", -0.35, 0.2, 1.42, PI - 0.72, true], ["radio", -1.6, 0.25, 2.08, PI - 0.8, true], ["hat", 0.1, -0.1, -1.05, HAT - 1.42, true], ["power", OX - 0.28, OY - 0.1, -2, 0.2]]
  .map(([name, x, y0, y1, z, when]) => { const post = box(0.011, Math.abs(y1 - y0), 0.011, thin, x, (y0 + y1) / 2, z); post.castShadow = post.visible = false; all.add(post); return { name, post, top: v3(x, y1, z), when }; });
for (const e of $$("#top .tip")) e.hidden = false;
run([{ id: "#top", scene: () => scene, tag: "s-" }]);
