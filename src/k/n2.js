// N2 with its cables: data runs in them, a light flashes at each port, and the small one next to the USB ports talks. Home puts it on the desk mat, and the Raskal page opens it.
import { T, lazy, still, v3, box, dim, flat, mesh, plain } from "./stage.js";
import { cube, n2copy, PORT, CAGE, SWY, FRONT } from "./gear.js";
import { BLUE, FIBER, KVM } from "./cables.js";
import { live } from "./live.js";

/** `blue` and `fiber` say where the cables run, `power` is the black one. Gives back the box with its cables as one thing, its wires, and step(), which draws the light of this moment. */
export function wired({ blue: BLUES = BLUE, fiber: FIBERS = FIBER, power = true } = {}) {
  const rig = new T.Group(); rig.add(n2copy());
  const blue = plain("#1c56c0", 0.42, 0.05), lead = plain("#151515", 0.6, 0.1), white = plain("#f2eee6", 0.4), lc = plain("#2d6fc4", 0.35), tube = (pts, r, m) => { const c = new T.CatmullRomCurve3(pts, false, "centripetal"); rig.add(mesh(new T.TubeGeometry(c, 110, r, 10), m)); }, Z = FRONT, PY = SWY - 0.02;
  const rj = (x, m) => { rig.add(box(0.1, 0.085, 0.09, m, x, PY, Z + 0.035)); const b = mesh(new T.CylinderGeometry(0.03, 0.048, 0.13, 14), m, x, PY - 0.012, Z + 0.135); b.rotation.x = Math.PI / 2 + 0.18; rig.add(b); };
  { const [x, y] = KVM.net, z = KVM.back, b = mesh(new T.CylinderGeometry(0.03, 0.048, 0.13, 14), blue, x, y, z - 0.135); b.rotation.x = -Math.PI / 2; const plug = new T.Group(); plug.name = "plug"; plug.add(box(0.1, 0.085, 0.09, blue, x, y, z - 0.035), b); rig.add(plug); }   // the same plug at the back of the KVM
  // Data in the four network cables and the four fibers. Each has its own rhythm.
  const wires = [...BLUES.map(q => [q, "#1c56c0", "#000", "#9fd0ff"]), ...FIBERS.map(q => [q, "#ffe03a", "#82690c", "#ffffff", 1.8])].map(([{ x, r, at }, color, glow, hot, k = 1], i) => { const m = live(color, glow, dim(hot, k)), c = new T.CatmullRomCurve3(at.map(p => v3(...p)), false, "centripetal"), long = c.getLength(), t = mesh(new T.TubeGeometry(c, i < 4 ? 130 : 160, r, 10), m); if (i < 4) rj(x, blue); rig.add(t); return { t, m, long, far: 1.15 + i * 5 % 7 * 0.13, a: 0.8 + i * 3 % 7 * 0.09, b: 0.75 + i * 4 % 7 * 0.1, o: i * 0.37 }; });
  // The lights at those ports. They are on, and one flashes when something comes in.
  const leds = new T.InstancedMesh(cube, flat("#ffffff"), 6), RED3 = new T.Color("#ff4a22"), FLASH = new T.Color("#fff3d0"), hue = new T.Color(); leds.castShadow = false; rig.add(leds);
  [...[4, 5, 6, 7].map(p => [PORT(p) - 0.034, 0.226, 0.023, 0.0105]), ...[0, 1].map(p => [CAGE(p), 0.2735, 0.027, 0.023])].forEach(([x, y, w, h], i) => leds.setMatrixAt(i, new T.Matrix4().makeScale(w, h, 0.004).setPosition(x, y, Z + 0.002)));
  if (power) { const x = PORT(0); rj(x, lead); tube([v3(x, PY - 0.01, Z + 0.1), v3(x - 0.04, PY - 0.05, Z + 0.24), v3(x - 0.3, 0.03, Z + 0.42), v3(-1.5, 0.028, Z + 0.34), v3(-1.78, 0.028, Z - 0.2), v3(-1.74, 0.028, -0.5), v3(-1.3, 0.028, -0.95), v3(-0.6, 0.028, -0.95)], 0.026, lead); }
  // Fiber runs off the front of the desk, toward you.
  for (const i of [0, 1]) rig.add(box(0.135, 0.075, 0.1, lc, CAGE(i), PY, Z + 0.04));
  for (const { x } of FIBERS) { const b = mesh(new T.CylinderGeometry(0.017, 0.024, 0.2, 12), white, x, PY - 0.018, Z + 0.18); b.rotation.x = Math.PI / 2 + 0.2; rig.add(b); }
  rig.add(box(0.19, 0.05, 0.05, plain("#e0ae00", 0.5), 0.41, 0.026, Z + 1.15));
  // A small light next to the USB ports. It says K2KSW in Morse, 80 ms for a dot, and then it's dark for 4 seconds.
  const lamp = flat("#ffd08a"), bulb = mesh(new T.CylinderGeometry(0.021, 0.021, 0.012, 20), lamp, 0.046, 0.512, 0.706), call = ["-.-", "..---", "-.-", "...", ".--"].flatMap(l => [...[...l].flatMap(q => [...(q === "." ? [1] : [1, 1, 1]), 0]), 0, 0]); bulb.rotation.x = Math.PI / 2; bulb.castShadow = false; rig.add(bulb); while (call.at(-1) === 0) call.pop();
  const LIT = new T.Color("#ffd08a"), DARK = new T.Color("#4a2408"), blink = now => still || lazy || call[Math.floor(now % (call.length * 80 + 4000) / 80)];   // it stays on if the page doesn't draw all the time
  /** `d` is how far the data has run, and `k` is how bright it is. */
  const step = (now, d, k) => {
    if (!window.ksw.hold) lamp.color.copy(blink(now) ? LIT : DARK);   // a test that holds the clock holds the lamp too
    const hit = [0, 0, 0, 0, 0, 0]; wires.forEach(({ m, long, far, a, b, o }, i) => { const out = d * a / far + o, back = d * b / far + o * 1.7; m.userData.run.value.set(long / far, out % 1, back % 1, k); const x = (back + 0.5) % 1 - 0.5, n = i < 4 ? i : 4 + (i - 4 >> 1); hit[n] = Math.max(hit[n], k * Math.exp(-x * x * 160)); });
    hit.forEach((k, i) => leds.setColorAt(i, hue.lerpColors(RED3, FLASH, k))); leds.instanceColor.needsUpdate = true;
  };
  return { rig, wires, step };
}
