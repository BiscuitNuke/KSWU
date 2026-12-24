// Raskal AI: the desk PC of Home, shut down. It wakes up when the visitor gives it a job.
import { $$, H, W, camera, clamp, mix, poke, run, still } from "../stage.js";
import { makeDesk } from "../desk.js";

const ksw = window.ksw, desk = makeDesk({ box: "#top .box", words: "#partsay", button: null, body: "#1c1817", sides: "#332c29", wall: "#110e0e" }), { s, cam } = desk;
// It turns by thirteen degrees on its way through the window. It follows the scroll by time and not by frame, so nothing jumps.
const turner = () => { let at, then = 0; return (now, r) => { const want = mix(-0.115, 0.115, clamp((H - r.top) / (r.height + H))), dt = Math.min(60, now - then); then = now; if (at === undefined || still) at = want; at += (want - at) * (1 - Math.exp(-dt / 170)); if (Math.abs(want - at) > 0.0004) poke(); else at = want; return at; }; };

const GLOW = 0.42;   // it is off, but it has to read as a PC with one look, also on a phone

/* The opening. On a wide screen the slant takes the upper left corner of the box, and on a phone its upper edge. The line of words is below it. */
const turn1 = turner(), whole = R => { const big = W >= 900, top = big ? R.h * 0.09 : 34, left = big ? 0.13 : 0.1, right = big ? 0.045 : 0.03, foot = big ? 76 : 40; return { x: R.x + R.w * left, y: R.y + top, w: R.w * (1 - left - right), h: R.h - top - foot }; };
const opening = { s, cam, draw: (now, r, R) => desk.draw(now, r, R, { yaw: 0.2 + turn1(now, r), sway: 0, named: false, pace: speed(), glow: GLOW, frame: whole }) };

/* At work, from the other side. A bigger job runs the pumps faster. */
const cam2 = camera(17, 6, 60), turn2 = turner(), speed = () => ksw.job === "easy" ? 1 : 1.7;
const work = { s, cam: cam2, draw: (now, r, R) => desk.draw(now, r, R, { cam: cam2, yaw: -0.34 + turn2(now, r), tilt: 0.12, sway: 0, named: false, hand: false, pace: speed(), glow: GLOW, frame: R => ({ x: R.x + R.w * 0.04, y: R.y + R.h * 0.04, w: R.w * 0.92, h: R.h * 0.92 }) }) };

for (const e of $$(".tip")) e.hidden = false;
run([{ id: "#top", scene: () => opening }, { id: "#job", scene: () => work }]);
