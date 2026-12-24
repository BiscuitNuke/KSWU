// The keyboard on /attacks/. It types the guess that you pick. A click presses a key, and so does your own keyboard.
import { T, still, $, v3, W, H, camera, corners, fit, grab, mesh, once, orbit, paint, plain, poke, shade, world, block } from "./stage.js";

// Five rows, 15 keys wide: what is on the key, or [what, how wide, what it says].
const ROWS = [["`", ..."1234567890-=", ["Backspace", 2, "BACK"]], [["Tab", 1.5, "TAB"], ..."qwertyuiop[]", ["\\", 1.5, "\\"]], [["CapsLock", 1.75, "CAPS"], ..."asdfghjkl;'", ["Enter", 2.25, "ENTER"]], [["ShiftLeft", 2.25, "SHIFT"], ..."zxcvbnm,./", ["ShiftRight", 2.75, "SHIFT"]], [["ControlLeft", 1.25, "CTRL"], ["Meta", 1.25, "paw"], ["AltLeft", 1.25, "ALT"], [" ", 6.25, ""], ["AltRight", 1.25, "ALT"], ["Fn", 1.25, "FN"], ["ContextMenu", 1.25, "MENU"], ["ControlRight", 1.25, "CTRL"]]];
const UPPER = Object.fromEntries([..."~!@#$%^&*()_+{}|:\"<>?"].map((c, i) => [c, "`1234567890-=[]\\;',./"[i]])), SMALL = 210;   // ms for one key

export const keys = once(() => {
  const s = world(false), g = new T.Group(), cam = camera(24, 4, 60), all = [], by = {}, shapes = {}; s.add(g); s.environmentIntensity = 0.95; s.sun.intensity = 2.6; s.sun.position.set(-6, 11, 5); s.hemi.intensity = 0.9; shade(s, 9, -0.7, 0); s.children.at(-1).visible = false; const l = s.sun.shadow.camera; l.top = 5; l.bottom = -5; l.updateProjectionMatrix();
  // The bevels come out in flat steps. This gives points that share a place one normal, if their faces nearly lie in one plane.
  const soft = geo => { const p = geo.attributes.position, n = geo.attributes.normal, at = new Map(), all = Array.from({ length: p.count }, (_, i) => v3(n.getX(i), n.getY(i), n.getZ(i))); for (let i = 0; i < p.count; i++) { const id = [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e4)).join(); at.get(id)?.push(i) ?? at.set(id, [i]); } for (const same of at.values()) for (const i of same) { const q = v3(0, 0, 0); for (const j of same) if (all[i].dot(all[j]) > 0.72) q.add(all[j]); q.normalize(); n.setXYZ(i, q.x, q.y, q.z); } return geo; };
  // A cap: a wide foot, bent sides and a small flat top. One shape for each width.
  const cap = w => shapes[w] ??= (() => { const a = w / 2 - 0.17, b = 0.33, r = 0.07, q = new T.Shape(); q.moveTo(r - a, -b); q.lineTo(a - r, -b); q.quadraticCurveTo(a, -b, a, r - b); q.lineTo(a, b - r); q.quadraticCurveTo(a, b, a - r, b); q.lineTo(r - a, b); q.quadraticCurveTo(-a, b, -a, b - r); q.lineTo(-a, r - b); q.quadraticCurveTo(-a, -b, r - a, -b); return soft(new T.ExtrudeGeometry(q, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.3, bevelSize: 0.14, bevelSegments: 5, curveSegments: 5 }).rotateX(-Math.PI / 2)); })();
  // All words on the caps are on one picture, 16 across.
  const CELL = 128, flatKeys = ROWS.flat(), sheet = paint(CELL * 16, CELL * 5, c => { c.textAlign = "center"; c.textBaseline = "middle"; flatKeys.forEach((k, i) => { const [id, , word] = Array.isArray(k) ? k : [k, 1, k.toUpperCase()], x = (i % 16 + 0.5) * CELL, y = (Math.floor(i / 16) + 0.5) * CELL; c.fillStyle = id === "Enter" || /^[ -~]$/.test(id) ? "#14110f" : "#fff4e6";
    if (word === "paw") { for (const [a, b, w, h] of [[0, 12, 24, 19], [-30, -13, 9, 12], [-11, -26, 9, 13], [11, -26, 9, 13], [30, -13, 9, 12]]) { c.beginPath(); c.ellipse(x + a, y + b, w, h, 0, 0, 7); c.fill(); } return; } c.font = word.length > 1 ? "600 34px Txt" : "600 72px Txt"; c.fillText(word, x, y + 4); }); });
  const print = new T.MeshBasicMaterial({ map: sheet, transparent: true, toneMapped: false, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), bone = plain("#e6ddcd", 0.6, 0.02), dark = plain("#5a534d", 0.6, 0.05), orange = plain("#e86f05", 0.55, 0.02); let i = 0;
  ROWS.forEach((row, r) => { let x = -7.5; for (const k of row) { const [id, w] = Array.isArray(k) ? k : [k, 1], o = new T.Group(), top = new T.PlaneGeometry(0.72, 0.72).rotateX(-Math.PI / 2), uv = top.attributes.uv; for (let j = 0; j < 4; j++) uv.setXY(j, (i % 16 + uv.getX(j)) / 16, 1 - (Math.floor(i / 16) + 1 - uv.getY(j)) / 5); o.add(mesh(cap(w), id === "Enter" ? orange : /^[ -~]$/.test(id) ? bone : dark)); const say = mesh(top, print, 0, 0.422, 0); say.castShadow = say.receiveShadow = false; if (id !== " ") o.add(say); o.position.set(x + w / 2, 0, r - 2); g.add(o); const one = { id, o, y: 0, until: 0, hold: 0 }; all.push(one); by[id] = one; x += w; i++; } });
  const base = block(15.7, 5.7, 0.5, 0.3, plain("#6b645e", 0.5, 0.25), 0, -0.22, 0, 0.08), plate = block(15.1, 5.1, 0.1, 0.1, plain("#141110", 0.7, 0.1), 0, 0.03, 0); base.rotation.x = plate.rotation.x = -Math.PI / 2; g.add(base, plate); g.rotation.y = 0.16;
  // The time starts with the first picture that shows it. On a slow machine a key would be up again before anybody saw it.
  const press = (id, ms = 130) => { const k = by[id]; if (k) { k.hold = ms; poke(); } };

  /* A guess: one key after the other, with Shift for the letters that need it, and Enter at the end. A letter that isn't on the board is left out. */
  let line = [], asked = null; const type = word => { asked = [...word].flatMap(c => { const low = c.toLowerCase(), id = by[c] ? c : UPPER[c] ?? (by[low] ? low : null); return id ? [[id, id !== c]] : []; }).concat([["Enter", false]]); poke(); };
  addEventListener("ksw:type", e => type(String(e.detail)));
  const el = $("#guess .box"), eye = v3(0, 0, 0), look = v3(0, 0, 0), at = v3(0, 0, 0), points = corners(-7.9, -0.5, -2.9, 7.9, 0.45, 2.9).map(p => p.applyAxisAngle(v3(0, 1, 0), 0.16));
  const under = (x, y) => { let near = 1e9, best = null; for (const k of all) { at.set(0, 0.3, 0); k.o.localToWorld(at).project(cam); const w = k.o.children[0].geometry.boundingSphere?.radius || 0.5, q = Math.hypot(((at.x + 1) / 2 * W - x) / Math.max(1, w), (1 - at.y) / 2 * H - y); if (q < near) { near = q; best = k; } } return near < 40 ? best : null; };
  const hand = grab(el, { reach: 0.9, tilt: 0.4, tap: e => { const k = under(e.clientX, e.clientY); if (k) press(k.id, 170); } });
  addEventListener("keydown", e => { const r = el.getBoundingClientRect(); if (r.bottom < 0 || r.top > H || e.ctrlKey || e.metaKey || e.altKey) return; press(by[e.code] ? e.code : by[e.key] ? e.key : by[e.key.toLowerCase()] ? e.key.toLowerCase() : UPPER[e.key], 150); });
  return { s, cam, draw(now, r, R) {
    if (asked) { line = asked.map(([id, up], i) => [now + i * SMALL * (asked.length > 12 ? 0.6 : 1), id, up]); asked = null; }
    while (line.length && line[0][0] <= now) { const [, id, up] = line.shift(); press(id, 120); if (up) press("ShiftLeft", 170); } if (line.length) poke();
    for (const k of all) { if (k.hold) { k.until = now + k.hold; k.hold = 0; } const want = now < k.until ? -0.2 : 0; if (want) poke(); if (k.y === want) continue; k.y = still || Math.abs(want - k.y) < 0.004 ? want : k.y + (want - k.y) * 0.45; k.o.position.y = k.y; poke(); }
    eye.set(-3.2, 15, 15.5); look.set(0, 0, 0); orbit(eye, look, hand, 0.8); fit(cam, eye, look, points, { x: R.x + R.w * 0.03, y: R.y + R.h * 0.06, w: R.w * 0.94, h: R.h * 0.88 }, 0);
    window.ksw.board = { down: all.filter(k => now < k.until).map(k => k.id), left: line.length };
  } };
});
