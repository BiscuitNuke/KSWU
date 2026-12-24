// My truck in the opening. It turns a little with the scroll and by hand, the hood goes up, and the flat four comes out.
import { T, still, $, $$, clamp, smooth, mix, v3, W, H, room, world, camera, corners, fit, grab, poke, run } from "../stage.js";
import { truck } from "./baja-truck.js";

const ksw = window.ksw, box = $("#top .box"), button = $("#hood button"), YAW = -0.66, HIGH = 0.13, SWING = 0.105, FAR = 15;
let open = false, p = 0, then = 0;
const pop = to => { open = to; button.ariaPressed = to; button.textContent = to ? "Drop the hood" : "Pop the hood"; poke(); };

const scene = (() => {
  const s = world(false), cam = camera(22, 4, 40), g = truck(); s.add(g);
  s.hemi.groundColor.set("#4a4a4c"); s.hemi.intensity = 1.5;
  s.sun.intensity = 2.7; s.sun.color.set("#ffffff"); s.sun.position.set(-3, 7, 7); s.environmentIntensity = 1.1;
  // Its own room, with white lamps only. In the orange light of the other pages the paint and the rack look brown.
  s.environment = room("#0c0c0d", [[9, 3, 0, 12, 4, "#ffffff", 8], [2.4, 14, -13, 3, 5, "#ffffff", 6], [2.4, 14, 13, 3, 5, "#ffffff", 6], [26, 4, 0, -12, 2, "#aab0ba", 0.8]]);
  for (const [x, y, z, k, c] of [[7, 3, 2, 0.9, "#e6ecf5"], [-6, 3, -5, 0.8, "#ffb15c"], [5, 4, -6, 0.9, "#dfe6f2"]]) { const l = new T.DirectionalLight(c, k); l.position.set(x, y, z); s.add(l); }
  const hand = grab(box, { reach: 2.75, tilt: 0.3, speed: () => 3.6 / Math.max(320, box.offsetWidth), tap: () => pop(!open) });
  // The picture frame: the body, the rack, and the two parts that move. It holds the truck at both ends of its swing, so the size stays the same while the page scrolls.
  const body = [...corners(-0.72, 0.3, -2.42, 0.72, 0.85, 2.42), ...corners(-0.9, 0, -1.5, 0.9, 1.17, 1.95), ...corners(-0.8, 0.5, -2.36, 0.8, 1.2, 0), ...corners(-0.7, 1.5, -2.26, 0.7, 1.77, 0.48)], loose = [[g.moves[0], corners(-0.7, -0.05, 0, 0.7, 0.02, 1.15)], [g.moves[1], corners(-0.45, -0.28, -0.42, 0.45, 0.47, 0.38)]], frame = Array.from({ length: (body.length + 16) * 2 }, () => v3(0, 0, 0)), at = v3(0, 0, 0), eye = v3(0, 0, 0), look = v3(0, 0.85, 0), up = v3(0, 1, 0);
  const hull = yaw => { let i = 0; for (const a of [-SWING, SWING]) { const put = q => frame[i++].copy(q).applyAxisAngle(up, yaw + a); body.forEach(put); for (const [o, list] of loose) { o.updateMatrix(); for (const q of list) put(at.copy(q).applyMatrix4(o.matrix)); } } return frame; };
  let turn;
  ksw.baja = () => ({ open, p, yaw: g.rotation.y, turn, hand: [hand.x, hand.y] });   // what the test reads
  return { s, cam, draw(now, r, R) {
    const dt = Math.min(60, now - then), to = open ? 1 : 0; then = now; if (p !== to) { p = still ? to : clamp(p + (open ? dt / 1500 : -dt / 1100)); g.play(p); poke(); }
    // It turns by twelve degrees on its way through the window. It follows the scroll by time and not by frame, so nothing jumps.
    const want = mix(SWING, -SWING, clamp((H - r.top) / (r.height + H))); turn ??= want; if (still) turn = want; turn += (want - turn) * (1 - Math.exp(-dt / 170)); if (Math.abs(want - turn) > 0.0004) poke(); else turn = want;
    g.rotation.y = YAW + turn + hand.x; const high = HIGH + hand.y; eye.set(0, look.y + Math.sin(high) * FAR, Math.cos(high) * FAR);
    // On a wide screen the slant takes the upper left corner of the box, and on a phone its upper edge. The button has its place below the truck.
    const roomy = W >= 900, low = button.parentNode.offsetHeight + (roomy ? 60 : 22), top = R.h * (roomy ? 0.24 : 0.16), side = roomy ? 0.075 : 0.035; fit(cam, eye, look, hull(YAW + hand.x), { x: R.x + R.w * side, y: R.y + top, w: R.w * (1 - side - 0.035), h: R.h - top - low }, 0);
  } };
})();

$("#hood").hidden = false; button.addEventListener("click", () => pop(!open)); ksw.cmds.hood = () => { pop(!open); $("#top").scrollIntoView(); };
for (const e of $$(".tip")) e.hidden = false;
run([{ id: "#top", scene: () => scene }]);
